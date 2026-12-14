import type { NextFunction, Request, Response } from 'express';
import client from 'prom-client';
import type { JsonLogger } from './json-logger.js';

export const registry = new client.Registry();
client.collectDefaultMetrics({ register: registry, prefix: 'hotel_' });

const peticiones = new client.Counter({
  name: 'hotel_http_requests_total',
  help: 'Peticiones HTTP atendidas',
  labelNames: ['method', 'route', 'status'],
  registers: [registry],
});

const duracion = new client.Histogram({
  name: 'hotel_http_request_duration_seconds',
  help: 'Duración de las peticiones HTTP',
  labelNames: ['method', 'route'],
  buckets: [0.01, 0.05, 0.1, 0.3, 1, 3],
  registers: [registry],
});

/** Middleware: cuenta cada petición y deja un log JSON de acceso. */
export function medirPeticiones(logger?: JsonLogger) {
  return (req: Request, res: Response, next: NextFunction) => {
    const inicio = process.hrtime.bigint();
    res.on('finish', () => {
      const segundos = Number(process.hrtime.bigint() - inicio) / 1e9;
      // la ruta con parámetros (/rooms/:id) para no crear una serie por id
      const route =
        (req.route as { path?: string } | undefined)?.path ?? 'sin_ruta';
      peticiones.inc({ method: req.method, route, status: res.statusCode });
      duracion.observe({ method: req.method, route }, segundos);
      if (req.path !== '/metrics' && req.path !== '/health') {
        logger?.write(res.statusCode >= 500 ? 'error' : 'info', {
          msg: 'http',
          method: req.method,
          path: req.originalUrl,
          status: res.statusCode,
          ms: Math.round(segundos * 1000),
        });
      }
    });
    next();
  };
}
