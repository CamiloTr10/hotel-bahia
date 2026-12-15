import type { MigrationInterface, QueryRunner } from 'typeorm';

// Solo agrega tablas: compatible con la versión anterior de la API
export class Dotacion1797300000000 implements MigrationInterface {
  name = 'Dotacion1797300000000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(
      `CREATE TYPE stock_kind AS ENUM ('TOALLA', 'KIT', 'MINIBAR')`,
    );
    await q.query(`
      CREATE TABLE stock_items (
        id serial PRIMARY KEY,
        name varchar(80) NOT NULL UNIQUE,
        kind stock_kind NOT NULL,
        price numeric(12,2) NOT NULL CHECK (price >= 0)
      )`);
    await q.query(`
      CREATE TABLE room_stock (
        room_id integer NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
        item_id integer NOT NULL REFERENCES stock_items(id),
        quantity integer NOT NULL CHECK (quantity >= 0),
        min_quantity integer NOT NULL DEFAULT 0 CHECK (min_quantity >= 0),
        PRIMARY KEY (room_id, item_id)
      )`);
    await q.query(`
      CREATE TABLE consumptions (
        id serial PRIMARY KEY,
        reservation_id integer NOT NULL REFERENCES reservations(id),
        room_id integer NOT NULL REFERENCES rooms(id),
        item_id integer NOT NULL REFERENCES stock_items(id),
        quantity integer NOT NULL CHECK (quantity > 0),
        unit_price numeric(12,2) NOT NULL CHECK (unit_price >= 0),
        created_at timestamptz NOT NULL DEFAULT now()
      )`);
    await q.query(
      `CREATE INDEX idx_consumptions_reservation ON consumptions (reservation_id)`,
    );
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE consumptions`);
    await q.query(`DROP TABLE room_stock`);
    await q.query(`DROP TABLE stock_items`);
    await q.query(`DROP TYPE stock_kind`);
  }
}
