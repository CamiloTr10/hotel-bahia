import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Room } from './room.entity.js';

// PostgreSQL devuelve numeric como texto; lo pasamos a número
export const numeric = {
  to: (v: number) => v,
  from: (v: string | null) => (v === null ? v : Number(v)),
};

@Entity('room_types')
@Check('room_types_capacity_check', '"capacity" > 0')
@Check('room_types_base_rate_check', '"base_rate" >= 0')
export class RoomType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 60, unique: true })
  name: string;

  @Column({ type: 'text', default: '' })
  description: string;

  @Column({ type: 'int' })
  capacity: number;

  // numeric llega como string desde pg; lo pasamos a number al leer
  @Column({
    name: 'base_rate',
    type: 'numeric',
    precision: 12,
    scale: 2,
    transformer: numeric,
  })
  baseRate: number;

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  amenities: string[];

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  images: string[];

  @OneToMany('Room', (room: Room) => room.roomType)
  rooms: Room[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
