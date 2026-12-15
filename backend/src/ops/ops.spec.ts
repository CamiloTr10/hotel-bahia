import { JsonLogger } from './json-logger.js';
import { medirPeticiones, registry } from './metrics.js';
import { versionInfo } from './ops.controller.js';

describe('operación', () => {
  it('versionInfo lee versión y commit del entorno', () => {
    expect(
      versionInfo({ APP_VERSION: '1.0.0', GIT_COMMIT: 'abc1234' }),
    ).toEqual({
      version: '1.0.0',
      commit: 'abc1234',
      environment: 'development',
    });
    expect(versionInfo({}).version).toBe('dev');
  });

  it('el logger escribe una línea JSON por evento', () => {
    const lineas: string[] = [];
    const log = new JsonLogger((l) => lineas.push(l));
    log.log('arrancó', 'Main');
    log.error('falló', 'stack', 'Db');
    log.warn('ojo');
    log.debug({ msg: 'objeto', a: 1 });
    log.verbose('v');
    log.fatal('f');
    const objs = lineas.map((l) => JSON.parse(l) as Record<string, unknown>);
    expect(objs[0]).toMatchObject({
      level: 'info',
      msg: 'arrancó',
      context: 'Main',
    });
    expect(objs[1]).toMatchObject({
      level: 'error',
      stack: 'stack',
      context: 'Db',
    });
    expect(objs[3]).toMatchObject({ level: 'debug', msg: 'objeto', a: 1 });
    expect(objs.map((o) => o.level)).toEqual([
      'info',
      'error',
      'warn',
      'debug',
      'verbose',
      'fatal',
    ]);
  });

  it('el middleware cuenta peticiones y registra el acceso', async () => {
    const lineas: string[] = [];
    const listeners: Record<string, () => void> = {};
    const res = {
      statusCode: 503,
      on: (ev: string, fn: () => void) => (listeners[ev] = fn),
    };
    const next = vi.fn();
    medirPeticiones(new JsonLogger((l) => lineas.push(l)))(
      {
        method: 'GET',
        path: '/rooms',
        originalUrl: '/rooms?x=1',
        route: { path: '/rooms' },
      } as never,
      res as never,
      next,
    );
    listeners.finish();
    expect(next).toHaveBeenCalled();
    expect(JSON.parse(lineas[0])).toMatchObject({
      level: 'error',
      status: 503,
    });
    expect(await registry.metrics()).toContain(
      'hotel_http_requests_total{method="GET",route="/rooms",status="503"}',
    );

    // /health no ensucia los logs
    medirPeticiones(new JsonLogger((l) => lineas.push(l)))(
      { method: 'GET', path: '/health', originalUrl: '/health' } as never,
      { statusCode: 200, on: (_: string, fn: () => void) => fn() } as never,
      next,
    );
    expect(lineas).toHaveLength(1);
  });
});
