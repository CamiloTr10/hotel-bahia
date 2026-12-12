import { HealthController } from './health.controller.js';

describe('HealthController', () => {
  it('responde ok con el tiempo en línea', () => {
    const res = new HealthController().check();

    expect(res.status).toBe('ok');
    expect(res.uptime).toBeGreaterThanOrEqual(0);
    expect(Number.isNaN(Date.parse(res.timestamp))).toBe(false);
  });
});
