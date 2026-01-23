import { Injectable, signal, inject } from '@angular/core';
import {
  Firestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
} from '@angular/fire/firestore';
import {
  Reservation,
  CreateReservationRequest,
  UpdateReservationRequest,
  AvailabilityCheck,
  TimeSlot,
  DayAvailability,
} from '../models/reservation.model';
import { RestaurantService } from './restaurant.service';
import { AuthService } from './auth.service';
import { EmailService } from './email.service';
import { addMinutes, format, isSameDay, parseISO, addDays } from 'date-fns';
import { fr } from 'date-fns/locale';

@Injectable({
  providedIn: 'root',
})
export class ReservationService {
  private firestore = inject(Firestore);
  private authService = inject(AuthService);
  private emailService = inject(EmailService);
  private reservationsCollection = collection(this.firestore, 'reservations');

  // Signals pour la gestion d'état
  reservations = signal<Reservation[]>([]);
  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);

  constructor(private restaurantService: RestaurantService) {
    this.loadReservations();
  }

  async loadReservations(): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const currentUser = this.authService.currentUser();
      if (!currentUser) {
        this.reservations.set([]);
        return;
      }

      let q;
      if (currentUser.role === 'admin') {
        q = query(this.reservationsCollection);
      } else {
        q = query(this.reservationsCollection, where('userId', '==', currentUser.id));
      }

      // Note: orderBy requires an index if mixed with where sometimes, keep it simple if error
      // Fallback if index error: client side sort.
      // Let's try simple query first.

      const querySnapshot = await getDocs(q);
      const loadedReservations: Reservation[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const date =
          data['date'] instanceof Timestamp ? data['date'].toDate() : new Date(data['date']);
        const createdAt =
          data['createdAt'] instanceof Timestamp ? data['createdAt'].toDate() : new Date();

        loadedReservations.push({
          id: doc.id,
          ...data,
          date,
          createdAt,
          updatedAt:
            data['updatedAt'] instanceof Timestamp ? data['updatedAt'].toDate() : new Date(),
        } as Reservation);
      });

      // Sort in memory to avoid Firestore index requirement
      loadedReservations.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      this.reservations.set(loadedReservations);
    } catch (error) {
      // Fallback for missing index or other errors
      try {
        // Simple fetch without sort/filter if complex query fails (e.g. missing index)
        // Ideally we should handle this better, but for now:
        this.error.set('Erreur chargement');
      } catch (e) {
        this.error.set('Erreur fatale');
      }
    } finally {
      this.isLoading.set(false);
    }
  }

  async createReservation(
    reservationData: CreateReservationRequest,
  ): Promise<{ success: boolean; id?: string; error?: string }> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const isAvailable = await this.checkAvailability({
        restaurantId: reservationData.restaurantId,
        date: reservationData.date,
        time: reservationData.time,
        duration: reservationData.duration,
        numberOfGuests: reservationData.numberOfGuests,
      });

      if (!isAvailable) {
        return {
          success: false,
          error: 'Créneau non disponible pour ce nombre de personnes à cette heure',
        };
      }

      const userId = this.authService.currentUser()?.id || 'anonymous';

      const docRef = await addDoc(this.reservationsCollection, {
        ...reservationData,
        userId,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await this.loadReservations();

      return { success: true, id: docRef.id };
    } catch (error) {
      return { success: false, error: 'Erreur technique' };
    } finally {
      this.isLoading.set(false);
    }
  }

  async updateReservationStatus(
    reservationId: string,
    status: 'pending' | 'confirmed' | 'cancelled',
  ): Promise<{ success: boolean; error?: string }> {
    this.isLoading.set(true);
    try {
      const resRef = doc(this.firestore, 'reservations', reservationId);

      // Fetch reservation data for email
      const reservationSnap = await getDoc(resRef);
      if (!reservationSnap.exists()) {
        throw new Error('Réservation introuvable');
      }
      const resData = reservationSnap.data();
      const reservation = {
        ...resData,
        date:
          resData['date'] instanceof Timestamp
            ? resData['date'].toDate()
            : new Date(resData['date']),
      } as Reservation;

      await updateDoc(resRef, {
        status,
        updatedAt: serverTimestamp(),
      });

      await this.loadReservations();

      // Send Email Notification
      try {
        const restaurant = await this.restaurantService.getRestaurantById(reservation.restaurantId);
        const restaurantName = restaurant?.name || 'Gwa Douman';

        const emailData = {
          customerName: reservation.customerName,
          customerEmail: reservation.customerEmail,
          restaurantName: restaurantName,
          date: format(reservation.date, 'dd/MM/yyyy'),
          time: reservation.time,
          guests: reservation.numberOfGuests,
          reservationId: reservationId,
        };

        if (status === 'confirmed') {
          await this.emailService.sendReservationConfirmation(emailData);
        } else if (status === 'cancelled') {
          await this.emailService.sendReservationCancellation(emailData);
        }
      } catch (emailError) {
        // Continue, do not fail the operation
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Erreur technique' };
    } finally {
      this.isLoading.set(false);
    }
  }

  async updateReservation(id: string, reservationData: UpdateReservationRequest): Promise<void> {
    this.isLoading.set(true);
    try {
      const resRef = doc(this.firestore, 'reservations', id);
      await updateDoc(resRef, {
        ...reservationData,
        updatedAt: serverTimestamp(),
      });
      await this.loadReservations();
    } catch (error) {
      throw error;
    } finally {
      this.isLoading.set(false);
    }
  }

  async cancelReservation(id: string): Promise<void> {
    await this.updateReservationStatus(id, 'cancelled');
  }

  async confirmReservation(id: string): Promise<void> {
    await this.updateReservationStatus(id, 'confirmed');
  }

  async checkAvailability(check: AvailabilityCheck): Promise<boolean> {
    try {
      const restaurant = await this.restaurantService.getRestaurantById(check.restaurantId);
      if (!restaurant || !restaurant.isActive || !restaurant.openingHours) return false;

      // Basic day check
      const dayOfWeekFr = format(check.date, 'EEEE', { locale: fr }).toLowerCase();
      const dayMapping: { [key: string]: string } = {
        lundi: 'monday',
        mardi: 'tuesday',
        mercredi: 'wednesday',
        jeudi: 'thursday',
        vendredi: 'friday',
        samedi: 'saturday',
        dimanche: 'sunday',
      };
      const dayOfWeek = dayMapping[dayOfWeekFr] || dayOfWeekFr;
      const openingHours =
        restaurant.openingHours[dayOfWeek as keyof typeof restaurant.openingHours];

      if (!openingHours || openingHours.closed) return false;

      // Time conversion
      const requestStart = parseISO(`2000-01-01T${check.time}:00`);
      const requestEnd = addMinutes(requestStart, check.duration);
      const openTime = parseISO(`2000-01-01T${openingHours.open}:00`);
      const closeTime = parseISO(`2000-01-01T${openingHours.close}:00`);

      if (requestStart < openTime || requestEnd > closeTime) return false;

      // Fetch existing reservations for the day
      const q = query(this.reservationsCollection, where('restaurantId', '==', check.restaurantId));
      const querySnapshot = await getDocs(q);
      const dayReservations: Reservation[] = [];

      querySnapshot.forEach((doc) => {
        const d = doc.data();
        if (d['status'] !== 'cancelled') {
          dayReservations.push({ ...d, id: doc.id, date: d['date'].toDate() } as any);
        }
      });

      const sameDayReservations = dayReservations.filter((r) => isSameDay(r.date, check.date));

      // Check capacity at the requested time (and throughout duration)
      // Check every 15 minutes of the requested duration
      let checkTime = requestStart;
      while (checkTime < requestEnd) {
        if (
          !this.checkCapacityAtTime(
            sameDayReservations,
            checkTime,
            restaurant,
            check.numberOfGuests,
          )
        ) {
          return false;
        }
        checkTime = addMinutes(checkTime, 15);
      }

      return true;
    } catch (e) {
      return false;
    }
  }

  async getAvailableTimeSlots(restaurantId: string, date: Date): Promise<TimeSlot[]> {
    const restaurant = await this.restaurantService.getRestaurantById(restaurantId);
    if (!restaurant || !restaurant.isActive || !restaurant.openingHours) return [];

    const dayOfWeekFr = format(date, 'EEEE', { locale: fr }).toLowerCase();
    const dayMapping: { [key: string]: string } = {
      lundi: 'monday',
      mardi: 'tuesday',
      mercredi: 'wednesday',
      jeudi: 'thursday',
      vendredi: 'friday',
      samedi: 'saturday',
      dimanche: 'sunday',
    };
    const dayOfWeek = dayMapping[dayOfWeekFr] || dayOfWeekFr;
    const openingHours = restaurant.openingHours[dayOfWeek as keyof typeof restaurant.openingHours];

    if (!openingHours || openingHours.closed) return [];

    // Fetch existing reservations
    const q = query(this.reservationsCollection, where('restaurantId', '==', restaurantId));
    const querySnapshot = await getDocs(q);
    const dayReservations: Reservation[] = [];
    querySnapshot.forEach((doc) => {
      const d = doc.data();
      if (d['status'] !== 'cancelled') {
        dayReservations.push({ ...d, id: doc.id, date: d['date'].toDate() } as any);
      }
    });
    const sameDayReservations = dayReservations.filter((r) => isSameDay(r.date, date));

    const slots: TimeSlot[] = [];
    const openTime = parseISO(`2000-01-01T${openingHours.open}:00`);
    const closeTime = parseISO(`2000-01-01T${openingHours.close}:00`);
    const interval = restaurant.timeSlots?.interval || 30;
    const defaultDuration = restaurant.timeSlots?.duration || 120; // Default duration for checking slot availability

    let currentTime = openTime;
    while (currentTime < closeTime) {
      // Check if a reservation starting now with default duration would fit
      const requestEnd = addMinutes(currentTime, defaultDuration);

      let isAvailable = true;
      let capacityRemaining = restaurant.capacity;

      // Stop checking if strict slot exceeds closing time? Or allow "Last Seating"?
      // Usually Last Seating is OK as long as they leave by close, or close is "kitchen close".
      // Let's assume they must finish by closeTime for now or allow if start is before close.
      // Better: ensure it ends by closeTime to be safe.
      if (requestEnd > closeTime) {
        // If the slot is too close to closing time, it might not be available for a full dinner
        // But maybe for a drink? Let's just strict check for now.
        isAvailable = false;
      } else {
        // Check capacity throughout the duration of this potential slot
        let checkTime = currentTime;
        let maxGuestsAtTime = 0;

        while (checkTime < requestEnd) {
          const { guests, tables } = this.getLoadAtTime(sameDayReservations, checkTime);

          // Check against limits
          // Assume 1 reservation = 1 table
          if (tables >= restaurant.numberOfTables || guests >= restaurant.capacity) {
            isAvailable = false;
            break;
          }
          maxGuestsAtTime = Math.max(maxGuestsAtTime, guests);
          checkTime = addMinutes(checkTime, 15);
        }
        capacityRemaining = restaurant.capacity - maxGuestsAtTime;
      }

      // Count reservations specifically STARTING at this time for display if needed
      const timeString = format(currentTime, 'HH:mm');
      const startsAtTime = sameDayReservations.filter((r) => r.time === timeString).length;

      slots.push({
        time: timeString,
        available: isAvailable,
        reservedCount: startsAtTime,
        maxCapacity: capacityRemaining, // Approximate
        capacity: capacityRemaining, // Legacy field match
      } as any);

      currentTime = addMinutes(currentTime, interval);
    }
    return slots;
  }

  private checkCapacityAtTime(
    reservations: Reservation[],
    time: Date,
    restaurant: any,
    newGuests: number,
  ): boolean {
    // Exclude current reservation if we were editing (not handled here yet, passed in reservations list)
    // Implementation: get load and compare
    const { guests, tables } = this.getLoadAtTime(reservations, time);

    // Check if adding newGuests/1 table fits
    return guests + newGuests <= restaurant.capacity && tables + 1 <= restaurant.numberOfTables;
  }

  private getLoadAtTime(
    reservations: Reservation[],
    time: Date,
  ): { guests: number; tables: number } {
    let guests = 0;
    let tables = 0;

    for (const res of reservations) {
      const start = parseISO(`2000-01-01T${res.time}:00`);
      const end = addMinutes(start, res.duration);

      // If time is within [start, end)
      if (time >= start && time < end) {
        guests += res.numberOfGuests;
        tables += 1; // Simplification: 1 res = 1 table
      }
    }
    return { guests, tables };
  }

  // Helpers
  getReservationsByRestaurant(restaurantId: string): Reservation[] {
    // This is now purely client-side filtering of the loaded `reservations` signal.
    // If admin, `loadReservations` loaded everything (sorted/filtered).
    return this.reservations().filter((r) => r.restaurantId === restaurantId);
  }

  getReservationsByDate(date: Date): Reservation[] {
    return this.reservations().filter((r) => isSameDay(r.date, date));
  }

  getReservationsByUser(userId: string): Reservation[] {
    return this.reservations().filter((r) => r.userId === userId);
  }

  async getReservationById(id: string): Promise<Reservation | null> {
    try {
      const docRef = doc(this.firestore, 'reservations', id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
          date: data['date'] instanceof Timestamp ? data['date'].toDate() : new Date(data['date']),
          createdAt:
            data['createdAt'] instanceof Timestamp
              ? data['createdAt'].toDate()
              : new Date(data['createdAt']),
          updatedAt:
            data['updatedAt'] instanceof Timestamp
              ? data['updatedAt'].toDate()
              : new Date(data['updatedAt']),
        } as Reservation;
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  clearUserData(): void {
    this.reservations.set([]);
  }
}
