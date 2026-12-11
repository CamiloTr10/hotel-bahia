# Plan de trabajo — Hotel Bahía (Desarrollo de Software II)

Equipo: **Yully**, **Nicolás**, **Camilo**. Base: `ENUNCIADO PROYECTO FINAL.pdf`.

> El enunciado no trae fechas para las entregas 1 a 3. Abajo se usan **semanas relativas (S1, S2…)**. Cuando tengan las fechas reales del campus virtual, asignen cada S a un día y recorten si hace falta.

---

## 0. Decisiones de equipo (se toman en la primera reunión, 1 hora)

| Tema | Decisión propuesta |
|---|---|
| Repositorio | **Un monorepo público** `hotel-bahia` con `backend/`, `frontend/`, `.github/workflows/`, `compose.yaml`, `docs/`. Público porque la protección de ramas y los paquetes GHCR públicos son gratis; en privado la protección de ramas pide plan de pago. |
| Stack | Backend **NestJS + TypeORM + PostgreSQL 16**; frontend **Angular**; Node LTS actual. Es lo que sugiere el enunciado. |
| Flujo Git | Issue → rama `tipo/NN-descripcion` → commits Conventional Commits → PR con `Closes #NN` → revisión de otro → **squash merge** (el título del PR es el mensaje de commit). |
| Revisores | Camilo lo revisa **Yully**; a Yully la revisa **Camilo**; a Nicolás lo revisa quien tenga menos carga (ver sección 1). Si alguien no responde en 24 h, cualquiera de los otros dos puede revisar. |
| Reparto | Cada uno tiene un área principal (sección 1), pero **cada uno debe tener al menos un PR en backend, uno en frontend y uno en pipeline/Docker**. Así todos pueden explicar cualquier archivo en la sustentación. |
| Reglas del negocio (a documentar en `docs/reglas.md`) | Temporada alta: fechas y % definidos en una tabla `season_rules` (ej. 15-dic a 15-ene y Semana Santa, +25 %). Recargo se aplica **por noche**. Cancelación ≥ 48 h antes del check-in: cargo 0; después: se cobra 1 noche. Ocupación nocturna: `check_in` incluida, `check_out` excluida. |
| Estados | Reserva: `PENDIENTE → CONFIRMADA → EN_CURSO → FINALIZADA`, y `CANCELADA` desde Pendiente/Confirmada. Habitación: `DISPONIBLE, OCUPADA, EN_LIMPIEZA, EN_MANTENIMIENTO`. |
| Roles | Huésped (se auto-registra), Recepcionista y Administrador (los crea el seed). |
| Uso de IA | Se declara en el README (qué herramienta y para qué). Cada quien debe entender lo que sube. |

---

## 1. Reparto de áreas (actualizado 11-dic-2026)

El reparto original se cambió para no depender de que alguien llegue tarde: **Camilo** hace todo lo de plataforma y el backend base, **Yully** el frontend y el backend de reservas, y **Nicolás** entra con lo último (dotación, recepción, concurrencia y cierre).

| | **Camilo** | **Yully** | **Nicolás** |
|---|---|---|---|
| Entrega 1 | #4 proyecto NestJS y `/health`, #3 migraciones y seed, #2 ESLint y commitlint, #5 API de catálogo (RF-01), #6 CRUD de inventario (RF-04), #10 `v0.1.0` | #7 proyecto Angular y referencias visuales, #8 catálogo (RF-01), #9 pantallas de inventario (RF-04) | Revisar PRs, leer `docs/contribuir.md` |
| Entrega 2 | RF-08 (JWT por rol), Dockerfile, `compose.yaml`, `release.yml`, `/version`, CHANGELOG y `v0.2.0` | RF-02 y RF-03 (API de disponibilidad y reservas) y sus pantallas: login, búsqueda, reserva, calendario, mis reservas, versión y commit | Revisar PRs; empezar a leer el módulo de reservas |
| Entrega 3 | Despliegue continuo con smoke test, rollback, `/metrics`, logs JSON, monitor externo, RF-07 (API del panel) y `v0.3.0` | Pantallas de RF-05, RF-06 y RF-07 (panel con gráficas) | RF-05 dotación y minibar, RF-06 recepción (check-in, check-out, cambio de habitación, PDF) y RF-09 prueba de concurrencia |
| Final | README (con la declaración de IA), CHANGELOG, `v1.0.0` | Pulido visual, vista móvil y guion de la demo | Datos de demo, pruebas de regresión y ensayo de la sustentación |

