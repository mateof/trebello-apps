import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { botsProblems } from './bots.mjs';
import { imageInfo } from './images.mjs';
import { APP_ID, appIds, CATEGORIES, changesOf, COLORS, DEFINITION_BYTES, ICON, LOCALE_SLOT, LOCALES, loadApp, MODULE_BYTES, MODULE_COUNT, modulePath, moduleSource, placeholders, readJson, SCREENSHOT_BYTES, SCREENSHOT_NAME, SCREENSHOTS_PER_LOCALE, screenshotsOf, SEMVER, SHARED_PREFIX, sharedPaths, sharedTexts, TOTAL_CODE_BYTES, translate, uiTexts, unreleasedPaths } from './source.mjs';

const args = process.argv.slice(2);
const base = args.includes('--base') ? args[args.indexOf('--base') + 1] : null;
const problems = [];
const fail = (where, message) => problems.push(`${where}: ${message}`);

function compare(a, b) {
  const left = a.split('.').map(Number);
  const right = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (left[i] !== right[i]) return left[i] - right[i];
  return 0;
}

function textKeys(value, where) {
  for (const [key, item] of Object.entries(value ?? {})) if (typeof item !== 'string') fail(where, `"${key}" must be a string`);
  return Object.keys(value ?? {}).sort().join();
}

function commonNotesProblem({ changes }, locales) {
  if (changes === undefined) return null;
  if (typeof changes !== 'string' || !changes.startsWith(SHARED_PREFIX)) return `changes must name a shared folder, for example ${SHARED_PREFIX}juegos/novedades`;
  try {
    for (const locale of locales) {
      const text = sharedTexts(changes, locale).changes;
      if (typeof text !== 'string' || !text.trim()) return `${changes}/${locale}.json has no changes`;
    }
    return null;
  } catch (error) {
    return `the common changes cannot be read: ${error.message}`;
  }
}

const config = readJson('catalog.config.json');
for (const locale of LOCALES) if (!config.name?.[locale]) fail('catalog.config.json', `name.${locale} is missing`);
const published = readJson('keys/catalog.pub.json');
if (published.kind !== 'trebello-public-key' || Buffer.from(published.publicKey ?? '', 'base64').length !== 32) fail('keys/catalog.pub.json', 'not a Trebello public key file');

let deep = null;
if (process.env.TREBELLO_DIR) {
  const entry = join(process.env.TREBELLO_DIR, 'shared', 'dist', 'index.js');
  if (!existsSync(entry)) fail('TREBELLO_DIR', `build the shared package first (${entry} is missing)`);
  else deep = await import(pathToFileURL(entry).href);
}

for (const problem of await botsProblems()) fail('tools/bots', problem);

