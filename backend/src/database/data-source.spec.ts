import { databaseOptions } from './data-source.js';

describe('databaseOptions', () => {
  const original = process.env.DATABASE_URL;
  afterEach(() => {
    process.env.DATABASE_URL = original;
  });

  it('falla con un mensaje claro si no hay DATABASE_URL', () => {
    delete process.env.DATABASE_URL;
    expect(() => databaseOptions()).toThrow('DATABASE_URL');
  });

  it('nunca sincroniza el esquema solo', () => {
    process.env.DATABASE_URL = 'postgresql://u:p@localhost:5432/db';
    expect(databaseOptions()).toMatchObject({
      type: 'postgres',
      synchronize: false,
    });
  });
});
