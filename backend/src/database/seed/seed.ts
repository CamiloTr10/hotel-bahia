import bcrypt from 'bcrypt';
import type { DataSource } from 'typeorm';
import { RoomType } from '../entities/room-type.entity.js';
import { Room } from '../entities/room.entity.js';
import { Season } from '../entities/season.entity.js';
import { RoomStock, StockItem, StockKind } from '../entities/stock.entity.js';
import { User } from '../entities/user.entity.js';
import {
  roomTypes,
  rooms,
  seasons,
  stockItems,
  tiposConMinibar,
  users,
} from './seed-data.js';

/**
 * Carga los datos iniciales. Se puede correr varias veces: lo que ya existe
 * (por nombre, número o correo) no se toca.
 */
export async function runSeed(
  ds: DataSource,
  env: NodeJS.ProcessEnv = process.env,
) {
  const faltantes = users
    .map((u) => u.passwordEnv)
    .filter((name) => !env[name]);
  if (faltantes.length) {
    throw new Error(`Faltan variables para el seed: ${faltantes.join(', ')}`);
  }

  await ds.transaction(async (m) => {
    await m
      .createQueryBuilder()
      .insert()
      .into(RoomType)
      .values(roomTypes)
      .orIgnore()
      .execute();

    const tipos = await m.find(RoomType);
    const idPorNombre = new Map(tipos.map((t) => [t.name, t.id]));

    await m
      .createQueryBuilder()
      .insert()
      .into(Room)
      .values(
        rooms.map((r) => ({
          number: r.number,
          floor: r.floor,
          status: r.status,
          roomTypeId: idPorNombre.get(r.type)!,
        })),
      )
      .orIgnore()
      .execute();

    for (const season of seasons) {
      if (await m.existsBy(Season, { name: season.name })) continue;
      await m.insert(Season, season);
    }

    await m
      .createQueryBuilder()
      .insert()
      .into(StockItem)
      .values(
        stockItems.map(({ name, kind, price }) => ({ name, kind, price })),
      )
      .orIgnore()
      .execute();
    const articulos = await m.find(StockItem);
    const habitaciones = await m.find(Room, { relations: { roomType: true } });
    const existencias = habitaciones.flatMap((h) =>
      articulos
        .filter(
          (a) =>
            a.kind !== StockKind.MINIBAR ||
            tiposConMinibar.includes(h.roomType?.name ?? ''),
        )
        .map((a) => {
          const d = stockItems.find((s) => s.name === a.name);
          return {
            roomId: h.id,
            itemId: a.id,
            quantity: d?.quantity ?? 0,
            minQuantity: d?.min ?? 0,
          };
        }),
    );
    if (existencias.length) {
      await m
        .createQueryBuilder()
        .insert()
        .into(RoomStock)
        .values(existencias)
        .orIgnore()
        .execute();
    }

    for (const u of users) {
      const existe = await m.existsBy(User, { email: u.email });
      if (existe) continue;
      await m.insert(User, {
        name: u.name,
        email: u.email.toLowerCase(),
        role: u.role,
        passwordHash: await bcrypt.hash(env[u.passwordEnv]!, 10),
      });
    }
  });
}
