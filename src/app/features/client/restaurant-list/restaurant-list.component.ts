import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { Restaurant } from '../../../core/models/restaurant.model';

@Component({
  selector: 'app-restaurant-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './restaurant-list.component.html',
  styleUrls: ['./restaurant-list.component.css'],
})
export class RestaurantListComponent implements OnInit {
  restaurants = signal<Restaurant[]>([]);

  constructor(
    private restaurantService: RestaurantService,
    private router: Router,
  ) {}

  get isLoading() {
    return this.restaurantService.isLoading;
  }

  async ngOnInit() {
    await this.loadRestaurants();
  }

  private async loadRestaurants() {
    try {
      // Charger tous les restaurants et filtrer les actifs
      await this.restaurantService.loadRestaurants();
      this.restaurants.set(this.restaurantService.restaurants().filter((r) => r.isActive));
    } catch (error) {
    }
  }

  viewRestaurant(restaurantId: string) {
    this.router.navigate(['/client/restaurants', restaurantId]);
  }

  bookRestaurant(restaurantId: string, event: Event) {
    event.stopPropagation(); // Empêcher la navigation vers les détails
    this.router.navigate(['/client/restaurants', restaurantId, 'book']);
  }
}
