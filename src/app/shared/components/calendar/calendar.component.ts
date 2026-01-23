import { Component, Input, Output, EventEmitter, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  isToday,
  isBefore,
  startOfDay,
} from 'date-fns';
import { fr } from 'date-fns/locale';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.css'],
})
export class CalendarComponent {
  @Input() selectedDate: Date | null = null;
  @Input() availableDates: Date[] = [];
  @Input() reservationDates: Date[] = [];
  @Input() minDate: Date = new Date();

  @Output() dateSelected = new EventEmitter<Date>();

  currentMonth = signal(new Date());

  weekdays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  monthYear = computed(() => {
    return format(this.currentMonth(), 'MMMM yyyy', { locale: fr });
  });

  calendarDays = computed(() => {
    const month = this.currentMonth();
    const monthStart = startOfMonth(month);
    const monthEnd = endOfMonth(month);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

    return days.map((date) => ({
      date,
      dayNumber: format(date, 'd'),
      isCurrentMonth: isSameMonth(date, month),
      isToday: isToday(date),
      isSelected: this.selectedDate ? isSameDay(date, this.selectedDate) : false,
      isAvailable: this.availableDates.some((availableDate) => isSameDay(date, availableDate)),
      hasReservations: this.reservationDates.some((resDate) => isSameDay(date, resDate)),
      isPast: isBefore(date, startOfDay(new Date())),
    }));
  });

  previousMonth(): void {
    this.currentMonth.set(subMonths(this.currentMonth(), 1));
  }

  nextMonth(): void {
    this.currentMonth.set(addMonths(this.currentMonth(), 1));
  }

  selectDate(date: Date): void {
    if (!isBefore(date, startOfDay(new Date()))) {
      this.dateSelected.emit(date);
    }
  }
}
