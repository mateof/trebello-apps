import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { appIds, readJson } from '../tools/source.mjs';

const smokeOnly = readJson('tests/smoke-only.json');

function specsOf(id) {
  const folder = join('apps', id, 'tests');
  return existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith('.spec.mjs')) : [];
}

test('every app has its own tests folder or is listed in tests/smoke-only.json with a reason', () => {
  const missing = appIds().filter((id) => !specsOf(id).length && !smokeOnly[id]);
  expect(missing).toEqual([]);
});

test('tests/smoke-only.json lists only apps that exist and still have no tests of their own', () => {
  for (const [id, reason] of Object.entries(smokeOnly)) {
    expect(appIds()).toContain(id);
    expect(typeof reason === 'string' && reason.trim().length > 0, `${id} needs a reason`).toBe(true);
    expect(specsOf(id), `${id} has tests now: remove it from smoke-only.json`).toEqual([]);
  }
});
