import './load-env.js';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import { JsonLogger } from './ops/json-logger.js';

async function bootstrap() {
  const logger = new JsonLogger();
  const app = configureApp(
    await NestFactory.create(AppModule, { logger }),
    logger,
  );
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
