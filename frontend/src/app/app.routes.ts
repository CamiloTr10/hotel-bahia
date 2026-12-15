import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/catalog/catalog').then((m) => m.Catalog),
  },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login').then((m) => m.Login),
  },
  {
    path: 'reservar',
    loadComponent: () => import('./features/reservar/reservar').then((m) => m.Reservar),
  },
  {
    path: 'mis-reservas',
    canActivate: [authGuard()],
    loadComponent: () => import('./features/mis-reservas/mis-reservas').then((m) => m.MisReservas),
  },
  {
    path: 'recepcion',
    canActivate: [authGuard('ADMIN', 'RECEPCIONISTA')],
    loadComponent: () => import('./features/recepcion/recepcion').then((m) => m.Recepcion),
  },
  {
    path: 'dotacion',
    canActivate: [authGuard('ADMIN', 'RECEPCIONISTA')],
    loadComponent: () => import('./features/dotacion/dotacion').then((m) => m.Dotacion),
  },
  {
    path: 'panel',
    canActivate: [authGuard('ADMIN')],
    loadComponent: () => import('./features/panel/panel').then((m) => m.Panel),
  },
  {
    path: 'habitaciones',
    canActivate: [authGuard('ADMIN')],
    loadComponent: () =>
      import('./features/rooms/rooms').then((m) => m.Rooms),
  },
  {
    path: 'tipos-habitacion',
    canActivate: [authGuard('ADMIN')],
    loadComponent: () =>
      import('./features/room-types/room-types').then((m) => m.RoomTypes),
  },
  { path: '**', redirectTo: '' },
];
