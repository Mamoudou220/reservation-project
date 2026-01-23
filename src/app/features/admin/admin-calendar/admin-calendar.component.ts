import { Component, OnInit, signal, computed, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { Restaurant } from '../../../core/models/restaurant.model';
import { Reservation } from '../../../core/models/reservation.model';
import {
  startOfWeek,
  endOfWeek,
  addDays,
  addWeeks,
  format,
  isSameDay,
  startOfDay,
  addMinutes,
  parseISO,
} from 'date-fns';
import { fr } from 'date-fns/locale';

type ViewMode = 'day' | 'week';

@Component({
  selector: 'app-admin-calendar',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    FormsModule,
    MatTooltipModule,
  ],
  templateUrl: './admin-calendar.component.html',
  styleUrl: './admin-calendar.component.scss',
})
export class AdminCalendarComponent implements OnInit {
  private restaurantService = inject(RestaurantService);
  private reservationService = inject(ReservationService);

  // State Signals
  currentDate = signal<Date>(new Date());
  viewMode = signal<ViewMode>('day');
  selectedRestaurantId = signal<string | null>(null);

  restaurants = signal<Restaurant[]>([]);
  allReservations = signal<Reservation[]>([]);

  // Computed
  currentRestaurant = computed(() =>
    this.restaurants().find((r) => r.id === this.selectedRestaurantId()),
  );

  filteredReservations = computed(() => {
    const restaurantId = this.selectedRestaurantId();
    if (!restaurantId) return [];

    return this.allReservations().filter(
      (r) => r.restaurantId === restaurantId && r.status !== 'cancelled',
    );
  });

  // Calendar Grid Data
  timeSlots = computed(() => {
    // Generate slots from 10:00 to 23:00 (default range)
    // In a real app, could be dynamic based on opening hours
    const slots: string[] = [];
    let time = startOfDay(new Date());
    time = addMinutes(time, 10 * 60); // Start at 10:00

    // Until 23:00
    const endTime = addMinutes(startOfDay(new Date()), 23 * 60);

    while (time <= endTime) {
      slots.push(format(time, 'HH:mm'));
      time = addMinutes(time, 30);
    }
    return slots;
  });

  weekDays = computed(() => {
    const start = startOfWeek(this.currentDate(), { locale: fr, weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  });

  constructor() {
    // Effect to reload reservations when filters change?
    // Actually we load all and filter client-side for now as per ReservationService design
  }

  async ngOnInit() {
    await this.loadData();
  }

  async loadData() {
    await this.restaurantService.loadRestaurants();
    this.restaurants.set(this.restaurantService.restaurants());

    if (this.restaurants().length > 0 && !this.selectedRestaurantId()) {
      this.selectedRestaurantId.set(this.restaurants()[0].id!);
    }

    await this.reservationService.loadReservations();
    this.allReservations.set(this.reservationService.reservations());
  }

  // Actions
  setViewMode(mode: ViewMode) {
    this.viewMode.set(mode);
  }

  navigate(direction: 'prev' | 'next' | 'today') {
    if (direction === 'today') {
      this.currentDate.set(new Date());
      return;
    }

    const current = this.currentDate();
    const isNext = direction === 'next';
    const amount = isNext ? 1 : -1;

    if (this.viewMode() === 'day') {
      this.currentDate.set(addDays(current, amount));
    } else {
      this.currentDate.set(addWeeks(current, amount));
    }
  }

  // Helpers for Template
  getFormattedDate(): string {
    return format(this.currentDate(), 'EEEE d MMMM yyyy', { locale: fr });
  }

  getFormattedWeek(): string {
    const start = startOfWeek(this.currentDate(), { locale: fr, weekStartsOn: 1 });
    const end = endOfWeek(this.currentDate(), { locale: fr, weekStartsOn: 1 });
    return `${format(start, 'd MMM', { locale: fr })} - ${format(end, 'd MMM yyyy', { locale: fr })}`;
  }

  getDayReservations(date: Date, timeSlot?: string): Reservation[] {
    const dayRes = this.filteredReservations().filter((r) => isSameDay(r.date, date));

    if (timeSlot) {
      return dayRes.filter((r) => {
        // Simple approximate check: does reservation START around this slot?
        // Ideally we check overlap.
        // Logic: Res Start <= Slot Time < Res End
        // Simplified for MVP grid: match start time exactly or roughly
        return r.time === timeSlot;
      });
    }

    return dayRes;
  }
}
