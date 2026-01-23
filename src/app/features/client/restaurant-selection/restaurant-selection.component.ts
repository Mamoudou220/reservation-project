import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RestaurantService } from '../../../core/services/restaurant.service';

@Component({
  selector: 'app-restaurant-selection',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './restaurant-selection.component.html',
  styleUrls: ['./restaurant-selection.component.css'],
})
export class RestaurantSelectionComponent {
  private restaurantService = inject(RestaurantService);

  activeRestaurants = this.restaurantService.activeRestaurants;
  isLoading = this.restaurantService.isLoading;
}
