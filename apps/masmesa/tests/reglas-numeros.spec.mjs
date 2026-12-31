import { expect, test } from '@playwright/test';
import { eventOf, randomFrom, rejection, rulesOf, tableOf } from './mesa-dedo.mjs';

const RULES = rulesOf('numeros');
const [RED, BLUE, GREEN, BLACK] = [0, 1, 2, 3];
const JOKERS = [104, 105];
const tile = (number, color, copy = 0) => copy * 52 + color * 13 + number - 1;
const run = (from, to, color, copy = 0) => Array.from({ length: to - from + 1 }, (_nothing, i) => tile(from + i, color, copy));
const every = Array.from({ length: 106 }, (_nothing, id) => id);

function tableWith({ hands, table = [], opened, options, seats = hands.length, stock }) {
  const game = tableOf(RULES, { seats, options });
  const used = new Set([...hands.flat(), ...table.flat()]);
  Object.assign(game.state, { hands, table, stock: stock ?? every.filter((id) => !used.has(id)), current: 0, opened: opened ?? hands.map(() => true) });
  return game;
}

const playing = (groups, setup) => {
  const known = new Set((setup.table ?? []).flat());
  const game = tableWith({ hands: [[...groups.flat().filter((id) => !known.has(id)), tile(1, BLACK, 1)], [tile(2, BLACK, 1)]], ...setup });
  return rejection(() => game.act(0, { type: 'play', groups }));
};

test('deals fourteen tiles to each person and hides them from everyone else', () => {
  for (const seats of [2, 3, 4]) {
    const game = tableOf(RULES, { seats });
    expect(game.view(0).hand).toHaveLength(14);
    expect(game.view(0).stock).toBe(106 - 14 * seats);
    expect(game.view(null).hand).toBeNull();
    const others = game.state.hands.slice(1).flat();
    const seen = JSON.stringify({ ...game.view(0), hand: null });
    expect(others.every((id) => !new RegExp(`[[,]${id}[\\],]`).test(seen))).toBe(true);
  }
});

test('accepts runs of one colour and sets of different colours, with jokers in any gap', () => {
  const good = [run(3, 5, RED), run(1, 13, BLUE), [tile(7, RED), tile(7, BLUE), tile(7, BLACK)], [tile(7, RED), tile(7, BLUE), tile(7, GREEN), tile(7, BLACK)], [tile(3, RED), JOKERS[0], tile(5, RED)], [JOKERS[0], JOKERS[1], tile(9, RED)], [tile(12, RED), tile(13, RED), JOKERS[0]], [tile(4, RED), JOKERS[0], JOKERS[1], tile(7, RED)]];
  for (const group of good) expect(playing([group], {}), String(group)).toBeNull();
});

test('rejects short groups, repeated colours, gaps and runs that go round from 13 to 1', () => {
  const bad = [run(3, 4, RED), [tile(7, RED), tile(7, BLUE)], [tile(7, RED), tile(7, RED, 1), tile(7, BLUE)], [tile(3, RED), tile(4, RED), tile(6, RED)], [tile(12, RED), tile(13, RED), tile(1, RED)], [tile(3, RED), tile(4, BLUE), tile(5, RED)], [tile(7, RED), tile(7, BLUE), tile(7, GREEN), tile(7, BLACK), JOKERS[0]], [tile(3, RED), JOKERS[0], tile(3, RED, 1)]];
  for (const group of bad) expect(playing([group], {}), String(group)).toBe('bad_group');
});

test('the first meld needs its points in one turn, only with tiles from the rack', () => {
  const table = [run(1, 4, BLUE)];
  const closed = { table, opened: [false, true] };
  expect(playing([...table, run(8, 10, RED)], closed)).toBe('opening_low');
  expect(playing([...table, run(9, 11, RED)], closed)).toBeNull();
  expect(playing([...table, run(2, 5, RED), [tile(6, RED), tile(6, BLUE), tile(6, GREEN)]], closed)).toBeNull();
  expect(playing([[tile(12, RED), tile(13, RED), JOKERS[0]], ...table], closed)).toBeNull();
  expect(playing([run(1, 5, BLUE), run(9, 12, RED)], closed)).toBe('opening_own');
  expect(playing([...table, run(9, 11, RED)], { ...closed, options: { opening: 50 } })).toBe('opening_low');
});

test('with a free first meld anyone can join the table from the first turn', () => {
  const game = tableOf(RULES, { options: { opening: 0 } });
  expect(game.view(0).players.map((player) => player.opened)).toEqual([true, true]);
});

test('the whole table can be rearranged in one turn, taking a joker for another group', () => {
  const table = [[tile(3, RED), JOKERS[0], tile(5, RED)], run(6, 11, BLUE)];
  const game = tableWith({ hands: [[tile(4, RED), tile(13, GREEN), tile(12, GREEN), tile(2, BLACK)], [tile(1, BLACK)]], table });
  game.act(0, { type: 'play', groups: [run(3, 5, RED), run(6, 8, BLUE), run(9, 11, BLUE), [tile(12, GREEN), tile(13, GREEN), JOKERS[0]]] });
  expect(game.view(0).hand).toEqual([tile(2, BLACK)]);
  expect(game.view(1).table).toHaveLength(4);
  expect(eventOf(game, 'play')).toMatchObject({ seat: 0, tiles: [tile(4, RED), tile(12, GREEN), tile(13, GREEN)], moved: 4 });
});

