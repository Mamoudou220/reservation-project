import { Component, Inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';

import { Restaurant, CreateRestaurantRequest } from '../../../core/models/restaurant.model';

interface DialogData {
  mode: 'create' | 'edit';
  restaurant?: Restaurant;
}

@Component({
  selector: 'app-restaurant-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatTabsModule,
    MatTabsModule,
    MatCheckboxModule,
    MatIconModule,
  ],
  templateUrl: './restaurant-form-dialog.component.html',
  styleUrls: ['./restaurant-form-dialog.component.css'],
})
export class RestaurantFormDialogComponent implements OnInit {
  restaurantForm: FormGroup;
  isLoading = signal(false);

  daysOfWeek = [
    { key: 'monday', label: 'Lundi' },
    { key: 'tuesday', label: 'Mardi' },
    { key: 'wednesday', label: 'Mercredi' },
    { key: 'thursday', label: 'Jeudi' },
    { key: 'friday', label: 'Vendredi' },
    { key: 'saturday', label: 'Samedi' },
    { key: 'sunday', label: 'Dimanche' },
  ];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<RestaurantFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
  ) {
    this.restaurantForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.data.mode === 'edit' && this.data.restaurant) {
      this.populateForm(this.data.restaurant);
    }
  }

  private createForm(): FormGroup {
    const openingHoursGroup: any = {};

    this.daysOfWeek.forEach((day) => {
      openingHoursGroup[day.key] = this.fb.group({
        open: ['09:00'],
        close: ['22:00'],
        closed: [false],
      });
    });

    return this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      address: ['', [Validators.required, Validators.minLength(5)]],
      phone: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      capacity: [1, [Validators.required, Validators.min(1)]],
      numberOfTables: [1, [Validators.required, Validators.min(1)]],
      imageUrl: [''],
      openingHours: this.fb.group(openingHoursGroup),
    });
  }

  private populateForm(restaurant: Restaurant): void {
    this.restaurantForm.patchValue({
      name: restaurant.name,
      address: restaurant.address,
      phone: restaurant.phone,
      email: restaurant.email,
      description: restaurant.description,
      capacity: restaurant.capacity,
      numberOfTables: restaurant.numberOfTables,
      imageUrl: restaurant.imageUrl || '',
      openingHours: restaurant.openingHours,
    });
  }

  onSave(): void {
    if (this.restaurantForm.valid) {
      const formValue = this.restaurantForm.value;
      this.dialogRef.close(formValue);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