**Cómo leer las secciones 3 a 6:** el detalle técnico de cada tarea sigue valiendo, pero quien la hace es el de la tabla de arriba. En particular, lo que las secciones 3 y 4 asignan a Nicolás (RF-01, RF-04, RF-02, RF-03, RF-09 inicial) pasa a Camilo (RF-01 y RF-04) y a Yully (RF-02 y RF-03). La prueba de concurrencia se escribe junto con RF-03, y Nicolás la amplía y la documenta en la Entrega 3.

**Revisores:** a Camilo lo revisa Yully, a Yully la revisa Camilo, y a Nicolás lo revisa quien tenga menos carga en ese momento. Todos revisan PRs de los demás desde ya, para poder explicar cualquier archivo en la sustentación.

## 2. Fase 0 — Preparación (S0, antes de la Entrega 1)

**Todos**
1. Reunión de arranque: leer el enunciado juntos, acordar la sección 0, crear grupo de WhatsApp.
2. Cada uno instala Node LTS, Git, Docker Desktop y PostgreSQL (o usa solo Docker), y configura `git config user.name/email` con **su cuenta de GitHub** (el historial es la evidencia de quién hizo qué).

**Camilo**
3. Crear el repo público `hotel-bahia`, invitar a Yully y Nicolás como colaboradores con rol *Write*.
4. `.gitignore` (incluye `.env`, `node_modules`, `dist`, `coverage`), `.env.example` sin valores reales, licencia opcional.
5. Activar **Secret scanning + Push protection** (Settings → Code security).
6. Proteger `main` (Settings → Rules → Rulesets o Branches):
   - Require a pull request, **1 aprobación**, descartar aprobaciones viejas al subir cambios.
   - Require status checks (se marcan cuando exista `ci.yml`).
   - Require linear history, bloquear force-push y borrado, **sin bypass ni para administradores**.
7. Crear el tablero **GitHub Projects** (Backlog / En curso / En revisión / Hecho) y las etiquetas `feat`, `fix`, `ci`, `docs`, `entrega-1`, `entrega-2`, `entrega-3`, `final`.
8. Plantillas: `.github/pull_request_template.md` (qué cambia, cómo se probó, issue, checklist) y `.github/ISSUE_TEMPLATE/`.
9. Crear cuentas gratuitas: **Neon** (base), **Render** (backend), y el hosting estático elegido para el frontend. Crear la base en Neon y guardar la cadena de conexión **solo** en Render y GitHub Secrets.
10. Crear los **milestones** `Entrega 1`, `Entrega 2`, `Entrega 3`, `Final` con la fecha real.

**Nicolás**
11. Inicializar `backend/` con `nest new` y, en un PR, un módulo `health` mínimo. Es el primer PR que Camilo revisa.

**Yully**
12. Inicializar `frontend/` con `ng new` (routing + SCSS, sin SSR). Primer PR revisado por Nicolás.
13. **Referencias visuales** (regla de Camilo): antes de diseñar, revisar los sitios de referencia (reactbits, aceternity, motion-primitives, kokonutui, etc.) y dejar en `docs/ui-referencias.md` un resumen breve con enlaces y dónde se aplica cada idea.

**Camilo (despliegue temprano — riesgo grande si se deja al final)**
14. Hacer un "hola mundo" desplegado: imagen mínima en GHCR → Render → `/health` responde en la URL pública. Esto valida cuentas, permisos y *deploy hook* antes de que haya mucha lógica.

