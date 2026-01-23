import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TimeSlot } from '../../../core/models/reservation.model';

@Component({
  selector: 'app-time-slot-picker',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './time-slot-picker.component.html',
  styleUrls: ['./time-slot-picker.component.css'],
})
export class TimeSlotPickerComponent implements OnChanges {
  @Input() timeSlots: TimeSlot[] = [];
  @Input() selectedTime: string | null = null;
  @Input() selectedDuration: number = 120; // 2 heures par défaut

  @Output() timeSelected = new EventEmitter<string>();
  @Output() durationSelected = new EventEmitter<number>();

  availableDurations = [
    { value: 60, label: '1h' },
    { value: 90, label: '1h30' },
    { value: 120, label: '2h' },
    { value: 150, label: '2h30' },
    { value: 180, label: '3h' },
  ];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['timeSlots'] && this.timeSlots.length > 0) {
      // Reset selection si les créneaux changent
      if (
        this.selectedTime &&
        !this.timeSlots.find((slot) => slot.time === this.selectedTime && slot.available)
      ) {
        this.selectedTime = null;
        this.timeSelected.emit('');
      }
    }
  }

  selectTime(time: string): void {
    this.timeSelected.emit(time);
  }

  selectDuration(duration: number): void {
    this.durationSelected.emit(duration);
  }
}
