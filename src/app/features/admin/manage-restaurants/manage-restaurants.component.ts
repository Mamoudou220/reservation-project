import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import { RestaurantService } from '../../../core/services/restaurant.service';
import { Restaurant, CreateRestaurantRequest } from '../../../core/models/restaurant.model';
import { RestaurantFormDialogComponent } from '../restaurant-form-dialog/restaurant-form-dialog.component';

@Component({
  selector: 'app-manage-restaurants',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSlideToggleModule,
    MatCardModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  templateUrl: './manage-restaurants.component.html',
  styleUrl: './manage-restaurants.component.css',
})
export class ManageRestaurantsComponent implements OnInit {
  restaurantService = inject(RestaurantService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  ngOnInit(): void {
    // Les restaurants sont déjà chargés dans le service
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(RestaurantFormDialogComponent, {
      width: '600px',
      data: { mode: 'create' },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.createRestaurant(result);
      }
    });
  }

  openEditDialog(restaurant: Restaurant): void {
    const dialogRef = this.dialog.open(RestaurantFormDialogComponent, {
      width: '600px',
      data: { mode: 'edit', restaurant },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.updateRestaurant(restaurant.id!, result);
      }
    });
  }

  async createRestaurant(restaurantData: CreateRestaurantRequest): Promise<void> {
    try {
      await this.restaurantService.createRestaurant(restaurantData);
      this.snackBar.open('Restaurant créé avec succès', 'Fermer', {
        duration: 3000,
        panelClass: ['success-snackbar'],
      });
    } catch (error) {
      this.snackBar.open('Erreur lors de la création du restaurant', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar'],
      });
    }
  }

  async updateRestaurant(id: string, restaurantData: Partial<Restaurant>): Promise<void> {
    try {
      await this.restaurantService.updateRestaurant(id, restaurantData);
      this.snackBar.open('Restaurant mis à jour avec succès', 'Fermer', {
        duration: 3000,
        panelClass: ['success-snackbar'],
      });
    } catch (error) {
      this.snackBar.open('Erreur lors de la mise à jour du restaurant', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar'],
      });
    }
  }

  async toggleRestaurantStatus(id: string, isActive: boolean): Promise<void> {
    try {
      await this.restaurantService.toggleRestaurantStatus(id, isActive);
      const message = isActive ? 'Restaurant activé' : 'Restaurant désactivé';
      this.snackBar.open(message, 'Fermer', {
        duration: 2000,
      });
    } catch (error) {
      this.snackBar.open('Erreur lors du changement de statut', 'Fermer', {
        duration: 3000,
        panelClass: ['error-snackbar'],
      });
    }
  }

  onToggleChange(id: string, event: any): void {
    this.toggleRestaurantStatus(id, event.checked);
  }

  async deleteRestaurant(restaurant: Restaurant): Promise<void> {
    if (confirm(`Êtes-vous sûr de vouloir supprimer le restaurant "${restaurant.name}" ?`)) {
      try {
        await this.restaurantService.deleteRestaurant(restaurant.id!);
        this.snackBar.open('Restaurant supprimé avec succès', 'Fermer', {
          duration: 3000,
          panelClass: ['success-snackbar'],
        });
      } catch (error) {
        this.snackBar.open('Erreur lors de la suppression du restaurant', 'Fermer', {
          duration: 3000,
          panelClass: ['error-snackbar'],
        });
      }
    }
  }
}
