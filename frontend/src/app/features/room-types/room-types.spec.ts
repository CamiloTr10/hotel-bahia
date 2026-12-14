import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ApiService } from '../../core/services/api.service';
import { RoomType } from '../../models/room-type.model';
import { RoomTypes } from './room-types';

describe('RoomTypes', () => {
  let component: RoomTypes;
  let fixture: ComponentFixture<RoomTypes>;

  let getSpy: ReturnType<typeof vi.fn>;
  let postSpy: ReturnType<typeof vi.fn>;
  let patchSpy: ReturnType<typeof vi.fn>;
  let deleteSpy: ReturnType<typeof vi.fn>;

  const mockRoomTypes: RoomType[] = [
    {
      id: 1,
      name: 'Habitación Estándar',
      description: 'Habitación cómoda para dos personas.',
      capacity: 2,
      baseRate: 150000,
      amenities: ['WiFi', 'Televisión'],
      images: [],
    },
    {
      id: 2,
      name: 'Suite Familiar',
      description: 'Habitación amplia para familias.',
      capacity: 4,
      baseRate: 300000,
      amenities: ['WiFi', 'Minibar'],
      images: [],
    },
  ];

  beforeEach(async () => {
    getSpy = vi.fn().mockReturnValue(of(mockRoomTypes));
    postSpy = vi.fn().mockReturnValue(of(mockRoomTypes[0]));
    patchSpy = vi.fn().mockReturnValue(of(mockRoomTypes[0]));
    deleteSpy = vi.fn().mockReturnValue(of(undefined));

    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    await TestBed.configureTestingModule({
      imports: [RoomTypes],
      providers: [
        {
          provide: ApiService,
          useValue: {
            get: getSpy,
            post: postSpy,
            patch: patchSpy,
            delete: deleteSpy,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RoomTypes);
    component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load room types when initialized', () => {
    expect(getSpy).toHaveBeenCalledWith('room-types');
    expect(component.roomTypes).toEqual(mockRoomTypes);
  });

  it('should create a room type with valid data', () => {
    component.form = {
      name: 'Habitación Premium',
      description: 'Habitación con vista al mar.',
      capacity: 3,
      baseRate: 250000,
      amenities: 'WiFi, Minibar',
      images: 'https://example.com/room.jpg',
    };

    component.saveRoomType();

    expect(postSpy).toHaveBeenCalledWith('room-types', {
      name: 'Habitación Premium',
      description: 'Habitación con vista al mar.',
      capacity: 3,
      baseRate: 250000,
      amenities: ['WiFi', 'Minibar'],
      images: ['https://example.com/room.jpg'],
    });

    expect(component.success).toContain('creado correctamente');
    expect(component.editingId).toBeNull();
  });

  it('should reject an empty name', () => {
    component.form.name = '   ';

    component.saveRoomType();

    expect(component.formError).toContain('nombre');
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('should reject a name longer than 60 characters', () => {
    component.form.name = 'A'.repeat(61);

    component.saveRoomType();

    expect(component.formError).toContain('60 caracteres');
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('should reject a capacity less than one', () => {
    component.form.name = 'Habitación Estándar';
    component.form.capacity = 0;

    component.saveRoomType();

    expect(component.formError).toContain('capacidad');
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('should reject a decimal capacity', () => {
    component.form.name = 'Habitación Estándar';
    component.form.capacity = 2.5;

    component.saveRoomType();

    expect(component.formError).toContain('capacidad');
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('should reject a negative base rate', () => {
    component.form.name = 'Habitación Estándar';
    component.form.baseRate = -100;

    component.saveRoomType();

    expect(component.formError).toContain('tarifa');
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('should update an existing room type', () => {
    component.editingId = 1;
    component.form = {
      name: 'Habitación Estándar Renovada',
      description: 'Descripción actualizada.',
      capacity: 2,
      baseRate: 180000,
      amenities: 'WiFi',
      images: '',
    };

    component.saveRoomType();

    expect(patchSpy).toHaveBeenCalledWith(
      'room-types/1',
      expect.objectContaining({
        name: 'Habitación Estándar Renovada',
        capacity: 2,
        baseRate: 180000,
      }),
    );

    expect(component.success).toContain('actualizado correctamente');
  });

  it('should load the selected room type into the form for editing', () => {
    component.editRoomType(mockRoomTypes[0]);

    expect(component.editingId).toBe(1);
    expect(component.form.name).toBe('Habitación Estándar');
    expect(component.form.capacity).toBe(2);
    expect(component.form.amenities).toBe('WiFi, Televisión');
  });

  it('should reset the form', () => {
    component.editingId = 1;
    component.form.name = 'Habitación de prueba';

    component.resetForm();

    expect(component.editingId).toBeNull();
    expect(component.form.name).toBe('');
    expect(component.form.capacity).toBe(1);
    expect(component.form.baseRate).toBe(0);
  });

  it('should delete a room type after confirmation', () => {
    component.deleteRoomType(mockRoomTypes[0]);

    expect(deleteSpy).toHaveBeenCalledWith('room-types/1');
    expect(component.success).toContain('eliminado correctamente');
  });

  it('should not delete a room type if confirmation is cancelled', () => {
    vi.mocked(window.confirm).mockReturnValue(false);

    component.deleteRoomType(mockRoomTypes[0]);

    expect(deleteSpy).not.toHaveBeenCalled();
  });

  it('should display an error when loading fails', () => {
    getSpy.mockReturnValue(
      throwError(() => new Error('Server error')),
    );

    component.loadRoomTypes();

    expect(component.loading).toBe(false);
    expect(component.error).toContain('No fue posible cargar');
  });

  it('should display the backend error when saving fails', () => {
    postSpy.mockReturnValue(
      throwError(() => ({
        error: {
          message: 'Ya existe un tipo de habitación con ese nombre',
        },
      })),
    );

    component.form.name = 'Habitación Estándar';
    component.saveRoomType();

    expect(component.formError).toContain('Ya existe');
    expect(component.saving).toBe(false);
  });
});