import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { trebelloDir } from './processes.mjs';

const entry = join(trebelloDir(), 'shared', 'dist', 'index.js');
if (!existsSync(entry)) throw new Error(`Trebello shared is not built: ${entry} is missing`);
const shared = await import(pathToFileURL(entry).href);

export function evaluate(source, vars, now = Date.now()) {
  const result = shared.tryEvaluate(source, { vars, now });
  if (result.error) throw new Error(`${source}: ${result.error}`);
  return result.value;
}

export function holds(source, vars) {
  if (!source) return true;
  const result = shared.tryEvaluate(source, { vars });
  return !result.error && shared.isTruthy(result.value);
}

export function matchesWhere(where, data) {
  return Object.entries(where ?? {}).every(([field, expected]) => {
    if (expected && typeof expected === 'object' && !Array.isArray(expected)) return true;
    if (Array.isArray(expected)) return expected.includes(data[field]);
    return data[field] === expected;
  });
}
