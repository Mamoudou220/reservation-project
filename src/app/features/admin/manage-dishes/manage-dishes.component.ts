import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import { DishService } from '../../../core/services/dish.service';
import { Dish } from '../../../core/models/dish.model';
import { DishFormDialogComponent } from '../dish-form-dialog/dish-form-dialog.component';

@Component({
  selector: 'app-manage-dishes',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatChipsModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  templateUrl: './manage-dishes.component.html',
  styleUrl: './manage-dishes.component.css',
})
export class ManageDishesComponent implements OnInit {
  dishService = inject(DishService);
  dialog = inject(MatDialog);
  snackBar = inject(MatSnackBar);

  dishes = signal<Dish[]>([]);
  isLoading = signal<boolean>(true);
  selectedCategory = signal<string>('all');

  categories = [
    { id: 'all', label: 'Tout' },
    { id: 'Plats Maliens', label: 'Plats Maliens' },
    { id: 'Grillades', label: 'Grillades' },
    { id: 'Fast Food', label: 'Fast Food' },
    { id: 'Boissons', label: 'Boissons' },
    { id: 'Desserts', label: 'Desserts' },
  ];

  filteredDishes = computed(() => {
    const allDishes = this.dishes();
    const category = this.selectedCategory();

    if (category === 'all') {
      return allDishes;
    }
    return allDishes.filter((d) => d.category === category);
  });

  async ngOnInit(): Promise<void> {
    await this.loadDishes();
  }

  async loadDishes(): Promise<void> {
    this.isLoading.set(true);
    try {
      const data = await this.dishService.getAllDishes();
      this.dishes.set(data);
    } catch (error) {
      this.showError('Erreur lors du chargement des plats');
    } finally {
      this.isLoading.set(false);
    }
  }

  filterByCategory(categoryId: string): void {
    this.selectedCategory.set(categoryId);
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(DishFormDialogComponent, {
      width: '600px',
      data: { mode: 'create' },
    });

    dialogRef.afterClosed().subscribe(async (result) => {
      if (result) {
        await this.createDish(result);
      }
    });
  }

  openEditDialog(dish: Dish): void {
    const dialogRef = this.dialog.open(DishFormDialogComponent, {
      width: '600px',
      data: { mode: 'edit', dish },
    });

    dialogRef.afterClosed().subscribe(async (result) => {
      if (result) {
        await this.updateDish(dish.id!, result);
      }
    });
  }

  async createDish(dish: Partial<Dish>): Promise<void> {
    try {
      await this.dishService.addDish(dish);
      await this.loadDishes();
      this.showSuccess('Plat créé avec succès');
    } catch (error) {
      this.showError('Erreur lors de la création du plat');
    }
  }

  async updateDish(id: string, dish: Partial<Dish>): Promise<void> {
    try {
      await this.dishService.updateDish(id, dish);
      await this.loadDishes();
      this.showSuccess('Plat mis à jour avec succès');
    } catch (error) {
      this.showError('Erreur lors de la mise à jour du plat');
    }
  }

  async deleteDish(dish: Dish): Promise<void> {
    if (confirm(`Êtes-vous sûr de vouloir supprimer le plat "${dish.name}" ?`)) {
      try {
        await this.dishService.deleteDish(dish.id!);
        await this.loadDishes();
        this.showSuccess('Plat supprimé avec succès');
      } catch (error) {
        this.showError('Erreur lors de la suppression du plat');
      }
    }
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 3000,
      panelClass: ['success-snackbar'],
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 3000,
      panelClass: ['error-snackbar'],
    });
  }
}
