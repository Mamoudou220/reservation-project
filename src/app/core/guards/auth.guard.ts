import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { Auth, authState } from '@angular/fire/auth';
import { map } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const authService = inject(AuthService);

  // Vérification asynchrone (fallback Firebase SDK)
  return authState(auth).pipe(
    map((firebaseUser) => {
      if (firebaseUser) {
        return true;
      }

      // Rediriger vers la page de connexion avec l'URL de retour
      return router.createUrlTree(['/auth/login'], {
        queryParams: { returnUrl: state.url },
      });
    }),
  );
};
