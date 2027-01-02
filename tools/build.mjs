import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { canonicalJson, fingerprintOf, generatePair, keyIdOf, publicKeyFromPem, sha256Hex, signValue } from './lib.mjs';
import { imageInfo } from './images.mjs';
import { appIds, changesOf, lastChange, loadApp, moduleSource, readJson, screenshotsOf, sharedPaths, translate, unreleasedPaths } from './source.mjs';

const args = process.argv.slice(2);
const out = args.includes('--out') ? args[args.indexOf('--out') + 1] : 'dist';
const ephemeral = args.includes('--ephemeral');
const pem = process.env.CATALOG_SIGNING_KEY || (process.env.CATALOG_SIGNING_KEY_FILE ? readFileSync(process.env.CATALOG_SIGNING_KEY_FILE, 'utf8') : '');
if (!pem && !ephemeral) {
  console.error('Set CATALOG_SIGNING_KEY or CATALOG_SIGNING_KEY_FILE, or pass --ephemeral to sign with a throwaway key.');
  process.exit(1);
}
const privateKeyPem = pem || generatePair().privateKeyPem;
const publicKey = publicKeyFromPem(privateKeyPem);
const keyId = keyIdOf(publicKey);
if (pem) {
  const published = readJson('keys/catalog.pub.json');
  if (published.publicKey !== publicKey) {
    console.error('The signing key does not match keys/catalog.pub.json.');
    process.exit(1);
  }
}

const config = readJson('catalog.config.json');
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'packages'), { recursive: true });

function codeOf(entry, code, locale) {
  return (code ?? []).map((module) => {
    const { file, strings, ...rest } = module;
    return file ? { ...rest, source: moduleSource(entry, module, locale) } : rest;
  });
}

function rulesOf(entry, locale) {
  return entry.rules.map((rule) => {
    const spec = translate(rule.spec, entry.i18n[locale].t ?? {}, `${entry.id}/rules/${rule.id}`);
    const template = {};
    for (const part of ['title', 'body']) {
      const raw = rule.spec.template?.[part];
      if (raw === undefined) continue;
      template[part] = Object.fromEntries(entry.locales.map((code) => [code, translate(raw, entry.i18n[code].t ?? {}, `${entry.id}/rules/${rule.id}`)]));
    }
    return { id: rule.id, spec: { ...spec, template } };
  });
}

function localized(entry, key, textIn = (locale) => entry.i18n[locale][key]) {
  const pairs = entry.locales.map((locale) => [locale, textIn(locale)]).filter(([, text]) => typeof text === 'string' && text.trim());
  return pairs.length ? Object.fromEntries(pairs) : undefined;
}

