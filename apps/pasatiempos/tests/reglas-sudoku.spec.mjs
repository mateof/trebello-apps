import { expect, test } from '@playwright/test';
import { motor, semillas } from './apoyo.mjs';

const { MotorSudoku: M, Azar } = motor('MotorSudoku', 'motor-sudoku');
const CUANTAS = { peques: 200, facil: 200, normal: 200, dificil: 150, experto: 80 };

for (const [nivel, cuantas] of Object.entries(CUANTAS)) {
  test(`every ${nivel} sudoku has one solution and is solved with the techniques of its level`, () => {
    const tope = M.TECNICAS.indexOf(M.NIVELES[nivel].tope);
    let exigentes = 0;
    for (const semilla of semillas(cuantas)) {
      const { tablero, solucion } = Azar.deUnTiron(M.crear(semilla, nivel));
      const halladas = M.soluciones(tablero, 2);
      expect(halladas, semilla).toHaveLength(1);
      expect([...halladas[0]]).toEqual([...solucion]);
      const { resuelto, valores, maxima } = M.razonar(tablero, tope);
      expect(resuelto, semilla).toBe(true);
      expect([...valores]).toEqual([...solucion]);
      if (maxima >= M.TECNICAS.indexOf(M.NIVELES[nivel].pide)) exigentes += 1;
    }
    expect(exigentes / cuantas).toBeGreaterThan(0.85);
  });
}

test('each level needs harder reasoning than the one before', () => {
  const media = (nivel) => semillas(40).reduce((suma, semilla) => suma + Azar.deUnTiron(M.crear(semilla, nivel)).maxima, 0) / 40;
  const medias = ['facil', 'normal', 'dificil', 'experto'].map(media);
  for (let i = 1; i < medias.length; i += 1) expect(medias[i]).toBeGreaterThan(medias[i - 1] + 0.8);
});

test('the same seed always gives the same board', () => {
  const crear = () => Azar.deUnTiron(M.crear('reto:sudoku:2026-05-01:dificil', 'dificil')).tablero.join('');
  expect(crear()).toBe(crear());
});

test('no hint ever rules out the right number', () => {
  for (const semilla of semillas(60, 'pista')) {
    const { tablero, solucion } = Azar.deUnTiron(M.crear(semilla, 'experto'));
    const tabla = M.forma(9);
    const valores = [...tablero];
    const posibles = M.candidatas(valores, tabla);
    while (valores.some((valor) => !valor)) {
      const paso = M.siguientePaso(posibles, tabla);
      if (paso.quitar) for (const celda of paso.quitar) expect(paso.mascara & (1 << (solucion[celda] - 1)), `${semilla} ${paso.tecnica}`).toBe(0);
      else expect(paso.valor, `${semilla} ${paso.tecnica}`).toBe(solucion[paso.celda]);
      M.aplicar(paso, valores, posibles, tabla);
    }
  }
});
