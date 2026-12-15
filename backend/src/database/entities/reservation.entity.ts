import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { numeric } from './room-type.entity.js';
import { Room } from './room.entity.js';
import { User } from './user.entity.js';

export enum ReservationStatus {
  PENDIENTE = 'PENDIENTE',
  CONFIRMADA = 'CONFIRMADA',
  EN_CURSO = 'EN_CURSO',
  FINALIZADA = 'FINALIZADA',
  CANCELADA = 'CANCELADA',
}

// Estados que ocupan la habitación (la base no deja que se solapen, RF-09)
export const ESTADOS_QUE_OCUPAN = [
  ReservationStatus.CONFIRMADA,
  ReservationStatus.EN_CURSO,
];

@Entity('reservations')
@Index('idx_reservations_user', ['userId'])
export class Reservation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 12, unique: true })
  code: string;

  @Column({ name: 'user_id' })
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @Column({ name: 'room_id' })
  roomId: number;

  @ManyToOne(() => Room)
  @JoinColumn({ name: 'room_id' })
  room?: Room;

  @Column({ name: 'check_in', type: 'date' })
  checkIn: string;

  @Column({ name: 'check_out', type: 'date' })
  checkOut: string;

  @Column()
  guests: number;

  @Column({
    type: 'enum',
    enum: ReservationStatus,
    enumName: 'reservation_status',
    default: ReservationStatus.PENDIENTE,
  })
  status: ReservationStatus;

  // noches × tarifa con recargo de temporada, calculado al reservar
  @Column({ type: 'numeric', precision: 12, scale: 2, transformer: numeric })
  total: number;

  @Column({
    name: 'cancellation_fee',
    type: 'numeric',
    precision: 12,
    scale: 2,
    default: 0,
    transformer: numeric,
  })
  cancellationFee: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
