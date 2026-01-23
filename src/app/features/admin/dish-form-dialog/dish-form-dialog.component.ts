import { Component, Inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { Dish } from '../../../core/models/dish.model';

interface DialogData {
  mode: 'create' | 'edit';
  dish?: Dish;
}

@Component({
  selector: 'app-dish-form-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatCheckboxModule,
    MatIconModule,
    MatSlideToggleModule,
  ],
  templateUrl: './dish-form-dialog.component.html',
  styleUrl: './dish-form-dialog.component.css',
})
export class DishFormDialogComponent implements OnInit {
  dishForm: FormGroup;
  isLoading = signal(false);

  categories = ['Plats Maliens', 'Grillades', 'Fast Food', 'Boissons', 'Desserts'];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<DishFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
  ) {
    this.dishForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      price: [1000, [Validators.required, Validators.min(0)]],
      category: ['', [Validators.required]],
      imageUrl: [''],
      isVegetarian: [false],
      isSpicy: [false],
    });
  }

  ngOnInit(): void {
    if (this.data.mode === 'edit' && this.data.dish) {
      this.populateForm(this.data.dish);
    }
  }

  private populateForm(dish: Dish): void {
    this.dishForm.patchValue({
      name: dish.name,
      description: dish.description,
      price: dish.price,
      category: dish.category,
      imageUrl: dish.imageUrl || '',
      isVegetarian: dish.isVegetarian || false,
      isSpicy: dish.isSpicy || false,
    });
  }

  onSave(): void {
    if (this.dishForm.valid) {
      const formValue = this.dishForm.value;
      this.dialogRef.close(formValue);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
