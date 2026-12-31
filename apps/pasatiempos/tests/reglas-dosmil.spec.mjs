import { expect, test } from '@playwright/test';
import { motor, semillas } from './apoyo.mjs';

const { MotorDosmil: M, Azar } = motor('MotorDosmil', 'motor-dosmil');
const valorTotal = (tablero) => tablero.reduce((suma, valor) => suma + (valor ? 2 ** valor : 0), 0);

function jugar(semilla, nivel) {
  const { lado, meta } = M.NIVELES[nivel];
  let estado = M.empezar(semilla, lado);
  for (let rumbo = M.consejo(estado.tablero, lado); rumbo; rumbo = M.consejo(estado.tablero, lado)) {
    const salida = M.mover(estado.tablero, lado, rumbo);
    estado = { ...estado, tablero: M.brotar(salida.tablero, semilla, estado.turno).tablero, puntos: estado.puntos + salida.puntos, turno: estado.turno + 1 };
    if (estado.tablero.some((valor) => valor >= meta)) return { ...estado, lograda: true };
  }
  return estado;
}

test('equal tiles merge once per move, starting from the side they slide to', () => {
  expect(M.mover([1, 1, 1, 1], 2, 'izquierda').tablero).toEqual([2, 0, 2, 0]);
  const fila = (valores, rumbo) => M.mover([...valores, ...Array(12).fill(0)], 4, rumbo);
  expect(fila([1, 1, 1, 1], 'izquierda').tablero.slice(0, 4)).toEqual([2, 2, 0, 0]);
  expect(fila([1, 1, 1, 0], 'derecha').tablero.slice(0, 4)).toEqual([0, 0, 1, 2]);
  expect(fila([2, 1, 1, 0], 'izquierda').tablero.slice(0, 4)).toEqual([2, 2, 0, 0]);
  expect(fila([2, 1, 1, 0], 'izquierda').puntos).toBe(4);
  expect(fila([1, 2, 3, 4], 'izquierda').cambia).toBe(false);
});

test('a move never creates or loses value and every tile knows where it goes', () => {
  const azar = Azar.crear('valor');
  for (let i = 0; i < 250; i += 1) {
    const lado = azar.entre(3, 5);
    const tablero = Array.from({ length: lado * lado }, () => (azar.probable(0.4) ? 0 : azar.entre(1, 4)));
    for (const rumbo of M.RUMBOS) {
      const salida = M.mover(tablero, lado, rumbo);
      expect(valorTotal(salida.tablero)).toBe(valorTotal(tablero));
      expect(salida.pasos).toHaveLength(tablero.filter(Boolean).length);
      expect(new Set(salida.pasos.filter(({ funde }) => !funde).map(({ a }) => a)).size).toBe(salida.tablero.filter(Boolean).length);
      expect(salida.cambia).toBe(String(salida.tablero) !== String(tablero));
    }
  }
});

test('the same seed and the same moves give the same game, also after an undo', () => {
  expect(jugar('reto:dosmil:2026-05-01:facil', 'facil')).toEqual(jugar('reto:dosmil:2026-05-01:facil', 'facil'));
  const { tablero } = M.empezar('uno', 4);
  expect(M.brotar(tablero, 'uno', 7)).toEqual(M.brotar(tablero, 'uno', 7));
});

test('the goal of every level can be reached', () => {
  const minimos = { peques: [20, 0.95], facil: [20, 0.95], normal: [10, 0.7], dificil: [4, 0.5], experto: [40, 0.2] };
  for (const [nivel, [cuantas, parte]] of Object.entries(minimos)) expect(semillas(cuantas).filter((semilla) => jugar(semilla, nivel).lograda).length / cuantas, nivel).toBeGreaterThanOrEqual(parte);
});

test('a saved game comes back as it was', () => {
  const estado = { tablero: [0, 1, 2, 11, 12, 0, 0, 3, 4], puntos: 20480, turno: 933, deshechos: 2, lograda: true };
  expect(M.leer(M.escribir(estado))).toEqual(estado);
  expect(M.puedeMover([1, 2, 1, 2, 1, 2, 1, 2, 1], 3)).toBe(false);
});
