import { expect, test } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { BotLab } from '../../../tests/harness/bots.mjs';
import { loadRules } from '../../../tests/harness/rules.mjs';
import { parte, repartos, resumir, separados, torneo } from '../../../tools/juegos-torneo.mjs';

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

const rulesPath = (name) => fileURLToPath(new URL(`../code/reglas-${name}.js`, import.meta.url));

function tableOfDominoes(seats, luck) {
  const heard = [];
  const lab = Object.assign(Object.create(BotLab.prototype), {
    gameId: 'domino',
    rules: loadRules([rulesPath('comun'), rulesPath('domino')]).domino,
    ask(view, asked) {
      heard.push({ view, ...asked });
      const [play] = view.legal.plays ?? [];
      return { action: view.legal.continue ? { type: 'continue' } : play ? { type: 'play', tile: play.tile, side: play.sides[0] } : { type: 'draw' }, memory: heard.length };
    },
  });
  lab.reseed(1, luck);
  return { lab, heard, game: lab.start({}, seats) };
}

test('strong and weak rivals take every seat the same number of times, and partners are always of one level', () => {
  for (const seats of [2, 3, 4, 5, 6]) {
    const seatings = repartos(seats);
    const times = Array.from({ length: seats }, (_, seat) => seatings.filter((strong) => strong[seat]).length);
    expect(times, `${seats}`).toEqual(Array(seats).fill(seatings.length / 2));
    const even = seatings.reduce((total, strong) => total + parte({ winners: [0], draw: false }, strong), 0);
    expect(even / seatings.length, `${seats}`).toBe(0.5);
  }
  expect(repartos(2)).toEqual([[true, false], [false, true]]);
  expect(repartos(4)).toEqual([[true, false, true, false], [false, true, false, true]]);
});

test('a shared win counts by the part of the strong rivals', () => {
  expect(parte({ winners: [0, 2], draw: false }, [true, false, true, false])).toBe(1);
  expect(parte({ winners: [1, 2], draw: false }, [true, false, true])).toBe(0.5);
  expect(parte({ winners: [], draw: true }, [true, false])).toBe(0.5);
});

test('games with the same deal count as one when the error is measured', () => {
  const games = Array.from({ length: 40 }, (_, numero) => ({ puntos: numero % 2, reason: 'points', jugadas: 1, nodos: 1, hondura: 1, veces: 1 }));
  const alone = resumir(games);
  const paired = resumir(games.map((game, numero) => ({ ...game, mano: Math.floor(numero / 2) })));
  expect(paired.puntuacion).toBe(alone.puntuacion);
  expect(paired.margen).toBeLessThan(alone.margen);
  const repeated = resumir(games.map((game, numero) => ({ ...game, puntos: Math.floor(numero / 2) % 2, mano: Math.floor(numero / 2) })));
  expect(repeated.margen).toBeGreaterThan(alone.margen);
});

test('the deal depends only on its own seed, whatever the rivals draw while they think', () => {
  const { lab, game } = tableOfDominoes(3, 7);
  expect(lab.lucky).toBe(true);
  lab.reseed(99, 7);
  lab.random.int(5);
  expect(lab.start({}, 3).state).toEqual(game.state);
  lab.reseed(99, 8);
  expect(lab.start({}, 3).state).not.toEqual(game.state);
});

test('each rival hears only what its seat may know, from the deal to the end, and keeps its own memory', () => {
  const { heard, game } = tableOfDominoes(3, 3);
  const { winners } = game.play(() => 'easy');
  expect(winners.length).toBeGreaterThan(0);
  expect(new Set(heard.map(({ seat }) => seat)).size).toBe(3);
  expect(heard[0].events.map(({ type }) => type)).toEqual(['deal']);
  const drawn = heard.flatMap(({ seat, events }) => events.filter(({ type }) => type === 'drawn').map((event) => [event.seat, seat]));
  expect(drawn.length).toBeGreaterThan(0);
  for (const [drawer, listener] of drawn) expect(listener).toBe(drawer);
  for (const { events } of heard) for (const event of events) expect(event).not.toHaveProperty('to');
  heard.forEach(({ seat, memory }, order) => expect(memory).toBe(heard.slice(0, order).findLastIndex((item) => item.seat === seat) + 1 || null));
});

test('a rival that has not been asked for long is told that it missed something, as in Trebello', () => {
  const { game } = tableOfDominoes(2, 3);
  game.follow({ state: game.state, events: Array.from({ length: 120 }, (_, order) => ({ type: 'noise', order })) });
  const { asked } = game.ask('easy');
  expect(asked.events).toHaveLength(100);
  expect(asked.events.at(-1).order).toBe(119);
  expect(asked.missed).toBe(true);
  expect(game.ask('easy').asked).toMatchObject({ events: [], missed: false });
});
