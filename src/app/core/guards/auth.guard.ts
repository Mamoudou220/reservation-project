import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = async (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  console.log('AuthGuard check for route:', state.url);

  // Attendre un peu pour s'assurer que l'authentification est initialisée
  await new Promise((resolve) => setTimeout(resolve, 50));

  // Vérifier si l'utilisateur est authentifié
  const isAuthenticated = authService.isAuthenticated();
  console.log('AuthGuard result:', isAuthenticated);

  if (isAuthenticated) {
    return true;
  }

  console.log('Redirecting to login with returnUrl:', state.url);

  // Rediriger vers la page de connexion avec l'URL de retour
  router.navigate(['/auth/login'], {
    queryParams: { returnUrl: state.url },
  });
  return false;
};
