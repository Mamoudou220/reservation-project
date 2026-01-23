import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated() && authService.isAdmin()) {
    return true;
  }

  // Rediriger vers la page client ou connexion
  if (authService.isAuthenticated()) {
    router.navigate(['/client']);
  } else {
    router.navigate(['/auth/login']);
  }

  return false;
};
