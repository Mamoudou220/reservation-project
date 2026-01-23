export interface Dish {
  id?: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  isVegetarian?: boolean;
  isSpicy?: boolean;
  ingredients?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}
