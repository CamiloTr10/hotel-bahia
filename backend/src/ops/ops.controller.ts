import { Controller, Get, Header } from '@nestjs/common';
import { registry } from './metrics.js';

export function versionInfo(env: NodeJS.ProcessEnv = process.env) {
  return {
    version: env.APP_VERSION ?? 'dev',
    commit: env.GIT_COMMIT ?? 'dev',
    environment: env.NODE_ENV ?? 'development',
  };
}

@Controller()
export class OpsController {
  // Versión y commit en ejecución; el frontend los muestra en el pie de página
  @Get('version')
  version() {
    return versionInfo();
  }

  @Get('metrics')
  @Header('Content-Type', registry.contentType)
  metrics() {
    return registry.metrics();
  }
}
