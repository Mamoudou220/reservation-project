import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { RestaurantService } from '../../../core/services/restaurant.service';
import { Restaurant } from '../../../core/models/restaurant.model';

@Component({
  selector: 'app-restaurant-details',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './restaurant-details.component.html',
  styleUrls: ['./restaurant-details.component.css'],
})
export class RestaurantDetailsComponent implements OnInit {
  restaurant = signal<Restaurant | null>(null);
  private restaurantId: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private restaurantService: RestaurantService,
  ) {}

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

  getDaysOfWeek() {
    const restaurant = this.restaurant();
    if (!restaurant) return [];

    return [
      { label: 'Lundi', schedule: restaurant.openingHours.monday },
      { label: 'Mardi', schedule: restaurant.openingHours.tuesday },
      { label: 'Mercredi', schedule: restaurant.openingHours.wednesday },
      { label: 'Jeudi', schedule: restaurant.openingHours.thursday },
      { label: 'Vendredi', schedule: restaurant.openingHours.friday },
      { label: 'Samedi', schedule: restaurant.openingHours.saturday },
      { label: 'Dimanche', schedule: restaurant.openingHours.sunday },
    ];
  }

  goBack() {
    this.router.navigate(['/client']);
  }

  makeReservation() {
    this.router.navigate(['/client/reservation', this.restaurantId]);
  }
}
