# API Hotel Bahía

Backend en NestJS 12 (ESM, Vitest) con PostgreSQL y TypeORM.

## Correr en local

1. Copiar `.env.example` a `.env` en la raíz del repo y poner contraseñas propias.
2. Levantar la base (queda en el puerto 5433):
   ```bash
   docker compose up -d db
   ```
3. Instalar, migrar y cargar datos:
   ```bash
   cd backend
   npm install
   npm run migration:run
   npm run seed
   npm run start:dev      # http://localhost:3000/health
   ```

El seed crea 3 tipos de habitación, 15 habitaciones y tres usuarios de prueba (`admin@hotelbahia.test`, `recepcion@hotelbahia.test`, `huesped@hotelbahia.test`) con las contraseñas de `SEED_*_PASSWORD`.

## Scripts

| Script | Qué hace |
|---|---|
| `npm run start:dev` | Servidor con recarga |
| `npm run lint` / `lint:fix` | ESLint (sin advertencias permitidas) |
| `npm test` | Pruebas unitarias |
| `npm run test:cov` | Unitarias con cobertura (mínimo 70 % de ramas) |
| `npm run test:e2e` | Pruebas e2e (necesitan la base arriba) |
| `npm run migration:run` | Aplica las migraciones pendientes |
| `npm run migration:revert` | Revierte la última migración |
| `npm run seed` | Carga los datos semilla (se puede repetir) |
| `npm run build` | Compila a `dist/` |

## Reglas para migraciones

- Nunca editar una migración que ya está en `main`: se crea una nueva.
- Solo cambios que no rompan la versión anterior (agregar tablas o columnas con valor por defecto). Así el rollback a la versión anterior sigue funcionando.
