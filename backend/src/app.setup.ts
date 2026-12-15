import { type INestApplication, ValidationPipe } from '@nestjs/common';
import type { JsonLogger } from './ops/json-logger.js';
import { medirPeticiones } from './ops/metrics.js';

// Configuración compartida entre main.ts y las pruebas e2e
export function configureApp(app: INestApplication, logger?: JsonLogger) {
  app.use(medirPeticiones(logger));
  const origins = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim());
  app.enableCors({ origin: origins ?? true });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      // convierte los query params ("4") al tipo del DTO (4)
      transform: true,
    }),
  );
  app.enableShutdownHooks();
  return app;
}
