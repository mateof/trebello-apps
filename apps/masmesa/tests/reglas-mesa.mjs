import { loadRules, randomFrom, Table } from '../../../tests/harness/rules.mjs';
import { loadApp, modulePath } from '../../../tools/source.mjs';

const ENTRY = loadApp('masmesa');
const pathOf = (id) => modulePath(ENTRY, ENTRY.definition.code.find((module) => module.id === id).file);
const loaded = {};
const rulesOf = (id) => (loaded[id] ??= loadRules(['reglas-comun', `reglas-${id}`].map(pathOf))[id]);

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
