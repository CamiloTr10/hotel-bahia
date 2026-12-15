
export enum RoomStatus {
  DISPONIBLE = 'DISPONIBLE',
  OCUPADA = 'OCUPADA',
  EN_LIMPIEZA = 'EN_LIMPIEZA',
  EN_MANTENIMIENTO = 'EN_MANTENIMIENTO',
}

export interface Room {
  id: number;
  number: string;
  floor: number;
  status: RoomStatus;
  roomTypeId: number;
  roomType?: {
    id: number;
    name: string;
    capacity: number;
    baseRate: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateRoom {
  number: string;
  floor: number;
  roomTypeId: number;
  status?: RoomStatus;
}

export interface UpdateRoom {
  number?: string;
  floor?: number;
  roomTypeId?: number;
}

export interface UpdateRoomStatus {
  status: RoomStatus;
}