const apps = [];
let generatedAt = 0;
for (const id of appIds()) {
  const entry = loadApp(id);
  const { app } = entry;
  const updatedAt = lastChange([entry.dir, ...sharedPaths(entry)], unreleasedPaths(entry)) ?? Date.now();
  generatedAt = Math.max(generatedAt, updatedAt);
  const packages = {};
  const screenshots = [];
  let contents = null;
  for (const locale of entry.locales) {
    const texts = entry.i18n[locale];
    const raw = translate(entry.definition, texts.t ?? {}, `${id}/${locale}`);
    const definition = {
      ...raw,
      formatVersion: 1,
      type: app.type,
      name: texts.name,
      description: texts.summary,
      icon: app.icon,
      color: app.color,
      code: codeOf(entry, raw.code, locale),
      ...(app.sdk ? { sdk: app.sdk } : {}),
    };
    if (!definition.code.length) delete definition.code;
    const rules = rulesOf(entry, locale);
    const body = {
      trebello: 'package',
      formatVersion: 1,
      manifest: {
        kind: 'app',
        type: app.type,
        minTrebello: app.minTrebello,
        release: app.release,
        name: texts.name,
        icon: app.icon,
        color: app.color,
        description: texts.summary,
        exportedAt: updatedAt,
        definitionVersion: 1,
        source: { keyId, appId: id },
        contents: { data: false, files: false, code: Boolean(definition.code?.length) },
      },
      definition,
      rules,
    };
    const pkg = { ...body, signature: signValue(body, privateKeyPem) };
    const bytes = Buffer.from(JSON.stringify(pkg));
    const path = `packages/${id}-${app.release}.${locale}.trebello`;
    writeFileSync(join(out, path), bytes);
    packages[locale] = { path, sha256: sha256Hex(bytes), bytes: bytes.byteLength };
    for (const shot of screenshotsOf(entry.dir, locale)) {
      const bytes = readFileSync(shot.path);
      const info = imageInfo(bytes);
      const sha256 = sha256Hex(bytes);
      const target = `screenshots/${id}/${app.release}/${locale}-${shot.name.replace(/\.[a-z]+$/, `.${sha256.slice(0, 8)}$&`)}`;
      mkdirSync(join(out, 'screenshots', id, app.release), { recursive: true });
      copyFileSync(shot.path, join(out, target));
      const view = definition.views.find((item) => item.id === shot.view);
      const caption = texts.shots?.[shot.view] ?? view?.label;
      screenshots.push({
        path: target,
        sha256,
        bytes: bytes.byteLength,
        type: info.type,
        ...(info.width ? { width: info.width, height: info.height } : {}),
        locale,
        ...(caption ? { caption: { [locale]: caption } } : {}),
      });
    }
    const tasks = definition.tasks ?? [];
    contents = { code: Boolean(definition.code?.length), tasks: tasks.length > 0, network: tasks.some((task) => task.hosts?.length), rules: rules.length };
  }
  const changes = localized(entry, 'changes', (locale) => changesOf(entry, locale));
  apps.push({
    id,
    release: app.release,
    minTrebello: app.minTrebello,
    ...(app.sdk ? { sdk: app.sdk } : {}),
    type: app.type,
    icon: app.icon,
    color: app.color,
    ...(app.category ? { category: app.category } : {}),
    name: localized(entry, 'name'),
    summary: localized(entry, 'summary'),
    ...(localized(entry, 'description') ? { description: localized(entry, 'description') } : {}),
    ...(changes ? { changes } : {}),
    tags: app.tags ?? [],
    contents,
    packages,
    screenshots,
    updatedAt,
  });
}

const index = {
  trebello: 'catalog',
  formatVersion: 1,
  name: config.name,
  ...(config.description ? { description: config.description } : {}),
  ...(config.homepage ? { homepage: config.homepage } : {}),
  generatedAt: generatedAt || Date.now(),
  apps,
};
const signed = { ...index, signature: signValue(index, privateKeyPem) };
writeFileSync(join(out, 'catalog.json'), `${JSON.stringify(signed)}\n`);
writeFileSync(join(out, 'catalog.pub.json'), `${JSON.stringify({ kind: 'trebello-public-key', formatVersion: 1, keyId, publicKey, fingerprint: fingerprintOf(publicKey) }, null, 2)}\n`);
writeFileSync(join(out, 'index.html'), landing(index, publicKey));
writeFileSync(join(out, '.nojekyll'), '');
console.log(`${apps.length} apps, ${apps.reduce((sum, app) => sum + Object.keys(app.packages).length, 0)} packages, key ${keyId}${pem ? '' : ' (throwaway)'}`);
console.log(`Index sha256 ${sha256Hex(canonicalJson(index))}`);

function escape(text) {
  return String(text).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function landing(catalog, key) {
  const rows = catalog.apps
    .map((item) => `<li><strong>${escape(item.name.es ?? item.name.en)}</strong> <small>v${escape(item.release)}</small><br>${escape(item.summary.es ?? item.summary.en)}</li>`)
    .join('\n');
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(catalog.name.es ?? catalog.name.en)}</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:46rem;margin:2rem auto;padding:0 1rem;color:#1f2430}code{background:#f1f3f7;padding:.1rem .35rem;border-radius:.3rem;word-break:break-all}li{margin:.6rem 0}</style>
</head>
<body>
<h1>${escape(catalog.name.es ?? catalog.name.en)}</h1>
<p>${escape(catalog.description?.es ?? catalog.description?.en ?? '')}</p>
<h2>Añádelo a tu Trebello</h2>
<p>En Trebello: <em>Nuevo trebello</em>, pestaña <em>Catálogo</em>, <em>Gestionar catálogos</em>. Pega esta dirección y comprueba que la huella coincide.</p>
<p>Dirección: <code id="url">catalog.json</code></p>
<p>Huella: <code>${escape(fingerprintOf(key))}</code></p>
<h2>Apps</h2>
<ul>
${rows}
</ul>
<script>document.getElementById('url').textContent = new URL('catalog.json', location.href).href;</script>
</body>
</html>
`;
}
