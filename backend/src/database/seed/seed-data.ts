import { RoomStatus } from '../entities/room.entity.js';
import { StockKind } from '../entities/stock.entity.js';
import { UserRole } from '../entities/user.entity.js';

export interface RoomTypeSeed {
  name: string;
  description: string;
  capacity: number;
  baseRate: number;
  amenities: string[];
  images: string[];
}

export interface RoomSeed {
  number: string;
  floor: number;
  type: string;
  status: RoomStatus;
}

export interface SeasonSeed {
  name: string;
  startDate: string;
  endDate: string;
  surchargePct: number;
}

export interface UserSeed {
  name: string;
  email: string;
  role: UserRole;
  passwordEnv: string;
}

// Tarifas por noche en pesos colombianos
export const roomTypes: RoomTypeSeed[] = [
  {
    name: 'Sencilla',
    description: 'Habitación con cama semidoble, ideal para viajes de trabajo.',
    capacity: 1,
    baseRate: 180000,
    amenities: ['Wi-Fi', 'Aire acondicionado', 'TV', 'Baño privado'],
    images: [
      '/assets/habitaciones/sencilla-1.jpg',
      '/assets/habitaciones/sencilla-2.jpg',
    ],
  },
  {
    name: 'Doble',
    description: 'Dos camas dobles y balcón con vista al mar.',
    capacity: 3,
    baseRate: 260000,
    amenities: [
      'Wi-Fi',
      'Aire acondicionado',
      'TV',
      'Baño privado',
      'Minibar',
      'Balcón',
    ],
    images: [
      '/assets/habitaciones/doble-1.jpg',
      '/assets/habitaciones/doble-2.jpg',
    ],
  },
  {
    name: 'Suite',
    description: 'Cama king, sala independiente y jacuzzi.',
    capacity: 4,
    baseRate: 450000,
    amenities: [
      'Wi-Fi',
      'Aire acondicionado',
      'TV',
      'Baño privado',
      'Minibar',
      'Jacuzzi',
      'Sala',
    ],
    images: [
      '/assets/habitaciones/suite-1.jpg',
      '/assets/habitaciones/suite-2.jpg',
    ],
  },
];

function piso(floor: number, type: string, cantidad: number): RoomSeed[] {
  return Array.from({ length: cantidad }, (_, i) => ({
    number: `${floor}${String(i + 1).padStart(2, '0')}`,
    floor,
    type,
    status: RoomStatus.DISPONIBLE,
  }));
}

// 6 sencillas en el piso 1, 6 dobles en el 2 y 3 suites en el 3
export const rooms: RoomSeed[] = [
  ...piso(1, 'Sencilla', 6),
  ...piso(2, 'Doble', 6),
  ...piso(3, 'Suite', 3),
];

// Las contraseñas no van en el repo: se leen de estas variables de entorno
export const users: UserSeed[] = [
  {
    name: 'Administrador',
    email: 'admin@hotelbahia.test',
    role: UserRole.ADMIN,
    passwordEnv: 'SEED_ADMIN_PASSWORD',
  },
  {
    name: 'Recepción',
    email: 'recepcion@hotelbahia.test',
    role: UserRole.RECEPCIONISTA,
    passwordEnv: 'SEED_RECEPCION_PASSWORD',
  },
  {
    name: 'Huésped Demo',
    email: 'huesped@hotelbahia.test',
    role: UserRole.HUESPED,
    passwordEnv: 'SEED_HUESPED_PASSWORD',
  },
];

// Temporadas altas (RF-03): las noches dentro del rango llevan recargo
export const seasons: SeasonSeed[] = [
  {
    name: 'Fin de año 2026',
    startDate: '2026-12-15',
    endDate: '2027-01-15',
    surchargePct: 25,
  },
  {
    name: 'Semana Santa 2027',
    startDate: '2027-03-21',
    endDate: '2027-03-28',
    surchargePct: 20,
  },
  {
    name: 'Mitad de año 2027',
    startDate: '2027-06-15',
    endDate: '2027-07-15',
    surchargePct: 15,
  },
  {
    name: 'Fin de año 2027',
    startDate: '2027-12-15',
    endDate: '2028-01-15',
    surchargePct: 25,
  },
];

// Dotación (RF-05). Toallas y kits en todas; minibar en dobles y suites.
export const stockItems = [
  { name: 'Toallas', kind: StockKind.TOALLA, price: 0, quantity: 4, min: 2 },
  { name: 'Kit de aseo', kind: StockKind.KIT, price: 0, quantity: 2, min: 1 },
  {
    name: 'Agua 600 ml',
    kind: StockKind.MINIBAR,
    price: 5000,
    quantity: 4,
    min: 1,
  },
  {
    name: 'Gaseosa',
    kind: StockKind.MINIBAR,
    price: 6000,
    quantity: 4,
    min: 1,
  },
  {
    name: 'Cerveza',
    kind: StockKind.MINIBAR,
    price: 9000,
    quantity: 4,
    min: 1,
  },
  {
    name: 'Papas fritas',
    kind: StockKind.MINIBAR,
    price: 7000,
    quantity: 3,
    min: 1,
  },
];
export const tiposConMinibar = ['Doble', 'Suite'];
