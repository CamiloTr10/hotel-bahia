import { DataSource, type DataSourceOptions } from 'typeorm';
import { RoomType } from './entities/room-type.entity.js';
import { Room } from './entities/room.entity.js';
import { User } from './entities/user.entity.js';
import { EsquemaInicial1796688000000 } from './migrations/1796688000000-esquema-inicial.js';

export const entities = [RoomType, Room, User];
export const migrations = [EsquemaInicial1796688000000];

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