test('nothing on the table can go back to a rack and nobody can use tiles they do not hold', () => {
  const table = [run(1, 4, BLUE)];
  expect(playing([run(1, 3, BLUE), run(5, 7, RED)], { table })).toBe('tile_missing');
  expect(playing(table, { table })).toBe('nothing_played');
  const game = tableWith({ hands: [[tile(2, BLACK)], [tile(5, BLUE)]], table });
  expect(rejection(() => game.act(0, { type: 'play', groups: [run(1, 5, BLUE)] }))).toBe('not_your_tile');
  for (const groups of [[], [[]], [[1, 1, 2]], [[-1, 2, 3]], [[1.5, 2, 3]], ['123'], null, [run(1, 4, BLUE), run(1, 4, BLUE)]]) expect(rejection(() => game.act(0, { type: 'play', groups }))).toBe('bad_action');
});

test('who does not play draws one tile that only they can see', () => {
  const game = tableWith({ hands: [[tile(1, RED)], [tile(2, RED)]] });
  const next = game.state.stock.at(-1);
  expect(rejection(() => game.act(0, { type: 'pass' }))).toBe('must_draw');
  game.act(0, { type: 'draw' });
  expect(game.view(0).hand).toEqual([tile(1, RED), next]);
  expect(eventOf(game, 'draw')).toEqual({ type: 'draw', seat: 0 });
  expect(eventOf(game, 'drawn').to).toEqual([0]);
  expect(game.turn()).toEqual([1]);
});

test('going out wins what the others still hold, thirty for each joker', () => {
  const game = tableWith({ hands: [run(4, 6, RED), [tile(10, BLUE), JOKERS[0]], [tile(5, BLACK)]] });
  game.act(0, { type: 'play', groups: [run(4, 6, RED)] });
  expect(game.result()).toEqual({ winners: [0], draw: false, scores: [45, -40, -5], reason: 'empty' });
});

test('with no tiles left the round closes when everyone passes and the lowest rack wins', () => {
  const game = tableWith({ hands: [[tile(10, RED)], [tile(4, BLUE)], [tile(4, BLACK), tile(1, RED)]], stock: [] });
  expect(rejection(() => game.act(0, { type: 'draw' }))).toBe('empty_stock');
  for (const seat of [0, 1, 2]) game.act(seat, { type: 'pass' });
  expect(game.result()).toEqual({ winners: [1], draw: false, scores: [-6, 7, -1], reason: 'block' });
});

test('several rounds add up, with a rest in between that nobody can stop', () => {
  const game = tableWith({ hands: [run(4, 6, RED), [tile(10, BLUE)]], options: { rounds: 3 } });
  const { starter } = game.state;
  game.act(0, { type: 'play', groups: [run(4, 6, RED)] });
  expect(game.view(0)).toMatchObject({ phase: 'summary', round: 1, turn: [0, 1] });
  game.act(0, { type: 'continue' });
  game.timeout(1);
  expect(game.view(0)).toMatchObject({ phase: 'play', round: 2, turn: [1 - starter] });
  expect(game.view(0).players.map((player) => player.score)).toEqual([10, -10]);
});

test('running out of time draws a tile, and leaving returns the rack to the stock', () => {
  const game = tableOf(RULES, { seats: 3 });
  const [first] = game.turn();
  game.timeout(first);
  expect(game.view(first).hand).toHaveLength(15);
  const [second] = game.turn();
  game.leave(second);
  expect(game.view(null)).toMatchObject({ stock: 106 - 15 - 14, turn: [3 - first - second] });
  game.leave(first);
  expect(game.result()).toMatchObject({ winners: [3 - first - second], reason: 'abandon' });
});

test('random games keep every tile once and always finish', () => {
  for (let seed = 1; seed <= 12; seed += 1) {
    const random = randomFrom(seed);
    const game = tableOf(RULES, { seats: 2 + (seed % 3), seed, options: { opening: 0, rounds: seed % 2 ? 1 : 3 } });
    game.playOut((table, seat) => {
      const { state } = table;
      if (state.phase === 'summary') return table.act(seat, { type: 'continue' });
      const all = [...state.hands.flat(), ...state.table.flat(), ...state.stock];
      expect(new Set(all).size).toBe(106);
      expect(all).toHaveLength(106);
      const hand = table.view(seat).hand;
      const sets = Array.from({ length: 13 }, (_nothing, i) => [...new Map(hand.filter((id) => id < 104 && id % 13 === i).map((id) => [Math.floor(id / 13) % 4, id])).values()]).filter((set) => set.length > 2);
      if (sets.length && random.int(3)) return table.act(seat, { type: 'play', groups: [...state.table, sets[0]] });
      return random.int(9) ? table.act(seat, { type: state.stock.length ? 'draw' : 'pass' }) : table.timeout(seat);
    });
  }
});
