# Changelog

Todos los cambios importantes del proyecto. Formato basado en
[Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y versiones con
[SemVer](https://semver.org/lang/es/).

## [1.0.0] - 2026-12-15

### Agregado
- Sistema completo desplegado en la nube con despliegue continuo.
- Navegación principal y pie de página con la versión y el commit en ejecución.
- Pantalla de dotación con alertas de existencias bajas.
- Documentación final: README, API, despliegue y declaración de uso de IA.

## [0.3.0] - 2026-12-15

### Agregado
- Dotación por habitación (toallas, kits y minibar), consumos cargados a la cuenta y alertas de existencias bajas (RF-05).
- Recepción: check-in, check-out, cambio de habitación y cuenta de la estadía en PDF (RF-06).
- Panel administrativo con ocupación diaria, ingresos por mes y reservas por estado (RF-07).
- Prueba automática de concurrencia: dos confirmaciones simultáneas de la misma habitación dan 200 y 409 (RF-09).
- Despliegue continuo: imagen en GHCR por commit, despliegue en Render, smoke test y frontend en GitHub Pages.
- Rollback manual a una imagen anterior y monitor externo de `/health`.
- Pantallas de recepción, calendario de ocupación y panel.

## [0.2.0] - 2026-12-15

### Agregado
- Login con JWT y permisos por rol: administrador, recepcionista y huésped (RF-08).
- Disponibilidad por fechas y calendario mensual de ocupación (RF-02).
- Reservas con validación de fechas, capacidad y solapamiento, código único, recargo de temporada alta y cancelación sin cargo hasta 48 h antes (RF-03).
- `GET /version`, `GET /metrics` y logs en JSON.
- Dockerfile multi-stage sin root con HEALTHCHECK y `compose.yaml` con base de datos, API y frontend.
- Releases automáticas con zip y `SHA256SUMS.txt`.
- Pantallas de login, búsqueda por fechas, reserva y mis reservas.

### Cambiado
- Crear, editar y borrar del inventario ahora exige rol de administrador.

## [0.1.0] - 2026-12-14

### Agregado
- Catálogo de habitaciones con filtros por huéspedes, tipo y precio (RF-01).
- CRUD de tipos de habitación y habitaciones con estado operativo; una habitación en mantenimiento no se reserva (RF-04).
- Migraciones de PostgreSQL y datos semilla: 3 tipos, 15 habitaciones y un usuario por rol (RF-08).
- `GET /health` con chequeo de la base de datos.
- Integración continua con lint, pruebas unitarias (cobertura mínima de ramas 70 %), e2e con PostgreSQL y build en paralelo.
- Rama `main` protegida con revisión obligatoria y checks del CI.
- Proyecto Angular con el catálogo.

[1.0.0]: https://github.com/CamiloTr10/hotel-bahia/compare/v0.3.0...v1.0.0
[0.3.0]: https://github.com/CamiloTr10/hotel-bahia/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/CamiloTr10/hotel-bahia/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/CamiloTr10/hotel-bahia/releases/tag/v0.1.0
