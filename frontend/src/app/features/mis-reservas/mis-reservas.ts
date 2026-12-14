import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { mensajeDeError, pesos } from '../../core/errors';
import { abrirCuentaPdf } from '../../core/pdf';
import { ApiService } from '../../core/services/api.service';
import { ESTADOS, Reservation } from '../../models/reservation.model';

@Component({
  selector: 'app-mis-reservas',
  imports: [RouterLink],
  templateUrl: './mis-reservas.html',
})
export class MisReservas implements OnInit {
  private readonly api = inject(ApiService);
  private readonly http = inject(HttpClient);
  readonly pesos = pesos;
  readonly estados = ESTADOS;

  readonly reservas = signal<Reservation[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.api.get<Reservation[]>('reservations/mine').subscribe({
      next: (r) => {
        this.reservas.set(r);
        this.cargando.set(false);
      },
      error: (err: unknown) => {
        this.error.set(mensajeDeError(err));
        this.cargando.set(false);
      },
    });
  }

  confirmar(r: Reservation): void {
    this.accion(`reservations/${r.id}/confirm`);
  }

  cancelar(r: Reservation): void {
    if (!confirm(`¿Cancelar la reserva ${r.code}? Si faltan menos de 48 horas se cobra una noche.`))
      return;
    this.accion(`reservations/${r.id}/cancel`);
  }

  cuenta(r: Reservation): void {
    abrirCuentaPdf(this.http, r.id);
  }

  private accion(ruta: string): void {
    this.error.set('');
    this.api.post(ruta, {}).subscribe({
      next: () => this.cargar(),
      error: (err: unknown) => this.error.set(mensajeDeError(err)),
    });
  }
}
