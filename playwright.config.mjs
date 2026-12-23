import { defineConfig } from '@playwright/test';

process.env.TZ ||= 'Europe/Madrid';

const smoke = ['tests/smoke.spec.mjs'];
const browser = process.env.PLAYWRIGHT_CHROME_PATH
  ? { launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROME_PATH, args: ['--force-device-scale-factor=2'] } }
  : { channel: process.env.PLAYWRIGHT_CHANNEL ?? (process.env.CI ? undefined : 'chrome'), launchOptions: { args: ['--force-device-scale-factor=2'] } };

export default defineConfig({
  testDir: '.',
  testMatch: ['tests/**/*.spec.mjs', 'apps/*/tests/**/*.spec.mjs'],
  globalSetup: './tests/harness/global-setup.mjs',
  outputDir: process.env.PLAYWRIGHT_OUTPUT_DIR || 'test-results',
  timeout: 120000,
  expect: { timeout: 10000 },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    ...browser,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    colorScheme: 'light',
    timezoneId: process.env.TZ,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'es', use: { appLocale: 'es' } },
    { name: 'gl', use: { appLocale: 'gl' }, testMatch: smoke },
    { name: 'en', use: { appLocale: 'en' }, testMatch: smoke },
  ],
});
