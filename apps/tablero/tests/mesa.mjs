import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { loadRules, randomFrom, Table } from '../../../tests/harness/rules.mjs';
import { loadApp, modulePath } from '../../../tools/source.mjs';

const ENTRY = loadApp('tablero');
export const pathOf = (id) => modulePath(ENTRY, ENTRY.definition.code.find((module) => module.id === id).file);

export const IDS = ['ajedrez', 'damas', 'flota', 'cuatro', 'reversi', 'parchis', 'oca', 'domino', 'backgammon', 'molino'];
export const GAMES = Object.fromEntries(IDS.map((id) => [id, loadRules(['reglas-comun', `reglas-${id}`].map(pathOf))[id]]));

export function engine(id, name) {
  const sandbox = createContext({ defineGame() {}, illegal: (code) => new Error(code) });
  runInContext(`${readFileSync(pathOf('reglas-comun'), 'utf8')}\n;\n${readFileSync(pathOf(`reglas-${id}`), 'utf8')}`, sandbox);
  return sandbox[name];
}

export const table = (id, { seats = 2, options, seed = 1 } = {}) => new Table(GAMES[id], { seats, options, seed });

class QuickTable extends Table {
  apply(outcome) {
    if (this.calls % 25 === 0) return super.apply(outcome);
    this.state = JSON.parse(JSON.stringify(outcome.state));
    this.events = JSON.parse(JSON.stringify(outcome.events));
    return this;
  }

  view(seat) {
    return this.rules.view(this.state, seat, { seat, seats: this.seats, players: this.players, options: this.options, now: this.now, startedAt: this.startedAt });
  }

  turn() {
    return this.rules.turn(this.state);
  }

  result() {
    return this.rules.result(this.state);
  }
}

export const quickTable = (id, { seats = 2, options, seed = 1 } = {}) => new QuickTable(GAMES[id], { seats, options, seed });

export function rejection(work) {
  try {
    work();
  } catch (error) {
    if (!error.illegal) throw error;
    return error.illegal;
  }
  return null;
}

export const types = (game) => game.events.map((event) => event.type);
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

function fromMoves(id, moves, random) {
  const move = random.pick(moves);
  if (id === 'damas') return { type: 'move', path: move.path };
  if (id === 'reversi') return { type: 'place', at: move.at };
  if (id === 'parchis') return { type: 'move', piece: move.piece, value: move.value };
  if (id === 'backgammon') return { type: 'move', from: move.from, die: move.die };
  return { type: 'move', from: move.from, to: move.to, ...(move.promotion && { promotion: random.pick(['q', 'r', 'b', 'n']) }) };
}

export function anyAction(game, id, seat, random) {
  const { fleet, legal } = game.view(seat);
  if (legal.moves) return fromMoves(id, legal.moves, random);
  if (legal.cols) return { type: 'drop', col: random.pick(legal.cols) };
  if (Array.isArray(legal.place)) return { type: 'place', at: random.pick(legal.place) };
  if (legal.remove) return { type: 'remove', at: random.pick(legal.remove) };
  if (legal.place) {
    const upright = random.int(2) === 0;
    return { type: 'place', ships: fleet.map((_size, i) => ({ cell: upright ? (i % 5) * 2 + (i < 5 ? 0 : 60) : (i % 5) * 20 + (i < 5 ? 0 : 6), dir: upright ? 'v' : 'h' })) };
  }
  if (legal.cells) return { type: 'fire', cells: random.shuffle(legal.cells).slice(0, legal.shots) };
  if (legal.take) return { type: random.pick(['take', 'drop']) };
  if (legal.roll) return { type: legal.double && random.int(4) === 0 ? 'double' : 'roll' };
  if (legal.continue) return { type: 'continue' };
  if (legal.draw) return { type: 'draw' };
  const play = random.pick(legal.plays);
  return { type: 'play', tile: play.tile, side: random.pick(play.sides) };
}

export { randomFrom };
