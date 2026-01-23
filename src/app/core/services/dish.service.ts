import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  collection,
  query,
  where,
  getDocs,
  orderBy,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from '@angular/fire/firestore';
import { Dish } from '../models/dish.model';

@Injectable({
  providedIn: 'root',
})
export class DishService {
  private firestore = inject(Firestore);

  async getDishesByCategory(category: string): Promise<Dish[]> {
    try {
      const dishesRef = collection(this.firestore, 'dishes');
      const q = query(
        dishesRef,
        where('category', '==', category),
        // Note: orderBy might require a composite index if used with where clause
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(
        (doc) =>
          ({
            id: doc.id,
            ...doc.data(),
          }) as Dish,
      );
    } catch (error) {
      return [];
    }
  }

  async getAllDishes(): Promise<Dish[]> {
    try {
      const dishesRef = collection(this.firestore, 'dishes');
      const querySnapshot = await getDocs(dishesRef);
      return querySnapshot.docs.map(
        (doc) =>
          ({
            id: doc.id,
            ...doc.data(),
          }) as Dish,
      );
    } catch (error) {
      return [];
    }
  }
  async addDish(dish: Partial<Dish>): Promise<void> {
    try {
      const dishesRef = collection(this.firestore, 'dishes');
      await addDoc(dishesRef, {
        ...dish,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      throw error;
    }
  }

  async updateDish(id: string, dish: Partial<Dish>): Promise<void> {
    try {
      const dishRef = doc(this.firestore, 'dishes', id);
      await updateDoc(dishRef, {
        ...dish,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      throw error;
    }
  }

  async deleteDish(id: string): Promise<void> {
    try {
      const dishRef = doc(this.firestore, 'dishes', id);
      await deleteDoc(dishRef);
    } catch (error) {
      throw error;
    }
  }
}