---

## 3. Entrega 1 — Base (15 %): RF-01, RF-04, pruebas, CI, `main` protegida

**Meta:** etiqueta `v0.1.0` en `main` con catálogo y CRUD de inventario funcionando, CI verde y rama protegida.

### Camilo
1. **Migraciones y seed** (TypeORM, `synchronize: false`). Tablas: `room_types`, `rooms`, `users`. Seed idempotente: **3 tipos** (p. ej. Sencilla, Doble, Suite) y **15 habitaciones** (6/6/3), más un usuario por rol. Las contraseñas del seed salen de variables de entorno o son claves de demo documentadas, **nunca** claves reales.
2. **ESLint + Prettier** en backend y frontend. **commitlint** (Conventional Commits) y un job que valide el título del PR.
3. **`ci.yml`** con trabajos **en paralelo**:
   - `lint` (backend y frontend),
   - `test-unit` (Jest con cobertura),
   - `test-e2e` (supertest contra un PostgreSQL como *service container*),
   - `build` (backend y frontend).
   Disparadores: `pull_request` y `push` a `main`. Después, marcar esos trabajos como *required checks* en la regla de `main`.
4. **Umbral de cobertura** en `jest.config`: `coverageThreshold: { global: { branches: 70 } }` para que el CI falle por debajo del 70 % de ramas.
5. `CHANGELOG.md` inicial y, al cerrar la entrega, la etiqueta `v0.1.0`.

### Nicolás
6. **RF-01 API:** `GET /room-types` (con `capacity`, `rate`, `amenities`, `images`) y filtros por `guests`, `type`, `minPrice`, `maxPrice`. El filtro por **fechas** se deja listo para conectarlo con RF-02 en la entrega 2.
7. **RF-04 API:** CRUD de tipos y de habitaciones (`/room-types`, `/rooms`), cambio de estado operativo, validaciones con `class-validator`. Regla: una habitación `EN_MANTENIMIENTO` no se puede reservar (queda como validación para RF-03).
8. **Pruebas:** unitarias de los servicios y e2e de los endpoints. Apuntar a ≥ 70 % de ramas desde ya, no al final.

### Yully
9. Layout base, navegación y tema visual según `docs/ui-referencias.md`.
10. **RF-01 UI:** catálogo de tipos con tarjetas (imagen, capacidad, tarifa, amenidades) y filtros (huéspedes, tipo, precio; fechas queda como campo preparado).
11. **RF-04 UI:** pantallas de CRUD de tipos y habitaciones (por ahora sin login; en la entrega 2 se protegen por rol).
12. Servicio HTTP único + `environment` con la URL de la API. Pruebas unitarias de los componentes clave.
13. Imágenes: fotos propias o libres de derechos en `frontend/src/assets/` (o URLs en el seed), con texto alternativo.

### Cierre de la entrega 1
- Todos los PRs mergeados, CI verde, historial con commits de los tres.
- `git tag -a v0.1.0 -m "Entrega 1: base"` y `git push origin v0.1.0` sobre `main` actualizado.
- Subir el enlace del repo al campus virtual.

---

## 4. Entrega 2 — Versiones y Docker (25 %): RF-02, RF-03, RF-08, releases, `/version`, Compose

**Meta:** etiqueta `v0.2.0`, reservas funcionando con login por rol, imagen Docker y `docker compose up` levantando todo.

