import { existsSync } from 'node:fs';

// En local las variables salen del .env (en backend/ o en la raíz del repo).
// En la nube no hay archivo: las pone la plataforma.
for (const file of ['.env', '../.env']) {
  if (existsSync(file)) {
    process.loadEnvFile(file);
    break;
  }
}
