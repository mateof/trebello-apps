import { expect, test } from '@playwright/test';
import { lab } from './rivales-mesa.mjs';

const LEVELS = ['easy', 'normal', 'hard'];
const SEEDS = Array.from({ length: 40 }, (_nothing, index) => index + 1);
const ALL = { stack: true, draw: 'until', wild: true, hands: true, same: true, end: false };
const TABLES = [[{}, 2], [{ mode: 'house' }, 4], [{ ...ALL, final: 'last' }, 5], [{ final: 200, same: true }, 3], [{ ...ALL, call: 'off' }, 8], [{ mode: 'house' }, 12], [{ ...ALL, jump: true, call: 'catch' }, 5], [{ jump: true, call: 'catch', final: 200 }, 9]];
const bench = lab('una');
const copy = (value) => JSON.parse(JSON.stringify(value));

function answers(level, hand, { options = {}, others = [['g1a', 'g2a', 'g3a', 'g4a']], ...changes } = {}) {
  return SEEDS.map((seed) => {
    bench.reseed(seed);
    const game = bench.start(options, 1 + others.length);
    Object.assign(game.state, { hands: [hand, ...others], discard: ['r5a'], color: 'r', current: 0, ...changes });
    return game.ask(level).action;
  });
}

const always = (list, expected) => list.forEach((action) => expect(action).toMatchObject(expected));
const shareOf = (list, fits) => list.filter(fits).length / list.length;

test('every level finishes whole games with legal turns only and never says a move was hard', () => {
  test.setTimeout(120000);
  for (const [options, seats] of TABLES) for (let seed = 1; seed <= 3; seed += 1) {
    bench.reseed(seed);
    const game = bench.start(options, seats);
    game.play((seat) => LEVELS[(seat + seed) % 3], ({ answer }) => {
      if (answer.hard !== 0) expect(answer.hard).toBe(0);
    });
    expect(game.result().reason).not.toBe('abandon');
  }
});

test('its answer does not change with the hidden cards nor with the truth about a +4', () => {
  test.setTimeout(120000);
  let bluffs = 0;
  for (const [options, seats] of TABLES) {
    bench.reseed(4);
    const game = bench.start(options, seats);
    for (let turn = 0; turn < 150 && !game.result(); turn += 1) {
      const seat = game.turn();
      const level = LEVELS[turn % 3];
      bench.reseed(turn);
      const { action } = game.ask(level, seat);
      const original = copy(game.state);
      const { hands, stock, claim } = game.state;
      const hidden = bench.random.shuffle([...hands.flatMap((hand, other) => (other === seat ? [] : hand)), ...stock]);
      game.state.hands = hands.map((hand, other) => (other === seat ? hand : hidden.splice(0, hand.length)));
      game.state.stock = hidden;
      if (claim) {
        claim.guilty = !claim.guilty;
        bluffs += 1;
      }
      bench.reseed(turn);
      expect(game.ask(level, seat).action).toEqual(action);
      game.state = original;
      game.act(action, seat);
    }
  }
  expect(bluffs).toBeGreaterThan(3);
});

test('hard plays the card that wins', () => {
  always(answers('hard', ['r9a']), { cards: ['r9a'] });
  always(answers('hard', ['r9a', 'b9a'], { options: { same: true } }), { cards: ['r9a', 'b9a'] });
});

test('hard always calls its last card, and the others forget it now and then', () => {
  const calls = (level) => shareOf(answers(level, ['r9a', 'r8a']).filter(({ type }) => type === 'play'), ({ call }) => call === true);
  expect(calls('hard')).toBe(1);
  expect(calls('easy')).toBeGreaterThan(0.5);
  expect(calls('easy')).toBeLessThan(1);
  expect(answers('hard', ['r9a', 'r8a', 'r7a']).some(({ call }) => call)).toBe(false);
  expect(answers('hard', ['r9a', 'r8a'], { options: { call: 'off' } }).some(({ call }) => call)).toBe(false);
});

test('hard names the colour it holds most of and keeps its wild while something else fits', () => {
  always(answers('hard', ['w1', 'b1a', 'b2a', 'g9a']), { cards: ['w1'], color: 'b' });
  always(answers('hard', ['w1', 'r1a', 'b2a', 'g9a']), { cards: ['r1a'] });
});

