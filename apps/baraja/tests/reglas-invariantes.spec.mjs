import { expect, test } from '@playwright/test';
import { checkCards, checkSecrets, checkTable, chooseMove, code, fullDeck, GAMES, randomFrom, randomMove, randomOptions, rules, seated } from './mesa.mjs';

const WATCHED = { chinchon: 5 };
const FAST = { chinchon: 100 };
const GARBAGE = [
  null, undefined, 3, 'play', [], {}, { type: null }, { type: 7 }, { type: ['play'] }, { type: 'constructor' }, { type: '__proto__' }, { type: 'toString' }, { type: 'hasOwnProperty' },
  { type: 'play' }, { type: 'play', card: null }, { type: 'play', card: 5 }, { type: 'play', card: ['o1'] }, { type: 'play', card: { length: 1 } }, { type: 'play', card: 'x99' }, { type: 'play', card: '__proto__' },
  { type: 'discard' }, { type: 'discard', card: 'length' }, { type: 'discard', cards: 'o1' }, { type: 'discard', cards: [null] }, { type: 'discard', cards: [{}] }, { type: 'discard', cards: [] },
  { type: 'bet', amount: '5' }, { type: 'bet', amount: 1.5 }, { type: 'bet', amount: -3 }, { type: 'bet', amount: 1e9 }, { type: 'bet', amount: null }, { type: 'raise', amount: {} },
  { type: 'bid', tricks: -1 }, { type: 'bid', tricks: '0' }, { type: 'bid', tricks: 99 }, { type: 'draw' }, { type: 'draw', from: 'constructor' }, { type: 'close' }, { type: 'close', card: 'constructor' },
  { type: 'bid' }, { type: 'bid', amount: '60' }, { type: 'bid', amount: 61.5 }, { type: 'bid', amount: 1e9 }, { type: 'trump' }, { type: 'trump', suit: 'constructor' }, { type: 'trump', suit: ['o'] },
  { type: 'meld' }, { type: 'meld', meld: 'constructor' }, { type: 'meld', meld: '__proto__' },
];

function finishing(table, random, visit = () => {}) {
  for (let step = 0; step < 20000; step += 1) {
    if (table.result()) return table;
    const before = table.state;
    visit(table, step);
    if (table.result()) return table;
    const seat = random.pick(table.turn());
    table.act(seat, randomMove(table, seat, random));
    checkTable(table);
    if (step % 7 === 0 || table.events.some((event) => event.type === 'round')) checkSecrets(table, before, random);
  }
  throw new Error('endless_game');
}

for (const [game, sizes] of Object.entries(GAMES)) {
  for (const seats of sizes) {
    test(`${game} with ${seats}: random matches end, keep every card and hide what is hidden`, () => {
      for (let seed = 1; seed <= (WATCHED[game] ?? 12); seed += 1) {
        const random = randomFrom(seed * 131 + seats);
        const table = seated(game, seats, randomOptions(game, seats, random), seed);
        checkTable(table);
        checkSecrets(table, null, random);
        finishing(table, random);
      }
    });

    test(`${game} with ${seats}: hundreds of random matches always reach a result`, () => {
      const spec = rules[game];
      for (let seed = 1; seed <= (FAST[game] ?? 200); seed += 1) {
        const random = randomFrom(seed * 977 + seats);
        const context = { seats, players: [], options: spec.options(randomOptions(game, seats, random), { seats }), now: 0, startedAt: 0, random };
        let { state } = spec.setup({ ...context, seat: null });
        let steps = 0;
        for (; !spec.result(state) && steps < 20000; steps += 1) {
          const seat = random.pick(spec.turn(state));
          const view = spec.view(state, seat, context);
          ({ state } = spec.act(state, chooseMove(view, random), { ...context, seat }));
          if (steps % 10 === 0 || state.phase !== 'play') checkCards(state);
        }
        expect(spec.result(state)).not.toBeNull();
        checkCards(state);
      }
    });

    test(`${game} with ${seats}: it ends when nobody plays and only the clock moves`, () => {
      for (let seed = 1; seed <= 6; seed += 1) {
        const table = seated(game, seats, randomOptions(game, seats, randomFrom(seed)), seed);
        for (let step = 0; step < 20000 && !table.result(); step += 1) {
          table.timeout();
          checkTable(table);
        }
        expect(table.result()).not.toBeNull();
      }
    });

    test(`${game} with ${seats}: people leaving never block the table nor win`, () => {
      for (let seed = 1; seed <= (WATCHED[game] ?? 15); seed += 1) {
        const random = randomFrom(seed * 77 + seats);
        const table = seated(game, seats, randomOptions(game, seats, random), seed);
        finishing(table, random, () => {
          if (random.int(25)) return;
          const before = table.state;
          table.leave(random.int(seats));
          checkTable(table);
          checkSecrets(table, before, random);
        });
      }
    });

    test(`${game} with ${seats}: malformed actions are refused with a code`, () => {
      const random = randomFrom(seats);
      const table = seated(game, seats, {}, 5);
      for (let step = 0; step < 60 && !table.result(); step += 1) {
        const [seat] = table.turn();
        const before = JSON.stringify(table.state);
        const foreign = fullDeck(table.state).find((card) => !table.state.hands[seat].includes(card));
        for (const action of [...GARBAGE, { type: 'play', card: foreign }]) expect(code(() => table.act(seat, action)), JSON.stringify(action)).toMatch(/^[a-z0-9_]{1,40}$/);
        const idle = Array.from({ length: seats }, (_, other) => other).find((other) => !table.turn().includes(other));
        if (idle !== undefined) expect(code(() => table.rules.act(table.state, { type: 'play', card: 'o1' }, table.context(idle, true)))).toBe('not_your_turn');
        expect(JSON.stringify(table.state)).toBe(before);
        table.act(seat, randomMove(table, seat, random));
      }
    });
  }

  test(`${game}: options that make no sense fall back to the defaults`, () => {
    const seats = sizes.at(-1);
    const plain = seated(game, seats).options;
    for (const input of [null, 'x', 7, [], JSON.parse('{"__proto__":{"wins":3},"constructor":1}'), Object.fromEntries(Object.keys(plain).map((key) => [key, 'constructor'])), Object.fromEntries(Object.keys(plain).map((key) => [key, [plain[key]]]))]) {
      expect(seated(game, seats, input).options).toEqual(plain);
    }
  });
}
