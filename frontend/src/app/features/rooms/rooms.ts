import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { RoomType } from '../../models/room-type.model';
import {
  CreateRoom,
  Room,
  RoomStatus,
  UpdateRoom,
} from '../../models/room.model';

@Component({
  selector: 'app-rooms',
  imports: [CommonModule, FormsModule],
  templateUrl: './rooms.html',
  styleUrl: './rooms.scss',
})
export class Rooms implements OnInit {
  private readonly api = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  rooms: Room[] = [];
  roomTypes: RoomType[] = [];

  statuses = Object.values(RoomStatus);

  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  editingId: number | null = null;

  form: CreateRoom = this.emptyForm();

  ngOnInit(): void {
    this.loadRoomTypes();
    this.loadRooms();
  }

  emptyForm(): CreateRoom {
    return {
      number: '',
      floor: 0,
      roomTypeId: 0,
      status: RoomStatus.DISPONIBLE,
    };
  }

  loadRooms(): void {
    this.loading = true;
    this.errorMessage = '';

    this.api.get<Room[]>('rooms').subscribe({
      next: (data) => {
        this.rooms = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'No fue posible cargar las habitaciones.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  loadRoomTypes(): void {
    this.api.get<RoomType[]>('room-types').subscribe({
      next: (data) => {
        this.roomTypes = data;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'No fue posible cargar los tipos de habitación.';
        this.cdr.markForCheck();
      },
    });
  }

  saveRoom(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!/^\d{3,4}$/.test(this.form.number)) {
      this.errorMessage = 'El número debe contener 3 o 4 dígitos.';
      return;
    }

    if (!Number.isInteger(this.form.floor) || this.form.floor < 0) {
      this.errorMessage = 'El piso debe ser un número entero mayor o igual a 0.';
      return;
    }

    if (!this.form.roomTypeId || this.form.roomTypeId < 1) {
      this.errorMessage = 'Debes seleccionar un tipo de habitación.';
      return;
    }

    if (this.saving) return;

    this.saving = true;

    const payload: CreateRoom = {
      number: this.form.number.trim(),
      floor: Number(this.form.floor),
      roomTypeId: Number(this.form.roomTypeId),
    };

    const request = this.editingId
      ? this.api.patch<Room>(
          `rooms/${this.editingId}`,
          payload as UpdateRoom,
        )
      : this.api.post<Room>('rooms', payload);

    request.subscribe({
      next: () => {
        this.successMessage = this.editingId
          ? 'Habitación actualizada correctamente.'
          : 'Habitación creada correctamente.';

        this.resetForm();
        this.loadRooms();
        this.saving = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'No fue posible guardar la habitación.';
        this.saving = false;
        this.cdr.markForCheck();
      },
    });
  }

  editRoom(room: Room): void {
    this.editingId = room.id;

    this.form = {
      number: room.number,
      floor: room.floor,
      roomTypeId: room.roomTypeId,
    };

    this.errorMessage = '';
    this.successMessage = '';

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  changeStatus(room: Room, status: RoomStatus): void {
    this.errorMessage = '';
    this.successMessage = '';

    this.api
      .patch<Room>(`rooms/${room.id}/status`, { status })
      .subscribe({
        next: () => {
          this.successMessage = `Estado de la habitación ${room.number} actualizado.`;
          this.loadRooms();
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.errorMessage =
            error.error?.message || 'No fue posible cambiar el estado.';
          this.cdr.markForCheck();
        },
      });
  }

  deleteRoom(room: Room): void {
    const confirmed = window.confirm(
      `¿Estás seguro de eliminar la habitación ${room.number}?`,
    );

    if (!confirmed) return;

    this.errorMessage = '';
    this.successMessage = '';

    this.api.delete(`rooms/${room.id}`).subscribe({
      next: () => {
        this.successMessage = 'Habitación eliminada correctamente.';
        this.loadRooms();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'No fue posible eliminar la habitación.';
        this.cdr.markForCheck();
      },
    });
  }

  resetForm(): void {
    this.form = this.emptyForm();
    this.editingId = null;
  }

  cancelEdit(): void {
    this.resetForm();
    this.errorMessage = '';
    this.successMessage = '';
  }

  statusLabel(status: RoomStatus): string {
    const labels: Record<RoomStatus, string> = {
      [RoomStatus.DISPONIBLE]: 'Disponible',
      [RoomStatus.OCUPADA]: 'Ocupada',
      [RoomStatus.EN_LIMPIEZA]: 'En limpieza',
      [RoomStatus.EN_MANTENIMIENTO]: 'En mantenimiento',
    };

    return labels[status];
  }

  typeName(room: Room): string {
    return (
      room.roomType?.name ||
      this.roomTypes.find((type) => type.id === room.roomTypeId)?.name ||
      'Tipo no disponible'
    );
  }
}