test('hard leaves on top the colour it holds most of when it plays several alike', () => {
  always(answers('hard', ['r9a', 'b9a', 'g9a', 'b1a', 'b2a', 'y4a'], { options: { same: true } }), { cards: ['r9a', 'g9a', 'b9a'] });
});

test('hard stops a rival who is about to finish', () => {
  always(answers('hard', ['rda', 'r1a', 'r2a', 'r3a'], { others: [['g1a']] }), { cards: ['rda'] });
});

test('hard gives its hand to whoever holds the fewest cards, and only when it gains', () => {
  const others = [['g1a', 'g2a', 'g3a', 'g4a'], ['b1a', 'b2a'], ['y1a', 'y2a', 'y3a']];
  always(answers('hard', ['r7a', 'r1a', 'y4a', 'y5a', 'y6a', 'y8a'], { options: { hands: true }, others }), { cards: ['r7a'], with: 2 });
  always(answers('hard', ['r7a', 'r1a', 'y4a'], { options: { hands: true }, others: [others[0], others[0].map((card) => card.replace('a', 'b'))] }), { cards: ['r1a'] });
});

test('hard challenges a +4 thrown with many cards in hand and accepts it with few', () => {
  const claim = (count) => ({ others: [['g1a', 'g2a']], phase: 'challenge', debt: 4, debtKind: 'f', claim: { seat: 1, color: 'r', count, guilty: false }, color: 'b' });
  always(answers('hard', ['r9a', 'b8a'], claim(9)), { type: 'challenge' });
  always(answers('hard', ['r9a', 'b8a'], claim(2)), { type: 'draw' });
});

test('hard does not keep only special cards when the last one has to be a number', () => {
  expect(shareOf(answers('hard', ['r9a', 'rsa', 'bva'], { options: { end: false } }), ({ cards }) => cards?.[0] !== 'r9a')).toBe(1);
});

const reactions = (level, hand, others, options, changes = {}) => SEEDS.map((seed) => {
  bench.reseed(seed);
  const game = bench.start({ mode: 'custom', ...options }, 1 + others.length);
  Object.assign(game.state, { hands: [hand, ...others], discard: ['r9a'], color: 'r', current: 1, ...changes });
  return game.react(level, 0);
});
const SPARE = ['g1a', 'g2a'];
const silent = (seat) => ({ alone: [{ seat, until: 2 ** 50, called: false }] });

test('the better the level, the fewer chances out of turn it lets go', () => {
  const jumps = (level) => shareOf([...reactions(level, ['r9b', 'b1a'], [SPARE, SPARE], { jump: true }, { chance: { seat: 2 } }), ...reactions(level, ['b1a', 'b2a'], [SPARE, ['y1a']], { call: 'catch' }, silent(2))], Boolean);
  const [easy, normal, hard] = LEVELS.map(jumps);
  expect(easy).toBeGreaterThan(0.2);
  expect(normal).toBeGreaterThan(easy);
  expect(hard).toBeGreaterThan(normal);
  expect(hard).toBeLessThan(1);
});

test('out of turn it jumps in with its identical card, catches who forgot and saves itself', () => {
  const made = (...args) => reactions('hard', ...args).filter(Boolean);
  always(made(['r9b', 'b1a'], [SPARE, SPARE], { jump: true }, { chance: { seat: 2 } }), { type: 'jump', card: 'r9b', call: true });
  always(made(['b1a', 'b2a'], [SPARE, ['y1a']], { call: 'catch' }, silent(2)), { type: 'catch', seat: 2 });
  always(made(['b1a'], [SPARE, SPARE], { call: 'catch' }, silent(0)), { type: 'call' });
  expect(made(['b1a', 'b2a'], [SPARE, SPARE], { jump: true }, { chance: { seat: 2 } })).toEqual([]);
  expect(made(['b1a', 'b2a'], [SPARE, ['y1a']], { call: 'catch' }, { alone: [{ seat: 2, until: 2 ** 50, called: true }] })).toEqual([]);
});
