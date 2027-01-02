import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  outputDir: process.env.PLAYWRIGHT_OUTPUT_DIR || 'test-results',
  timeout: 60000,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [['list']],
  projects: [
    { name: 'es', testMatch: ['apps/*/tests/{reglas,rival}-*.spec.mjs', 'tests/juegos-sangrado.spec.mjs', 'tests/catalogo.spec.mjs'] },
    { name: 'node', testMatch: ['tests/juegos*.spec.mjs'], grep: /@node/ },
  ],
});
