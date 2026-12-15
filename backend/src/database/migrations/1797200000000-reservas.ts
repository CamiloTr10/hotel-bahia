import type { MigrationInterface, QueryRunner } from 'typeorm';

// Solo agrega tablas: la versión anterior de la API sigue funcionando con este esquema
export class Reservas1797200000000 implements MigrationInterface {
  name = 'Reservas1797200000000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE EXTENSION IF NOT EXISTS btree_gist`);
    await q.query(`
      CREATE TABLE seasons (
        id serial PRIMARY KEY,
        name varchar(80) NOT NULL,
        start_date date NOT NULL,
        end_date date NOT NULL,
        surcharge_pct numeric(5,2) NOT NULL CHECK (surcharge_pct >= 0),
        CONSTRAINT seasons_range_check CHECK (end_date >= start_date)
      )`);
    await q.query(`
      CREATE TYPE reservation_status AS ENUM
        ('PENDIENTE', 'CONFIRMADA', 'EN_CURSO', 'FINALIZADA', 'CANCELADA')`);
    await q.query(`
      CREATE TABLE reservations (
        id serial PRIMARY KEY,
        code varchar(12) NOT NULL UNIQUE,
        user_id integer NOT NULL REFERENCES users(id),
        room_id integer NOT NULL REFERENCES rooms(id),
        check_in date NOT NULL,
        check_out date NOT NULL,
        guests integer NOT NULL CHECK (guests > 0),
        status reservation_status NOT NULL DEFAULT 'PENDIENTE',
        total numeric(12,2) NOT NULL CHECK (total >= 0),
        cancellation_fee numeric(12,2) NOT NULL DEFAULT 0,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT reservations_dates_check CHECK (check_out > check_in),
        -- RF-09: dos reservas activas de la misma habitación no pueden cruzarse
        CONSTRAINT reservations_no_overlap EXCLUDE USING gist (
          room_id WITH =,
          daterange(check_in, check_out) WITH &&
        ) WHERE (status IN ('CONFIRMADA', 'EN_CURSO'))
      )`);
    await q.query(
      `CREATE INDEX idx_reservations_user ON reservations (user_id)`,
    );
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE reservations`);
    await q.query(`DROP TYPE reservation_status`);
    await q.query(`DROP TABLE seasons`);
  }
}
