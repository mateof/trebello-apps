import { createHmac } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { appIds, loadApp, readJson, translate } from './source.mjs';

const [base, code, locale, ...only] = process.argv.slice(2);
if (!base || !code || !locale) {
  console.error('Usage: PLAYWRIGHT_CORE=<path to playwright-core> CHROME_EXE=<chrome> node tools/shoot.mjs <trebello url> <setup code> <es|gl|en> [app ids]');
  process.exit(1);
}
const { chromium } = await import(pathToFileURL(join(process.env.PLAYWRIGHT_CORE, 'index.mjs')).href);
const DAY = 86400000;
const now = new Date();
const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

function base32(text) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const char of text.replace(/=+$/, '').toUpperCase()) bits += alphabet.indexOf(char).toString(2).padStart(5, '0');
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

function totp(secret) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const hmac = createHmac('sha1', base32(secret)).update(counter).digest();
  const offset = hmac[hmac.length - 1] & 15;
  return String((hmac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}

function resolve(value, texts, refs) {
  if (typeof value === 'string') return translate(value, texts, 'sample');
  if (Array.isArray(value)) return value.map((item) => resolve(item, texts, refs));
  if (value && typeof value === 'object') {
    if ('$days' in value) return today + value.$days * DAY;
    if ('$weekday' in value) return today - ((new Date(today).getUTCDay() + 6) % 7) * DAY + value.$weekday * DAY;
    if ('$hours' in value) return today + value.$hours * 3600000;
    if ('$year' in value) return new Date(today).getUTCFullYear() + value.$year;
    if ('$date' in value) {
      const [month, day] = value.$date.split('-').map(Number);
      return Date.UTC(new Date(today).getUTCFullYear() + (value.years ?? 0), month - 1, day);
    }
    if ('$ref' in value) return refs.get(value.$ref) ?? null;
    if (Object.keys(value).every((key) => ['es', 'gl', 'en'].includes(key))) return value[locale] ?? value.es;
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, resolve(item, texts, refs)]));
  }
  return value;
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_EXE, args: ['--force-device-scale-factor=2'] });
const context = await browser.newContext({ locale, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'light' });
const page = await context.newPage();
const headers = { Origin: base, 'Content-Type': 'application/json' };
const call = async (method, path, data) => {
  const response = await context.request.fetch(base + path, { method, headers, ...(data !== undefined ? { data } : {}) });
  if (!response.ok()) throw new Error(`${method} ${path} ${response.status()} ${await response.text()}`);
  return response.status() === 204 ? null : response.json();
};

await call('POST', '/api/setup/code', { code });
await call('POST', '/api/setup/profile', { username: 'owner', name: 'Trebello', locale });
const { secret } = await call('POST', '/api/setup/password', { password: 'screenshots of the catalogue apps 2026' });
await call('POST', '/api/setup/totp', { code: totp(secret) });

const catalog = await call('GET', '/api/catalog');
const ids = only.length ? only : appIds();
const installed = [];
for (const id of ids) {
  const entry = loadApp(id);
  if (!entry.locales.includes(locale)) continue;
  const samplePath = join(entry.dir, 'sample.json');
  if (!existsSync(samplePath)) continue;
  const listed = catalog.entries.find((item) => item.app.id === id);
  if (!listed) throw new Error(`${id} is not in the catalogue of ${base}`);
  const review = await call('POST', '/api/catalog/review', { source: listed.source, app: id, locale });
  const result = await call('POST', '/api/packages/import', { reviewId: review.id, mode: 'new', confirmCode: review.code.length > 0, confirmNetwork: review.warnings.includes('network_access') });
  const sample = readJson(samplePath);
  const texts = entry.i18n[locale].t ?? {};
  const refs = new Map();
  for (const record of sample.records ?? []) {
    const created = await call('POST', `/api/a/${result.slug}/c/${record.collection}`, { data: resolve(record.data, texts, refs) });
    if (record.ref) refs.set(record.ref, created.id);
  }
  for (const step of sample.actions ?? []) await call('POST', `/api/a/${result.slug}/actions/${step.action}`, { recordId: refs.get(step.ref), ...(step.data ? { data: resolve(step.data, texts, refs) } : {}) });
  installed.push({ id, slug: result.slug, sample, dir: entry.dir });
}

await call('PATCH', '/api/account', { mode: 'user' });
for (const { id, slug, sample, dir } of installed) {
  const folder = join(dir, 'screenshots', locale);
  if (existsSync(folder)) for (const name of readdirSync(folder)) rmSync(join(folder, name));
  mkdirSync(folder, { recursive: true });
  let n = 1;
  for (const view of sample.shots ?? []) {
    await page.goto(`${base}/a/${slug}/${view}`);
    await page.waitForLoadState('networkidle');
    if (await page.locator('iframe').count()) await page.waitForTimeout(2500);
    await page.waitForTimeout(1200);
    const file = join(folder, `${String(n).padStart(2, '0')}-${view}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 78 });
    console.log(`${id} ${locale} ${file}`);
    n += 1;
  }
}
await browser.close();
