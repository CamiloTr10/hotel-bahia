import { CommonModule } from '@angular/common';
import { HttpParams } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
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

  clearFilters(): void {
    this.guests = 1;
    this.typeId = null;
    this.minPrice = null;
    this.maxPrice = null;
    this.filterError = '';
    this.loadRoomTypes();
  }
}
