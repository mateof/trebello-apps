import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const CODE = new URL('../../apps/pasatiempos/code/', import.meta.url);

export function cargar(ficheros, nombres) {
  const contexto = createContext({ console, performance, setTimeout });
  for (const fichero of ficheros) runInContext(readFileSync(new URL(fichero, CODE), 'utf8'), contexto, { filename: fichero });
  return runInContext(`({ ${nombres.join(', ')} })`, contexto);
}
