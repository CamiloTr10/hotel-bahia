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

El enunciado permite usar herramientas de IA siempre que se declare. Este es nuestro uso:

- **Camilo López (CamiloTr10):** usó Claude (Claude Code) como asistente para generar buena parte del backend (módulos, pruebas unitarias, e2e y de concurrencia), los workflows de GitHub Actions, el Dockerfile, el `compose.yaml`, varias pantallas del frontend y la documentación, además de para depurar fallos del CI y del despliegue. Todo lo revisó antes de subirlo: corrió lint, pruebas y build en local, probó las pantallas en el navegador y comprobó el despliegue en Render y GitHub Pages.
- **Nicolás (NicoNGB7):** usó Claude para guiarse en el flujo de Git y GitHub (el orden para revisar, aprobar y fusionar los PR del backend y cómo actuar ante los conflictos) y para generar la pantalla de dotación (#35): el componente de Angular, la ruta, el enlace del menú y el método `put` del `ApiService`, siguiendo la estructura de `features/panel`. La verificó con lint, pruebas y build, y en el navegador: bajó las toallas a 0, apareció la alerta y la fila en rojo, las subió a 4 y la alerta desapareció. Después pasó el CI y el PR #46 fue aprobado.
- **Yully (Yully05):** usó IA para incorporar sus partes al proyecto (pantallas del catálogo y del CRUD de habitaciones y tipos) y para corroborar sus commits antes de subirlos. Verificó los cambios en el navegador y con el CI de cada PR.

Lo generado con IA pasó por el mismo proceso que el resto del código: rama, Pull Request revisado por otro integrante y CI en verde antes de entrar a `main`. Los tres podemos explicar cualquier archivo del repositorio.
