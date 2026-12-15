# Hotel Bahía
Sistema de gestión hotelera con despliegue continuo. Proyecto final de Desarrollo de Software II, Univalle Tuluá.

## Equipo
- Camilo López (CamiloTr10) - 202459691: plataforma y backend base
- Yully Velandia (Yully05) - 202380766: frontend y reservas
- Nicolás González Bolaños (NicoNGB7) - 202459700: dotación, recepción y concurrencia

## En línea
- Aplicación: https://camilotr10.github.io/hotel-bahia/
- API: https://hotel-bahia-api-hglx.onrender.com (estado en `/health`)
- Versión en ejecución: `GET /version` de la API (también aparece en el pie de la página)

Usuarios de demostración: `admin@hotelbahia.test`, `recepcion@hotelbahia.test` y
`huesped@hotelbahia.test` (las contraseñas se configuran en Render, no están en el repo).

## Tecnologías
NestJS, TypeScript, TypeORM, PostgreSQL, Angular, Docker, GitHub Actions, Render, Neon y GitHub Pages.

## Qué hace
| Requerimiento | Dónde |
|---|---|
| RF-01 Catálogo con filtros | `/` |
| RF-02 Disponibilidad y calendario | `/reservar`, `/recepcion` (pestaña calendario) |
| RF-03 Reservas | `/reservar`, `/mis-reservas` |
| RF-04 Inventario | `/habitaciones`, `/tipos-habitacion` |
| RF-05 Dotación y minibar | `/dotacion`, minibar en `/recepcion` |
| RF-06 Recepción y cuenta en PDF | `/recepcion` |
| RF-07 Panel | `/panel` |
| RF-08 Login por rol, migraciones y seed | `/login`, `backend/src/database` |
| RF-09 Concurrencia | `backend/test/concurrencia.e2e-spec.ts` |

Rutas de la API: `docs/api.md`.

## Correr en local
Requisitos: Git, Node 22+ y Docker Desktop.
1. Copiar .env.example a .env
2. docker compose up -d db
3. En backend/: npm install, npm run migration:run, npm run seed, npm run start:dev
4. Probar http://localhost:3000/health

Más detalle: backend/README.md y docs/api.md

Todo con Docker (base, API y frontend): `docker compose up --build` y abrir http://localhost:8080.

## Pruebas
En `backend/`: `npm run lint`, `npm run test:cov` (unitarias con cobertura de ramas mínima de 70 %)
y `npm run test:e2e` (necesita la base arriba; incluye la prueba de concurrencia).
En `frontend/`: `npm run lint` y `npm run test:ci`.

## Despliegue y versiones
Cada merge a `main` se despliega solo; las versiones salen de etiquetas `v*`.
El paso a paso, el rollback y el monitoreo están en `docs/despliegue.md`. Historial en `CHANGELOG.md`.

## Cómo trabajamos
Issue, rama propia, PR revisado por otro y Conventional Commits. Ver docs/contribuir.md

## Uso de IA
[Lo completamos luego]