import { CommonModule } from '@angular/common';
import { HttpParams } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { enDias } from '../../core/errors';
import { ApiService } from '../../core/services/api.service';
import { Availability } from '../../models/reservation.model';
import { RoomType } from '../../models/room-type.model';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-catalog',
  styleUrl: './catalog.scss',
  templateUrl: './catalog.html',
})
export class Catalog implements OnInit {
  private readonly api = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  roomTypes: RoomType[] = [];
  allRoomTypes: RoomType[] = [];

  guests = 1;
  typeId: number | null = null;
  minPrice: number | null = null;
  maxPrice: number | null = null;
  // RF-01: fechas opcionales; si se llenan, solo quedan los tipos con habitaciones libres
  checkIn = '';
  checkOut = '';
  readonly hoy = enDias(0);
  disponibilidad = new Map<number, Availability>();

  loading = false;
  error = '';
  filterError = '';

  ngOnInit(): void {
    this.loadRoomTypes();
  }

  loadRoomTypes(): void {
    this.loading = true;
    this.error = '';

    this.api.get<RoomType[]>('room-types').subscribe({
      next: (data) => {
        this.allRoomTypes = data;
        this.roomTypes = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.error = 'No fue posible cargar las habitaciones. Intenta nuevamente más tarde.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  applyFilters(): void {
    this.filterError = '';

    if (!Number.isInteger(this.guests) || this.guests < 1) {
      this.filterError = 'El número de huéspedes debe ser al menos 1.';
      return;
    }

    if (this.minPrice !== null && this.minPrice < 0) {
      this.filterError = 'El precio mínimo no puede ser negativo.';
      return;
    }

    if (this.maxPrice !== null && this.maxPrice < 0) {
      this.filterError = 'El precio máximo no puede ser negativo.';
      return;
    }

    if (this.minPrice !== null && this.maxPrice !== null && this.minPrice > this.maxPrice) {
      this.filterError = 'El precio mínimo no puede ser mayor que el precio máximo.';
      return;
    }

    const conFechas = this.checkIn !== '' || this.checkOut !== '';
    if (conFechas && (this.checkIn === '' || this.checkOut === '')) {
      this.filterError = 'Elige la fecha de llegada y la de salida, o deja las dos vacías.';
      return;
    }

    if (conFechas && this.checkIn < this.hoy) {
      this.filterError = 'La fecha de llegada no puede estar en el pasado.';
      return;
    }

    if (conFechas && this.checkOut <= this.checkIn) {
      this.filterError = 'La fecha de salida debe ser posterior a la de llegada.';
      return;
    }

    let params = new HttpParams().set('guests', this.guests);

    if (this.typeId !== null) {
      params = params.set('typeId', this.typeId);
    }

    if (this.minPrice !== null) {
      params = params.set('minPrice', this.minPrice);
    }

    if (this.maxPrice !== null) {
      params = params.set('maxPrice', this.maxPrice);
    }

    this.loading = true;
    this.error = '';

    if (conFechas) {
      this.buscarConFechas(params);
      return;
    }

    this.disponibilidad = new Map();
    this.api.get<RoomType[]>('room-types', params).subscribe({
      next: (data) => {
        this.roomTypes = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.error = 'No fue posible aplicar los filtros. Intenta nuevamente.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  private buscarConFechas(params: HttpParams): void {
    let libresParams = new HttpParams()
      .set('checkIn', this.checkIn)
      .set('checkOut', this.checkOut)
      .set('guests', this.guests);
    if (this.typeId !== null) {
      libresParams = libresParams.set('typeId', this.typeId);
    }

    forkJoin({
      tipos: this.api.get<RoomType[]>('room-types', params),
      libres: this.api.get<Availability[]>('availability', libresParams),
    }).subscribe({
      next: ({ tipos, libres }) => {
        this.disponibilidad = new Map(
          libres.filter((l) => l.available > 0).map((l) => [l.roomType.id, l]),
        );
        this.roomTypes = tipos.filter((t) => this.disponibilidad.has(t.id));
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.error = 'No fue posible consultar la disponibilidad. Intenta nuevamente.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  clearFilters(): void {
    this.checkIn = '';
    this.checkOut = '';
    this.disponibilidad = new Map();
    this.guests = 1;
    this.typeId = null;
    this.minPrice = null;
    this.maxPrice = null;
    this.filterError = '';
    this.loadRoomTypes();
  }
}