### Camilo
1. **RF-08 — Auth:** `POST /auth/register` (huésped), `POST /auth/login` (JWT con `sub` y `role`), contraseñas con **bcrypt**, `JwtAuthGuard` + `RolesGuard` + decorador `@Roles()`. `JWT_SECRET` solo por entorno. Aplicar roles: catálogo y disponibilidad públicos; reservas para Huésped; recepción para Recepcionista; inventario y panel para Administrador.
2. **`/version`:** devuelve `{ version, commit, buildTime }` leídos de variables `APP_VERSION` y `GIT_COMMIT` (que se inyectan al construir la imagen). Dejar `/health` real: comprueba la conexión a la base.
3. **Dockerfile del backend por etapas** (`deps` → `build` → `runtime`): `npm ci`, `npm run build`, runtime con solo dependencias de producción, `USER node`, `EXPOSE`, y `HEALTHCHECK` que llame a `/health`. Argumentos `ARG GIT_COMMIT` y `ARG APP_VERSION` convertidos a `ENV`.
   ```dockerfile
   FROM node:22-alpine AS deps
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci

   FROM deps AS build
   COPY . .
   RUN npm run build && npm prune --omit=dev

   FROM node:22-alpine AS runtime
   ARG GIT_COMMIT=dev
   ARG APP_VERSION=0.0.0
   ENV NODE_ENV=production GIT_COMMIT=$GIT_COMMIT APP_VERSION=$APP_VERSION
   WORKDIR /app
   COPY --from=build --chown=node:node /app/node_modules ./node_modules
   COPY --from=build --chown=node:node /app/dist ./dist
   COPY --from=build --chown=node:node /app/package.json ./
   USER node
   EXPOSE 3000
   HEALTHCHECK --interval=30s --timeout=3s --start-period=20s \
     CMD node -e "fetch('http://localhost:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
   CMD ["node", "dist/main.js"]
   ```
   (La base y el puerto reales se confirman al implementar; las migraciones se ejecutan al arrancar o en un paso previo.)
4. **`compose.yaml`:** servicios `db` (postgres:16 con `healthcheck`), `api` (`depends_on: db: condition: service_healthy`) y `web` (Nginx sirviendo el build de Angular). Variables desde `.env`. Probar con `docker compose up --build` desde cero.
5. **`release.yml`** (disparador `push: tags: ['v*']`): construir backend y frontend, empaquetar en `hotel-bahia-<tag>.zip`, generar `SHA256SUMS.txt` (`sha256sum *.zip > SHA256SUMS.txt`), y crear el Release con `gh release create` adjuntando ambos y las notas (extraídas del `CHANGELOG.md` o `--generate-notes`).
6. Actualizar `CHANGELOG.md` (formato Keep a Changelog) y crear `v0.2.0`.

### Nicolás
7. **RF-02 API:** `GET /availability?from=&to=&guests=&type=` devuelve habitaciones libres en el rango (sin reservas `CONFIRMADA`/`EN_CURSO` que se solapen, estado distinto de mantenimiento, capacidad suficiente). Conectar el filtro de fechas del catálogo (RF-01). `GET /calendar?month=YYYY-MM` devuelve la ocupación por habitación y día (para recepción).
8. **RF-03 API:** `POST /reservations` (valida fechas `from < to` y no en el pasado, capacidad, habitación disponible), calcula `nights`, `surcharge` y `total`, genera un **código único** (p. ej. `BAH-` + 6 caracteres aleatorios con restricción `UNIQUE`), `POST /reservations/:id/confirm`, `POST /reservations/:id/cancel` (aplica la regla de 48 h), `GET /reservations` (el huésped ve solo las suyas).
9. **RF-09 (se adelanta aquí, porque nace con las reservas):** que la garantía de no-solapamiento viva en la base y no solo en el código. Migración:
   ```sql
   CREATE EXTENSION IF NOT EXISTS btree_gist;
   ALTER TABLE reservations ADD CONSTRAINT reservations_no_overlap
     EXCLUDE USING gist (room_id WITH =, daterange(check_in, check_out, '[)') WITH &&)
     WHERE (status IN ('CONFIRMADA','EN_CURSO'));
   ```
   Al confirmar, capturar el error `23P01` de Postgres y responder **409 Conflict**. Confirmar que Neon permite la extensión `btree_gist` (en caso contrario, bloquear con `SELECT … FOR UPDATE` sobre la fila de la habitación dentro de la transacción).
