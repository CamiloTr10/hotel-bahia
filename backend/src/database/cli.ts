// Uso: node dist/database/cli.js migrate | revert | seed
import '../load-env.js';
import { createDataSource } from './data-source.js';
import { runSeed } from './seed/seed.js';

const comando = process.argv[2];
const ds = createDataSource();
await ds.initialize();

try {
  if (comando === 'migrate') {
    const hechas = await ds.runMigrations({ transaction: 'each' });
    console.log(
      hechas.length
        ? `Migraciones aplicadas: ${hechas.map((m) => m.name).join(', ')}`
        : 'La base ya estaba al día',
    );
  } else if (comando === 'revert') {
    await ds.undoLastMigration();
    console.log('Se revirtió la última migración');
  } else if (comando === 'seed') {
    await runSeed(ds);
    console.log('Datos semilla cargados');
  } else {
    console.error('Comando desconocido. Usa: migrate | revert | seed');
    process.exitCode = 1;
  }
} catch (err) {
  console.error(err);
  process.exitCode = 1;
} finally {
  await ds.destroy();
}
