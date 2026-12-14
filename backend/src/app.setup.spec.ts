import type { INestApplication } from '@nestjs/common';
import { configureApp } from './app.setup.js';

function fakeApp() {
  return {
    use: vi.fn(),
    enableCors: vi.fn(),
    useGlobalPipes: vi.fn(),
    enableShutdownHooks: vi.fn(),
  };
}

describe('configureApp', () => {
  afterEach(() => {
    delete process.env.CORS_ORIGIN;
  });

  it('sin CORS_ORIGIN acepta cualquier origen (desarrollo)', () => {
    const app = fakeApp();
    configureApp(app as unknown as INestApplication);
    expect(app.enableCors).toHaveBeenCalledWith({ origin: true });
  });

  it('con CORS_ORIGIN solo acepta esos orígenes', () => {
    process.env.CORS_ORIGIN = 'http://localhost:4200, https://hotel.example';
    const app = fakeApp();
    configureApp(app as unknown as INestApplication);
    expect(app.enableCors).toHaveBeenCalledWith({
      origin: ['http://localhost:4200', 'https://hotel.example'],
    });
  });
});
