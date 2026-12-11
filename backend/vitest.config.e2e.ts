import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.e2e-spec.ts'],
    setupFiles: ['./src/load-env.ts'],
    // las pruebas e2e comparten la misma base de datos, mejor en serie
    fileParallelism: false,
  },
});
