#!/bin/sh
# Aplica migraciones (solo agregan, compatibles hacia atrás), carga el seed si
# hay contraseñas configuradas y arranca la API.
set -e
node dist/database/cli.js migrate
if [ -n "$SEED_ADMIN_PASSWORD" ]; then
  node dist/database/cli.js seed
fi
exec node dist/main.js
