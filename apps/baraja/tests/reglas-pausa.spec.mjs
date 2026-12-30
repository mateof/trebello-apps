import { expect, test } from '@playwright/test';
import { code, GAMES, randomFrom, randomMove, seated } from './mesa.mjs';

const PAUSE = 20000;
const LONG = { brisca: { wins: 3 }, tute: { mode: 'hands', wins: 3 }, mus: { wins: 3 }, cinquillo: { hands: 5 }, sieteymedia: { laps: 3 } };
const LEAVING = { brisca: 3, escoba: 3, chinchon: 6, cinquillo: 6, sieteymedia: 8, pocha: 6 };
const go = { type: 'continue' };

function paused(game, seats) {
  for (let seed = 1; seed <= 40; seed += 1) {
    const random = randomFrom(seed);
    const table = seated(game, seats, LONG[game], seed);
    while (!table.result() && table.state.phase !== 'between') {
      const [seat] = table.turn();
      table.act(seat, randomMove(table, seat, random));
    }
    if (table.turn().length === seats) return table;
  }
  throw new Error(`no pause in ${game}`);
}

const left = (table) => table.rules.timer(table.state, table.context(null));
const people = (table) => Array.from({ length: table.seats }, (_, seat) => seat);
const deals = (table) => table.events.filter(({ type }) => type === 'round').length;

function expire(table, delay = 40) {
  const late = table.turn();
  let started = 0;
  for (const seat of late) {
    if (table.result() || !table.turn().includes(seat)) continue;
    table.timeout(seat);
    started += deals(table);
    table.now += delay;
  }
  return started;
}

for (const [game, sizes] of Object.entries(GAMES)) {
  const seats = sizes.at(-1);

  test(`${game}: the next hand starts when everybody has gone on, and all can see who is ready`, () => {
    const table = paused(game, seats);
    const { round } = table.state;
    expect(table.view(null).ready).toEqual([]);
    for (const seat of people(table).slice(1)) {
      expect(table.view(seat).legal).toEqual([go]);
      table.act(seat, go);
      expect(table.view(seat).legal).toEqual([]);
      expect(table.turn()).not.toContain(seat);
      expect(code(() => table.rules.act(table.state, go, table.context(seat, true)))).toBe('not_your_turn');
      expect(table.state.phase).toBe('between');
      for (const viewer of [null, 0, seat]) expect(table.view(viewer).ready).toEqual(people(table).slice(1, seat + 1));
    }
    expect(table.view(0).last.round).toBe(round);
    table.act(0, go);
    expect(table.view(null)).toMatchObject({ round: round + 1, ready: [] });
    expect(deals(table)).toBe(1);
  });

  test(`${game}: going on does not restart the clock of the pause`, () => {
    const table = paused(game, seats);
    expect(left(table)).toBe(PAUSE);
    table.now += 7000;
    table.act(1, go);
    expect(left(table)).toBe(PAUSE - 7000);
    table.now += 30000;
    expect(left(table)).toBe(0);
  });

  test(`${game}: when the time runs out one hand starts for all and nobody loses a turn`, () => {
    for (const early of [[], [0]]) {
      const table = paused(game, seats);
      const { round } = table.state;
      for (const seat of early) table.act(seat, go);
      table.now += PAUSE;
      const fresh = structuredClone(table.state);
      expect(expire(table)).toBe(1);
      expect(table.state.round).toBe(round + 1);
      expect(table.state.phase).not.toBe('between');
      expect(table.state.last).toEqual(fresh.last);
      const untouched = table.state.trick ?? [];
      expect(untouched).toEqual([]);
      expect((table.state.history ?? []).filter((entry) => entry && 'amount' in entry)).toEqual([]);
      expect(table.state.bets?.every((bet) => bet === 0) ?? true).toBe(true);
      expect(table.state.lastPlay ?? null).toBeNull();
      expect(table.state.said?.every((word) => word === null) ?? true).toBe(true);
      table.now += 30000;
      const before = JSON.stringify(table.state);
      table.timeout();
      expect(JSON.stringify(table.state)).not.toBe(before);
    }
  });
}

for (const [game, seats] of Object.entries(LEAVING)) {
  test(`${game}: the hand starts if the one missing leaves, and waits for the rest if it is another`, () => {
    const missing = paused(game, seats);
    const { round } = missing.state;
    for (const seat of people(missing).slice(1)) missing.act(seat, go);
    missing.leave(0);
    expect(missing.view(null)).toMatchObject({ round: round + 1, ready: [] });
    expect(missing.state.phase).not.toBe('between');

    const other = paused(game, seats);
    other.act(1, go);
    other.leave(1);
    expect(other.view(null)).toMatchObject({ phase: 'between', ready: [] });
    other.act(2, go);
    for (const seat of other.turn().slice(1)) other.act(seat, go);
    expect(other.view(null)).toMatchObject({ phase: 'between', turn: [0] });
    other.act(0, go);
    expect(other.state.phase).not.toBe('between');
  });
}

test('subastado: one of four playing alone leaves in the pause and the other three go on', () => {
  const table = seated('subastado', 4, { pairs: false }, 3);
  while (table.state.phase !== 'between') table.timeout();
  for (const seat of [0, 1, 2]) table.act(seat, go);
  table.leave(3);
  expect(table.view(null)).toMatchObject({ phase: 'auction', ready: [], order: [0, 1, 2] });
});
