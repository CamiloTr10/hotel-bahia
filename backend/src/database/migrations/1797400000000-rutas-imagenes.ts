import type { MigrationInterface, QueryRunner } from 'typeorm';

// Las bases sembradas antes del cambio del seed guardaron '/assets/...'.
// Con la barra inicial la imagen ignora el base-href y en GitHub Pages
// (/hotel-bahia/) da 404; la ruta relativa funciona en local y en Pages.
export class RutasImagenes1797400000000 implements MigrationInterface {
  name = 'RutasImagenes1797400000000';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`
      UPDATE room_types
      SET images = ARRAY(
        SELECT regexp_replace(img, '^/assets/', 'assets/')
        FROM unnest(images) WITH ORDINALITY AS t(img, n)
        ORDER BY n
      )
      WHERE EXISTS (SELECT 1 FROM unnest(images) AS img WHERE img LIKE '/assets/%')`);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`
      UPDATE room_types
      SET images = ARRAY(
        SELECT regexp_replace(img, '^assets/', '/assets/')
        FROM unnest(images) WITH ORDINALITY AS t(img, n)
        ORDER BY n
      )
      WHERE EXISTS (SELECT 1 FROM unnest(images) AS img WHERE img LIKE 'assets/%')`);
  }
}
