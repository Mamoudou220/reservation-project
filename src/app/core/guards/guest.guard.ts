import { inject } from '@angular/core';
import { Auth, authState } from '@angular/fire/auth';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { map } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

export const guestGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const authService = inject(AuthService);

  // 1. Vérification synchrone (rapide via localStorage)
  if (authService.isAuthenticated()) {
    if (authService.isAdmin()) {
      return router.createUrlTree(['/admin']);
    } else {
      return router.createUrlTree(['/client']);
    }
  }

  // 2. Vérification asynchrone (fallback Firebase SDK)
  return authState(auth).pipe(
    map((firebaseUser) => {
      if (!firebaseUser) {
        return true;
      }

      if (authService.isAdmin()) {
        return router.createUrlTree(['/admin']);
      } else {
        return router.createUrlTree(['/client']);
      }
    }),
  );
};
