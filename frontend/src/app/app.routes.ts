import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/catalog/catalog').then((m) => m.Catalog),
  },
  {
    path: 'habitaciones',
    loadComponent: () =>
      import('./features/rooms/rooms').then((m) => m.Rooms),
  },
  {
    path: 'tipos-habitacion',
    loadComponent: () =>
      import('./features/room-types/room-types').then((m) => m.RoomTypes),
  },
  { path: '**', redirectTo: '' },
];