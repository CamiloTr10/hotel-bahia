import { HttpParams } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { enDias, mensajeDeError, pesos } from '../../core/errors';
import { ApiService } from '../../core/services/api.service';
import { Availability, Reservation } from '../../models/reservation.model';

// RF-02 y RF-03: buscar habitaciones libres por fechas y reservar
@Component({
  selector: 'app-reservar',
  imports: [FormsModule],
  templateUrl: './reservar.html',
})
export class Reservar {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);
  readonly pesos = pesos;

  checkIn = enDias(1);
  checkOut = enDias(3);
  guests = 2;
  readonly hoy = enDias(0);

  readonly resultados = signal<Availability[] | null>(null);
  readonly buscando = signal(false);
  readonly error = signal('');
  readonly creada = signal<Reservation | null>(null);

  buscar(): void {
    this.error.set('');
    this.creada.set(null);
    this.buscando.set(true);
    const params = new HttpParams()
      .set('checkIn', this.checkIn)
      .set('checkOut', this.checkOut)
      .set('guests', this.guests);
    this.api.get<Availability[]>('availability', params).subscribe({
      next: (r) => {
        this.resultados.set(r);
        this.buscando.set(false);
      },
      error: (err: unknown) => {
        this.error.set(mensajeDeError(err));
        this.resultados.set(null);
        this.buscando.set(false);
      },
    });
  }

  reservar(a: Availability): void {
    if (!this.auth.user()) {
      void this.router.navigate(['/login'], { queryParams: { volver: '/reservar' } });
      return;
    }
    this.error.set('');
    const body = {
      roomTypeId: a.roomType.id,
      checkIn: this.checkIn,
      checkOut: this.checkOut,
      guests: this.guests,
    };
    this.api.post<Reservation>('reservations', body).subscribe({
      next: (r) => this.creada.set(r),
      error: (err: unknown) => this.error.set(mensajeDeError(err)),
    });
  }

  confirmar(r: Reservation): void {
    this.api.post<Reservation>(`reservations/${r.id}/confirm`, {}).subscribe({
      next: () => void this.router.navigate(['/mis-reservas']),
      error: (err: unknown) => this.error.set(mensajeDeError(err)),
    });
  }
}
