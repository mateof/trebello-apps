import assert from 'node:assert/strict';
import { expect, test } from '@playwright/test';
import { BotLab } from '../../../tests/harness/bots.mjs';
import { randomFrom } from '../../../tests/harness/rules.mjs';
import { fullDeck, GAMES, randomOptions, reshuffled } from './mesa.mjs';

const TRICK_GAMES = ['brisca', 'tute', 'pocha', 'subastado'];
const LEVELS = ['easy', 'normal', 'hard'];
const SUITS = 'oceb';
const RANKS = [2, 4, 5, 6, 7, 10, 11, 12, 3, 1];
const SEEDS = Array.from({ length: 12 }, (_, index) => index + 1);
const labs = {};
const labOf = (id) => (labs[id] ??= new BotLab('baraja', id));
const cardOf = (name) => SUITS.indexOf(name[0]) * 10 + RANKS.indexOf(Number(name.slice(1)));
const lighten = (lab) => {
  for (const level of LEVELS) lab.bot.levels[level].sims = Math.min(lab.bot.levels[level].sims, 60);
  return lab;
};

function masks(hand) {
  const suits = [0, 0, 0, 0];
  for (const card of hand.map(cardOf)) suits[Math.floor(card / 10)] |= 1 << (card % 10);
  return suits;
}

function place(lab, seats, { hand, seat = 0, trick = [], face, stock = 0, trump, options, ...state }) {
  const game = lab.start(options, seats);
  const taken = new Set([...hand, face, ...trick.map(({ card }) => card), ...(game.state.removed ?? [])]);
  const rest = lab.random.shuffle(fullDeck(game.state).filter((card) => !taken.has(card)));
  const played = new Set(trick.map((one) => one.seat));
  const hands = game.state.hands.map((_, who) => (who === seat ? hand : rest.splice(0, hand.length - (played.has(who) ? 1 : 0))));
  const lying = face ? { stock: [face, ...rest.splice(0, stock - 1)], trump: { card: face, suit: face[0], seat: null } } : { stock: rest.splice(0, stock), trump: trump ?? null };
  Object.assign(game.state, { hands, trick, turn: seat, ...lying, ...state });
  game.events = game.events.map(() => []);
  return game;
}

function every(id, levels, setUp, check) {
  const lab = labOf(id);
  for (const level of levels) for (const seed of SEEDS) {
    lab.reseed(seed);
    check(setUp(lab).ask(level), `${level} ${seed}`);
  }
}

const offers = ({ action, options }) => options.length === 20 || options.some((option) => JSON.stringify(option) === JSON.stringify(action));
const pending = (view) => view.legal.some(({ type }) => type === 'swap' || type === 'meld');

function wander(id, seats, seed, visit) {
  const lab = lighten(new BotLab('baraja', id, seed));
  const random = randomFrom(seed * 31 + seats);
  const game = lab.start(randomOptions(id, seats, random), seats);
  while (!game.result() && game.steps < 1200) {
    const seat = game.turn();
    const view = game.view(seat);
    const answer = game.ask('hard', seat);
    const after = visit({ lab, game, seat, view, answer, random });
    const follows = pending(view) || view.phase === 'auction' || random.int(3) === 0;
    const action = follows ? answer.action : random.pick(answer.options);
    after?.(action);
    game.act(action, seat);
  }
}

