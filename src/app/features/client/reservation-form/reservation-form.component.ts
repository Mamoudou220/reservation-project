import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { AuthService } from '../../../core/services/auth.service';
import { Restaurant } from '../../../core/models/restaurant.model';

@Component({
  selector: 'app-reservation-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reservation-form.component.html',
  styleUrls: ['./reservation-form.component.css'],
})
export class ReservationFormComponent implements OnInit {
  reservationForm: FormGroup;
  restaurant = signal<Restaurant | null>(null);
  availableTimeSlots = signal<string[]>([]);
  availabilityMessage = signal<string>('');
  isAvailable = signal<boolean>(true);
  isSubmitting = signal<boolean>(false);
  errorMessage = signal<string>('');

  private restaurantId: string = '';
  minDate: string = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private restaurantService: RestaurantService,
    private reservationService: ReservationService,
    private authService: AuthService,
  ) {
    // Pré-remplir avec les données de l'utilisateur connecté
    const currentUser = this.authService.currentUser();
    const defaultName = currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : '';
    const defaultEmail = currentUser?.email || '';

    this.reservationForm = this.fb.group({
      date: ['', [Validators.required]],
      time: ['', [Validators.required]],
      numberOfGuests: ['', [Validators.required]],
      customerName: [defaultName, [Validators.required, Validators.minLength(2)]],
      customerEmail: [defaultEmail, [Validators.required, Validators.email]],
      customerPhone: ['', [Validators.required]],
      specialRequests: [''],
    });

    // Définir la date minimale (aujourd'hui)
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];
  }

  get isLoading() {
    return this.restaurantService.isLoading;
  }

  async ngOnInit() {
    this.restaurantId = this.route.snapshot.paramMap.get('id') || '';
    if (this.restaurantId) {
      await this.loadRestaurant();
    }
  }

  private async loadRestaurant() {
    try {
      const restaurant = await this.restaurantService.getRestaurantById(this.restaurantId);
      this.restaurant.set(restaurant || null);
    } catch (error) {
    }
  }

  async onDateChange() {
    const dateValue = this.reservationForm.get('date')?.value;
    if (dateValue && this.restaurantId) {
      const selectedDate = new Date(dateValue);
      const timeSlots = await this.reservationService.getAvailableTimeSlots(
        this.restaurantId,
        selectedDate,
      );

      // Extraire seulement les heures des créneaux disponibles
      const availableTimes = timeSlots.filter((slot) => slot.available).map((slot) => slot.time);

      this.availableTimeSlots.set(availableTimes);

      // Réinitialiser l'heure sélectionnée
      this.reservationForm.patchValue({ time: '' });
      this.checkAvailability();
    }
  }

  async checkAvailability() {
    const formValue = this.reservationForm.value;

    if (formValue.date && formValue.time && formValue.numberOfGuests && this.restaurantId) {
      try {
        const isAvailable = await this.reservationService.checkAvailability({
          restaurantId: this.restaurantId,
          date: new Date(formValue.date),
          time: formValue.time,
          duration: 120, // Durée par défaut de 2 heures
          numberOfGuests: parseInt(formValue.numberOfGuests),
        });

        this.isAvailable.set(isAvailable);

        if (isAvailable) {
          this.availabilityMessage.set('✓ Créneau disponible');
        } else {
          this.availabilityMessage.set('✗ Créneau non disponible pour ce nombre de personnes');
        }
      } catch (error) {
        this.isAvailable.set(false);
        this.availabilityMessage.set('Erreur lors de la vérification de disponibilité');
      }
    } else {
      this.availabilityMessage.set('');
      this.isAvailable.set(true);
    }
  }

  getGuestOptions(): number[] {
    const maxCapacity = this.restaurant()?.capacity || 10;
    const maxGuests = Math.min(maxCapacity, 12); // Limiter à 12 pour l'interface
    return Array.from({ length: maxGuests }, (_, i) => i + 1);
  }

  async onSubmit() {
    if (this.reservationForm.valid && this.isAvailable()) {
      this.isSubmitting.set(true);
      this.errorMessage.set('');

      try {
        const formValue = this.reservationForm.value;

        await this.reservationService.createReservation({
          restaurantId: this.restaurantId,
          customerName: formValue.customerName || 'Client',
          customerEmail: formValue.customerEmail || 'client@example.com',
          customerPhone: formValue.customerPhone || '0123456789',
          date: new Date(formValue.date),
          time: formValue.time,
          duration: 120, // Durée par défaut de 2 heures
          numberOfGuests: parseInt(formValue.numberOfGuests),
          specialRequests: formValue.specialRequests || undefined,
        });

        // Rediriger vers la liste des réservations avec un message de succès
        this.router.navigate(['/client/reservations'], {
          queryParams: { success: 'Réservation créée avec succès' },
        });
      } catch (error: any) {
        this.errorMessage.set(error.message || 'Erreur lors de la création de la réservation');
      } finally {
        this.isSubmitting.set(false);
      }
    }
  }

  goBack() {
    this.router.navigate(['/client/restaurant', this.restaurantId]);
  }
}
