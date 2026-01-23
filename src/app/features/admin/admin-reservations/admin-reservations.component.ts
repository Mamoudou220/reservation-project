import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ReservationService } from '../../../core/services/reservation.service';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { AuthService } from '../../../core/services/auth.service';
import { Reservation } from '../../../core/models/reservation.model';
import { Restaurant } from '../../../core/models/restaurant.model';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

@Component({
  selector: 'app-admin-reservations',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatChipsModule,
    MatSelectModule,
    MatFormFieldModule,
    MatTooltipModule,
  ],
  templateUrl: './admin-reservations.component.html',
  styleUrl: './admin-reservations.component.css',
})
export class AdminReservationsComponent implements OnInit {
  reservations = signal<Reservation[]>([]);
  selectedStatus = '';
  filterStatus = signal('');
  displayedColumns: string[] = ['customer', 'datetime', 'guests', 'status', 'actions'];

  // Computed signals
  filteredReservations = computed(() => {
    const reservations = this.reservations();
    const status = this.filterStatus();
    if (!status) {
      return reservations;
    }
    return reservations.filter((r) => r.status === status);
  });

  totalReservations = computed(() => this.reservations().length);
  pendingReservations = computed(
    () => this.reservations().filter((r) => r.status === 'pending').length,
  );
  confirmedReservations = computed(
    () => this.reservations().filter((r) => r.status === 'confirmed').length,
  );

  constructor(
    private reservationService: ReservationService,
    private restaurantService: RestaurantService,
    private authService: AuthService,
  ) {}

  get isLoading() {
    return this.reservationService.isLoading;
  }

  async ngOnInit(): Promise<void> {
    await this.loadReservations();
  }

  private async loadReservations(): Promise<void> {
    await this.reservationService.loadReservations();
    this.reservations.set(this.reservationService.reservations());
  }

  onStatusFilterChange(): void {
    this.filterStatus.set(this.selectedStatus);
  }

  async confirmReservation(reservationId: string): Promise<void> {
    try {
      await this.reservationService.updateReservationStatus(reservationId, 'confirmed');
      await this.loadReservations();
    } catch (error) {
    }
  }

  async cancelReservation(reservationId: string): Promise<void> {
    if (confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) {
      try {
        await this.reservationService.updateReservationStatus(reservationId, 'cancelled');
        await this.loadReservations();
      } catch (error) {
      }
    }
  }

  viewDetails(reservation: Reservation): void {
    // TODO: Implémenter la vue détaillée
  }

  formatDate(date: Date): string {
    return format(date, 'dd MMMM yyyy', { locale: fr });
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
}
