# API del Hotel Bahía

Base local: `http://localhost:3000`. Todas las respuestas son JSON. Los errores siguen el formato de NestJS:

```json
{ "statusCode": 409, "message": "Ya existe una habitación con ese número", "error": "Conflict" }
```

| Código | Cuándo |
|---|---|
| 400 | Datos inválidos o parámetros que la API no conoce (`message` trae la lista de problemas) |
| 404 | El recurso no existe |
| 409 | Choca con otro dato: nombre o número repetido, borrar algo que está en uso, reservar una habitación en mantenimiento |
| 503 | `/health` cuando la base no responde |

> Por ahora ninguna ruta pide login. En la entrega 2 (RF-08) las de escritura quedan para Administrador y Recepcionista.

## Salud

### `GET /health`
```json
{ "status": "ok", "database": "up", "uptime": 42, "timestamp": "2026-12-11T23:48:50.720Z" }
```

## Catálogo (RF-01)

### `GET /room-types`
Filtros opcionales por query: `guests` (capacidad mínima), `typeId`, `minPrice`, `maxPrice`. Ordena por tarifa.

`GET /room-types?guests=2&maxPrice=300000`
```json
[
  {
    "id": 2,
    "name": "Doble",
    "description": "Dos camas dobles y balcón con vista al mar.",
    "capacity": 3,
    "baseRate": 260000,
    "amenities": ["Wi-Fi", "Aire acondicionado", "TV", "Baño privado", "Minibar", "Balcón"],
    "images": ["/assets/habitaciones/doble-1.jpg", "/assets/habitaciones/doble-2.jpg"],
    "createdAt": "...",
    "updatedAt": "..."
  }
]
```
`baseRate` es la tarifa por noche en pesos. Las imágenes son rutas dentro de `frontend/src/assets/habitaciones/` (las pone el frontend).

El filtro por **fechas** llega con la disponibilidad (RF-02).

### `GET /room-types/:id`

## Inventario (RF-04)

### Tipos de habitación
| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| `POST` | `/room-types` | `{ name, capacity, baseRate, description?, amenities?, images? }` | 201 con el tipo |
| `PATCH` | `/room-types/:id` | cualquiera de los campos anteriores | 200 con el tipo |
| `DELETE` | `/room-types/:id` | | 204, o 409 si tiene habitaciones |

### Habitaciones
| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| `GET` | `/rooms?status=&typeId=` | | lista con `roomType` incluido, ordenada por número |
| `GET` | `/rooms/:id` | | la habitación con su `roomType` |
| `POST` | `/rooms` | `{ number: "204", floor: 2, roomTypeId: 2, status? }` | 201, 404 si el tipo no existe, 409 si el número ya existe |
| `PATCH` | `/rooms/:id` | `{ number?, floor?, roomTypeId? }` | 200 |
| `PATCH` | `/rooms/:id/status` | `{ status: "EN_LIMPIEZA" }` | 200 |
| `DELETE` | `/rooms/:id` | | 204 |

Estados: `DISPONIBLE`, `OCUPADA`, `EN_LIMPIEZA`, `EN_MANTENIMIENTO`.

```json
{
  "id": 13,
  "number": "301",
  "floor": 3,
  "status": "DISPONIBLE",
  "roomTypeId": 3,
  "roomType": { "id": 3, "name": "Suite", "capacity": 4, "baseRate": 450000, "...": "..." }
}
```

### Regla para reservas
Una habitación `EN_MANTENIMIENTO` no se puede reservar. En el backend ya está `RoomsService.assertReservable(id)`: devuelve la habitación o lanza 409. Úsenla en RF-03.

## Datos del seed

- Tipos: Sencilla (1 persona, $180.000), Doble (3 personas, $260.000), Suite (4 personas, $450.000).
- Habitaciones: 101-106 sencillas, 201-206 dobles, 301-303 suites.
- Usuarios: `admin@hotelbahia.test`, `recepcion@hotelbahia.test`, `huesped@hotelbahia.test` (contraseñas de `SEED_*_PASSWORD` en el `.env`).
