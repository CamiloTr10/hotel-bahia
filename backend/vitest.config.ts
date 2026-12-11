import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['src/**/*.spec.ts'],
    coverage: {
      include: ['src/**/*.ts'],
      // sin lógica propia o cubiertos por las pruebas e2e
      exclude: [
        'src/main.ts',
        'src/**/*.module.ts',
        'src/**/*.spec.ts',
        'src/**/*.entity.ts',
        'src/database/migrations/**',
        'src/database/cli.ts',
      ],
      thresholds: { branches: 70 },
    },
  },
});
