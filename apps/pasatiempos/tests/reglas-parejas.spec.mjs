import { runInContext } from 'node:vm';
import { expect, test } from '@playwright/test';
import { loadModules } from '../../../tests/harness/modules.mjs';
import { loadApp } from '../../../tools/source.mjs';
import { semillas } from './apoyo.mjs';

const contexto = loadModules('pasatiempos', ['code/azar.js', 'code/dibujos-parejas.js', 'code/motor-parejas.js']);
const M = runInContext('MotorParejas', contexto);
const { LISTA } = runInContext('DibujosParejas', contexto);

test('every deal holds each drawing exactly twice', () => {
  for (const [nivel, { columnas, filas }] of Object.entries(M.NIVELES)) {
    for (const semilla of semillas(200)) {
      const reparto = M.repartir(semilla, nivel, LISTA.length);
      const cuentas = new Map();
      for (const cual of reparto) cuentas.set(cual, (cuentas.get(cual) ?? 0) + 1);
      expect(reparto).toHaveLength(columnas * filas);
      expect([...cuentas.values()].every((veces) => veces === 2) && [...cuentas.keys()].every((cual) => LISTA[cual]), semilla).toBe(true);
    }
    expect(M.repartir('igual', nivel, LISTA.length)).toEqual(M.repartir('igual', nivel, LISTA.length));
  }
});

test('there are enough drawings for the largest level and all have a name in every language', () => {
  const { i18n } = loadApp('pasatiempos');
  expect(LISTA.length).toBeGreaterThanOrEqual(18);
  expect(new Set(LISTA.map(({ marcado }) => marcado)).size).toBe(LISTA.length);
  for (const { id } of LISTA) for (const idioma of ['es', 'gl', 'en']) expect(i18n[idioma].ui[`parejas.d.${id}`], `${id} ${idioma}`).toBeTruthy();
});

test('misses, hints and time cost points, but finding every pair is always worth something', () => {
  expect(M.puntuar({ parejas: 8, fallos: 0, pistas: 0, segundos: 40 })).toBe(760);
  expect(M.puntuar({ parejas: 8, fallos: 5, pistas: 1, segundos: 40 })).toBe(680);
  expect(M.puntuar({ parejas: 8, fallos: 90, pistas: 0, segundos: 900 })).toBe(80);
});

test('a saved game comes back as it was', () => {
  const estado = { halladas: [true, false, true, false], jugadas: 12, fallos: 11 };
  expect(M.leer(M.escribir(estado))).toEqual(estado);
});
