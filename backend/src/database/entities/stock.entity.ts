import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { numeric } from './room-type.entity.js';

export enum StockKind {
  TOALLA = 'TOALLA',
  KIT = 'KIT',
  MINIBAR = 'MINIBAR',
}

// Artículos de dotación (RF-05). Solo los del minibar se cobran.
@Entity('stock_items')
export class StockItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 80, unique: true })
  name: string;

  @Column({ type: 'enum', enum: StockKind, enumName: 'stock_kind' })
  kind: StockKind;

  @Column({ type: 'numeric', precision: 12, scale: 2, transformer: numeric })
  price: number;
}

// Existencias de cada artículo en cada habitación
@Entity('room_stock')
export class RoomStock {
  @PrimaryColumn({ name: 'room_id' })
  roomId: number;

  @PrimaryColumn({ name: 'item_id' })
  itemId: number;

  @ManyToOne(() => StockItem)
  @JoinColumn({ name: 'item_id' })
  item?: StockItem;

  @Column()
  quantity: number;

  // por debajo o igual a esto se genera alerta
  @Column({ name: 'min_quantity' })
  minQuantity: number;
}

// Consumo del minibar cargado a la cuenta de una reserva
@Entity('consumptions')
export class Consumption {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'reservation_id' })
  reservationId: number;

  @Column({ name: 'room_id' })
  roomId: number;

  @Column({ name: 'item_id' })
  itemId: number;

  @ManyToOne(() => StockItem)
  @JoinColumn({ name: 'item_id' })
  item?: StockItem;

  @Column()
  quantity: number;

  // precio del momento, por si luego cambia
  @Column({
    name: 'unit_price',
    type: 'numeric',
    precision: 12,
    scale: 2,
    transformer: numeric,
  })
  unitPrice: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
