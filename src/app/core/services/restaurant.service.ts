import { Injectable, signal, inject } from '@angular/core';
import {
  Firestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  serverTimestamp,
  setDoc,
} from '@angular/fire/firestore';
import { Restaurant, CreateRestaurantRequest, TimeSlot } from '../models/restaurant.model';

@Injectable({
  providedIn: 'root',
})
export class RestaurantService {
  private firestore = inject(Firestore);
  private restaurantsCollection = collection(this.firestore, 'restaurants');

  private _restaurants = signal<Restaurant[]>([]);
  private _currentRestaurant = signal<Restaurant | null>(null);
  private _isLoading = signal<boolean>(false);
  private _error = signal<string | null>(null);

  // Signals publics en lecture seule
  restaurants = this._restaurants.asReadonly();
  currentRestaurant = this._currentRestaurant.asReadonly();
  isLoading = this._isLoading.asReadonly();
  error = this._error.asReadonly();

  // Computed pour les restaurants actifs
  activeRestaurants = signal<Restaurant[]>([]);

  constructor() {
    this.loadRestaurants();
  }

  async loadRestaurants(): Promise<void> {
    this._isLoading.set(true);
    this._error.set(null);

    try {
      const querySnapshot = await getDocs(this.restaurantsCollection);
      const restaurants: Restaurant[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        // Convert timestamp to Date
        const createdAt = data['createdAt']?.toDate?.() || new Date();
        const updatedAt = data['updatedAt']?.toDate?.() || new Date();

        restaurants.push({
          id: doc.id,
          ...data,
          createdAt,
          updatedAt,
        } as Restaurant);
      });

      this._restaurants.set(restaurants);
      this.activeRestaurants.set(restaurants.filter((r) => r.isActive));

      const mainRestaurant = restaurants.find((r) => r.isActive);
      if (mainRestaurant) {
        this._currentRestaurant.set(mainRestaurant);
      }
    } catch (error) {
      this._error.set('Erreur lors du chargement des restaurants');
    } finally {
      this._isLoading.set(false);
    }
  }

  async createRestaurant(restaurantData: CreateRestaurantRequest): Promise<string> {
    this._isLoading.set(true);
    this._error.set(null);

    try {
      const docRef = await addDoc(this.restaurantsCollection, {
        ...restaurantData,
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await this.loadRestaurants();
      return docRef.id;
    } catch (error) {
      this._error.set('Erreur lors de la création du restaurant');
      throw error;
    } finally {
      this._isLoading.set(false);
    }
  }

  async updateRestaurant(id: string, updates: Partial<Restaurant>): Promise<void> {
    this._isLoading.set(true);
    this._error.set(null);

    try {
      const restaurantRef = doc(this.firestore, 'restaurants', id);
      await updateDoc(restaurantRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
      await this.loadRestaurants();
    } catch (error) {
      this._error.set('Erreur lors de la mise à jour du restaurant');
      throw error;
    } finally {
      this._isLoading.set(false);
    }
  }

  async deleteRestaurant(id: string): Promise<void> {
    this._isLoading.set(true);
    this._error.set(null);

    try {
      await deleteDoc(doc(this.firestore, 'restaurants', id));
      await this.loadRestaurants();
    } catch (error) {
      this._error.set('Erreur lors de la suppression du restaurant');
      throw error;
    } finally {
      this._isLoading.set(false);
    }
  }

  async getRestaurantById(id: string): Promise<Restaurant | null> {
    try {
      const docRef = doc(this.firestore, 'restaurants', id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data,
          createdAt: data['createdAt']?.toDate?.() || new Date(),
          updatedAt: data['updatedAt']?.toDate?.() || new Date(),
        } as Restaurant;
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  generateTimeSlots(restaurant: Restaurant, date: Date): TimeSlot[] {
    const dayName = date
      .toLocaleDateString('en-US', {
        weekday: 'long',
      })
      .toLowerCase() as keyof Restaurant['openingHours'];
    const daySchedule = restaurant.openingHours[dayName];

    if (daySchedule.closed) {
      return [];
    }

    const slots: TimeSlot[] = [];
    const openTime = this.parseTime(daySchedule.open);
    const closeTime = this.parseTime(daySchedule.close);
    const slotDuration = restaurant.timeSlots.duration;
    const interval = restaurant.timeSlots.interval;

    let currentTime = openTime;

    while (currentTime + slotDuration <= closeTime) {
      const timeString = this.formatTime(currentTime);
      slots.push({
        time: timeString,
        available: true,
        reservedCount: 0,
        maxCapacity: restaurant.timeSlots.maxReservationsPerSlot,
      });

      currentTime += interval;
    }

    return slots;
  }

  private parseTime(timeString: string): number {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private formatTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  }

  isRestaurantOpen(restaurant: Restaurant, date: Date = new Date()): boolean {
    const dayName = date
      .toLocaleDateString('en-US', {
        weekday: 'long',
      })
      .toLowerCase() as keyof Restaurant['openingHours'];
    const daySchedule = restaurant.openingHours[dayName];

    if (daySchedule.closed) {
      return false;
    }

    const currentTime = date.getHours() * 60 + date.getMinutes();
    const openTime = this.parseTime(daySchedule.open);
    const closeTime = this.parseTime(daySchedule.close);

    return currentTime >= openTime && currentTime <= closeTime;
  }

  async toggleRestaurantStatus(id: string, isActive: boolean): Promise<void> {
    await this.updateRestaurant(id, { isActive });
  }
}
