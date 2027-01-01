import { expect, test } from '@playwright/test';
import { BotLab } from '../../../tests/harness/bots.mjs';

const lab = new BotLab('fiesta', 'quesitos');
const { Trivial, QuesitosTablero: board } = lab.context;
const SQUARES = Array.from({ length: board.CASILLAS }, (_, square) => square);
const LETTERS = [...board.ORDEN];
const ALL = LETTERS.join('');
const CENTRE = 0;
const wedgeOf = (category) => SQUARES.find((square) => board.tipo(square) === 'quesito' && board.categoria(square) === category);

function table({ options = {}, seats = 3, seed = 1, ...state }) {
  lab.reseed(seed);
  const game = lab.start(options, seats);
  Object.assign(game.state, { current: 0, ...state });
  return game;
}

function moving({ at, die, wedges = '', ...rest }) {
  const game = table({ ...rest, phase: 'move', die, targets: [...board.destinos(at, die)] });
  Object.assign(game.state.players[0], { at, wedges });
  return game;
}

const share = (tries, hit) => Array.from({ length: tries }, (_, seed) => hit(seed)).filter(Boolean).length / tries;

for (const seats of [2, 4, 6]) for (const length of ['full', 'short']) test(`plays whole ${length} games for ${seats} at every level with moves that the rules accept`, () => {
  for (let seed = 1; seed <= 2; seed += 1) {
    lab.reseed(seed);
    const game = lab.start({ length }, seats);
    game.play((seat) => lab.levels[(seat + seed) % lab.levels.length], ({ answer }) => expect(answer.hard).toBe(0));
    const { winners, scores, reason } = game.result();
    expect(reason).toBe('won');
    expect(winners.map((seat) => scores[seat])).toEqual([6]);
  }
});

test('the hard level goes to a wedge that it lacks when the die takes it there', () => {
  for (const category of LETTERS) for (const die of [1, 2, 3, 4, 5]) {
    const at = board.camino(wedgeOf(category), CENTRE, 5)[die - 1];
    expect(moving({ at, die, wedges: ALL.replace(category, '') }).ask('hard').action).toEqual({ type: 'move', to: wedgeOf(category) });
  }
});

test('with the six wedges the hard level enters the centre when it can', () => {
  for (const die of [1, 2, 3, 4, 5]) {
    const at = board.camino(CENTRE, wedgeOf('g'), 5)[die - 1];
    expect(moving({ at, die, wedges: ALL }).ask('hard').action.to).toBe(CENTRE);
  }
});

test('in a short game it takes any coloured square that it lacks', () => {
  for (let seed = 0; seed < 20; seed += 1) {
    const { to } = moving({ at: wedgeOf(LETTERS[seed % 6]), die: 1 + (seed % 6), wedges: 'gd', options: { length: 'short' }, seed }).ask('hard').action;
    expect('heca').toContain(board.categoria(to));
  }
});

test('the easy level strays from the way much more often than the normal one', () => {
  const at = board.camino(wedgeOf('h'), CENTRE, 5)[3];
  const reaches = (level) => share(200, (seed) => moving({ at, die: 4, wedges: 'gd', seed }).ask(level).action.to === wedgeOf('h'));
  expect(reaches('hard')).toBe(1);
  expect(reaches('normal')).toBeGreaterThan(0.8);
  expect(reaches('normal')).toBeLessThan(0.98);
  expect(reaches('easy')).toBeLessThan(reaches('normal') - 0.15);
});

test('it votes for what the rival has missed most, except the easy level, that votes for anything', () => {
  const voted = (level) => new Set(Array.from({ length: 60 }, (_, seed) => {
    const game = table({ phase: 'vote', seed });
    game.state.players[0].misses = [1, 0, 0, 4, 2, 0];
    return game.ask(level).action.category;
  }));
  expect(voted('hard')).toEqual(new Set(['e']));
  expect(voted('normal')).toEqual(new Set(['e']));
  expect(voted('easy')).toEqual(new Set(LETTERS));
});

test('without misses to look at, its vote can be any category', () => {
  expect(new Set(Array.from({ length: 60 }, (_, seed) => table({ phase: 'vote', seed }).ask('hard').action.category))).toEqual(new Set(LETTERS));
});

test('in the centre each seat picks its own favourite category', () => {
  const picked = Array.from({ length: 6 }, (_, current) => table({ seats: 6, phase: 'pick', current }).ask('normal').action.category);
  for (const category of picked) expect(LETTERS).toContain(category);
  expect(new Set(picked).size).toBeGreaterThan(2);
});

test('leaves at least five seconds to read its question and never makes the table wait more than seven', () => {
  const LEAD_MS = 2500;
  const timeOf = (level, seconds, seed) => {
    const { id, category, text, answers } = Trivial.questions()[seed * 7];
    const from = 1000;
    return LEAD_MS + table({ seed, options: { seconds }, phase: 'question', from, until: from + seconds * 1000, question: { id, category, text, options: [...answers], correct: 0, stake: 'none', family: false } }).ask(level).action.ms;
  };
  for (const level of ['easy', 'normal', 'hard']) for (const seconds of [10, 45]) {
    const times = Array.from({ length: 60 }, (_, seed) => timeOf(level, seconds, seed));
    expect(Math.min(...times)).toBeGreaterThanOrEqual(5000);
    expect(Math.max(...times)).toBeLessThanOrEqual(7000);
  }
});

test('thinks a move in a few milliseconds', () => {
  const started = performance.now();
  for (let seed = 0; seed < 20; seed += 1) moving({ at: seed * 3, die: 6, wedges: 'gd', seed }).ask('hard');
  expect((performance.now() - started) / 20).toBeLessThan(50);
});
