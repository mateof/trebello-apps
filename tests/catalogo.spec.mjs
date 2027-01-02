import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { LOCALES, readJson } from '../tools/source.mjs';

const TOOLS = resolve('tools');
const NOTES = 'shared:juegos/novedades';
const OWN = { es: 'Lo propio.', gl: 'O propio.', en: 'Its own.' };
const COMMON = { es: 'Lo común.', gl: 'O común.', en: 'The common part.' };
const SHOT = 'apps/uno/screenshots/es/01-lista.png';
const each = (text) => Object.fromEntries(LOCALES.map((locale) => [locale, text]));

function picture(shade) {
  const bytes = Buffer.alloc(32, shade);
  bytes.writeUInt32BE(0x89504e47, 0);
  bytes.writeUInt32BE(10, 16);
  bytes.writeUInt32BE(20, 20);
  return bytes;
}

class Catalog {
  constructor() {
    this.dir = mkdtempSync(join(tmpdir(), 'trebello-catalog-'));
    this.day = 1;
    for (const path of ['catalog.config.json', 'keys/catalog.pub.json']) cpSync(path, join(this.dir, path), { recursive: true });
    this.git('init', '-q', '-b', 'main');
  }

  git(...args) {
    const date = `2026-01-${String(this.day).padStart(2, '0')}T10:00:00Z`;
    const env = { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
    return execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.org', ...args], { cwd: this.dir, env, encoding: 'utf8' });
  }

  write(path, content) {
    const file = join(this.dir, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, Buffer.isBuffer(content) || typeof content === 'string' ? content : JSON.stringify(content));
  }

  app(id, { changes, own = {}, release = '1.0.0' } = {}) {
    this.write(`apps/${id}/app.json`, { id, release, minTrebello: '0.40.0', type: 'custom', icon: 'dices', color: 'amber', ...(changes === undefined ? {} : { changes }) });
    this.write(`apps/${id}/definition.json`, { views: [{ id: 'lista', label: '%{lista}' }], code: [{ id: 'vista', name: 'vista', file: 'code/vista.js' }] });
    this.write(`apps/${id}/code/vista.js`, 'const uno = 1;\n');
    for (const locale of LOCALES) this.write(`apps/${id}/i18n/${locale}.json`, { name: id, summary: id, ...(own[locale] === undefined ? {} : { changes: own[locale] }), t: { lista: 'Lista' } });
  }

  notes(texts) {
    for (const [locale, changes] of Object.entries(texts)) this.write(`shared/juegos/novedades/${locale}.json`, { changes });
  }

  commit() {
    this.git('add', '.');
    this.git('commit', '-q', '-m', 'step');
    this.day += 1;
  }

  tool(name, ...args) {
    const env = { ...process.env };
    for (const key of ['TREBELLO_DIR', 'CATALOG_SIGNING_KEY', 'CATALOG_SIGNING_KEY_FILE']) delete env[key];
    const { status, stderr } = spawnSync(process.execPath, [join(TOOLS, `${name}.mjs`), ...args], { cwd: this.dir, env, encoding: 'utf8' });
    return { ok: status === 0, stderr };
  }

  build() {
    expect(this.tool('build', '--ephemeral')).toEqual({ ok: true, stderr: '' });
    const { apps } = readJson(join(this.dir, 'dist/catalog.json'));
    return {
      listed: (id) => apps.find((app) => app.id === id),
      packaged: (id) => {
        const { signature, manifest: { source, ...manifest }, ...rest } = readJson(join(this.dir, 'dist', apps.find((app) => app.id === id).packages.es.path));
        return { ...rest, manifest };
      },
      bytes: (path) => readFileSync(join(this.dir, 'dist', path)),
    };
  }
}

test.describe('catalogue tools', () => {
  let catalog;
  test.beforeEach(() => (catalog = new Catalog()));
  test.afterEach(() => rmSync(catalog.dir, { recursive: true, force: true }));

  test('the common release notes go before the own ones, only in the apps that ask for them', () => {
    catalog.notes(COMMON);
    catalog.app('ambas', { changes: NOTES, own: OWN });
    catalog.app('comun', { changes: NOTES });
    catalog.app('propia', { own: OWN });
    catalog.app('ninguna');
    catalog.commit();
    expect(catalog.tool('check')).toEqual({ ok: true, stderr: '' });
    const { listed, packaged } = catalog.build();
    expect(listed('ambas').changes).toEqual({ es: 'Lo común.\n\nLo propio.', gl: 'O común.\n\nO propio.', en: 'The common part.\n\nIts own.' });
    expect(listed('comun').changes).toEqual(COMMON);
    expect(listed('propia').changes).toEqual(OWN);
    expect(listed('ninguna')).not.toHaveProperty('changes');
    expect(JSON.stringify(packaged('ambas'))).not.toMatch(/novedades|changes|Lo común/);
  });

  for (const [name, prepare, message] of [
    ['a text instead of a shared folder', () => catalog.app('uno', { changes: 'Lo común.' }), 'changes must name a shared folder'],
    ['something that is not a text', () => catalog.app('uno', { changes: COMMON }), 'changes must name a shared folder'],
    ['a folder outside the shared one', () => catalog.app('uno', { changes: 'shared:../apps' }), 'leaves the shared folder'],
    ['a language without its common notes', () => {
      catalog.notes({ es: COMMON.es, gl: COMMON.gl });
      catalog.app('uno', { changes: NOTES });
    }, 'en.json'],
    ['empty common notes', () => {
      catalog.notes({ ...COMMON, gl: ' ' });
      catalog.app('uno', { changes: NOTES });
    }, 'gl.json has no changes'],
    ['common and own notes that add up to more than 2000', () => {
      catalog.notes(each('a'.repeat(1500)));
      catalog.app('uno', { changes: NOTES, own: each('b'.repeat(499)) });
    }, 'changes is longer than 2000'],
  ]) {
    test(`the check refuses ${name}`, () => {
      prepare();
      catalog.commit();
      const { ok, stderr } = catalog.tool('check', '--base', 'HEAD');
      expect(ok).toBe(false);
      expect(stderr).toContain(message);
      expect(stderr).toContain('problem(s)');
    });
  }

  test('changing the common notes asks for a new release only in the apps that carry them', () => {
    catalog.notes(COMMON);
    catalog.app('comun', { changes: NOTES });
    catalog.app('propia', { own: OWN });
    catalog.commit();
    catalog.notes({ ...COMMON, es: 'Otra cosa.' });
    catalog.commit();
    const { ok, stderr } = catalog.tool('check', '--base', 'HEAD~1');
    expect(ok).toBe(false);
    expect(stderr).toContain('apps/comun: changed since');
    expect(stderr).not.toContain('apps/propia');
  });

  test('new screenshots do not ask for a new release, but code does', () => {
    catalog.app('uno');
    catalog.write(SHOT, picture(1));
    catalog.commit();
    catalog.write(SHOT, picture(2));
    catalog.write('apps/uno/screenshots/en/01-lista.png', picture(3));
    catalog.commit();
    expect(catalog.tool('check', '--base', 'HEAD~1')).toEqual({ ok: true, stderr: '' });
    catalog.write('apps/uno/code/vista.js', 'const uno = 2;\n');
    catalog.commit();
    const { ok, stderr } = catalog.tool('check', '--base', 'HEAD~1');
    expect(ok).toBe(false);
    expect(stderr).toContain('apps/uno: changed since HEAD~1 but the release is still 1.0.0');
  });

  test('new screenshots leave the package as it was and are published with another name', () => {
    catalog.app('uno');
    catalog.write(SHOT, picture(1));
    catalog.commit();
    const before = catalog.build();
    const [old] = before.listed('uno').screenshots;
    const content = before.packaged('uno');
    catalog.write(SHOT, picture(2));
    catalog.commit();
    const after = catalog.build();
    const [fresh] = after.listed('uno').screenshots;
    expect(after.packaged('uno')).toEqual(content);
    expect(after.listed('uno').updatedAt).toBe(before.listed('uno').updatedAt);
    expect(fresh.path).not.toBe(old.path);
    expect(fresh.path).toBe(`screenshots/uno/1.0.0/es-01-lista.${fresh.sha256.slice(0, 8)}.png`);
    expect(after.bytes(fresh.path)).toEqual(picture(2));
    expect(fresh.caption).toEqual({ es: 'Lista' });
  });
});
