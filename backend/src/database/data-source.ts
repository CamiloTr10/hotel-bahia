import { DataSource, type DataSourceOptions } from 'typeorm';
import { Reservation } from './entities/reservation.entity.js';
import { RoomType } from './entities/room-type.entity.js';
import { Room } from './entities/room.entity.js';
import { Season } from './entities/season.entity.js';
import { Consumption, RoomStock, StockItem } from './entities/stock.entity.js';
import { User } from './entities/user.entity.js';
import { EsquemaInicial1796688000000 } from './migrations/1796688000000-esquema-inicial.js';
import { Reservas1797200000000 } from './migrations/1797200000000-reservas.js';
import { Dotacion1797300000000 } from './migrations/1797300000000-dotacion.js';
import { RutasImagenes1797400000000 } from './migrations/1797400000000-rutas-imagenes.js';

export const entities = [
  RoomType,
  Room,
  User,
  Season,
  Reservation,
  StockItem,
  RoomStock,
  Consumption,
];
export const migrations = [
  EsquemaInicial1796688000000,
  Reservas1797200000000,
  Dotacion1797300000000,
  RutasImagenes1797400000000,
];

export function databaseOptions(): DataSourceOptions {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('Falta la variable DATABASE_URL (ver .env.example)');
  }
  return {
    type: 'postgres',
    url,
    entities,
    migrations,
    // el esquema solo cambia por migraciones
    synchronize: false,
    // en Neon el SSL va en la URL (?sslmode=require), no hace falta configurarlo aquí
  };
}

export const createDataSource = () => new DataSource(databaseOptions());
