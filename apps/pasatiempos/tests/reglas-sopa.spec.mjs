import { expect, test } from '@playwright/test';
import { runInContext } from 'node:vm';
import { loadModules } from '../../../tests/harness/modules.mjs';

const IDIOMAS = ['es', 'gl', 'en'];
const cargadas = Object.fromEntries(IDIOMAS.map((idioma) => {
  const contexto = loadModules('pasatiempos', ['code/azar.js', `code/temas-${idioma}.js`, 'code/motor-sopa.js'], { locale: idioma, globals: { performance, setTimeout } });
  return [idioma, runInContext('({ Motor: MotorSopa, Azar, Temas })', contexto)];
}));
const orden = (celdas) => [...celdas].sort((a, b) => a - b).join();

for (const idioma of IDIOMAS) {
  const { Motor, Azar, Temas } = cargadas[idioma];

  test(`${idioma}: 480 grids hide each word once, in the directions of their level and with no rude word by chance`, () => {
    const temas = new Set();
    for (const [nivel, { lado, cuantas, direcciones }] of Object.entries(Motor.NIVELES)) {
      for (let semilla = 0; semilla < 120; semilla += 1) {
        const sopa = Azar.deUnTiron(Motor.crear(Azar.crear(`${nivel}:${semilla}`), nivel, Temas));
        temas.add(sopa.tema);
        expect(sopa.rejilla).toHaveLength(lado * lado);
        expect(sopa.palabras).toHaveLength(cuantas);
        expect([...sopa.rejilla].every((letra) => /^[a-zñ]$/.test(letra))).toBe(true);
        for (const { limpia, celdas } of sopa.palabras) {
          expect([...celdas].map((celda) => sopa.rejilla[celda]).join('')).toBe(limpia);
          const veces = Motor.apariciones(sopa.rejilla, lado, limpia);
          expect(veces.map(orden), `${limpia} ${nivel} ${semilla}`).toEqual([orden(celdas)]);
          const paso = [Math.sign(Math.floor(celdas[1] / lado) - Math.floor(celdas[0] / lado)), Math.sign((celdas[1] % lado) - (celdas[0] % lado))];
          expect([...direcciones].some((una) => una[0] === paso[0] && una[1] === paso[1])).toBe(true);
          expect(Motor.hallada([...celdas].reverse(), sopa.palabras)).toBeGreaterThanOrEqual(0);
        }
        for (const vetada of Temas.vetadas.split(' ')) {
          const sueltas = [...Motor.apariciones(sopa.rejilla, lado, vetada)].filter((celdas) => !sopa.palabras.some((una) => celdas.every((celda) => una.celdas.includes(celda))));
          expect(sueltas, `${vetada} ${nivel} ${semilla}`).toHaveLength(0);
        }
      }
    }
    expect(temas.size).toBe(Temas.lista.length);
  });
}

test('there are over twenty themes, the same ones in every language, with enough words for every level', () => {
  const [es, gl, en] = IDIOMAS.map((idioma) => [...cargadas[idioma].Temas.lista].map(({ id }) => id));
  expect(es.length).toBeGreaterThanOrEqual(20);
  expect(gl).toEqual(es);
  expect(en).toEqual(es);
});

test('the same seed always builds the same grid', () => {
  const { Motor, Azar, Temas } = cargadas.es;
  const una = () => JSON.stringify(Azar.deUnTiron(Motor.crear(Azar.crear('reto:sopa'), 'normal', Temas)));
  expect(una()).toBe(una());
});

test('a line drawn by hand snaps to the nearest direction and stays inside the grid', () => {
  const { Motor } = cargadas.es;
  const tramo = (desde, hasta) => [...Motor.tramo(desde, hasta, 8)];
  expect(tramo(0, 12)).toEqual([0, 1, 2, 3, 4]);
  expect(tramo(0, 35)).toEqual([0, 9, 18, 27, 36]);
  expect(tramo(63, 7)).toEqual([63, 55, 47, 39, 31, 23, 15, 7]);
  expect(tramo(57, 24)).toEqual([57, 49, 41, 33, 25]);
  expect(tramo(57, 40)).toEqual([57, 48]);
  expect(tramo(9, 9)).toEqual([9]);
});
