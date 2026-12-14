export type ReservationStatus =
  'PENDIENTE' | 'CONFIRMADA' | 'EN_CURSO' | 'FINALIZADA' | 'CANCELADA';

export const ESTADOS: Record<ReservationStatus, string> = {
  PENDIENTE: 'Pendiente',
  CONFIRMADA: 'Confirmada',
  EN_CURSO: 'En curso',
  FINALIZADA: 'Finalizada',
  CANCELADA: 'Cancelada',
};

export interface Reservation {
  id: number;
  code: string;
  roomId: number;
  checkIn: string;
  checkOut: string;
  guests: number;
  status: ReservationStatus;
  total: number;
  cancellationFee: number;
  room?: { id: number; number: string; roomType?: { name: string } };
  user?: { name: string; email: string };
}

export interface Availability {
  roomType: { id: number; name: string; capacity: number; baseRate: number; images: string[] };
  available: number;
  rooms: { id: number; number: string }[];
  nights: number;
  total: number;
}
