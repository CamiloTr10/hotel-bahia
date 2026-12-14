
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiService } from '../../core/services/api.service';
import { RoomType } from '../../models/room-type.model';
import { Room, RoomStatus } from '../../models/room.model';
import { Rooms } from './rooms';

describe('Rooms', () => {
  let fixture: ComponentFixture<Rooms>;
  let component: Rooms;

  const mockRoomTypes: RoomType[] = [
    {
      id: 1,
      name: 'Estándar',
      description: 'Habitación estándar',
      capacity: 2,
      baseRate: 120000,
      amenities: [],
      images: [],
    },
  ];

  const mockRooms: Room[] = [
    {
      id: 1,
      number: '101',
      floor: 1,
      status: RoomStatus.DISPONIBLE,
      roomTypeId: 1,
      roomType: {
        id: 1,
        name: 'Estándar',
        capacity: 2,
        baseRate: 120000,
      },
    },
  ];

  const apiMock = {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    apiMock.get.mockImplementation((endpoint: string) =>
      of(endpoint === 'rooms' ? mockRooms : mockRoomTypes),
    );

    apiMock.post.mockReturnValue(of(mockRooms[0]));
    apiMock.patch.mockReturnValue(of(mockRooms[0]));
    apiMock.delete.mockReturnValue(of(undefined));

    TestBed.configureTestingModule({
      imports: [Rooms],
      providers: [
        {
          provide: ApiService,
          useValue: apiMock,
        },
      ],
    });

    fixture = TestBed.createComponent(Rooms);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Inicialización', () => {
    it('debe crear el componente', () => {
      expect(component).toBeTruthy();
    });

    it('debe cargar las habitaciones al iniciar', () => {
      expect(apiMock.get).toHaveBeenCalledWith('rooms');
      expect(component.rooms).toEqual(mockRooms);
    });

    it('debe cargar los tipos de habitación al iniciar', () => {
      expect(apiMock.get).toHaveBeenCalledWith('room-types');
      expect(component.roomTypes).toEqual(mockRoomTypes);
    });

    it('debe inicializar el formulario vacío', () => {
      expect(component.form.number).toBe('');
      expect(component.form.floor).toBe(0);
      expect(component.form.roomTypeId).toBe(0);
    });
  });

  describe('Validación del formulario', () => {
    it('no debe registrar un número de habitación inválido', () => {
      component.form = {
        number: '10',
        floor: 1,
        roomTypeId: 1,
      };

      component.saveRoom();

      expect(component.errorMessage).toContain('3 o 4 dígitos');
      expect(apiMock.post).not.toHaveBeenCalled();
    });

    it('no debe registrar un piso negativo', () => {
      component.form = {
        number: '101',
        floor: -1,
        roomTypeId: 1,
      };

      component.saveRoom();

      expect(component.errorMessage).toContain('piso');
      expect(apiMock.post).not.toHaveBeenCalled();
    });

    it('no debe registrar un piso decimal', () => {
      component.form = {
        number: '101',
        floor: 1.5,
        roomTypeId: 1,
      };

      component.saveRoom();

      expect(component.errorMessage).toContain('piso');
      expect(apiMock.post).not.toHaveBeenCalled();
    });

    it('no debe registrar una habitación sin tipo', () => {
      component.form = {
        number: '101',
        floor: 1,
        roomTypeId: 0,
      };

      component.saveRoom();

      expect(component.errorMessage).toContain('tipo de habitación');
      expect(apiMock.post).not.toHaveBeenCalled();
    });
  });

  describe('Registro y actualización', () => {
    it('debe registrar una habitación correctamente', () => {
      component.form = {
        number: '102',
        floor: 1,
        roomTypeId: 1,
      };

      component.saveRoom();

      expect(apiMock.post).toHaveBeenCalledWith('rooms', {
        number: '102',
        floor: 1,
        roomTypeId: 1,
      });

      expect(component.successMessage).toContain('creada');
      expect(component.editingId).toBeNull();
    });

    it('debe actualizar una habitación existente', () => {
      component.editingId = 1;
      component.form = {
        number: '103',
        floor: 2,
        roomTypeId: 1,
      };

      component.saveRoom();

      expect(apiMock.patch).toHaveBeenCalledWith('rooms/1', {
        number: '103',
        floor: 2,
        roomTypeId: 1,
      });

      expect(component.successMessage).toContain('actualizada');
    });

    it('debe mostrar un error cuando falla el registro', () => {
      apiMock.post.mockReturnValue(
        throwError(() => ({
          error: { message: 'Ya existe una habitación con ese número' },
        })),
      );

      component.form = {
        number: '101',
        floor: 1,
        roomTypeId: 1,
      };

      component.saveRoom();

      expect(component.errorMessage).toContain('Ya existe');
      expect(component.saving).toBe(false);
    });
  });

  describe('Edición y estados', () => {
    it('debe cargar los datos de la habitación para editar', () => {
      component.editRoom(mockRooms[0]);

      expect(component.editingId).toBe(1);
      expect(component.form.number).toBe('101');
      expect(component.form.floor).toBe(1);
      expect(component.form.roomTypeId).toBe(1);
    });

    it('debe cancelar la edición y limpiar el formulario', () => {
      component.editingId = 1;
      component.form.number = '101';

      component.cancelEdit();

      expect(component.editingId).toBeNull();
      expect(component.form.number).toBe('');
    });

    it('debe cambiar el estado de una habitación', () => {
      component.changeStatus(mockRooms[0], RoomStatus.OCUPADA);

      expect(apiMock.patch).toHaveBeenCalledWith('rooms/1/status', {
        status: RoomStatus.OCUPADA,
      });

      expect(component.successMessage).toContain('101');
    });

    it('debe mostrar el nombre legible del estado', () => {
      expect(component.statusLabel(RoomStatus.DISPONIBLE)).toBe('Disponible');
      expect(component.statusLabel(RoomStatus.OCUPADA)).toBe('Ocupada');
    });
  });

  describe('Eliminación', () => {
    it('debe eliminar una habitación cuando se confirma', () => {
      vi.spyOn(window, 'confirm').mockReturnValue(true);

      component.deleteRoom(mockRooms[0]);

      expect(apiMock.delete).toHaveBeenCalledWith('rooms/1');
      expect(component.successMessage).toContain('eliminada');
    });

    it('no debe eliminar una habitación cuando se cancela', () => {
      vi.spyOn(window, 'confirm').mockReturnValue(false);

      component.deleteRoom(mockRooms[0]);

      expect(apiMock.delete).not.toHaveBeenCalled();
    });

    it('debe mostrar el error cuando la eliminación falla', () => {
      vi.spyOn(window, 'confirm').mockReturnValue(true);

      apiMock.delete.mockReturnValue(
        throwError(() => ({
          error: { message: 'La habitación tiene reservas' },
        })),
      );

      component.deleteRoom(mockRooms[0]);

      expect(component.errorMessage).toContain('reservas');
    });
  });
});
