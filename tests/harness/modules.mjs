import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { loadApp, modulePath, sharedTexts, uiTexts } from '../../tools/source.mjs';

function run(entry, files, texts, globals) {
  const context = createContext({ console, Intl, Date, Math, JSON, ...globals });
  runInContext(`var T = ${JSON.stringify(texts)};`, context);
  for (const file of files) {
    const path = modulePath(entry, file);
    runInContext(readFileSync(path, 'utf8'), context, { filename: path });
  }
  return context;
}

export function loadModules(id, files, { locale = 'es', globals = {} } = {}) {
  const entry = loadApp(id);
  const strings = (entry.definition.code ?? []).flatMap((module) => (Array.isArray(module.strings) ? module.strings : []));
  return run(entry, files, uiTexts(entry, { strings: [...new Set(strings)] }, locale), globals);
}

export function loadShared(files, { locale = 'es', globals = {}, texts = {}, strings = [] } = {}) {
  return run({ dir: '' }, files.map((file) => `shared:${file}`), Object.assign({}, ...strings.map((folder) => sharedTexts(`shared:${folder}`, locale)), texts), globals);
}
