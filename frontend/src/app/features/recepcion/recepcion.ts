import { HttpClient, HttpParams } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { mensajeDeError, pesos } from '../../core/errors';
import { abrirCuentaPdf } from '../../core/pdf';
import { ApiService } from '../../core/services/api.service';
import { ESTADOS, Reservation, ReservationStatus } from '../../models/reservation.model';

interface Calendario {
  month: string;
  days: number;
  rooms: {
    id: number;
    number: string;
    type: string;
    status: string;
    reservations: {
      id: number;
      code: string;
      checkIn: string;
      checkOut: string;
      status: string;
      guest: string;
    }[];
  }[];
}

interface Cuenta {
  consumptions: { id: number; item: string; quantity: number; subtotal: number }[];
  consumptionsTotal: number;
  total: number;
}

interface Articulo {
  id: number;
  name: string;
  kind: string;
  price: number;
}

// RF-02 (calendario) y RF-06 (recepción): check-in, check-out, cambio y cuenta
@Component({
  selector: 'app-recepcion',
  imports: [FormsModule],
  templateUrl: './recepcion.html',
})
export class Recepcion implements OnInit {
  private readonly api = inject(ApiService);
  private readonly http = inject(HttpClient);
  readonly pesos = pesos;
  readonly estados = ESTADOS;
  readonly listaEstados = Object.keys(ESTADOS) as ReservationStatus[];

  readonly vista = signal<'reservas' | 'calendario'>('reservas');
  readonly reservas = signal<Reservation[]>([]);
  readonly seleccionada = signal<Reservation | null>(null);
  readonly cuenta = signal<Cuenta | null>(null);
  readonly calendario = signal<Calendario | null>(null);
  readonly minibar = signal<Articulo[]>([]);
  readonly habitaciones = signal<{ id: number; number: string }[]>([]);
  readonly error = signal('');
  readonly aviso = signal('');

  filtroEstado = '';
  filtroCodigo = '';
  mes = new Date().toISOString().slice(0, 7);
  nuevaHabitacion: number | null = null;
  articulo: number | null = null;
  cantidad = 1;

  readonly dias = computed(() =>
    Array.from({ length: this.calendario()?.days ?? 0 }, (_, i) => i + 1),
  );

  ngOnInit(): void {
    this.cargar();
    this.api
      .get<Articulo[]>('stock/items')
      .subscribe((a) => this.minibar.set(a.filter((x) => x.kind === 'MINIBAR')));
    this.api
      .get<{ id: number; number: string }[]>('rooms')
      .subscribe((h) => this.habitaciones.set(h));
  }

  cargar(): void {
    let params = new HttpParams();
    if (this.filtroEstado) params = params.set('status', this.filtroEstado);
    if (this.filtroCodigo.trim())
      params = params.set('code', this.filtroCodigo.trim().toUpperCase());
    this.api.get<Reservation[]>('reservations', params).subscribe({
      next: (r) => {
        this.reservas.set(r);
        const sel = this.seleccionada();
        if (sel) this.seleccionar(r.find((x) => x.id === sel.id) ?? null);
      },
      error: (err: unknown) => this.error.set(mensajeDeError(err)),
    });
  }

  cargarCalendario(): void {
    this.api
      .get<Calendario>('availability/calendar', new HttpParams().set('month', this.mes))
      .subscribe({
        next: (c) => this.calendario.set(c),
        error: (err: unknown) => this.error.set(mensajeDeError(err)),
      });
  }

  /** Reserva que ocupa la habitación ese día (para pintar la celda). */
  ocupacion(hab: Calendario['rooms'][number], dia: number) {
    const fecha = `${this.mes}-${String(dia).padStart(2, '0')}`;
    return hab.reservations.find((r) => r.checkIn <= fecha && fecha < r.checkOut);
  }

  seleccionar(r: Reservation | null): void {
    this.seleccionada.set(r);
    this.cuenta.set(null);
    this.nuevaHabitacion = null;
    if (r && (r.status === 'EN_CURSO' || r.status === 'FINALIZADA')) {
      this.api.get<Cuenta>(`reservations/${r.id}/account`).subscribe((c) => this.cuenta.set(c));
    }
  }

  accion(r: Reservation, paso: 'confirm' | 'check-in' | 'check-out' | 'cancel'): void {
    if (paso === 'cancel' && !confirm(`¿Cancelar la reserva ${r.code}?`)) return;
    this.enviar(`reservations/${r.id}/${paso}`, {}, 'Listo');
  }

  cambiarHabitacion(r: Reservation): void {
    if (!this.nuevaHabitacion) return;
    this.enviar(
      `reservations/${r.id}/change-room`,
      { roomId: Number(this.nuevaHabitacion) },
      'Habitación cambiada',
    );
  }

  cargarConsumo(r: Reservation): void {
    if (!this.articulo) return;
    this.enviar(
      `reservations/${r.id}/consumptions`,
      { itemId: Number(this.articulo), quantity: this.cantidad },
      'Consumo cargado a la cuenta',
    );
  }

  pdf(r: Reservation): void {
    abrirCuentaPdf(this.http, r.id);
  }

  private enviar(ruta: string, body: unknown, ok: string): void {
    this.error.set('');
    this.aviso.set('');
    this.api.post(ruta, body).subscribe({
      next: () => {
        this.aviso.set(ok);
        this.cargar();
      },
      error: (err: unknown) => this.error.set(mensajeDeError(err)),
    });
  }
}
