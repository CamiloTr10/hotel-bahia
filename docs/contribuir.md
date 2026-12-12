# Cómo trabajamos en el repo

## Flujo de un cambio

1. Tomar un issue (o crearlo si no existe).
2. Crear una rama desde `main` actualizada:
   ```bash
   git switch main && git pull
   git switch -c feat/5-catalogo-api
   ```
   Prefijos: `feat/`, `fix/`, `ci/`, `docs/`, `test/`, `chore/`, seguidos del número del issue.
3. Commits con [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/):
   `feat: filtro por precio en el catálogo`, `fix: validar capacidad`, `test: casos de habitación en mantenimiento`.
4. Abrir el PR contra `main` con `Closes #N` en la descripción. El título del PR también debe seguir el formato, porque es el mensaje que queda al hacer *squash merge*.
5. Revisión de otro integrante (rotación: a Camilo lo revisa Yully, a Yully Nicolás y a Nicolás Camilo).
6. Con CI en verde y la aprobación, *squash and merge*. La rama se borra sola.

## Qué revisa el CI

| Trabajo | Qué hace |
|---|---|
| `commits` | Que cada commit del PR cumpla Conventional Commits |
| `titulo-pr` | Que el título del PR cumpla el mismo formato |
| `backend-lint` | ESLint sin errores ni advertencias |
| `backend-unit` | Pruebas unitarias con cobertura de ramas mínima del 70 % |
| `backend-e2e` | Pruebas e2e contra un PostgreSQL real (migraciones y seed incluidos) |
| `backend-build` | Que compile |
| `frontend-lint`, `frontend-test`, `frontend-build` | Lo mismo para Angular |

Los trabajos de backend y frontend se saltan solos mientras la carpeta no tenga `package.json`.

## Scripts que el CI espera

**backend/package.json**: `lint`, `test:cov`, `test:e2e`, `build`, `migration:run` y `seed`.

El backend usa NestJS 12 con Vitest (no Jest), módulos ESM y ESLint. Cómo levantarlo en local: `backend/README.md`. Rutas de la API: `docs/api.md`.

**frontend/package.json**: `lint`, `test:ci` y `build`.
`test:ci` debe correr las pruebas una sola vez y sin abrir navegador. Con Karma:
`"test:ci": "ng test --watch=false --browsers=ChromeHeadless"`. Con Vitest basta `"test:ci": "ng test --watch=false"`.
Para `lint`: `ng add @angular-eslint/schematics`.

## Secretos

Nunca subir `.env`, contraseñas, tokens ni la cadena de conexión de la base. Copiar `.env.example` a `.env` en local. En la nube los valores van en GitHub Secrets o en Render. Si algo se sube por error, avisar al grupo para rotarlo de inmediato.
