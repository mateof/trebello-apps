import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';
import { expect, test } from '@playwright/test';
import { loadRules, Table } from '../../../tests/harness/rules.mjs';

const LOCALES = ['es', 'gl', 'en'];
const pathOf = (name) => fileURLToPath(new URL(`../code/${name}.js`, import.meta.url));
const modulesOf = (locale) => [`preguntas.${locale}`, `preguntas-otdb.${locale}`, `preguntas-clasico.${locale}`, 'trivial-comun', 'reglas-trivial'].map(pathOf);
const rules = loadRules(modulesOf('es')).trivial;

function bankOf(locale) {
  const sandbox = createContext({ defineGame() {} });
  runInContext(modulesOf(locale).map((path) => readFileSync(path, 'utf8')).join('\n;\n'), sandbox);
  return JSON.parse(JSON.stringify(sandbox.Trivial.questions()));
}

const bank = bankOf('es');
const LEAD = 2200;
const start = ({ seats = 2, options, seed = 1 } = {}) => new Table(rules, { seats, options, seed });
const everyone = (table, action) => {
  for (const seat of table.turn()) table.act(seat, typeof action === 'function' ? action(seat) : action);
  return table;
};
const open = (setup) => everyone(start(setup), { type: 'ready' });
const right = (table) => table.state.deck[table.state.round].correct;
const wrong = (table) => (right(table) + 1) % 4;
const after = (table, ms) => {
  table.now = table.state.from + ms;
  return table;
};

function rejection(work) {
  try {
    work();
  } catch (error) {
    return error.illegal ?? String(error);
  }
  return null;
}

const family = (text, extra) => ({ text, right: 'Sí', wrong: ['No', 'Quizá', 'Nunca'], category: 'dia', ...extra });

test('every language brings the same questions, each with four different answers', () => {
  for (const locale of LOCALES) {
    const questions = bankOf(locale);
    expect(questions.length).toBeGreaterThanOrEqual(800);
    expect(questions.map(({ category, level }) => `${category}${level}`)).toEqual(bank.map(({ category, level }) => `${category}${level}`));
    expect(new Set(questions.map(({ text }) => text)).size).toBe(questions.length);
    expect(questions.filter(({ text, answers }) => !text.endsWith('?') || answers.length !== 4 || new Set(answers.map((answer) => answer.toLowerCase())).size !== 4)).toEqual([]);
  }
});

test('the longest answer is the right one about as often as chance says', () => {
  for (const locale of LOCALES) {
    const longest = bankOf(locale).filter(({ answers }) => answers.slice(1).every((answer) => answer.length < answers[0].length)).length;
    expect(longest / bank.length).toBeLessThan(0.3);
  }
});

test('the match waits until every seat has loaded and nobody waits forever', () => {
  const table = start({ seats: 3 });
  expect(table.view(0)).toMatchObject({ phase: 'intro', turn: [0, 1, 2], question: null, bank: bank.length });
  table.act(1, { type: 'ready' });
  expect(table.turn()).toEqual([0, 2]);
  table.timeout(0);
  table.timeout(2);
  expect(table.view(0)).toMatchObject({ phase: 'question', round: 1, rounds: 10 });
});

test('the right answer never travels before the question closes, not even to who has answered', () => {
  const table = open({ seats: 3 });
  after(table, 3000).act(0, { type: 'answer', pick: right(table) });
  for (const seat of [null, 0, 1, 2]) {
    const view = table.view(seat);
    expect(view.reveal).toBeNull();
    expect(view.answered).toEqual([0]);
    expect(Object.keys(view.question).sort()).toEqual(['category', 'family', 'options', 'text']);
    expect(view.mine).toBe(seat === 0 ? right(table) : null);
  }
  expect(table.events).toEqual([{ type: 'answered', seat: 0 }]);
});

test('answering fast is worth more and answering wrong is worth nothing', () => {
  const table = open({ seats: 3, options: { seconds: 20 } });
  after(table, 1000).act(0, { type: 'answer', pick: right(table) });
  after(table, 10000).act(1, { type: 'answer', pick: right(table) });
  table.act(2, { type: 'answer', pick: wrong(table) });
  const { reveal, players, phase } = table.view(null);
  expect(phase).toBe('reveal');
  expect(reveal.gains[0]).toBe(200);
  expect(reveal.gains[1]).toBeGreaterThan(130);
  expect(reveal.gains[1]).toBeLessThan(170);
  expect(reveal.gains[2]).toBe(0);
  expect(players.map(({ hits }) => hits)).toEqual([1, 1, 0]);
});

