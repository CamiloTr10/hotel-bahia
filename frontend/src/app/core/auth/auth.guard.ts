import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, Role } from './auth.service';

/** Exige sesión; si se pasan roles, también uno de ellos. */
export function authGuard(...roles: Role[]): CanActivateFn {
  return (_route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const user = auth.user();
    if (!user) {
      return router.createUrlTree(['/login'], {
        queryParams: { volver: state.url },
      });
    }
    return roles.length === 0 || roles.includes(user.role) ? true : router.createUrlTree(['/']);
  };
}