for (const id of TRICK_GAMES) test.describe(id, () => {
  test('finishes whole matches with legal answers, with any options, seats and levels', () => {
    let steps = 0;
    for (const seats of GAMES[id]) for (let seed = 1; seed <= 8; seed += 1) {
      const lab = lighten(new BotLab('baraja', id, seed));
      const random = randomFrom(seed * 101 + seats);
      const levels = Array.from({ length: seats }, () => random.pick(LEVELS));
      const game = lab.start(randomOptions(id, seats, random), seats);
      game.play((seat) => levels[seat], ({ answer, seat }) => {
        assert.ok(offers(answer), `${seats} ${seed} ${seat}`);
      });
      steps += game.steps;
    }
    expect(steps).toBeGreaterThan(600);
  });

  test('its light table deals only what fits, and plays every trick as the rules do', () => {
    let hands = 0;
    for (const seats of GAMES[id]) for (let seed = 1; seed <= 4; seed += 1) {
      let twin = null;
      let round = 0;
      wander(id, seats, seed, ({ lab, game, seat, view, answer, random }) => {
        const where = `${seats} ${seed} ${game.steps}`;
        const { state } = game;
        if (view.phase !== 'play') {
          twin = null;
          return null;
        }
        const truth = state.hands.map(masks);
        const { tops, held, gone } = answer.memory;
        for (const who of view.order) for (let suit = 0; suit < 4; suit += 1) {
          assert.equal(truth[who][suit] >> (tops[who * 4 + suit] + 1), 0, where);
          assert.equal(held[who * 4 + suit] & ~gone[suit] & ~truth[who][suit], 0, where);
        }
        const deal = lab.bot.imagine(view, seat, { ...lab.ctx(seat, { seats, options: game.options }), level: 'hard', memory: answer.memory, random });
        for (const who of view.order) {
          const dealt = deal.hands.slice(who * 4, who * 4 + 4).reduce((total, mask) => total + mask.toString(2).replaceAll('0', '').length, 0);
          assert.equal(dealt, state.hands[who].length, where);
        }
        const follow = ({ type, card }) => {
          if (twin && type === 'play') lab.bot.lay(twin, cardOf(card));
        };
        if (pending(view)) return follow;
        if (twin && round === view.round) {
          assert.equal(twin.turn, seat, where);
          assert.deepEqual([...twin.hands], truth.flat(), where);
          assert.deepEqual([...twin.tricks], state.tricks, where);
          if (id === 'brisca') assert.deepEqual([...twin.points], state.points, where);
        } else if (!view.trick.length) {
          twin = deal;
          round = view.round;
          hands += 1;
          twin.hands = truth.flat();
          if (twin.stock.length) twin.stock = state.stock.map(cardOf);
        }
        return follow;
      });
    }
    expect(hands).toBeGreaterThan(8);
  });

  test('its view hides what its seat cannot see and the same view gets the same answer', () => {
    let compared = 0;
    for (const seats of GAMES[id]) wander(id, seats, 9, ({ lab, game, seat, view, random }) => {
      if (game.steps % 5 || view.phase === 'between') return;
      const other = reshuffled(game.state, seat, random);
      const same = lab.rules.view(other, seat, { ...game.ctx, seat });
      assert.deepEqual(JSON.parse(JSON.stringify(same)), view);
      const asked = { level: 'normal', seats, options: game.options, memory: game.memory[seat] };
      const answers = [view, same].map((one) => {
        lab.reseed(game.steps + 1, 5);
        return lab.ask(one, asked).action;
      });
      assert.deepEqual(answers[1], answers[0]);
      compared += 1;
    });
    expect(compared).toBeGreaterThan(20);
  });

  test('keeps playing when it loses its memory, misses events or has no time left', () => {
    let asked = 0;
    for (const seats of GAMES[id]) wander(id, seats, 5, ({ lab, game, seat, view }) => {
      if (game.steps % 4) return;
      const base = { level: 'hard', seats, options: game.options };
      const memory = game.memory[seat];
      const old = { ...memory, round: memory.round - 1, gone: [1023, 1023, 1023, 1023], tops: memory.tops.map(() => -1) };
      for (const trouble of [{ memory: null }, { memory: null, missed: true }, { memory: old }, { memory, budget: 0 }, { memory: null, budget: 1 }]) {
        assert.ok(offers(lab.ask(view, { ...base, ...trouble })), JSON.stringify(trouble));
        asked += 1;
      }
    });
    expect(asked).toBeGreaterThan(60);
  });
});

