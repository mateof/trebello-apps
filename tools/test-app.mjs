import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { appIds } from './source.mjs';

const args = process.argv.slice(2);
const ids = args.filter((arg) => !arg.startsWith('-'));
const extra = args.filter((arg) => arg.startsWith('-'));
const unknown = ids.filter((id) => !appIds().includes(id));
if (!ids.length || unknown.length) {
  console.error(`Usage: npm run test:app -- <app id> [more ids] [playwright options]${unknown.length ? `\nUnknown: ${unknown.join(', ')}` : ''}`);
  process.exit(1);
}
const files = ['tests/smoke.spec.mjs', ...ids.map((id) => join('apps', id, 'tests')).filter((folder) => existsSync(folder))];
const result = spawnSync(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', ...files, ...extra], { stdio: 'inherit', env: { ...process.env, TREBELLO_APPS: ids.join(',') } });
process.exit(result.status ?? 1);
