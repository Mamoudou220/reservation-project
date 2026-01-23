import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RestaurantService } from '../../core/services/restaurant.service';
import { AuthService } from '../../core/services/auth.service';
import { Restaurant } from '../../core/models/restaurant.model';

import { HomeMenuComponent } from './home-menu/home-menu.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    HomeMenuComponent,
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent implements OnInit {
  restaurant = signal<Restaurant | null>(null);

  constructor(
    private restaurantService: RestaurantService,
    private authService: AuthService,
    private router: Router,
  ) {}

  async ngOnInit() {
    await this.loadRestaurant();
  }

  private async loadRestaurant() {
    try {
      const restaurants = this.restaurantService.restaurants();
      const mainRestaurant = restaurants.find((r) => r.isActive) || restaurants[0];

      if (mainRestaurant) {
        this.restaurant.set(mainRestaurant);
      }
    } catch (error) {
    }
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  makeReservation() {
    if (this.isAuthenticated()) {
      this.router.navigate(['/client/booking']);
    } else {
      this.router.navigate(['/auth/login'], {
        queryParams: { returnUrl: '/client/booking' },
      });
    }
  }

  scrollToRestaurant() {
    const element = document.querySelector('.restaurant-info');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