10. **Prueba de concurrencia** (`concurrency.e2e-spec.ts`): crear dos reservas `PENDIENTE` para la misma habitación y fechas, lanzar las dos confirmaciones con `Promise.all` y verificar que **una responde 200 y la otra 409**, y que en la base queda una sola `CONFIRMADA`. Esta prueba debe correr en el CI.
11. Pruebas unitarias del cálculo de total, recargo y cancelación (cubren muchas ramas).

### Yully
12. **Login y registro**, almacenamiento del token, *interceptor* que lo adjunta, *guards* de ruta por rol y manejo de 401/403.
13. **Búsqueda por fechas** (selector de rango, huéspedes) y resultados con disponibilidad (RF-02).
14. **Flujo de reserva:** selección → resumen con noches, recargo y total → confirmación → pantalla con el código. Manejar el 409 con un mensaje claro ("esa habitación acaba de ocuparse").
15. **Mis reservas** con opción de cancelar y aviso del cargo según la regla de 48 h.
16. **Calendario mensual de ocupación** para recepción (RF-02).
17. **Pie de página con versión y commit** (RF-"frontend muestra la versión y el commit"): al construir, un script genera `src/environments/build-info.ts` con `APP_VERSION` y `GIT_COMMIT`; opcionalmente también muestra lo que devuelve `/version` de la API.

### Cierre de la entrega 2
- `docker compose up --build` funciona en limpio en la máquina de cada uno (verificarlo entre los tres).
- Etiqueta `v0.2.0`: confirmar que `release.yml` publicó el .zip, `SHA256SUMS.txt` y las notas. Subir el enlace.

---

## 5. Entrega 3 — Despliegue (25 %): RF-05 a RF-07, RF-09, despliegue continuo, smoke test

**Meta:** etiqueta `v0.3.0` (con ella van 3 releases), cada merge a `main` se despliega solo y se verifica.

### Camilo
1. **`deploy.yml`** (disparador: `push` a `main`, o `workflow_run` cuando el CI pase):
   1. Construir la imagen del backend con `GIT_COMMIT=${{ github.sha }}` y `APP_VERSION`.
   2. Iniciar sesión en GHCR con `GITHUB_TOKEN` (permiso `packages: write`) y publicar con etiqueta `ghcr.io/<owner-en-minúsculas>/hotel-bahia-api:sha-<corto>` y la de versión. **Nunca `latest`.**
   3. Dejar el paquete **público** (Packages → Package settings), o configurar credenciales de registro en Render.
   4. Llamar al *deploy hook* de Render con la imagen exacta (guardar la URL del hook en el secret `RENDER_DEPLOY_HOOK`): `curl -fsS -X POST "$RENDER_DEPLOY_HOOK&imgURL=ghcr.io/.../hotel-bahia-api:sha-xxxx"` (verificar la forma exacta en la documentación de Render).
   5. **Smoke test** contra la URL pública (secret/variable `API_URL`): reintentar `/health` hasta 200 (el plan gratuito de Render duerme, el arranque en frío puede tardar 1–2 min), comprobar que `/version` devuelve el **commit recién desplegado** (así se prueba que no es la versión anterior), y una petición funcional (`GET /room-types` devuelve 3 tipos). Si falla, el workflow termina en rojo.
      ```bash
      for i in $(seq 1 30); do
        curl -fsS "$API_URL/version" | grep -q "$SHORT_SHA" && ok=1 && break
        sleep 10
      done
      [ "$ok" = 1 ] || { echo "El commit desplegado no coincide"; exit 1; }
      curl -fsS "$API_URL/health"
      curl -fsS "$API_URL/room-types" | jq -e 'length == 3'
      ```
   6. **Frontend:** construirlo con la URL pública de la API, el commit y la versión, y publicarlo desde el mismo pipeline (GitHub Pages con `actions/deploy-pages`, o Netlify/Vercel con su CLI y token como secret). Si es SPA en Pages, copiar `index.html` a `404.html` para que funcionen las rutas.
