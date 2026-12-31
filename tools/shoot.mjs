import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fotografiarSala } from './juegos-capturas.mjs';
import { appIds, loadApp } from './source.mjs';
import { installFromCatalog, seedSample, setupOwner } from './trebello.mjs';

const QUALITY = 78;
const UNDER_HEADER = 76;
const [base, code, locale, ...only] = process.argv.slice(2);
if (!base || !code || !locale) {
  console.error('Usage: PLAYWRIGHT_CORE=<path to playwright-core> CHROME_EXE=<chrome> node tools/shoot.mjs <trebello url> <setup code> <es|gl|en> [app ids]');
  process.exit(1);
}
const { chromium } = await import(pathToFileURL(join(process.env.PLAYWRIGHT_CORE, 'index.mjs')).href);

const browser = await chromium.launch({ executablePath: process.env.CHROME_EXE, args: ['--force-device-scale-factor=2'] });
const context = await browser.newContext({ locale, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'light' });
const page = await context.newPage();
const headers = { Origin: base, 'Content-Type': 'application/json' };
const call = async (method, path, data) => {
  const response = await context.request.fetch(base + path, { method, headers, ...(data !== undefined ? { data } : {}) });
  if (!response.ok()) throw new Error(`${method} ${path} ${response.status()} ${await response.text()}`);
  return response.status() === 204 ? null : response.json();
};

await setupOwner(call, { code, locale, password: 'screenshots of the catalogue apps 2026' });

const catalog = await call('GET', '/api/catalog');
const ids = only.length ? only : appIds();
const installed = [];
for (const id of ids) {
  const entry = loadApp(id);
  if (!entry.locales.includes(locale)) continue;
  if (!existsSync(join(entry.dir, 'sample.json'))) continue;
  const result = await installFromCatalog(call, id, locale, catalog);
  const { sample } = await seedSample(call, result.slug, id, locale);
  installed.push({ id, slug: result.slug, sample, dir: entry.dir });
}

await call('PATCH', '/api/account', { mode: 'user' });
for (const { id, slug, sample, dir } of installed) {
  const folder = join(dir, 'screenshots', locale);
  if (existsSync(folder)) for (const name of readdirSync(folder)) rmSync(join(folder, name));
  mkdirSync(folder, { recursive: true });
  for (const [i, shot] of (sample.shots ?? []).entries()) {
    const { name, view = name, tab, room, taps = [] } = typeof shot === 'string' ? { name: shot } : shot;
    const file = join(folder, `${String(i + 1).padStart(2, '0')}-${name}.jpg`);
    if (room) await fotografiarSala(page, { app: id, locale, room, file, quality: QUALITY });
    else {
      await page.goto(`${base}/a/${slug}/${view}`);
      await page.waitForLoadState('networkidle');
      if (await page.locator('iframe').count()) await page.waitForTimeout(2500);
      if (tab) {
        const strip = page.frameLocator('iframe[title]').first().getByRole('tab').nth(tab - 1);
        await strip.tap();
        await page.waitForTimeout(800);
        const { y } = await strip.boundingBox();
        await page.evaluate((top) => window.scrollBy(0, top), y - UNDER_HEADER);
      }
      for (const target of taps) {
        await page.frameLocator('iframe[title]').first().locator(target).first().tap();
        await page.waitForTimeout(450);
      }
      await page.waitForTimeout(1200);
      await page.screenshot({ path: file, type: 'jpeg', quality: QUALITY });
    }
    console.log(`${id} ${locale} ${file}`);
  }
}
await browser.close();
