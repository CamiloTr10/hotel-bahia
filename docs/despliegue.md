# Despliegue, versiones y recuperación

## Dónde corre

| Parte | Servicio | Cómo llega |
|---|---|---|
| API (NestJS) | Render, web service con imagen Docker | `cd.yml` publica la imagen en GHCR y llama al deploy hook |
| Base de datos | Neon (PostgreSQL) | `DATABASE_URL` como variable de entorno en Render |
| Frontend (Angular) | GitHub Pages | `cd.yml` lo compila apuntando a la API pública |

## Flujo de cada cambio

1. PR con el CI en verde y la aprobación de otro integrante.
2. Merge a `main` → `cd.yml`:
   - construye la imagen `ghcr.io/camilotr10/hotel-bahia-api:sha-<commit>` (nunca `latest`);
   - llama al deploy hook de Render con esa imagen;
   - espera a que `GET /version` responda con ese commit;
   - corre `scripts/smoke-test.sh` contra la URL pública (health con base arriba, catálogo, disponibilidad y métricas);
   - publica el frontend en GitHub Pages y comprueba que responda.
3. Al arrancar, la imagen aplica las migraciones pendientes.

Las migraciones solo agregan tablas o columnas. Así la versión anterior de la API
sigue funcionando con el esquema nuevo, y el rollback no necesita tocar la base.

## Cómo se entrega una versión

1. Actualizar `CHANGELOG.md` con la sección de la versión y la versión en `backend/package.json` y `frontend/package.json` (por PR; `npm version X.Y.Z --no-git-tag-version` en cada carpeta).
2. Con eso en `main`, crear la etiqueta anotada:
   ```
   git switch main
   git pull
   git tag -a v1.0.0 -m "v1.0.0"
   git push origin v1.0.0
   ```
3. `release.yml` arma la release: `hotel-bahia-<versión>.zip`, `SHA256SUMS.txt`, notas tomadas del CHANGELOG y la imagen `...-api:v1.0.0` en GHCR.

Para verificar un zip descargado: `sha256sum -c SHA256SUMS.txt`.

## Rollback

Actions → **rollback** → Run workflow → etiqueta de la imagen a la que se quiere volver
(`v0.3.0` o `sha-abc1234`). El workflow comprueba que la imagen exista, la despliega
con el deploy hook y corre el smoke test.

## Monitoreo

- `monitor.yml` consulta `GET /health` de la URL pública cada 10 minutos; si falla
  el workflow queda en rojo y GitHub avisa por correo.
- `GET /metrics` expone métricas en formato Prometheus.
- Los logs salen en JSON (una línea por evento) y se ven en la pestaña Logs de Render.

## Configuración inicial (una sola vez)

1. **Neon**: crear el proyecto y copiar la cadena de conexión (`postgresql://...?sslmode=require`).
2. **Render**: New → Web Service → *Existing image* → `ghcr.io/camilotr10/hotel-bahia-api:<una etiqueta>`.
   Variables de entorno: `DATABASE_URL`, `JWT_SECRET` (largo y aleatorio), `CORS_ORIGIN`
   (la URL de GitHub Pages), y las tres `SEED_*_PASSWORD` para cargar los usuarios de demostración.
   Health check path: `/health`. Copiar el **Deploy Hook** de Settings.
3. **GitHub** (Settings → Secrets and variables → Actions):
   - secreto `RENDER_DEPLOY_HOOK` con el deploy hook;
   - variable `API_URL` con la URL de Render (sin `/` al final).
4. **GitHub Pages**: Settings → Pages → Source: *GitHub Actions*.
5. **GHCR**: en el paquete `hotel-bahia-api`, Package settings → visibilidad pública, para que Render lo descargue.

Ningún valor secreto va en el repositorio.
