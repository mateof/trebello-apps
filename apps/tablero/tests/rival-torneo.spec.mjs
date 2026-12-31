import { expect, test } from '@playwright/test';
import { resumir, separados, torneo } from '../../../tools/juegos-torneo.mjs';

const match = { app: 'tablero', juego: 'cuatro', flojo: 'easy', fuerte: 'normal', partidas: 12, semilla: 4 };

test('a tournament gives the same games again, however many processes share them', async () => {
  const alone = await torneo(match);
  expect(await torneo({ ...match, procesos: 3 })).toEqual(alone);
  expect(alone.partidas).toBe(12);
  expect(await torneo({ ...match, semilla: 5 })).not.toEqual(alone);
});

test('two levels count as apart only when the score is beyond the statistical error', () => {
  const games = (won, lost) => [...Array(won).fill(1), ...Array(lost).fill(0)].map((puntos) => ({ puntos, reason: 'line', jugadas: 1, nodos: 1, hondura: 1, veces: 1 }));
  expect(separados(resumir(games(70, 30)), 0.65)).toBe(true);
  expect(separados(resumir(games(7, 3)), 0.65)).toBe(false);
  expect(separados(resumir(games(600, 400)), 0.65)).toBe(false);
});
