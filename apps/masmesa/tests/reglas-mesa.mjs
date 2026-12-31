import { fileURLToPath } from 'node:url';
import { loadRules, randomFrom, Table } from '../../../tests/harness/rules.mjs';

const pathOf = (id) => fileURLToPath(new URL(`../code/reglas-${id}.js`, import.meta.url));
const loaded = {};
const rulesOf = (id) => (loaded[id] ??= loadRules([pathOf('comun'), pathOf(id)])[id]);

export const table = (id, { seats = 2, options, seed = 1 } = {}) => new Table(rulesOf(id), { seats, options, seed });

export function rejection(work) {
  try {
    work();
  } catch (error) {
    if (!error.illegal) throw error;
    return error.illegal;
  }
  return null;
}

export const types = (game) => game.events.map(({ type }) => type);
export const event = (game, type) => game.events.find((item) => item.type === type);

export function withDice(game, ...values) {
  const original = game.context.bind(game);
  const queue = [...values];
  game.context = (seat, random) => {
    const ctx = original(seat, random);
    if (ctx.random) {
      const { dice } = ctx.random;
      ctx.random.dice = (sides) => (queue.length ? queue.shift() : dice(sides));
    }
    return ctx;
  };
  return game;
}

export const cellsOf = (board) => [...board].flatMap((mark, at) => (mark === '.' ? [at] : []));

export { randomFrom };
