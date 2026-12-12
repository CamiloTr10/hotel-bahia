import { type INestApplication, ValidationPipe } from '@nestjs/common';

// Configuración compartida entre main.ts y las pruebas e2e
export function configureApp(app: INestApplication) {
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
