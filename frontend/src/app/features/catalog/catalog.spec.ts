import { HttpParams } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ApiService } from '../../core/services/api.service';
import { RoomType } from '../../models/room-type.model';
import { Catalog } from './catalog';

describe('Catalog', () => {
  let component: Catalog;
  let fixture: ComponentFixture<Catalog>;
  let getSpy: ReturnType<typeof vi.fn>;

  const mockRooms: RoomType[] = [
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
    getSpy = vi.fn().mockReturnValue(of(mockRooms));

    await TestBed.configureTestingModule({
      imports: [Catalog],
      providers: [
        {
          provide: ApiService,
          useValue: { get: getSpy },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Catalog);
    component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load room types when initialized', () => {
    expect(getSpy).toHaveBeenCalledWith('room-types');
    expect(component.roomTypes.length).toBe(2);
  });

  it('should reject guests less than one', () => {
    getSpy.mockClear();
    component.guests = 0;

    component.applyFilters();

    expect(component.filterError).toContain('al menos 1');
    expect(getSpy).not.toHaveBeenCalled();
  });

  it('should reject decimal guest quantities', () => {
    getSpy.mockClear();
    component.guests = 1.5;

    component.applyFilters();

    expect(component.filterError).toContain('al menos 1');
    expect(getSpy).not.toHaveBeenCalled();
  });

  it('should reject negative minimum prices', () => {
    getSpy.mockClear();
    component.minPrice = -100;

    component.applyFilters();

    expect(component.filterError).toContain('negativo');
    expect(getSpy).not.toHaveBeenCalled();
  });

  it('should reject negative maximum prices', () => {
    getSpy.mockClear();
    component.maxPrice = -100;

    component.applyFilters();

    expect(component.filterError).toContain('negativo');
    expect(getSpy).not.toHaveBeenCalled();
  });

  it('should reject minimum prices greater than maximum prices', () => {
    getSpy.mockClear();
    component.minPrice = 300000;
    component.maxPrice = 150000;

    component.applyFilters();

    expect(component.filterError).toContain('mayor que');
    expect(getSpy).not.toHaveBeenCalled();
  });

  it('should send valid filters to the API', () => {
    component.guests = 2;
    component.typeId = 1;
    component.minPrice = 100000;
    component.maxPrice = 250000;

    getSpy.mockClear();

    component.applyFilters();

    expect(getSpy).toHaveBeenCalled();

    const params = getSpy.mock.calls.at(-1)?.[1] as HttpParams;

    expect(params.get('guests')).toBe('2');
    expect(params.get('typeId')).toBe('1');
    expect(params.get('minPrice')).toBe('100000');
    expect(params.get('maxPrice')).toBe('250000');
  });

  it('should require both dates when one is filled', () => {
    getSpy.mockClear();
    component.checkIn = '2099-01-10';

    component.applyFilters();

    expect(component.filterError).toContain('llegada y la de salida');
    expect(getSpy).not.toHaveBeenCalled();
  });

  it('should reject a check-out that is not after the check-in', () => {
    getSpy.mockClear();
    component.checkIn = '2099-01-10';
    component.checkOut = '2099-01-10';

    component.applyFilters();

    expect(component.filterError).toContain('posterior');
    expect(getSpy).not.toHaveBeenCalled();
  });

  it('should reject a check-in in the past', () => {
    getSpy.mockClear();
    component.checkIn = '2000-01-10';
    component.checkOut = '2000-01-12';

    component.applyFilters();

    expect(component.filterError).toContain('pasado');
    expect(getSpy).not.toHaveBeenCalled();
  });

  it('should keep only the room types with free rooms for the dates', () => {
    getSpy.mockImplementation((endpoint: string) =>
      endpoint === 'availability'
        ? of([
            {
              roomType: {
                id: 2,
                name: 'Suite Familiar',
                capacity: 4,
                baseRate: 300000,
                images: [],
              },
              available: 3,
              rooms: [],
              nights: 2,
              total: 600000,
            },
          ])
        : of(mockRooms),
    );
    component.checkIn = '2099-01-10';
    component.checkOut = '2099-01-12';
    component.guests = 2;

    component.applyFilters();

    const llamada = getSpy.mock.calls.find((c) => c[0] === 'availability');
    const params = llamada?.[1] as HttpParams;
    expect(params.get('checkIn')).toBe('2099-01-10');
    expect(params.get('checkOut')).toBe('2099-01-12');
    expect(params.get('guests')).toBe('2');
    expect(component.roomTypes.map((r) => r.id)).toEqual([2]);
    expect(component.disponibilidad.get(2)?.total).toBe(600000);
  });

  it('should clear filters and reload room types', () => {
    component.guests = 3;
    component.typeId = 2;
    component.minPrice = 100000;
    component.maxPrice = 400000;

    getSpy.mockClear();

    component.clearFilters();

    expect(component.guests).toBe(1);
    expect(component.typeId).toBeNull();
    expect(component.minPrice).toBeNull();
    expect(component.maxPrice).toBeNull();
    expect(component.checkIn).toBe('');
    expect(component.disponibilidad.size).toBe(0);
    expect(getSpy).toHaveBeenCalledWith('room-types');
  });

  it('should display an error when the API request fails', () => {
    getSpy.mockReturnValue(throwError(() => new Error('Server error')));

    component.loadRoomTypes();

    expect(component.loading).toBe(false);
    expect(component.error).toContain('No fue posible cargar');
  });
});
