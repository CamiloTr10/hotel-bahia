import type { MigrationInterface, QueryRunner } from 'typeorm';

export class EsquemaInicial1796688000000 implements MigrationInterface {
  name = 'EsquemaInicial1796688000000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`
      CREATE TYPE room_status AS ENUM ('DISPONIBLE', 'OCUPADA', 'EN_LIMPIEZA', 'EN_MANTENIMIENTO')
    `);
    await q.query(`
      CREATE TYPE user_role AS ENUM ('HUESPED', 'RECEPCIONISTA', 'ADMIN')
    `);

    await q.query(`
      CREATE TABLE room_types (
        id          SERIAL PRIMARY KEY,
        name        VARCHAR(60)    NOT NULL UNIQUE,
        description TEXT           NOT NULL DEFAULT '',
        capacity    INT            NOT NULL CHECK (capacity > 0),
        base_rate   NUMERIC(12, 2) NOT NULL CHECK (base_rate >= 0),
        amenities   TEXT[]         NOT NULL DEFAULT '{}',
        images      TEXT[]         NOT NULL DEFAULT '{}',
        created_at  TIMESTAMPTZ    NOT NULL DEFAULT now(),
        updated_at  TIMESTAMPTZ    NOT NULL DEFAULT now()
      )
    `);

    await q.query(`
      CREATE TABLE rooms (
        id           SERIAL PRIMARY KEY,
        number       VARCHAR(10) NOT NULL UNIQUE,
        floor        INT         NOT NULL,
        status       room_status NOT NULL DEFAULT 'DISPONIBLE',
        room_type_id INT         NOT NULL REFERENCES room_types (id) ON DELETE RESTRICT,
        created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);
    await q.query(`CREATE INDEX idx_rooms_room_type ON rooms (room_type_id)`);

    await q.query(`
      CREATE TABLE users (
        id            SERIAL PRIMARY KEY,
        name          VARCHAR(120) NOT NULL,
        email         VARCHAR(160) NOT NULL UNIQUE,
        password_hash VARCHAR      NOT NULL,
        role          user_role    NOT NULL DEFAULT 'HUESPED',
        created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
      )
    `);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE users`);
    await q.query(`DROP TABLE rooms`);
    await q.query(`DROP TABLE room_types`);
    await q.query(`DROP TYPE user_role`);
    await q.query(`DROP TYPE room_status`);
  }
}
