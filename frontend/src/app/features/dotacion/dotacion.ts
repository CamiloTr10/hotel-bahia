import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { mensajeDeError } from '../../core/errors';
import { ApiService } from '../../core/services/api.service';

interface Existencia {
  roomId: number;
  itemId: number;
  quantity: number;
  minQuantity: number;
  item: { name: string };
}

type Alerta = Existencia & { roomNumber: string };
type Fila = Existencia & { low: boolean };

// RF-05: alertas de existencias y ajuste de la dotación por habitación
@Component({
  selector: 'app-dotacion',
  imports: [FormsModule],
  templateUrl: './dotacion.html',
})
export class Dotacion implements OnInit {
  private readonly api = inject(ApiService);

  readonly alertas = signal<Alerta[]>([]);
  readonly habitaciones = signal<{ id: number; number: string }[]>([]);
  readonly filas = signal<Fila[]>([]);
  readonly error = signal('');
  readonly aviso = signal('');

  habitacion: number | null = null;

  ngOnInit(): void {
    this.cargarAlertas();
    this.api.get<{ id: number; number: string }[]>('rooms').subscribe({
      next: (h) => this.habitaciones.set(h),
      error: (err: unknown) => this.error.set(mensajeDeError(err)),
    });
  }

  cargarAlertas(): void {
    this.api.get<Alerta[]>('stock/alerts').subscribe({
      next: (a) => this.alertas.set(a),
      error: (err: unknown) => this.error.set(mensajeDeError(err)),
    });
  }

  elegir(id: number | null): void {
    this.habitacion = id;
    this.filas.set([]);
    this.error.set('');
    this.aviso.set('');
    if (id === null) return;
    this.api.get<Fila[]>(`rooms/${id}/stock`).subscribe({
      next: (f) => {
        // Se ignora una respuesta atrasada de otra habitación
        if (this.habitacion === id) this.filas.set(f);
      },
      error: (err: unknown) => this.error.set(mensajeDeError(err)),
    });
  }

  guardar(fila: Fila, valor: string): void {
    this.error.set('');
    this.aviso.set('');
    const quantity = Number(valor);
    if (valor.trim() === '' || !Number.isInteger(quantity) || quantity < 0) {
      this.error.set('La cantidad debe ser un número entero de 0 en adelante.');
      return;
    }
    // El backend responde con la tabla de la habitación ya actualizada
    this.api.put<Fila[]>(`rooms/${fila.roomId}/stock/${fila.itemId}`, { quantity }).subscribe({
      next: (f) => {
        if (this.habitacion === fila.roomId) this.filas.set(f);
        this.aviso.set('Existencia actualizada');
        this.cargarAlertas();
      },
      error: (err: unknown) => this.error.set(mensajeDeError(err)),
    });
  }
}
