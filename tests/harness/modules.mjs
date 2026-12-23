import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createContext, runInContext } from 'node:vm';
import { loadApp } from '../../tools/source.mjs';

export function loadModules(id, files, { locale = 'es', globals = {} } = {}) {
  const entry = loadApp(id);
  const context = createContext({ console, Intl, Date, Math, JSON, ...globals });
  runInContext(`var T = ${JSON.stringify(entry.i18n[locale].ui ?? {})};`, context);
  for (const file of files) runInContext(readFileSync(join(entry.dir, file), 'utf8'), context, { filename: join(entry.dir, file) });
  return context;
}
