import { expect, test } from '@playwright/test';
import { motor, semillas } from './apoyo.mjs';

const { MotorBuscaminas: M, Azar } = motor('MotorBuscaminas', 'motor-buscaminas');
const CUANTAS = { facil: 400, normal: 300, dificil: 150 };
const formaDe = (nivel) => M.forma(M.NIVELES[nivel].columnas, M.NIVELES[nivel].filas);

for (const [nivel, cuantas] of Object.entries(CUANTAS)) {
  test(`every ${nivel} field is cleared by reasoning alone from a safe first tap`, () => {
    const tablero = formaDe(nivel);
    let exigentes = 0;
    for (const [i, semilla] of semillas(cuantas).entries()) {
      const tocada = i % 3 ? (i * 37) % tablero.total : null;
      const { minas, inicio, parejas } = Azar.deUnTiron(M.crear(semilla, nivel, tocada));
      expect(minas, semilla).toHaveLength(M.NIVELES[nivel].minas);
      expect(new Set(minas).size).toBe(minas.length);
      if (tocada !== null) expect(inicio).toBe(tocada);
      for (const celda of [inicio, ...tablero.cerca[inicio]]) expect(minas).not.toContain(celda);
      expect(M.razonar(minas, inicio, tablero).resuelto, semilla).toBe(true);
      if (parejas >= M.NIVELES[nivel].exige) exigentes += 1;
    }
    expect(exigentes / cuantas).toBeGreaterThan(0.9);
  });
}

test('no deduction ever takes a mine for safe or a safe cell for a mine', () => {
  for (const nivel of Object.keys(CUANTAS)) {
    const tablero = formaDe(nivel);
    for (const semilla of semillas(60, 'paso')) {
      const { minas, inicio } = Azar.deUnTiron(M.crear(semilla, nivel));
      const numeros = M.contar(minas, tablero);
      const visible = Array(tablero.total).fill(M.TAPADA);
      const sabidas = new Set();
      M.destapar(visible, numeros, inicio, tablero);
      for (let paso = M.siguientePaso(visible, sabidas, tablero, minas.length); paso; paso = M.siguientePaso(visible, sabidas, tablero, minas.length)) {
        for (const celda of paso.celdas) {
          expect(minas.includes(celda), `${semilla} ${paso.regla}`).toBe(paso.mina);
          if (paso.mina) sabidas.add(celda);
          else M.destapar(visible, numeros, celda, tablero);
        }
        if (visible.filter((valor) => valor === M.TAPADA).length === minas.length) break;
      }
      expect(visible.filter((valor) => valor === M.TAPADA)).toHaveLength(minas.length);
    }
  }
});

test('a daily field is the same for everybody', () => {
  const crear = () => Azar.deUnTiron(M.crear('reto:buscaminas:2026-05-01:dificil', 'dificil'));
  expect(crear()).toEqual(crear());
});

test('an empty cell opens its whole clearing and stops at the numbers', () => {
  const tablero = M.forma(4, 4);
  const numeros = M.contar([15], tablero);
  const visible = Array(16).fill(M.TAPADA);
  expect(M.destapar(visible, numeros, 0, tablero)).toHaveLength(15);
  expect(visible[15]).toBe(M.TAPADA);
  expect([visible[10], visible[11], visible[14]]).toEqual([1, 1, 1]);
});
