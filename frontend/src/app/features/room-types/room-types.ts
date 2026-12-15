import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { RoomType } from '../../models/room-type.model';

interface RoomTypePayload {
  name: string;
  description: string;
  capacity: number;
  baseRate: number;
  amenities: string[];
  images: string[];
}

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-room-types',
  styleUrl: './room-types.scss',
  templateUrl: './room-types.html',
})
export class RoomTypes implements OnInit {
  private readonly api = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  roomTypes: RoomType[] = [];

  form = {
    name: '',
    description: '',
    capacity: 1,
    baseRate: 0,
    amenities: '',
    images: '',
  };

  editingId: number | null = null;
  loading = false;
  saving = false;
  error = '';
  success = '';
  formError = '';

  ngOnInit(): void {
    this.loadRoomTypes();
  }

  loadRoomTypes(): void {
    this.loading = true;
    this.error = '';

    this.api.get<RoomType[]>('room-types').subscribe({
      next: (data) => {
        this.roomTypes = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err: unknown) => {
        this.error = this.getErrorMessage(
          err,
          'No fue posible cargar los tipos de habitación.',
        );
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  saveRoomType(): void {
    this.formError = '';
    this.error = '';
    this.success = '';

    const name = this.form.name.trim();
    const description = this.form.description.trim();

    if (!name) {
      this.formError = 'El nombre del tipo de habitación es obligatorio.';
      return;
    }

    if (name.length > 60) {
      this.formError = 'El nombre no puede superar los 60 caracteres.';
      return;
    }

    if (!Number.isInteger(this.form.capacity) || this.form.capacity < 1) {
      this.formError = 'La capacidad debe ser un número entero mayor que cero.';
      return;
    }

    if (!Number.isFinite(this.form.baseRate) || this.form.baseRate < 0) {
      this.formError = 'La tarifa base debe ser un número igual o mayor que cero.';
      return;
    }

    if (description.length > 500) {
      this.formError = 'La descripción no puede superar los 500 caracteres.';
      return;
    }

    const payload: RoomTypePayload = {
      name,
      description,
      capacity: Number(this.form.capacity),
      baseRate: Number(this.form.baseRate),
      amenities: this.parseList(this.form.amenities),
      images: this.parseList(this.form.images),
    };

    this.saving = true;

    const request = this.editingId === null
      ? this.api.post<RoomType>('room-types', payload)
      : this.api.patch<RoomType>(`room-types/${this.editingId}`, payload);

    request.subscribe({
      next: () => {
        this.success = this.editingId === null
          ? 'Tipo de habitación creado correctamente.'
          : 'Tipo de habitación actualizado correctamente.';

        this.resetForm();
        this.loadRoomTypes();
        this.saving = false;
        this.cdr.markForCheck();
      },
      error: (err: unknown) => {
        this.formError = this.getErrorMessage(
          err,
          'No fue posible guardar el tipo de habitación.',
        );
        this.saving = false;
        this.cdr.markForCheck();
      },
    });
  }

  editRoomType(roomType: RoomType): void {
    this.editingId = roomType.id;
    this.form = {
      name: roomType.name,
      description: roomType.description ?? '',
      capacity: roomType.capacity,
      baseRate: roomType.baseRate,
      amenities: (roomType.amenities ?? []).join(', '),
      images: (roomType.images ?? []).join('\n'),
    };

    this.formError = '';
    this.error = '';
    this.success = '';

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteRoomType(roomType: RoomType): void {
    const confirmed = window.confirm(
      `¿Estás seguro de eliminar el tipo de habitación "${roomType.name}"?`,
    );

    if (!confirmed) {
      return;
    }

    this.error = '';
    this.success = '';

    this.api.delete<void>(`room-types/${roomType.id}`).subscribe({
      next: () => {
        this.success = 'Tipo de habitación eliminado correctamente.';
        this.cdr.markForCheck();

        if (this.editingId === roomType.id) {
          this.resetForm();
        }

        this.loadRoomTypes();
      },
      error: (err: unknown) => {
        this.error = this.getErrorMessage(
          err,
          'No fue posible eliminar el tipo de habitación.',
        );
        this.cdr.markForCheck();
      },
    });
  }

  resetForm(): void {
    this.form = {
      name: '',
      description: '',
      capacity: 1,
      baseRate: 0,
      amenities: '',
      images: '',
    };

    this.editingId = null;
    this.formError = '';
  }

  private parseList(value: string): string[] {
    return value
      .split(/[\n,]+/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }

  private getErrorMessage(err: unknown, fallback: string): string {
    if (
      typeof err === 'object' &&
      err !== null &&
      'error' in err
    ) {
      const response = err.error;

      if (
        typeof response === 'object' &&
        response !== null &&
        'message' in response
      ) {
        const message = response.message;

        if (Array.isArray(message)) {
          return message.join(' ');
        }

        if (typeof message === 'string') {
          return message;
        }
      }
    }

    return fallback;
  }
}