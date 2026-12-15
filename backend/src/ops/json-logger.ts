import type { LoggerService } from '@nestjs/common';

type Nivel = 'info' | 'error' | 'warn' | 'debug' | 'verbose' | 'fatal';

/**
 * Logs en una línea JSON por evento, para que Render (o cualquier plataforma)
 * los muestre y se puedan filtrar.
 */
export class JsonLogger implements LoggerService {
  constructor(
    private readonly out: (linea: string) => void = (l) =>
      process.stdout.write(l + '\n'),
  ) {}

  write(level: Nivel, message: unknown, extra: Record<string, unknown> = {}) {
    const base =
      typeof message === 'object' && message !== null
        ? (message as Record<string, unknown>)
        : { msg: String(message) };
    this.out(
      JSON.stringify({
        time: new Date().toISOString(),
        level,
        ...base,
        ...extra,
      }),
    );
  }

  // Nest llama log(mensaje, contexto) o error(mensaje, stack, contexto)
  log(message: unknown, context?: string) {
    this.write('info', message, context ? { context } : {});
  }
  error(message: unknown, stack?: string, context?: string) {
    this.write('error', message, {
      ...(stack ? { stack } : {}),
      ...(context ? { context } : {}),
    });
  }
  warn(message: unknown, context?: string) {
    this.write('warn', message, context ? { context } : {});
  }
  debug(message: unknown, context?: string) {
    this.write('debug', message, context ? { context } : {});
  }
  verbose(message: unknown, context?: string) {
    this.write('verbose', message, context ? { context } : {});
  }
  fatal(message: unknown, context?: string) {
    this.write('fatal', message, context ? { context } : {});
  }
}
