import { Component, OnInit, inject, signal } from '@angular/core';
import { DishService } from '../../../core/services/dish.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

interface MenuCategory {
  name: string;
  description: string;
  image: string;
}

@Component({
  selector: 'app-home-menu',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatCardModule],
  templateUrl: './home-menu.component.html',
  styleUrls: ['./home-menu.component.css'],
})
export class HomeMenuComponent implements OnInit {
  private router = inject(Router);
  dishService = inject(DishService);
  categories = signal<MenuCategory[]>([]);

  // Descriptions par défaut pour les catégories connues
  private categoryDescriptions: Record<string, string> = {
    'Plats Maliens': "Découvrez l'authenticité des saveurs du Mali avec nos plats traditionnels.",
    Grillades: 'Une sélection de viandes et poissons grillés au feu de bois.',
    'Fast Food': 'Burgers, chawarmas et sandwichs préparés minute.',
    Boissons: 'Rafraîchissez-vous avec nos jus locaux et boissons.',
    Desserts: 'Finissez sur une note sucrée avec nos douceurs.',
  };

  async ngOnInit() {
    try {
      const dishes = await this.dishService.getAllDishes();
      const uniqueCategories = [...new Set(dishes.map((d) => d.category))];

      const categoriesData = uniqueCategories.map((category) => {
        const firstDish = dishes.find((d) => d.category === category);
        return {
          name: category,
          description:
            this.categoryDescriptions[category] ||
            'Découvrez nos délicieux plats de cette catégorie.',
          image: firstDish?.imageUrl || 'assets/images/placeholder-food.jpg',
        };
      });

      this.categories.set(categoriesData);
    } catch (error) {
    }
  }

  viewCategory(categoryName: string) {
    this.router.navigate(['/menu', categoryName]);
  }
}
