import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { numeric } from './room-type.entity.js';

// Temporadas altas: cada noche dentro del rango sube según el porcentaje
@Entity('seasons')
export class Season {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 80 })
  name: string;

  @Column({ name: 'start_date', type: 'date' })
  startDate: string;

  @Column({ name: 'end_date', type: 'date' })
  endDate: string;

  @Column({
    name: 'surcharge_pct',
    type: 'numeric',
    precision: 5,
    scale: 2,
    transformer: numeric,
  })
  surchargePct: number;
}
