import { expect, test } from '@playwright/test';
import { BotLab } from '../../../tests/harness/bots.mjs';

const lab = new BotLab('fiesta', 'trivial');
const { questions } = lab.context.Trivial;

function asked(question, seed = 1) {
  lab.reseed(seed);
  const game = lab.start({});
  game.state.phase = 'question';
  game.state.round = 0;
  Object.assign(game.state, { from: 0, until: 20000, deck: Array.from({ length: 10 }, () => ({ id: question.id, category: question.category, text: question.text, options: [2, 0, 3, 1].map((at) => question.answers[at]), correct: 1 })) });
  return game;
}

function hits(level, difficulty, tries = 300) {
  const list = questions().filter((question) => question.level === difficulty);
  let count = 0;
  for (let i = 0; i < tries; i += 1) if (asked(list[(i * 7) % list.length], i).ask(level).action.pick === 1) count += 1;
  return count / tries;
}

for (const seats of [2, 4]) test(`plays whole matches for ${seats} at every level with moves that the rules accept`, () => {
  for (let seed = 1; seed <= 3; seed += 1) {
    lab.reseed(seed);
    const game = lab.start({ count: 10 }, seats);
    game.play((seat) => lab.levels[(seat + seed) % lab.levels.length], ({ answer }) => expect(answer.hard).toBe(0));
    expect(game.result().reason).toBe('played');
  }
});

test('knows more with each level and less with each difficulty', () => {
  for (const level of ['easy', 'normal', 'hard']) expect(hits(level, 0)).toBeGreaterThan(hits(level, 3) + 0.15);
  for (const difficulty of [1, 2, 3]) {
    expect(hits('normal', difficulty)).toBeGreaterThan(hits('easy', difficulty) + 0.05);
    expect(hits('hard', difficulty)).toBeGreaterThan(hits('normal', difficulty) + 0.05);
  }
});

test('the easy level fails often enough for kids to win', () => {
  expect(hits('easy', 0)).toBeLessThan(0.92);
  expect(hits('easy', 2)).toBeLessThan(0.6);
});

test('takes the time of a person to read and choose', () => {
  const times = (level) => Array.from({ length: 80 }, (_, i) => asked(questions()[i * 3], i).ask(level).action.ms);
  const mean = (list) => list.reduce((total, ms) => total + ms, 0) / list.length;
  expect(Math.min(...times('hard'))).toBeGreaterThan(2000);
  expect(Math.max(...times('easy'))).toBeLessThan(20000);
  expect(mean(times('easy'))).toBeGreaterThan(mean(times('normal')));
  expect(mean(times('normal'))).toBeGreaterThan(mean(times('hard')));
});

test('does not know the questions of the family', () => {
  const own = { id: null, category: 'dia', text: '¿Cómo se llama el gato?', answers: ['Miau', 'Bigotes', 'Luna', 'Tigre'] };
  const picks = Array.from({ length: 200 }, (_, i) => asked(own, i).ask('hard').action.pick);
  expect(picks.filter((pick) => pick === 1).length).toBeLessThan(90);
});