test('the server clock decides, so nobody gains by claiming a shorter time', () => {
  const table = open();
  after(table, 15000).act(0, { type: 'answer', pick: right(table), ms: 1 });
  after(table, 15000).act(1, { type: 'answer', pick: right(table), ms: 19000 });
  const { gains } = table.view(null).reveal;
  expect(gains[0]).toBeLessThan(150);
  expect(gains[1]).toBeLessThan(gains[0]);
});

test('streaks add a bonus and the last question counts double', () => {
  const table = open({ options: { count: 5 } });
  const gains = [];
  while (!table.result()) {
    after(table, 0).act(0, { type: 'answer', pick: right(table) });
    table.act(1, { type: 'answer', pick: wrong(table) });
    gains.push(table.view(null).reveal.gains[0]);
    everyone(table, { type: 'next' });
  }
  expect(gains).toEqual([200, 210, 220, 230, 480]);
  expect(table.result()).toMatchObject({ winners: [0], draw: false, scores: [1340, 0], reason: 'played' });
  expect(table.view(1).players[0]).toMatchObject({ best: 5, hits: 5 });
});

test('a question closes when the time is up and who did not answer loses the streak', () => {
  const table = open();
  table.state.streaks = [3, 3];
  after(table, 2000).act(0, { type: 'answer', pick: right(table) });
  table.now = table.state.until;
  expect(rules.timer(table.state, table.context(null))).toBe(0);
  table.timeout(1);
  expect(table.view(1)).toMatchObject({ phase: 'reveal', mine: null });
  expect(table.view(1).players.map(({ streak }) => streak)).toEqual([4, 0]);
});

test('an answer that arrives late for its question is not taken as the answer to the next one', () => {
  const table = open();
  everyone(table, { type: 'answer', pick: 0, round: 1 });
  everyone(table, { type: 'next' });
  expect(rejection(() => table.act(0, { type: 'answer', pick: 0, round: 1 }))).toBe('too_late');
  expect(rejection(() => table.act(0, { type: 'next' }))).toBe('wrong_phase');
  table.act(0, { type: 'answer', pick: 0, round: 2 });
  expect(rejection(() => table.act(0, { type: 'answer', pick: 1, round: 2 }))).toBe('not_your_turn');
});

test('rejects what is not an answer', () => {
  const table = open();
  for (const pick of [-1, 4, 1.5, '1', null]) expect(rejection(() => table.act(0, { type: 'answer', pick }))).toBe('bad_action');
  for (const action of [null, 'x', {}, []]) expect(rejection(() => table.act(0, action))).toBe('bad_action');
  expect(rejection(() => table.act(0, { type: 'toString' }))).toBe('unknown_action');
});

for (const [theme, categories] of Object.entries({ world: ['geo', 'his'], science: ['cie', 'nat'], culture: ['art', 'cin'], sport: ['dep'], home: ['cas', 'dia'] })) test(`the ${theme} theme only asks about its categories at every difficulty`, () => {
  for (const level of ['kids', 'easy', 'mixed', 'hard']) {
    const table = open({ options: { theme, level, count: 20 } });
    const { deck } = table.state;
    expect(deck).toHaveLength(20);
    expect(new Set(deck.map(({ id }) => id)).size).toBe(20);
    expect(deck.filter(({ category }) => !categories.includes(category))).toEqual([]);
  }
});

test('the difficulty chooses the questions: kids get theirs and the mixed one climbs', () => {
  const levels = (level) => open({ options: { level, count: 15 } }).state.deck.map(({ id }) => bank[id].level);
  expect(new Set(levels('kids'))).toEqual(new Set([0]));
  expect(new Set(levels('easy'))).toEqual(new Set([1]));
  expect(levels('mixed')).toEqual([...levels('mixed')].sort());
  expect(Math.min(...levels('hard'))).toBe(2);
});

test('a match mixes the categories and does not repeat the same kind of question', () => {
  const { deck } = open({ options: { count: 10 }, seed: 9 }).state;
  expect(new Set(deck.map(({ category }) => category)).size).toBeGreaterThanOrEqual(8);
  expect(deck.filter(({ text }) => text.startsWith('¿Cuál es la capital')).length).toBeLessThanOrEqual(1);
});

test('the questions that any player has seen in other matches stay out while there are others', () => {
  const size = Math.ceil(bank.length / 4);
  const table = start({ options: { count: 20 } });
  table.act(0, { type: 'ready', seen: `${'f'.repeat(130)}${'0'.repeat(size - 130)}` });
  table.act(1, { type: 'ready', seen: `${'0'.repeat(130)}${'f'.repeat(30)}` });
  expect(Math.min(...table.state.deck.map(({ id }) => id))).toBeGreaterThanOrEqual(640);
  expect(table.state.seen).toBe('');
});

