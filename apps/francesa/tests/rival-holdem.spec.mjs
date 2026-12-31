import { expect, test } from '@playwright/test';
import { faltan } from './partida-ronda.mjs';
import { arranged, fairPlay } from './rival-ronda.mjs';

const lab = fairPlay('holdem', [[3, { stack: 1000, pace: 'fast' }], [2, { stack: 1000, pace: 'fast' }], [6, { hands: 10 }], [8, { hands: 10, stack: 4000 }]], { fewestDecisions: 150 });

const facing = (mine, { board = [], bet = 0, pot = 60, street = 'preflop', chips = 2000 } = {}) => () => {
  const free = faltan(1, mine, board);
  return {
    street, board, turn: 0, high: bet, raise: Math.max(20, bet), aggressor: bet ? 1 : null, folded: [false, false], shown: [false, false],
    bets: [0, bet], put: [pot / 2, pot / 2 + bet], seen: [null, bet], chips: [chips, chips],
    history: [{ street, seat: 1, type: bet ? 'bet' : 'check', total: bet, call: 0, pot: pot + bet, allIn: false }],
    hands: [mine, free.splice(0, 2)], stock: free,
  };
};
const often = (level, patch, wanted) => {
  const game = arranged(lab, 2, {}, patch);
  let hits = 0;
  for (let time = 0; time < 20; time += 1) if (wanted(game.ask(level, 0).action)) hits += 1;
  return hits;
};
const folds = ({ type }) => type === 'fold';

for (const level of lab.levels) {
  test(`holdem: ${level} does not fold the best possible hand`, () => {
    expect(often(level, facing(['p1', 'p13'], { street: 'river', board: ['p12', 'p11', 'p10', 'd4', 'h2'], bet: 900, pot: 400 }), folds)).toBe(0);
  });

  test(`holdem: ${level} folds nothing at all to a huge bet at the end`, () => {
    expect(often(level, facing(['h3', 'd2'], { street: 'river', board: ['p12', 'p11', 'd6', 't8', 'h13'], bet: 1800, pot: 100 }), folds)).toBeGreaterThan(16);
  });
}

test('holdem: hard bets its strong hands and sometimes bluffs, and the size does not say which', () => {
  const sizes = (mine) => {
    const game = arranged(lab, 2, {}, facing(mine, { street: 'flop', board: ['h13', 'd8', 't4'], pot: 200 }));
    game.memory[0] = { style: 'steady', stats: [0, 1].map(() => Array(12).fill(0)), raised: 0 };
    return Array.from({ length: 60 }, () => game.ask('hard', 0).action).filter(({ type }) => type === 'raise').map(({ amount }) => amount);
  };
  const strong = sizes(['p13', 't8']);
  const weak = sizes(['p6', 't5']);
  expect(strong.length).toBeGreaterThan(30);
  expect(weak.length).toBeGreaterThan(0);
  expect(strong.length).toBeGreaterThan(weak.length);
  for (const size of weak) expect(strong).toContain(size);
});

const DUMB = {
  caller: ({ legal }) => legal.find(({ type }) => type === 'call') ?? { type: 'check' },
  raiser(view) {
    const raise = view.legal.find(({ type }) => type === 'raise');
    return raise ? { type: 'raise', amount: Math.max(raise.amount.min, Math.min(raise.amount.max, Math.round(view.high + (view.put + view.high) * 0.6))) } : DUMB.caller(view);
  },
  jammer(view) {
    const raise = view.legal.find(({ type }) => type === 'raise');
    return raise ? { type: 'raise', amount: raise.amount.max } : DUMB.caller(view);
  },
};

function winsAgainst(level, dumb, games) {
  let wins = 0;
  for (let number = 0; number < games; number += 1) {
    lab.reseed(3000 + number, 900 + (number >> 1));
    const game = lab.start({}, 2);
    while (!game.result()) {
      const seat = game.turn();
      if (seat === number % 2) game.act(game.ask(level, seat).action, seat);
      else {
        const view = game.view(seat);
        game.events[seat] = [];
        game.act(view.phase === 'between' ? { type: 'continue' } : DUMB[dumb](view), seat);
      }
    }
    wins += game.result().winners.includes(number % 2) ? 1 : 0;
  }
  return wins / games;
}

for (const [dumb, games, least] of [['caller', 40, 0.75], ['raiser', 80, 0.53], ['jammer', 80, 0.5]]) {
  test(`holdem: hard beats a ${dumb} who never thinks`, () => {
    test.setTimeout(900000);
    expect(winsAgainst('hard', dumb, games)).toBeGreaterThanOrEqual(least);
  });
}