for (const id of appIds()) {
  const where = `apps/${id}`;
  let entry;
  try {
    entry = loadApp(id);
  } catch (error) {
    fail(where, error.message);
    continue;
  }
  const { app, definition, rules, locales, i18n } = entry;
  const notes = commonNotesProblem(app, locales);
  if (notes) {
    fail(where, notes);
    continue;
  }
  if (app.id !== id || !APP_ID.test(id)) fail(where, 'app.json id must match the folder and use only a-z and 0-9');
  if (!SEMVER.test(app.release ?? '')) fail(where, 'release must be X.Y.Z');
  if (!SEMVER.test(app.minTrebello ?? '')) fail(where, 'minTrebello must be X.Y.Z');
  if (app.sdk !== undefined && !/^\d{1,3}\.\d{1,3}$/.test(app.sdk)) fail(where, 'sdk must be major.minor, for example 1.0');
  if (!/^[a-z][a-z0-9-]{0,47}$/.test(app.type ?? '')) fail(where, 'type is missing');
  if (!ICON.test(app.icon ?? '')) fail(where, 'icon must be a Lucide name in kebab-case');
  if (!COLORS.includes(app.color)) fail(where, `color must be one of ${COLORS.join(', ')}`);
  if (app.category && !CATEGORIES.includes(app.category)) fail(where, `category must be one of ${CATEGORIES.join(', ')}`);
  if (!locales.length || locales.some((locale) => !LOCALES.includes(locale))) fail(where, `locales must be a subset of ${LOCALES.join(', ')}`);
  if ((app.tags ?? []).length > 10) fail(where, 'at most 10 tags');
  for (const forbidden of ['name', 'description', 'icon', 'color', 'type', 'formatVersion']) if (forbidden in definition) fail(where, `definition.json must not set ${forbidden}: it comes from app.json and the texts`);

  const needed = placeholders([definition, rules.map((rule) => rule.spec)]);
  const reference = Object.keys(i18n[locales[0]].t ?? {}).sort().join();
  const referenceUi = Object.keys(i18n[locales[0]].ui ?? {}).sort().join();
  for (const locale of locales) {
    const texts = i18n[locale];
    const lw = `${where}/i18n/${locale}.json`;
    for (const key of ['name', 'summary']) if (!texts[key]?.trim()) fail(lw, `${key} is missing`);
    if ((texts.name ?? '').length > 120) fail(lw, 'name is longer than 120');
    if ((texts.summary ?? '').length > 200) fail(lw, 'summary is longer than 200');
    if ((texts.description ?? '').length > 4000) fail(lw, 'description is longer than 4000');
    if (changesOf(entry, locale).length > 2000) fail(lw, 'changes is longer than 2000');
    const keys = textKeys(texts.t, lw);
    for (const key of needed) if (!Object.prototype.hasOwnProperty.call(texts.t ?? {}, key)) fail(lw, `missing text "${key}"`);
    if (keys !== reference) fail(lw, `the texts differ from ${locales[0]}.json`);
    if (Object.keys(texts.ui ?? {}).sort().join() !== referenceUi) fail(lw, `the ui strings differ from ${locales[0]}.json`);
    for (const key of Object.keys(texts.t ?? {})) if (!needed.has(key)) fail(lw, `text "${key}" is not used`);
  }

  for (const locale of locales) {
    const shots = screenshotsOf(entry.dir, locale);
    if (shots.length > SCREENSHOTS_PER_LOCALE) fail(where, `${locale}: at most ${SCREENSHOTS_PER_LOCALE} screenshots`);
    for (const shot of shots) {
      if (!SCREENSHOT_NAME.test(shot.name)) fail(where, `screenshot ${locale}/${shot.name} must be named NN-<view>.webp|png|jpg`);
      const bytes = readFileSync(shot.path);
      if (bytes.byteLength > SCREENSHOT_BYTES) fail(where, `screenshot ${locale}/${shot.name} is larger than 1 MiB`);
      if (!imageInfo(bytes)) fail(where, `screenshot ${locale}/${shot.name} is not a webp, png or jpeg image`);
      if (!(definition.views ?? []).some((view) => view.id === shot.view) && !i18n[locale].shots?.[shot.view]) fail(where, `screenshot ${locale}/${shot.name} names no view and has no caption in shots`);
    }
  }

  const totals = Object.fromEntries(locales.map((locale) => [locale, 0]));
  if ((definition.code ?? []).length > MODULE_COUNT) fail(where, `${definition.code.length} code modules; the limit is ${MODULE_COUNT}`);
  for (const module of definition.code ?? []) {
    if (!module.file) continue;
    let path;
    try {
      path = modulePath(entry, module.file);
    } catch (error) {
      fail(where, error.message);
      continue;
    }
    const paths = module.file.includes(LOCALE_SLOT) ? locales.map((locale) => modulePath(entry, module.file, locale)) : [path];
    const missing = paths.filter((item) => !existsSync(item));
    if (missing.length) {
      fail(where, `${missing.join(', ')} does not exist`);
      continue;
    }
    if (Array.isArray(module.strings)) {
      const keysOf = (folder, locale) => textKeys(sharedTexts(folder, locale), `${folder}/${locale}.json`);
      try {
        for (const folder of module.strings) for (const locale of locales) if (keysOf(folder, locale) !== keysOf(folder, locales[0])) fail(where, `${folder}/${locale}.json has not the same texts as ${locales[0]}.json`);
      } catch (error) {
        fail(where, `${module.file} asks for shared strings that cannot be read: ${error.message}`);
        continue;
      }
    }
    const sizes = locales.map((locale) => Buffer.byteLength(moduleSource(entry, module, locale)));
    locales.forEach((locale, i) => (totals[locale] += sizes[i]));
    const size = Math.max(...sizes);
    if (size > MODULE_BYTES) fail(where, `${module.file} is ${size} bytes with its texts; a module takes ${MODULE_BYTES}. Split it and use include`);
    if (module.strings && !Object.keys(uiTexts(entry, module, locales[0])).length) fail(where, `${module.file} asks for strings but i18n has no ui texts`);
    const source = paths.map((item) => readFileSync(item, 'utf8')).join('\n');
    if (/\beval\s*\(|new\s+Function\s*\(|\bimport\s*\(|fetch\s*\(|XMLHttpRequest|WebSocket/.test(source)) fail(where, `${module.file} uses eval, Function, import(), or a network API`);
  }
  for (const locale of locales) {
    let bytes = Buffer.byteLength(JSON.stringify(definition));
    for (const module of definition.code ?? []) if (module.file && existsSync(modulePath(entry, module.file, locale))) bytes += Buffer.byteLength(JSON.stringify(moduleSource(entry, module, locale)));
    if (bytes > DEFINITION_BYTES) fail(where, `${locale}: the definition takes ${bytes} bytes with its code; the limit is ${DEFINITION_BYTES}`);
  }
  for (const [locale, total] of Object.entries(totals)) if (total > TOTAL_CODE_BYTES) fail(where, `${locale}: code adds up to ${total} bytes; the limit is ${TOTAL_CODE_BYTES}`);
  const ids = new Set();
  for (const rule of rules) {
    if (!/^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/.test(rule.id ?? '')) fail(where, `rule id "${rule.id}" is not valid`);
    if (ids.has(rule.id)) fail(where, `rule id "${rule.id}" is repeated`);
    ids.add(rule.id);
    const recipients = rule.spec?.recipients ?? {};
    if (recipients.participants || recipients.destinations) fail(where, `rule ${rule.id} cannot name participants or destinations`);
  }

  if (deep) {
    for (const locale of locales) {
      const texts = i18n[locale];
      const raw = translate(definition, texts.t ?? {}, `${id}/${locale}`);
      const code = (raw.code ?? []).map((module) => {
        const { file, strings, ...rest } = module;
        return file ? { ...rest, source: moduleSource(entry, module, locale) } : rest;
      });
      const full = { ...raw, formatVersion: 1, type: app.type, name: texts.name, description: texts.summary, icon: app.icon, color: app.color, ...(code.length ? { code } : {}), ...(app.sdk ? { sdk: app.sdk } : {}) };
      const result = deep.validateDefinition(full);
      if (!result.ok) for (const issue of result.issues.slice(0, 20)) fail(`${where} (${locale})`, `${issue.path}: ${issue.message}`);
      const packaged = rules.map((rule) => ({ id: rule.id, spec: translate(rule.spec, texts.t ?? {}, id) }));
      if (result.ok && deep.requiredTrebello) {
        const needed = deep.requiredTrebello(result.definition, packaged);
        if (compare(app.minTrebello, needed.version) < 0) fail(`${where} (${locale})`, `minTrebello is ${app.minTrebello} but the app uses ${needed.because.map((item) => item.feature).join(', ')}, which needs ${needed.version}`);
      }
      for (const rule of rules) {
        const spec = translate(rule.spec, texts.t ?? {}, id);
        const template = Object.fromEntries(Object.entries(rule.spec.template ?? {}).map(([part, value]) => [part, Object.fromEntries(locales.map((code2) => [code2, translate(value, i18n[code2].t ?? {}, id)]))]));
        const parsed = deep.packageRuleSchema.safeParse({ id: rule.id, spec: { ...spec, template } });
        if (!parsed.success) fail(`${where} (${locale})`, `rule ${rule.id}: ${parsed.error.issues.map((issue) => `${issue.path.join('.')} ${issue.message}`).join('; ')}`);
      }
    }
  }

  if (base) {
    let before = null;
    try {
      before = JSON.parse(execFileSync('git', ['show', `${base}:apps/${id}/app.json`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
    } catch {
      before = null;
    }
    const changed = execFileSync('git', ['diff', '--name-only', base, '--', entry.dir, ...sharedPaths(entry), ...unreleasedPaths(entry).map((path) => `:(exclude)${path}`)], { encoding: 'utf8' }).trim();
    if (before && changed && compare(app.release, before.release) <= 0) fail(where, `changed since ${base} but the release is still ${app.release}; raise it (fix, minor or major)`);
  }
}

if (problems.length) {
  console.error(problems.map((line) => `- ${line}`).join('\n'));
  console.error(`\n${problems.length} problem(s)`);
  process.exit(1);
}
console.log(`${appIds().length} apps checked${process.env.TREBELLO_DIR ? ' against Trebello' : ''}`);
