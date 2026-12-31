import { runInContext } from 'node:vm';
import { expect, test } from '@playwright/test';
import { loadModules } from '../../../tests/harness/modules.mjs';
import { loadApp } from '../../../tools/source.mjs';
import { semillas } from './apoyo.mjs';

const contexto = loadModules('pasatiempos', ['code/azar.js', 'code/dibujos-nonogramas.js', 'code/motor-nonogramas.js']);
const M = runInContext('MotorNonogramas', contexto);
const D = runInContext('DibujosNonogramas', contexto);
const Azar = runInContext('Azar', contexto);
const LLENA = 1;

function soluciones(pistas, lado, tope = 2) {
  const casillas = Array(lado * lado).fill(0);
  let halladas = 0;
  const mascaras = (lista) => Array.from({ length: 1 << lado }, (_nada, mascara) => Array.from({ length: lado }, (_otra, i) => (mascara >> i) & 1)).filter((fila) => String(M.bloques(fila)) === String(lista));
  const filas = pistas.slice(0, lado).map(mascaras);
  const encaja = (columna, hasta) => {
    const lista = pistas[lado + columna];
    const trozo = Array.from({ length: hasta + 1 }, (_nada, fila) => casillas[fila * lado + columna]);
    if (hasta === lado - 1) return String(M.bloques(trozo)) === String(lista);
    const hechos = M.bloques(trozo);
    const abierto = trozo.at(-1) ? hechos.pop() : 0;
    return hechos.every((largo, i) => largo === lista[i]) && (!abierto || abierto <= (lista[hechos.length] ?? 0));
  };
  const bajar = (fila) => {
    if (halladas >= tope) return;
    if (fila === lado) {
      halladas += 1;
      return;
    }
    for (const prueba of filas[fila]) {
      prueba.forEach((valor, columna) => (casillas[fila * lado + columna] = valor));
      if (prueba.every((_valor, columna) => encaja(columna, fila))) bajar(fila + 1);
    }
  };
  bajar(0);
  return halladas;
}

const pintadas = (casillas) => casillas.map((valor) => (valor === LLENA ? 1 : 0)).join('');

test('every drawing is solved line by line, also mirrored, and has a name in every language', () => {
  const { i18n } = loadApp('pasatiempos');
  for (const { id, filas } of D.LISTA) {
    const lado = filas.length;
    for (const espejo of [false, true]) {
      const solucion = M.deDibujo(filas, espejo);
      const { resuelto, casillas } = M.resolver(M.numeros(solucion, lado), lado);
      expect(resuelto, id).toBe(true);
      expect(pintadas(casillas)).toBe(solucion.join(''));
    }
    for (const idioma of ['es', 'gl', 'en']) expect(i18n[idioma].ui[`nonogramas.d.${id}`], `${id} ${idioma}`).toBeTruthy();
  }
});

test('the drawings are well formed and never repeat an id', () => {
  expect(new Set(D.LISTA.map(({ id }) => id)).size).toBe(D.LISTA.length);
  for (const { id, filas } of D.LISTA) {
    expect([5, 10, 15]).toContain(filas.length);
    for (const fila of filas) {
      expect(fila, id).toHaveLength(filas.length);
      for (const letra of fila) expect(letra === '.' || letra in D.COLORES, `${id} ${letra}`).toBe(true);
    }
  }
  for (const lado of [5, 10, 15]) expect(D.deLado(lado).length).toBeGreaterThanOrEqual(11);
});

for (const nivel of ['normal', 'experto']) {
  test(`every ${nivel} mosaic is solved line by line without guessing`, () => {
    let respaldos = 0;
    for (const semilla of semillas(300)) {
      const creado = Azar.deUnTiron(M.crear(semilla, nivel));
      const { lado, solucion } = M.leerFijo(M.escribirFijo(creado));
      if (creado.id) respaldos += 1;
      else expect(solucion).toEqual(creado.solucion);
      const pistas = M.numeros(solucion, lado);
      const { resuelto, casillas } = M.resolver(pistas, lado);
      expect(resuelto, semilla).toBe(true);
      expect(pintadas(casillas)).toBe(solucion.join(''));
    }
    expect(respaldos).toBeLessThan(6);
  });
}

test('an independent search agrees that each mosaic has a single solution', () => {
  for (const semilla of semillas(100, 'unica')) {
    const { lado, solucion } = M.leerFijo(M.escribirFijo(Azar.deUnTiron(M.crear(semilla, 'normal'))));
    expect(soluciones(M.numeros(solucion, lado), lado), semilla).toBe(1);
  }
});

test('hints lead to the picture from an empty grid', () => {
  for (const semilla of semillas(60, 'pista')) {
    const { lado, solucion } = M.leerFijo(M.escribirFijo(Azar.deUnTiron(M.crear(semilla, 'experto'))));
    const pistas = M.numeros(solucion, lado);
    const casillas = solucion.map(() => 0);
    for (let paso = M.siguientePaso(casillas, pistas, lado); paso; paso = M.siguientePaso(casillas, pistas, lado)) for (const { celda, valor } of paso.nuevas) casillas[celda] = valor;
    expect(pintadas(casillas)).toBe(solucion.join(''));
  }
});

test('numbers fade only when their block is closed', () => {
  expect(M.cumplidos([1, 1, 0, 0, 0], [2, 1])).toEqual([false, false]);
  expect(M.cumplidos([1, 1, 2, 0, 0], [2, 1])).toEqual([true, false]);
  expect(M.cumplidos([0, 0, 0, 2, 1], [2, 1])).toEqual([false, true]);
  expect(M.cumplidos([1, 1, 0, 1, 0], [2, 1])).toEqual([true, true]);
  expect(M.imposible([1, 2, 2, 1, 2], [2, 1])).toBe(true);
});

test('unseen drawings come first and the grid is saved in a few bytes', () => {
  const vistos = D.deLado(10).slice(1).map(({ id }) => id);
  for (const semilla of semillas(20)) expect(Azar.deUnTiron(M.crear(semilla, 'facil', { vistos })).id).toBe(D.deLado(10)[0].id);
  const casillas = Array.from({ length: 225 }, (_nada, i) => (i * 7) % 3);
  expect(M.escribir(casillas)).toHaveLength(75);
  expect(M.leer(M.escribir(casillas), 225)).toEqual(casillas);
});
