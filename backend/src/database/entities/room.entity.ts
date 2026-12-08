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
import type { RoomType } from './room-type.entity.js';

export enum RoomStatus {
  DISPONIBLE = 'DISPONIBLE',
  OCUPADA = 'OCUPADA',
  EN_LIMPIEZA = 'EN_LIMPIEZA',
  EN_MANTENIMIENTO = 'EN_MANTENIMIENTO',
}

@Entity('rooms')
export class Room {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 10, unique: true })
  number: string;

  @Column({ type: 'int' })
  floor: number;

  @Column({
    type: 'enum',
    enum: RoomStatus,
    enumName: 'room_status',
    default: RoomStatus.DISPONIBLE,
  })
  status: RoomStatus;

  @Index('idx_rooms_room_type')
  @Column({ name: 'room_type_id' })
  roomTypeId: number;

  @ManyToOne('RoomType', (type: RoomType) => type.rooms, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'room_type_id',
    foreignKeyConstraintName: 'rooms_room_type_id_fkey',
  })
  roomType: RoomType;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
