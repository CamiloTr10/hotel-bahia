import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { mensajeDeError, pesos } from '../../core/errors';
import { ApiService } from '../../core/services/api.service';
import { ESTADOS, ReservationStatus } from '../../models/reservation.model';

interface Resumen {
  totalRooms: number;
  occupancyToday: number;
  dailyOccupancy: { day: string; occupied: number; rate: number }[];
  monthlyRevenue: { month: string; revenue: number }[];
  reservationsByStatus: { status: ReservationStatus; total: number }[];
  roomsByStatus: { status: string; total: number }[];
  lowStockAlerts: number;
}

// RF-07: gráficas hechas con CSS para no cargar una librería solo para esto
@Component({
  selector: 'app-panel',
  templateUrl: './panel.html',
})
export class Panel implements OnInit {
  private readonly api = inject(ApiService);
  readonly pesos = pesos;
  readonly estados = ESTADOS;

  readonly datos = signal<Resumen | null>(null);
  readonly error = signal('');

  readonly maxIngreso = computed(() =>
    Math.max(1, ...(this.datos()?.monthlyRevenue.map((m) => m.revenue) ?? [])),
  );
  readonly maxEstado = computed(() =>
    Math.max(1, ...(this.datos()?.reservationsByStatus.map((e) => e.total) ?? [])),
  );
  readonly ingresosAnio = computed(() =>
    (this.datos()?.monthlyRevenue ?? []).reduce((s, m) => s + m.revenue, 0),
  );

  ngOnInit(): void {
    this.api.get<Resumen>('dashboard').subscribe({
      next: (d) => this.datos.set(d),
      error: (err: unknown) => this.error.set(mensajeDeError(err)),
    });
  }

  mesCorto(m: string): string {
    const [anio, mes] = m.split('-').map(Number);
    return new Date(anio, mes - 1, 1).toLocaleDateString('es-CO', { month: 'short' });
  }
}
