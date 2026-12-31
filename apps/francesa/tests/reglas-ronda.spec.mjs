import { expect, test } from '@playwright/test';
import { checkSecrets, checkTable, chooseMove, code, finishing, GAMES, randomFrom, randomOptions, seated } from './ronda.mjs';

const GARBAGE = [
  null, undefined, 3, 'fold', [], {}, { type: null }, { type: 7 }, { type: ['fold'] }, { type: 'constructor' }, { type: '__proto__' }, { type: 'toString' },
  { type: 'raise' }, { type: 'raise', amount: '50' }, { type: 'raise', amount: 1.5 }, { type: 'raise', amount: -3 }, { type: 'raise', amount: 1e9 }, { type: 'raise', amount: null }, { type: 'raise', amount: Number.NaN },
  { type: 'discard' }, { type: 'discard', card: 'length' }, { type: 'discard', card: ['p1'] }, { type: 'discard', card: 'p99' }, { type: 'draw' }, { type: 'draw', from: 'constructor' }, { type: 'knock' }, { type: 'knock', card: {} },
  { type: 'lay' }, { type: 'lay', melds: 'p1' }, { type: 'lay', melds: [] }, { type: 'lay', melds: [null] }, { type: 'lay', melds: [[null, {}, 3]] }, { type: 'lay', melds: [['p1', 'p1', 'p1'], ['p2']] },
  { type: 'add' }, { type: 'add', card: 'p1', meld: 'constructor' }, { type: 'add', card: 'p1', meld: -1 }, { type: 'swap', card: 'p1', meld: 0.5 },
];

for (const [game, sizes] of Object.entries(GAMES)) {
  for (const seats of sizes) {
    test(`${game} with ${seats}: random matches end, keep every card and chip and hide what is hidden`, () => {
      test.setTimeout(180000);
      for (let seed = 1; seed <= 5; seed += 1) {
        const random = randomFrom(seed * 131 + seats);
        const table = seated(game, seats, randomOptions(game, random), seed);
        checkTable(table);
        checkSecrets(table, null, random);
        finishing(table, random);
      }
    });

    test(`${game} with ${seats}: it ends when nobody plays and only the clock moves`, () => {
      for (let seed = 1; seed <= 3; seed += 1) {
        const table = seated(game, seats, randomOptions(game, randomFrom(seed)), seed);
        for (let step = 0; step < 20000 && !table.result(); step += 1) {
          table.timeout();
          checkTable(table);
        }
        expect(table.result()).not.toBeNull();
      }
    });

    test(`${game} with ${seats}: people leaving never block the table nor win`, () => {
      test.setTimeout(180000);
      for (let seed = 1; seed <= 8; seed += 1) {
        const random = randomFrom(seed * 77 + seats);
        const table = seated(game, seats, randomOptions(game, random), seed);
        finishing(table, random, () => {
          if (random.int(25)) return;
          const before = table.state;
          table.leave(random.int(seats));
          checkTable(table);
          checkSecrets(table, before, random);
        });
      }
    });

    test(`${game} with ${seats}: malformed actions are refused with a code and change nothing`, () => {
      const random = randomFrom(seats);
      const table = seated(game, seats, {}, 5);
      for (let step = 0; step < 60 && !table.result(); step += 1) {
        const [seat] = table.turn();
        const before = JSON.stringify(table.state);
        const foreign = table.state.stock[0];
        for (const action of [...GARBAGE, { type: 'discard', card: foreign }]) expect(code(() => table.act(seat, action)), JSON.stringify(action)).toMatch(/^[a-z0-9_]{1,40}$/);
        expect(JSON.stringify(table.state)).toBe(before);
        table.act(seat, chooseMove(table.view(seat), random));
      }
    });
  }

  test(`${game}: options that make no sense fall back to the defaults`, () => {
    const plain = seated(game, sizes[0]).options;
    for (const input of [null, 'x', 7, [], JSON.parse('{"__proto__":{"hands":3},"constructor":1}'), Object.fromEntries(Object.keys(plain).map((key) => [key, [plain[key]]]))]) expect(seated(game, sizes[0], input).options).toEqual(plain);
  });
}
