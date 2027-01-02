import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, normalize } from 'node:path';
import { sangradoCorto } from './sangrado.mjs';

export const LOCALES = ['es', 'gl', 'en'];
export const COLORS = ['violet', 'indigo', 'blue', 'sky', 'teal', 'green', 'lime', 'amber', 'orange', 'rose', 'pink', 'slate'];
export const CATEGORIES = ['organize', 'collect', 'money', 'team', 'build'];
export const APP_ID = /^[a-z0-9]{1,40}$/;
export const SEMVER = /^\d{1,6}\.\d{1,6}\.\d{1,6}$/;
export const ICON = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const PLACEHOLDER = /%\{([a-zA-Z0-9_.-]+)\}/g;
export const MODULE_BYTES = 128 * 1024;
export const TOTAL_CODE_BYTES = 864 * 1024;
export const DEFINITION_BYTES = 896 * 1024;
export const MODULE_COUNT = 60;
export const INDENT = { baraja: 0, fiesta: 0, masmesa: 1, tablero: 0 };
export const SHARED_ROOT = 'shared';
export const SHARED_PREFIX = 'shared:';
export const SCREENSHOT_BYTES = 1024 * 1024;
export const SCREENSHOTS_PER_LOCALE = 8;
export const SCREENSHOT_NAME = /^\d{2}-[a-zA-Z][a-zA-Z0-9_-]{0,63}\.(webp|png|jpe?g)$/;

export function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

export function appIds(root = 'apps') {
  return readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export function loadApp(id, root = 'apps') {
  const dir = join(root, id);
  const app = readJson(join(dir, 'app.json'));
  const locales = app.locales ?? LOCALES;
  const i18n = Object.fromEntries(locales.map((locale) => [locale, readJson(join(dir, 'i18n', `${locale}.json`))]));
  const rulesPath = join(dir, 'rules.json');
  return {
    id,
    dir,
    app,
    locales,
    i18n,
    definition: readJson(join(dir, 'definition.json')),
    rules: existsSync(rulesPath) ? readJson(rulesPath) : [],
  };
}

export const LOCALE_SLOT = '{locale}';

export function modulePath(entry, named, locale = entry.locales?.[0] ?? LOCALES[0]) {
  const file = named.replaceAll(LOCALE_SLOT, locale);
  if (!file.startsWith(SHARED_PREFIX)) return join(entry.dir, file);
  const inside = normalize(file.slice(SHARED_PREFIX.length));
  if (inside.startsWith('..') || inside.startsWith('/')) throw new Error(`${file} leaves the shared folder`);
  return join(SHARED_ROOT, inside);
}

export function sharedTexts(folder, locale) {
  return readJson(join(modulePath({ dir: '' }, folder), `${locale}.json`));
}

export function changesOf(entry, locale) {
  const common = entry.app.changes ? sharedTexts(entry.app.changes, locale).changes : '';
  return [common, entry.i18n[locale].changes].filter((text) => text?.trim()).join('\n\n');
}

export function uiTexts(entry, module, locale) {
  const folders = Array.isArray(module.strings) ? module.strings : [];
  const texts = Object.assign({}, ...folders.map((folder) => sharedTexts(folder, locale)), entry.i18n[locale].ui ?? {});
  const apart = (entry.definition.code ?? []).map(({ strings }) => strings).filter((strings) => typeof strings === 'string');
  const wanted = typeof module.strings === 'string' ? (key) => key.startsWith(module.strings) : (key) => !apart.some((prefix) => key.startsWith(prefix));
  return Object.fromEntries(Object.entries(texts).filter(([key]) => wanted(key)));
}

export function moduleSource(entry, module, locale) {
  const text = readFileSync(modulePath(entry, module.file, locale), 'utf8');
  const body = entry.id in INDENT ? sangradoCorto(text, INDENT[entry.id]) : text;
  if (!module.strings) return body;
  const texts = JSON.stringify(uiTexts(entry, module, locale));
  return `${typeof module.strings === 'string' ? `Object.assign(T, ${texts})` : `const T = ${texts}`};\n${body}`;
}

export function unreleasedPaths(entry) {
  return ['tests', 'screenshots'].map((folder) => join(entry.dir, folder));
}

export function sharedPaths(entry) {
  const used = new Set(entry.app.changes ? [modulePath(entry, entry.app.changes)] : []);
  for (const module of entry.definition.code ?? []) {
    if (module.file?.startsWith(SHARED_PREFIX)) for (const locale of module.file.includes(LOCALE_SLOT) ? entry.locales : [undefined]) used.add(modulePath(entry, module.file, locale));
    for (const folder of Array.isArray(module.strings) ? module.strings : []) used.add(modulePath(entry, folder));
  }
  return [...used].sort();
}

export function screenshotsOf(dir, locale) {
  const folder = join(dir, 'screenshots', locale);
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter((name) => !name.startsWith('.'))
    .sort()
    .map((name) => ({ name, path: join(folder, name), view: name.replace(/^\d{2}-/, '').replace(/\.[a-z]+$/, '') }));
}

export function placeholders(value, found = new Set()) {
  if (typeof value === 'string') for (const match of value.matchAll(PLACEHOLDER)) found.add(match[1]);
  else if (Array.isArray(value)) value.forEach((item) => placeholders(item, found));
  else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      placeholders(key, found);
      placeholders(item, found);
    }
  }
  return found;
}

export function translate(value, texts, where) {
  const swap = (text) =>
    text.replace(PLACEHOLDER, (_match, key) => {
      if (!Object.prototype.hasOwnProperty.call(texts, key)) throw new Error(`${where}: missing text "${key}"`);
      return texts[key];
    });
  if (typeof value === 'string') return swap(value);
  if (Array.isArray(value)) return value.map((item) => translate(item, texts, where));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [swap(key), translate(item, texts, where)]));
  return value;
}

export function lastChange(paths, exclude = []) {
  try {
    const seconds = execFileSync('git', ['log', '-1', '--format=%ct', '--', ...[paths].flat(), ...exclude.map((item) => `:(exclude)${item}`)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return seconds ? Number(seconds) * 1000 : null;
  } catch {
    return null;
  }
}