2. **`rollback.yml`** (`workflow_dispatch` con entrada `version`): toma una etiqueta de imagen que ya existe en GHCR (`sha-…` o `vX.Y.Z`), llama al *deploy hook* con esa imagen, y ejecuta el mismo smoke test. **Documentar que las migraciones son compatibles hacia atrás:** solo agregar columnas/tablas nullable o con valor por defecto; nada de renombrar ni borrar en el mismo release que cambia el código (patrón *expand/contract*).
3. **Operación:**
   - **`/metrics`** con `prom-client` (`@willsoto/nestjs-prometheus`): métricas por defecto + contador de peticiones.
   - **Logs JSON** con `nestjs-pino`, visibles en la pestaña *Logs* de Render. Tomar captura para el README.
   - **Monitor externo** gratuito (UptimeRobot o Better Stack) sobre `/health` cada 5 min. De paso mantiene despierto el servicio gratuito.
4. **RF-07 API:** `GET /dashboard/occupancy?date=` (ocupación diaria), `GET /dashboard/revenue` (ingresos por mes de reservas `FINALIZADA`), `GET /dashboard/reservations-by-status`. Solo rol Administrador. Consultas agregadas con SQL.
5. Cuidado de **secretos**: `DATABASE_URL`, `JWT_SECRET`, `RENDER_DEPLOY_HOOK` solo en Render y GitHub Secrets. Si uno llega a un commit, **rotarlo de inmediato** (el −1,0 aplica igual).
6. Actualizar `CHANGELOG.md`, crear `v0.3.0` y verificar el Release.

### Nicolás
7. **RF-05 Dotación:** tablas `stock_items` (toalla, kit de aseo, productos del minibar con precio) y `room_stock` (cantidad actual y mínima por habitación). `POST /rooms/:id/consumptions` registra un consumo del minibar: en **una transacción** descuenta existencias y crea el cargo en la cuenta de la reserva activa. Alerta: `GET /stock/alerts` devuelve las existencias por debajo del mínimo (y un campo `lowStock` al reponer/consumir).
8. **RF-06 Recepción:**
   - `POST /reservations/:id/check-in` (reserva `CONFIRMADA` → `EN_CURSO`, habitación → `OCUPADA`),
   - `POST /reservations/:id/check-out` (→ `FINALIZADA`, habitación → `EN_LIMPIEZA`),
   - `POST /reservations/:id/change-room` (valida disponibilidad y capacidad, libera la anterior),
   - `GET /reservations/:id/account` y `/account.pdf` con hospedaje + consumos (librería `pdfkit` o `pdfmake`).
9. Cerrar **RF-09:** ejecutar la prueba de concurrencia dentro del CI, documentar la estrategia (restricción de exclusión) en `docs/concurrencia.md`.
10. Pruebas unitarias y e2e de lo nuevo; vigilar que la cobertura de ramas siga ≥ 70 %.

### Yully
11. **RF-05 UI:** vista de existencias por habitación, registro de consumos del minibar y banner de alertas de stock bajo.
12. **RF-06 UI:** panel de recepción con check-in/check-out, cambio de habitación, estado de la habitación (limpieza/mantenimiento) y descarga del PDF de la cuenta.
13. **RF-07 UI:** panel administrativo con tres gráficas (ocupación diaria, ingresos por mes, reservas por estado) con Chart.js o similar.
14. Configurar la URL de producción de la API en el build del frontend y probar todo contra el despliegue real (CORS incluido: `CORS_ORIGIN` en Render con la URL del frontend).
15. Adaptación **móvil** y accesibilidad básica (foco visible, etiquetas, contraste, `prefers-reduced-motion`).

### Cierre de la entrega 3
- Hacer un merge de prueba a `main` y observar el pipeline completo: imagen en GHCR → deploy → smoke test verde.
- **Probar el rollback** una vez en real y guardar la evidencia (captura o enlace del run).
- Etiqueta `v0.3.0` y enlace en el campus.

---

## 6. Entrega final (35 %) — sistema completo, documentación, `v1.0.0`, sustentación

