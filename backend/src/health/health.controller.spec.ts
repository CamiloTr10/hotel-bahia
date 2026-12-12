import { ServiceUnavailableException } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { HealthController } from './health.controller.js';

const conBase = (query: () => Promise<unknown>) =>
  new HealthController({ query } as unknown as DataSource);

describe('HealthController', () => {
  it('responde ok cuando la base contesta', async () => {
    const res = await conBase(() =>
      Promise.resolve([{ '?column?': 1 }]),
    ).check();

    expect(res).toMatchObject({ status: 'ok', database: 'up' });
    expect(Number.isNaN(Date.parse(res.timestamp))).toBe(false);
  });

  it('responde 503 cuando la base no contesta', async () => {
    const health = conBase(() => Promise.reject(new Error('sin conexión')));

    await expect(health.check()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