test.describe('what anybody who plays would do', () => {
  const plays = (card) => ({ action }, name) => expect(action, name).toEqual({ type: 'play', card });

  const both = ['normal', 'hard'];
  const singing = { hand: ['b12', 'b11', 'o12', 'o11', 'c5', 'e3', 'o1', 'c6'], face: 'b6', stock: 12, meldSide: 0 };

  test('brisca: takes the ace of the other with a low trump', () => {
    every('brisca', LEVELS, (lab) => place(lab, 2, { hand: ['b4', 'o5', 'e11'], trick: [{ seat: 1, card: 'c1' }], face: 'b6', stock: 20 }), plays('b4'));
  });

  test('brisca: takes a figure with the ace of its suit when nobody can answer', () => {
    every('brisca', LEVELS, (lab) => place(lab, 2, { hand: ['o1', 'e4', 'c5'], trick: [{ seat: 1, card: 'o10' }], face: 'b6', stock: 20 }), plays('o1'));
  });

  test('brisca: does not spend its best trump on a trick without points', () => {
    every('brisca', LEVELS, (lab) => place(lab, 2, { hand: ['b1', 'e4', 'c11'], trick: [{ seat: 1, card: 'o2' }], face: 'b6', stock: 20 }), ({ action }, name) => expect(action.card, name).not.toBe('b1'));
  });

  test('brisca: gives points to its partner, and none to the other pair', () => {
    const trick = (second, third) => [{ seat: 1, card: 'o5' }, { seat: 2, card: second }, { seat: 3, card: third }];
    every('brisca', both, (lab) => place(lab, 4, { hand: ['c1', 'e4', 'b2'], trick: trick('b3', 'o6'), face: 'b6', stock: 20 }), plays('c1'));
    every('brisca', LEVELS, (lab) => place(lab, 4, { hand: ['c1', 'e4', 'e5'], trick: trick('o10', 'b3'), face: 'b6', stock: 20 }), ({ action }, name) => expect(action.card, name).not.toBe('c1'));
  });

  test('brisca: swaps the face-up trump as soon as it can', () => {
    every('brisca', LEVELS, (lab) => place(lab, 2, { hand: ['b7', 'o4', 'c5'], face: 'b1', stock: 20, lastTrick: { winner: 0, cards: [], points: 0 } }), ({ action }, name) => expect(action, name).toEqual({ type: 'swap' }));
  });

  test('tute: melds forty before twenty, and four kings before anything', () => {
    every('tute', LEVELS, (lab) => place(lab, 2, singing), ({ action }, name) => expect(action, name).toEqual({ type: 'meld', meld: 'b' }));
    every('tute', LEVELS, (lab) => place(lab, 2, { ...singing, hand: ['b12', 'b11', 'o12', 'c12', 'e12', 'e3', 'o1', 'c6'] }), ({ action }, name) => expect(action, name).toEqual({ type: 'meld', meld: 'kings' }));
  });

  test('tute: keeps the king and the knight it may still meld', () => {
    const answers = (lab) => place(lab, 2, { hand: ['b12', 'b11', 'o12', 'o11', 'e12', 'e11', 'e10', 'c7'], trick: [{ seat: 1, card: 'c5' }], face: 'b1', stock: 12 });
    every('tute', ['normal'], answers, ({ action }, name) => expect(['e10', 'c7'], name).toContain(action.card));
    every('tute', ['hard'], answers, plays('c7'));
  });

  test('tute: counts the trumps, and cashes its ace before losing the lead once there are none left', () => {
    const lab = labOf('tute');
    for (const seed of SEEDS) {
      lab.reseed(seed);
      const game = place(lab, 2, { hand: ['o1', 'o3', 'c2'], trump: { card: 'b7', suit: 'b', seat: 1 } });
      game.memory[0] = { ...game.ask('hard').memory, gone: [0b0011111110, 0b0011111110, 0b1111111111, 0b1111111111] };
      expect(game.ask('hard').action.card, `${seed}`).not.toBe('c2');
    }
  });

  test('pocha: bids what its hand is worth', () => {
    const bids = (hand) => (lab) => place(lab, 4, { options: { top: 8 }, hand, stock: 19, trump: { card: 'b5', suit: 'b', seat: null }, round: 5, phase: 'bids', bids: [null, null, null, null], dealer: 3 });
    every('pocha', LEVELS, bids(['o2', 'o4', 'c2', 'c5', 'e4']), ({ action }, name) => expect(action.tricks, name).toBeLessThan(2));
    every('pocha', LEVELS, bids(['b1', 'b3', 'b12', 'b11', 'o1']), ({ action }, name) => expect(action.tricks, name).toBeGreaterThan(3));
  });

  test('pocha: plays for its exact bid and not for tricks', () => {
    const needs = (bid, state) => (lab) => place(lab, 4, { options: { top: 8 }, stock: 27, trump: { card: 'b5', suit: 'b', seat: null }, round: 3, phase: 'play', bids: [bid, 1, 1, 2], tricks: [0, 0, 0, 0], dealer: 3, ...state });
    every('pocha', both, needs(0, { hand: ['e1', 'c4', 'b1'], trick: [{ seat: 1, card: 'e3' }, { seat: 2, card: 'b7' }, { seat: 3, card: 'e5' }] }), plays('e1'));
    every('pocha', both, needs(0, { hand: ['e1', 'c4', 'e5'], trick: [{ seat: 1, card: 'o4' }, { seat: 2, card: 'o7' }, { seat: 3, card: 'o5' }] }), plays('e1'));
  });

  test('subastado: passes with nothing, bids with a strong hand and names its best suit', () => {
    const talks = (hand, state) => (lab) => place(lab, 4, { hand, first: 0, phase: 'auction', ...state });
    const strong = ['o1', 'o3', 'o12', 'o11', 'o7', 'c1', 'e1', 'o4', 'b12', 'b10'];
    every('subastado', LEVELS, talks(['o2', 'o4', 'o5', 'c2', 'c4', 'c6', 'e5', 'e7', 'b2', 'b4']), ({ action }, name) => expect(action, name).toEqual({ type: 'pass' }));
    every('subastado', LEVELS, talks(strong), ({ action }, name) => expect(action, name).toEqual({ type: 'bid', amount: 60 }));
    every('subastado', LEVELS, talks(strong, { phase: 'trump', contract: { seat: 0, side: 0, bid: 70 } }), ({ action }, name) => expect(action, name).toEqual({ type: 'trump', suit: 'o' }));
  });

  test('the time it takes never tells how hard its hand is', () => {
    for (const id of TRICK_GAMES) wander(id, 4, 3, ({ answer }) => assert.equal(answer.hard, 0));
  });
});
