import { createHmac } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadApp, readJson, translate } from './source.mjs';

export const DAY = 86400000;

export function todayUtc(now = new Date()) {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

function base32(text) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const char of text.replace(/=+$/, '').toUpperCase()) bits += alphabet.indexOf(char).toString(2).padStart(5, '0');
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

export function totpCounter(at = Date.now()) {
  return Math.floor(at / 30000);
}

export function totp(secret, counter = totpCounter()) {
  const buffer = Buffer.alloc(8);
  buffer.writeBigUInt64BE(BigInt(counter));
  const hmac = createHmac('sha1', base32(secret)).update(buffer).digest();
  const offset = hmac[hmac.length - 1] & 15;
  return String((hmac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}

export function resolveSample(value, { texts, refs, locale, today = todayUtc() }) {
  const walk = (item) => {
    if (typeof item === 'string') return translate(item, texts, 'sample');
    if (Array.isArray(item)) return item.map(walk);
    if (item && typeof item === 'object') {
      if ('$days' in item) return today + item.$days * DAY;
      if ('$day' in item) return new Date(today + item.$day * DAY).toISOString().slice(0, 10);
      if ('$weekday' in item) return today - ((new Date(today).getUTCDay() + 6) % 7) * DAY + item.$weekday * DAY;
      if ('$hours' in item) return today + item.$hours * 3600000;
      if ('$year' in item) return new Date(today).getUTCFullYear() + item.$year;
      if ('$date' in item) {
        const [month, day] = item.$date.split('-').map(Number);
        return Date.UTC(new Date(today).getUTCFullYear() + (item.years ?? 0), month - 1, day);
      }
      if ('$ref' in item) return refs.get(item.$ref) ?? null;
      if (Object.keys(item).every((key) => ['es', 'gl', 'en'].includes(key))) return item[locale] ?? item.es;
      return Object.fromEntries(Object.entries(item).map(([key, inner]) => [key, walk(inner)]));
    }
    return item;
  };
  return walk(value);
}

export function sampleOf(id, root = 'apps') {
  const path = join(root, id, 'sample.json');
  return existsSync(path) ? readJson(path) : null;
}

export async function setupOwner(call, { code, locale, password, name = 'Trebello' }) {
  await call('POST', '/api/setup/code', { code });
  await call('POST', '/api/setup/profile', { username: 'owner', name, locale });
  const { secret } = await call('POST', '/api/setup/password', { password });
  const counter = totpCounter();
  await call('POST', '/api/setup/totp', { code: totp(secret, counter) });
  return { secret, counter };
}

export async function importReviewed(call, review) {
  return call('POST', '/api/packages/import', { reviewId: review.id, mode: 'new', confirmCode: review.code.length > 0, confirmNetwork: review.warnings.includes('network_access') });
}

export async function installFromCatalog(call, id, locale, catalog) {
  const listed = (catalog ?? (await call('GET', '/api/catalog'))).entries.find((item) => item.app.id === id);
  if (!listed) throw new Error(`${id} is not in the catalogue`);
  const review = await call('POST', '/api/catalog/review', { source: listed.source, app: id, locale });
  return importReviewed(call, review);
}

export async function seedSample(call, slug, id, locale, { root = 'apps', today } = {}) {
  const sample = sampleOf(id, root);
  const refs = new Map();
  const created = [];
  if (!sample) return { sample, refs, created };
  const texts = loadApp(id, root).i18n[locale].t ?? {};
  const options = { texts, refs, locale, ...(today !== undefined ? { today } : {}) };
  for (const record of sample.records ?? []) {
    const result = await call('POST', `/api/a/${slug}/c/${record.collection}`, { data: resolveSample(record.data, options) });
    created.push({ collection: record.collection, ref: record.ref ?? null, record: result });
    if (record.ref) refs.set(record.ref, result.id);
  }
  for (const step of sample.actions ?? []) {
    await call('POST', `/api/a/${slug}/actions/${step.action}`, { recordId: refs.get(step.ref), ...(step.data ? { data: resolveSample(step.data, options) } : {}) });
  }
  return { sample, refs, created };
}