### Camilo
1. **README** completo: descripción, **URL pública** (frontend y API), usuarios de demo, arquitectura (diagrama), cómo correr local (`docker compose up`), cómo se entrega una versión (paso a paso: PR → CI → merge → deploy automático → etiqueta → release → rollback), estructura del repo, **declaración del uso de IA** y reparto del equipo.
2. `CHANGELOG.md` completo, `docs/` con reglas de negocio, concurrencia y despliegue.
3. Revisar que no haya secretos en el historial (`gitleaks detect` local) y que `main` siga protegida.
4. Crear `v1.0.0`; confirmar el Release con .zip, `SHA256SUMS.txt` y notas, y que la URL pública muestre `1.0.0` y el commit.

### Nicolás
5. Revisión de reglas: recorrido de todos los RF con datos de demo (reserva → check-in → minibar → check-out → PDF → panel). Corregir errores. Verificar que el test de concurrencia siga pasando.

### Yully
6. Pulido visual, estados de carga y de error, vista móvil, y guion de la demo.

### Todos
7. **Ensayo de sustentación (20 min):** dos veces completas, cronometradas.
   - 2 min contexto y arquitectura, 8 min demo en la URL pública (flujo completo), 5 min ingeniería (issue → PR → CI → release → deploy → rollback), 5 min preguntas.
   - Cada uno prepara explicar **cualquier archivo del repo**: hacer una ronda en la que cada uno elige 5 archivos al azar de los demás y los explica.
8. Congelar `main` 24 h antes de la entrega: solo correcciones críticas.
9. Verificar el día anterior: URL pública responde (el servicio gratuito estará dormido, abrirlo antes), monitor en verde, rollback probado, sesión de demo lista y datos de demo cargados.

---

## 7. Rutina semanal del equipo

- **Lunes:** reunión de 20 min. Se actualizan issues, se reparten los de la semana (máximo 2 en curso por persona).
- **Todos los días:** PR pequeños (< 400 líneas), revisión en ≤ 24 h.
- **Miércoles y viernes:** sincronización corta en el chat sobre bloqueos.
- **Cada entrega:** 1 día antes se hace el "ensayo de etiqueta": checklist de la sección 8.

## 8. Checklist para marcar una entrega como lista

- [ ] Todos los issues del milestone están cerrados con PR mergeado.
- [ ] CI en verde en `main`, cobertura de ramas ≥ 70 %.
- [ ] Cada integrante tiene commits y PRs revisados en el historial.
- [ ] `CHANGELOG.md` actualizado y etiqueta `vX.Y.Z` creada sobre `main`.
- [ ] El Release trae .zip, `SHA256SUMS.txt` y notas.
- [ ] (Entrega 3 y final) el despliegue y el smoke test del último merge están verdes y la URL pública funciona.
- [ ] No hay secretos en el repo, el README está al día, y el enlace se subió al campus virtual.

## 9. Riesgos y cómo se evitan

| Riesgo | Mitigación |
|---|---|
| Secreto expuesto (−1,0) | Secret scanning + push protection, `.env` ignorado, secretos solo en GitHub/Render, rotar si pasa. |
| Render gratuito duerme y el smoke test falla | Reintentos hasta ~5 min en el smoke test; monitor externo cada 5 min; abrir la app antes de la demo. |
| Despliegue dejado para el final | "Hola mundo" desplegado en la Fase 0. |
| Solapamiento de reservas | Restricción de exclusión en la base + prueba automática. |
| Cobertura < 70 % | Umbral en CI desde la entrega 1. |
| Un integrante sin aportes visibles | Rotación de revisores y la regla de un PR por cada área. |
| Imagen con `latest` | El workflow solo publica `sha-…` y `vX.Y.Z`. |
| Migración que impide el rollback | Solo cambios aditivos en cada release (expand/contract). |
| Fechas límite cercanas | Recortar alcance de forma ordenada: priorizar CI/CD y los RF mínimos antes que el pulido visual. |
