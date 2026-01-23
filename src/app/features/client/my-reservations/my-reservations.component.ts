import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { ReservationService } from '../../../core/services/reservation.service';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { Reservation } from '../../../core/models/reservation.model';
import { Restaurant } from '../../../core/models/restaurant.model';

@Component({
  selector: 'app-my-reservations',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatTabsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './my-reservations.component.html',
  styleUrls: ['./my-reservations.component.css'],
})
export class MyReservationsComponent implements OnInit {
  successMessage = signal<string>('');
  isCancelling = signal<boolean>(false);
  restaurants = signal<Restaurant[]>([]);

  constructor(
    private route: ActivatedRoute,
    private reservationService: ReservationService,
    private restaurantService: RestaurantService,
  ) {}

  get isLoading() {
    return this.reservationService.isLoading;
  }

  get userReservations() {
    return this.reservationService.reservations;
  }

  // Computed signals for filtering
  upcomingReservations = computed(() => {
    const all = this.userReservations();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return all
      .filter((res) => {
        const resDate = new Date(res.date);
        return resDate >= today && res.status !== 'cancelled'; // Keep cancelled in history? Or separate? Let's put cancelled in history generally unless future cancelled?
        // Plan said: Upcoming vs History.
        // Let's say Upcoming is (Date >= Today) AND (Status != Cancelled).
        // History is (Date < Today) OR (Status == Cancelled).
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  });

  pastReservations = computed(() => {
    const all = this.userReservations();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return all
      .filter((res) => {
        const resDate = new Date(res.date);
        return resDate < today || res.status === 'cancelled';
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // Descending for history
  });

  async ngOnInit() {
    const success = this.route.snapshot.queryParamMap.get('success');
    if (success) {
      this.successMessage.set(success);
      setTimeout(() => this.successMessage.set(''), 5000);
    }

    await this.loadData();
  }

  private async loadData() {
    try {
      await Promise.all([this.reservationService.loadReservations(), this.loadRestaurants()]);
    } catch (error) {
    }
  }

  private async loadRestaurants() {
    try {
      await this.restaurantService.loadRestaurants();
      this.restaurants.set(this.restaurantService.restaurants());
    } catch (error) {
    }
  }

  getRestaurantName(restaurantId: string): string {
    const restaurant = this.restaurants().find((r) => r.id === restaurantId);
    return restaurant?.name || 'Restaurant inconnu';
  }

  getRestaurantAddress(restaurantId: string): string {
    const restaurant = this.restaurants().find((r) => r.id === restaurantId);
    return restaurant?.address || '';
  }

  getRestaurantImage(restaurantId: string): string {
    const restaurant = this.restaurants().find((r) => r.id === restaurantId);
    return restaurant?.imageUrl || '';
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'pending':
        return 'En attente';
      case 'confirmed':
        return 'Confirmée';
      case 'cancelled':
        return 'Annulée';
      default:
        return status;
    }
  }

  getReservationClass(status: string): string {
    return `status-${status}`;
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  canCancelReservation(reservation: Reservation): boolean {
    if (reservation.status === 'cancelled') return false;
    const reservationDate = new Date(reservation.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return reservationDate >= today;
  }

  async cancelReservation(reservationId: string) {
    if (confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) {
      this.isCancelling.set(true);
      try {
        await this.reservationService.cancelReservation(reservationId);
        this.successMessage.set('Réservation annulée avec succès');
        setTimeout(() => this.successMessage.set(''), 5000);
      } catch (error) {
        alert("Erreur lors de l'annulation de la réservation");
      } finally {
        this.isCancelling.set(false);
      }
    }
  }
}