test('who has seen the whole bank can still play', () => {
  const table = start({ options: { count: 20, level: 'kids', theme: 'sport' } });
  everyone(table, { type: 'ready', seen: 'f'.repeat(Math.ceil(bank.length / 4)) });
  expect(new Set(table.state.deck.map(({ id }) => id)).size).toBe(20);
});

test('a broken list of seen questions is ignored', () => {
  for (const seen of ['zz', 5, 'f'.repeat(5000), {}]) {
    const table = start();
    everyone(table, { type: 'ready', seen });
    expect(table.view(0).phase).toBe('question');
  }
});

test('the reveal says which question it was, to remember it, and the view before does not', () => {
  const table = open();
  expect(JSON.stringify(table.view(0))).not.toContain('"id"');
  everyone(table, { type: 'answer', pick: 0 });
  expect(table.view(0).reveal.id).toBe(table.state.deck[0].id);
});

test('the family questions only enter when the table asks for them and fill half of the match at most', () => {
  const list = Array.from({ length: 12 }, (_, i) => family(`¿Pregunta ${i}?`));
  const without = start({ options: { count: 10 } });
  everyone(without, { type: 'ready', family: list });
  expect(without.state.deck.every(({ id }) => id !== null)).toBe(true);
  const table = start({ options: { count: 10, family: true } });
  everyone(table, { type: 'ready', family: list });
  const mixed = table.state.deck.filter(({ id }) => id === null);
  expect(mixed).toHaveLength(5);
  for (const { options, correct } of mixed) expect(options[correct]).toBe('Sí');
  expect(table.state.family).toEqual([]);
});

test('broken, repeated or too long family questions are left out', () => {
  const table = start({ options: { count: 20, family: true } });
  table.act(0, { type: 'ready', family: [family(' '), family('x'.repeat(200)), family('¿Tres?', { wrong: ['No', 'Quizá'] }), family('¿Iguales?', { wrong: ['sí', 'No', 'Nunca'] }), null, 7, family('¿Vale?'), family('¿VALE?'), family('¿Rara?', { category: 'nada' })] });
  expect(table.state.family.map(({ text, category }) => [text, category])).toEqual([['¿Vale?', 'dia'], ['¿Rara?', 'dia']]);
});

test('a tie at the top shares the win and a tie of everyone is a draw', () => {
  const tie = (scores) => {
    const table = open({ seats: scores.length, options: { count: 5 } });
    table.state.round = 4;
    everyone(table, () => ({ type: 'answer', pick: wrong(table) }));
    table.state.scores = scores;
    return everyone(table, { type: 'next' }).result();
  };
  expect(tie([300, 300, 100])).toMatchObject({ winners: [0, 1], draw: false });
  expect(tie([200, 200])).toMatchObject({ winners: [], draw: true });
});

for (const phase of ['intro', 'question', 'reveal']) test(`who leaves in the ${phase} does not stop the rest`, () => {
  const table = start({ seats: 3 });
  if (phase !== 'intro') everyone(table, { type: 'ready' });
  if (phase === 'reveal') everyone(table, { type: 'answer', pick: 0 });
  const [first, second] = [0, 1];
  const step = { intro: { type: 'ready' }, question: { type: 'answer', pick: 0 }, reveal: { type: 'next' } }[phase];
  table.act(first, step);
  table.act(second, step);
  table.leave(2);
  expect(table.view(0).phase).toBe({ intro: 'question', question: 'reveal', reveal: 'question' }[phase]);
  table.leave(1);
  expect(table.result()).toMatchObject({ winners: [0], draw: false, reason: 'abandon' });
});

test('a match that nobody answers still ends', () => {
  const table = start({ seats: 8, options: { count: 20, seconds: 10 } });
  table.playOut((one, seat) => one.timeout(seat));
  expect(table.result()).toMatchObject({ winners: [], draw: true, reason: 'played' });
  expect(table.view(0).history).toHaveLength(20);
});

test('the clock of each phase is its own', () => {
  const table = start({ options: { seconds: 45 } });
  const left = () => rules.timer(table.state, table.context(null));
  expect(left()).toBe(9000);
  everyone(table, { type: 'ready' });
  expect(left()).toBe(LEAD + 45000);
  everyone(table, { type: 'answer', pick: 0 });
  expect(left()).toBe(9000);
});
