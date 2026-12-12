import type { INestApplication } from '@nestjs/common';

// Configuración compartida entre main.ts y las pruebas e2e
export function configureApp(app: INestApplication) {
  const origins = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim());
  app.enableCors({ origin: origins ?? true });
  app.enableShutdownHooks();
  return app;
}
