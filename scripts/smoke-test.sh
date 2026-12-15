#!/usr/bin/env bash
# Smoke test de la API pública.
#   scripts/smoke-test.sh <url> [commit esperado]
# Si se pasa el commit, espera (hasta 10 min) a que /version lo muestre.
set -euo pipefail
URL="${1:?falta la URL de la API}"
COMMIT="${2:-}"

for i in $(seq 1 60); do
  actual=$(curl -fsS --max-time 30 "$URL/version" 2>/dev/null | jq -r .commit || true)
  if [ -n "$actual" ] && { [ -z "$COMMIT" ] || [ "$actual" = "$COMMIT" ]; }; then
    echo "En línea con el commit $actual"
    break
  fi
  if [ "$i" = 60 ]; then echo "::error::No apareció la versión esperada ($COMMIT)"; exit 1; fi
  echo "Esperando el despliegue ($i/60)... ahora: ${actual:-sin respuesta}"
  sleep 10
done

curl -fsS "$URL/health" | jq -e '.status == "ok" and .database == "up"'
curl -fsS "$URL/room-types" | jq -e 'length >= 3'
# se guarda antes de buscar: con pipefail, grep -q cierra la tuberia y curl sale con 23
metricas=$(curl -fsS "$URL/metrics")
grep -q hotel_http_requests_total <<<"$metricas"
desde=$(date -u -d '+30 days' +%F); hasta=$(date -u -d '+32 days' +%F)
curl -fsS "$URL/availability?checkIn=$desde&checkOut=$hasta" | jq -e 'type == "array"'
echo "Smoke test OK"
