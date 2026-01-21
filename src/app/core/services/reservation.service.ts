import { Injectable, signal, inject, effect } from '@angular/core';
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
import { addMinutes, format, isSameDay, parseISO, startOfDay, addDays } from 'date-fns';
import { fr } from 'date-fns/locale';

@Injectable({
  providedIn: 'root',
})
export class ReservationService {
  private authService = inject(AuthService);

  // Signals pour la gestion d'état
  reservations = signal<Reservation[]>([]);
  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);

  // Données mockées pour la démonstration - stockées par utilisateur
  private getStorageKey(): string {
    return 'reservations_data';
  }

  private getUserStorageKey(): string {
    const currentUser = this.authService.currentUser();
    return `user_reservations_${currentUser?.id || 'anonymous'}`;
  }

  private loadMockReservations(): Reservation[] {
    // Charger les réservations depuis le localStorage
    const stored = localStorage.getItem(this.getStorageKey());
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        return parsed.map((r: any) => ({
          ...r,
          date: new Date(r.date),
          createdAt: new Date(r.createdAt),
          updatedAt: new Date(r.updatedAt),
        }));
      } catch (error) {
        console.error('Erreur lors du chargement des réservations:', error);
      }
    }

    // Données par défaut si rien en localStorage
    const defaultReservations: Reservation[] = [
      {
        id: '1',
        userId: 'client-1', // ID du client de test
        restaurantId: '1',
        customerName: 'Client Test',
        customerEmail: 'client@test.com',
        customerPhone: '06 12 34 56 78',
        date: new Date(),
        time: '19:00',
        duration: 120,
        numberOfGuests: 4,
        status: 'confirmed',
        specialRequests: 'Table près de la fenêtre',
        tableNumber: 5,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '2',
        userId: 'admin-1', // ID de l'admin de test
        restaurantId: '1',
        customerName: 'Admin Restaurant',
        customerEmail: 'admin@test.com',
        customerPhone: '06 98 76 54 32',
        date: addDays(new Date(), 1),
        time: '20:30',
        duration: 90,
        numberOfGuests: 2,
        status: 'pending',
        specialRequests: 'Réservation test admin',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '3',
        userId: 'client-1',
        restaurantId: '1',
        customerName: 'Client Test',
        customerEmail: 'client@test.com',
        customerPhone: '06 12 34 56 78',
        date: addDays(new Date(), 2),
        time: '18:30',
        duration: 120,
        numberOfGuests: 6,
        status: 'pending',
        specialRequests: 'Anniversaire',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    // Sauvegarder les données par défaut
    this.saveMockReservations(defaultReservations);
    return defaultReservations;
  }

  private saveMockReservations(reservations: Reservation[]): void {
    localStorage.setItem(this.getStorageKey(), JSON.stringify(reservations));
  }

  private get mockReservations(): Reservation[] {
    return this.loadMockReservations();
  }

  private set mockReservations(reservations: Reservation[]) {
    this.saveMockReservations(reservations);
  }

  constructor(private restaurantService: RestaurantService) {
    // Charger les réservations au démarrage
    this.loadReservations();
  }

  async loadReservations(): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      // Simulation d'un appel API
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Charger toutes les réservations
      const allReservations = this.mockReservations;

      // Filtrer selon le rôle de l'utilisateur
      const currentUser = this.authService.currentUser();
      let filteredReservations: Reservation[] = [];

      if (currentUser) {
        if (currentUser.role === 'admin') {
          // L'admin voit toutes les réservations
          filteredReservations = allReservations;
        } else {
          // Le client ne voit que ses propres réservations
          filteredReservations = allReservations.filter((r) => r.userId === currentUser.id);
        }
      }

      this.reservations.set(filteredReservations);
    } catch (error) {
      console.error('Erreur lors du chargement des réservations:', error);
      this.error.set('Erreur lors du chargement des réservations');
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
      // Vérifier la disponibilité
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

      // Simulation d'un appel API
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const newReservation: Reservation = {
        id: Date.now().toString(),
        userId: this.authService.currentUser()?.id || 'anonymous-user',
        ...reservationData,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Ajouter à toutes les réservations et sauvegarder
      const allReservations = this.mockReservations;
      allReservations.push(newReservation);
      this.mockReservations = allReservations;

      await this.loadReservations();

      // Simuler l'envoi de confirmation
      this.sendConfirmationNotification(newReservation);

      return { success: true, id: newReservation.id };
    } catch (error) {
      console.error('Erreur lors de la création de la réservation:', error);
      this.error.set('Erreur lors de la création de la réservation');
      return { success: false, error: 'Erreur technique lors de la création de la réservation' };
    } finally {
      this.isLoading.set(false);
    }
  }

  async updateReservationStatus(
    reservationId: string,
    status: 'pending' | 'confirmed' | 'cancelled',
  ): Promise<{ success: boolean; error?: string }> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      // Simulation d'un appel API
      await new Promise((resolve) => setTimeout(resolve, 500));

      const allReservations = this.mockReservations;
      const reservationIndex = allReservations.findIndex((r) => r.id === reservationId);
      if (reservationIndex === -1) {
        return { success: false, error: 'Réservation non trouvée' };
      }

      allReservations[reservationIndex] = {
        ...allReservations[reservationIndex],
        status,
        updatedAt: new Date(),
      };

      this.mockReservations = allReservations;
      await this.loadReservations();
      return { success: true };
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      this.error.set('Erreur lors de la mise à jour du statut');
      return { success: false, error: 'Erreur technique lors de la mise à jour' };
    } finally {
      this.isLoading.set(false);
    }
  }

  async updateReservation(id: string, reservationData: UpdateReservationRequest): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      // Simulation d'un appel API
      await new Promise((resolve) => setTimeout(resolve, 800));

      const index = this.mockReservations.findIndex((r) => r.id === id);
      if (index !== -1) {
        this.mockReservations[index] = {
          ...this.mockReservations[index],
          ...reservationData,
          updatedAt: new Date(),
        };
      }

      await this.loadReservations();
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la réservation:', error);
      this.error.set('Erreur lors de la mise à jour de la réservation');
      throw error;
    } finally {
      this.isLoading.set(false);
    }
  }

  async cancelReservation(id: string): Promise<void> {
    await this.updateReservation(id, { status: 'cancelled' });
  }

  async confirmReservation(id: string): Promise<void> {
    await this.updateReservation(id, { status: 'confirmed' });
  }

  async checkAvailability(check: AvailabilityCheck): Promise<boolean> {
    try {
      const restaurant = await this.restaurantService.getRestaurantById(check.restaurantId);
      if (!restaurant || !restaurant.isActive) {
        return false;
      }

      // Vérifier que les horaires d'ouverture existent
      if (!restaurant.openingHours) {
        console.log("Horaires d'ouverture non définis pour le restaurant:", restaurant.name);
        return false;
      }

      // Vérifier les horaires d'ouverture
      // Convertir le jour de la semaine en anglais pour correspondre aux clés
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

      if (!openingHours) {
        console.log('Horaires non définis pour ce jour:', dayOfWeek);
        return false;
      }

      if (openingHours.closed) {
        return false;
      }

      // Vérifier si l'heure est dans les créneaux d'ouverture
      const requestTime = parseISO(`2000-01-01T${check.time}:00`);
      const openTime = parseISO(`2000-01-01T${openingHours.open}:00`);
      const closeTime = parseISO(`2000-01-01T${openingHours.close}:00`);
      const endTime = addMinutes(requestTime, check.duration);

      if (requestTime < openTime || endTime > closeTime) {
        return false;
      }

      // Vérifier les conflits avec les réservations existantes
      const existingReservations = this.reservations().filter(
        (r) =>
          r.restaurantId === check.restaurantId &&
          isSameDay(r.date, check.date) &&
          r.status !== 'cancelled',
      );

      const requestStart = parseISO(`2000-01-01T${check.time}:00`);
      const requestEnd = addMinutes(requestStart, check.duration);

      for (const reservation of existingReservations) {
        const resStart = parseISO(`2000-01-01T${reservation.time}:00`);
        const resEnd = addMinutes(resStart, reservation.duration);

        // Vérifier le chevauchement
        if (requestStart < resEnd && requestEnd > resStart) {
          return false;
        }
      }

      // Vérifier la capacité
      const totalGuests = existingReservations
        .filter((r) => r.time === check.time)
        .reduce((sum, r) => sum + r.numberOfGuests, 0);

      return totalGuests + check.numberOfGuests <= restaurant.capacity;
    } catch (error) {
      console.error('Erreur lors de la vérification de disponibilité:', error);
      return false;
    }
  }

  async getAvailableTimeSlots(restaurantId: string, date: Date): Promise<TimeSlot[]> {
    const restaurant = await this.restaurantService.getRestaurantById(restaurantId);
    if (!restaurant || !restaurant.isActive) {
      console.log('Restaurant non trouvé ou inactif:', restaurantId);
      return [];
    }

    // Vérifier que les horaires d'ouverture existent
    if (!restaurant.openingHours) {
      console.log("Horaires d'ouverture non définis pour le restaurant:", restaurant.name);
      return [];
    }

    // Convertir le jour de la semaine en anglais pour correspondre aux clés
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
    console.log('Jour de la semaine (FR):', dayOfWeekFr, '-> (EN):', dayOfWeek);

    const openingHours = restaurant.openingHours[dayOfWeek as keyof typeof restaurant.openingHours];

    if (!openingHours) {
      console.log('Horaires non définis pour ce jour:', dayOfWeek);
      return [];
    }

    if (openingHours.closed) {
      console.log('Restaurant fermé ce jour:', dayOfWeek);
      return [];
    }

    const slots: TimeSlot[] = [];
    const openTime = parseISO(`2000-01-01T${openingHours.open}:00`);
    const closeTime = parseISO(`2000-01-01T${openingHours.close}:00`);

    // Générer des créneaux de 30 minutes
    let currentTime = openTime;
    while (currentTime < closeTime) {
      const timeString = format(currentTime, 'HH:mm');

      // Calculer la disponibilité pour ce créneau
      const reservationsAtTime = this.reservations().filter(
        (r) =>
          r.restaurantId === restaurantId &&
          isSameDay(r.date, date) &&
          r.time === timeString &&
          r.status !== 'cancelled',
      );

      const reservedGuests = reservationsAtTime.reduce((sum, r) => sum + r.numberOfGuests, 0);
      const availableCapacity = restaurant.capacity - reservedGuests;

      slots.push({
        time: timeString,
        available: availableCapacity > 0,
        capacity: availableCapacity,
        reservedTables: reservationsAtTime.length,
      });

      currentTime = addMinutes(currentTime, 30);
    }

    return slots;
  }

  async getDayAvailability(
    restaurantId: string,
    startDate: Date,
    days: number = 7,
  ): Promise<DayAvailability[]> {
    const availability: DayAvailability[] = [];

    for (let i = 0; i < days; i++) {
      const date = addDays(startDate, i);
      const timeSlots = await this.getAvailableTimeSlots(restaurantId, date);

      availability.push({
        date,
        timeSlots,
      });
    }

    return availability;
  }

  getReservationsByRestaurant(restaurantId: string): Reservation[] {
    // Pour l'admin, retourner toutes les réservations du restaurant
    // Pour le client, retourner seulement ses réservations du restaurant
    const currentUser = this.authService.currentUser();
    const allReservations = this.mockReservations;

    if (currentUser?.role === 'admin') {
      return allReservations.filter((r) => r.restaurantId === restaurantId);
    } else {
      return allReservations.filter(
        (r) => r.restaurantId === restaurantId && r.userId === currentUser?.id,
      );
    }
  }

  getReservationsByDate(date: Date): Reservation[] {
    return this.reservations().filter((r) => isSameDay(r.date, date));
  }

  getReservationsByUser(userId: string): Reservation[] {
    const allReservations = this.mockReservations;
    return allReservations.filter((r) => r.userId === userId);
  }

  // Méthode appelée lors de la déconnexion pour nettoyer les données
  clearUserData(): void {
    this.reservations.set([]);
  }

  // Méthode pour réinitialiser toutes les données (utile pour les tests)
  resetAllData(): void {
    localStorage.removeItem(this.getStorageKey());
    this.reservations.set([]);
  }

  private sendConfirmationNotification(reservation: Reservation): void {
    // Simulation d'envoi de notification
    console.log('📧 Confirmation envoyée:', {
      to: reservation.customerEmail,
      subject: 'Confirmation de réservation',
      message: `Votre réservation pour ${reservation.numberOfGuests} personnes le ${format(reservation.date, 'dd/MM/yyyy', { locale: fr })} à ${reservation.time} est confirmée.`,
    });

    // Ici on pourrait intégrer EmailJS pour un vrai envoi d'email
  }
}
