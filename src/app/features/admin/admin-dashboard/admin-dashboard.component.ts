import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { AuthService } from '../../../core/services/auth.service';
import { Restaurant } from '../../../core/models/restaurant.model';
import { Reservation } from '../../../core/models/reservation.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css',
})
export class AdminDashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private restaurantService = inject(RestaurantService);
  private reservationService = inject(ReservationService);
  private router = inject(Router);

  // Signals
  isLoading = signal(true);
  restaurants = signal<Restaurant[]>([]);
  reservations = signal<Reservation[]>([]);

  // Computed signals
  currentUser = computed(() => this.authService.currentUser());
  totalRestaurants = computed(() => this.restaurants().length);
  activeRestaurants = computed(() => this.restaurants().filter((r) => r.isActive).length);
  totalReservations = computed(() => this.reservations().length);
  pendingReservations = computed(
    () => this.reservations().filter((r) => r.status === 'pending').length,
  );
  recentReservations = computed(() =>
    this.reservations()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5),
  );

  async ngOnInit() {
    await this.loadDashboardData();
  }

  private async loadDashboardData() {
    try {
      this.isLoading.set(true);

      await Promise.all([
        this.restaurantService.loadRestaurants(),
        this.reservationService.loadReservations(),
      ]);

      this.restaurants.set(this.restaurantService.restaurants());
      this.reservations.set(this.reservationService.reservations());
    } catch (error) {
    } finally {
      this.isLoading.set(false);
    }
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      pending: 'En attente',
      confirmed: 'Confirmée',
      cancelled: 'Annulée',
    };
    return labels[status] || status;
  }

  formatReservationDate(date: Date): string {
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  async getRestaurantName(restaurantId: string): Promise<string> {
    const restaurant = await this.restaurantService.getRestaurantById(restaurantId);
    return restaurant?.name || 'Restaurant inconnu';
  }
}
