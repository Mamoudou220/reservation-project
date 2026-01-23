import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DishService } from '../../../core/services/dish.service';
import { Dish } from '../../../core/models/dish.model';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css'],
})
export class MenuComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private dishService = inject(DishService);

  category = signal<string>('');
  dishes = signal<Dish[]>([]);
  isLoading = signal<boolean>(true);

  async ngOnInit() {
    this.route.paramMap.subscribe(async (params) => {
      const categoryParam = params.get('category');
      if (categoryParam) {
        this.category.set(categoryParam);
        await this.loadDishes(categoryParam);
      }
    });
  }

  async loadDishes(category: string) {
    this.isLoading.set(true);
    try {
      const dishes = await this.dishService.getDishesByCategory(category);
      this.dishes.set(dishes);
    } catch (error) {
    } finally {
      this.isLoading.set(false);
    }
  }

  goBack() {
    window.history.back();
  }
}
