import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';
import { expect, test } from '@playwright/test';
import { loadRules, randomFrom, Table } from '../../../tests/harness/rules.mjs';

const MODULES = ['preguntas.es', 'preguntas-otdb.es', 'preguntas-clasico.es', 'trivial-comun', 'tablero-quesitos', 'reglas-quesitos'];
const pathOf = (name) => fileURLToPath(new URL(`../code/${name}.js`, import.meta.url));
const rules = loadRules(MODULES.map(pathOf)).quesitos;

function sandboxWith(more = []) {
  const sandbox = createContext({ defineGame() {} });
  runInContext([...MODULES.map((name) => readFileSync(pathOf(name), 'utf8')), `PreguntasClasico = PreguntasClasico.trimEnd() + ${JSON.stringify(more.map((line) => `\n${line}`).join(''))};`].join('\n;\n'), sandbox);
  return sandbox;
}

const { QuesitosTablero: board, Trivial } = sandboxWith();
const bank = JSON.parse(JSON.stringify(Trivial.questions()));
const plain = (value) => JSON.parse(JSON.stringify(value));
const neighbours = (square) => plain(board.vecinos(square));
const reach = (square, n) => plain(board.destinos(square, n));
const SQUARES = Array.from({ length: board.CASILLAS }, (_, square) => square);
const DIE = [1, 2, 3, 4, 5, 6];
const LETTERS = [...'gdheca'];
const ALL = 'gdheca';
const CENTRE = 0;
const ofType = (type) => SQUARES.filter((square) => board.tipo(square) === type);
const coloured = (category) => ofType('color').find((square) => board.categoria(square) === category);
const wedgeOf = (category) => ofType('quesito').find((square) => board.categoria(square) === category);
const [DICE] = ofType('dado');

const start = ({ seats = 3, options, seed = 1 } = {}) => new Table(rules, { seats, options, seed });
const everyone = (table, action) => {
  for (const seat of table.turn()) table.act(seat, action);
  return table;
};

function open(setup) {
  const table = everyone(start(setup), { type: 'ready' });
  table.state.current = 0;
  return table;
}

function land(table, square, wedges = '') {
  const seat = table.state.current;
  const [from] = neighbours(square);
  Object.assign(table.state.players[seat], { at: from, wedges });
  Object.assign(table.state, { phase: 'move', die: 1, targets: reach(from, 1) });
  return table.act(seat, { type: 'move', to: square });
}

const right = (table) => table.state.question.correct;
const wrong = (table) => (right(table) + 1) % 4;
const reply = (table, pick) => table.act(table.state.current, { type: 'answer', pick });
const types = (table) => table.events.map(({ type }) => type);
const later = (table, ms) => {
  table.now += ms;
  return table;
};
const left = (table) => rules.timer(table.state, table.context(null));
const expire = (table) => {
  later(table, left(table));
  const waiting = table.turn();
  for (const seat of waiting.length ? waiting : [null]) if (seat === null || table.turn().includes(seat)) table.timeout(seat);
  return table;
};
const proceed = (table) => later(table, 2500).act(table.state.current, { type: 'next' });

function rejection(work) {
  try {
    work();
  } catch (error) {
    return error.illegal ?? String(error);
  }
  return null;
}

function walks(from, n) {
  let paths = [[from]];
  for (let step = 0; step < n; step += 1) paths = paths.flatMap((path) => neighbours(path.at(-1)).filter((square) => !path.includes(square)).map((square) => [...path, square]));
  return paths;
}

test.describe('the board', () => {
  test('has 61 squares: a centre, six dice and, of each category, eight squares and a wedge', () => {
    expect(SQUARES).toHaveLength(61);
    expect(ofType('centro')).toEqual([CENTRE]);
    expect(ofType('dado')).toHaveLength(6);
    for (const category of LETTERS) {
      expect(ofType('color').filter((square) => board.categoria(square) === category)).toHaveLength(8);
      expect(ofType('quesito').filter((square) => board.categoria(square) === category)).toHaveLength(1);
    }
  });

  test('joins the centre to six spokes and each spoke to its wedge in the ring', () => {
    expect(SQUARES.reduce((total, square) => total + neighbours(square).length, 0)).toBe(66 * 2);
    for (const square of SQUARES) {
      expect(neighbours(square)).toHaveLength({ centro: 6, quesito: 3, color: 2, dado: 2 }[board.tipo(square)]);
      for (const other of neighbours(square)) expect(neighbours(other)).toContain(square);
    }
    for (const wedge of ofType('quesito')) expect(walks(CENTRE, 5).filter((path) => path.at(-1) === wedge)).toHaveLength(1);
  });

  test('never puts two squares of a category together', () => {
    for (const square of SQUARES) for (const other of neighbours(square)) if (board.categoria(square)) expect(board.categoria(other)).not.toBe(board.categoria(square));
  });

  test('reaches exactly the squares that a walk without turning back reaches, each by a single way', () => {
    for (const from of SQUARES) for (const n of DIE) {
      const paths = walks(from, n);
      expect(reach(from, n)).toEqual(paths.map((path) => path.at(-1)).sort((a, b) => a - b));
      expect(new Set(reach(from, n)).size).toBe(paths.length);
      for (const path of paths) expect(plain(board.camino(from, path.at(-1), n))).toEqual(path.slice(1));
    }
  });

  test('always offers two squares or more, twelve at most and never two together', () => {
    const sizes = SQUARES.flatMap((from) => DIE.map((n) => reach(from, n).length));
    expect(Math.min(...sizes)).toBe(2);
    expect(Math.max(...sizes)).toBe(12);
    for (const from of SQUARES) for (const n of DIE) for (const square of reach(from, n)) expect(neighbours(square).filter((other) => reach(from, n).includes(other))).toEqual([]);
  });

  test('crosses the centre towards any of the other five spokes', () => {
    const [first, ...others] = neighbours(CENTRE);
    expect(reach(first, 2)).toEqual([...others, first + 2].sort((a, b) => a - b));
  });
});

test.describe('the bank', () => {
  test('every question has one of the six categories', () => {
    expect(new Set(bank.map(({ classic }) => classic))).toEqual(new Set(LETTERS));
  });

  test('the letter of the header decides the category and new questions go after the others', () => {
    const wider = plain(sandboxWith(['art2e|¿Uno|a|b|c|d', 'his0|¿Dos|a|b|c|d', 'dia1|¿Tres|a|b|c|d', 'cas1|¿Cuatro|a|b|c|d']).Trivial.questions());
    expect(wider.slice(0, bank.length)).toEqual(bank);
    expect(wider.slice(bank.length)).toMatchObject([{ id: bank.length, category: 'art', level: 2, classic: 'e', text: '¿Uno?' }, { id: bank.length + 1, category: 'his', level: 0, classic: 'h' }, { classic: 'e' }, { classic: 'g' }]);
  });
});

test.describe('rolling and moving', () => {
  for (const seats of [2, 3, 4, 5, 6]) test(`${seats} start in the centre without wedges once all of them have loaded`, () => {
    const table = start({ seats });
    expect(table.view(0)).toMatchObject({ phase: 'intro', current: null, question: null, bank: bank.length });
    expect(table.turn()).toHaveLength(seats);
    everyone(table, { type: 'ready' });
    const view = table.view(null);
    expect(view.players).toEqual(Array.from({ length: seats }, () => ({ at: CENTRE, wedges: '', active: true, misses: [0, 0, 0, 0, 0, 0] })));
    expect(view).toMatchObject({ phase: 'roll', turn: [view.current], die: null });
  });

  test('chance chooses who starts', () => {
    const first = Array.from({ length: 40 }, (_, seed) => everyone(start({ seed }), { type: 'ready' }).state.current);
    expect(new Set(first)).toEqual(new Set([0, 1, 2]));
  });

  test('the rules roll the die, whatever the action says', () => {
    const rolls = Array.from({ length: 60 }, (_, seed) => open({ seed }).act(0, { type: 'roll', die: 6 }).view(1));
    expect(new Set(rolls.map(({ die }) => die))).toEqual(new Set(DIE));
    for (const { die, targets } of rolls) expect(targets).toEqual(reach(CENTRE, die));
  });

  test('only goes to the squares at that exact distance', () => {
    const table = open().act(0, { type: 'roll' });
    const { targets } = table.view(0);
    for (const to of [...SQUARES.filter((square) => !targets.includes(square)), -1, 61, 1.5, '4', null, undefined]) expect(rejection(() => table.act(0, { type: 'move', to }))).toBe('bad_move');
    table.act(0, { type: 'move', to: targets[0] });
    expect(table.view(1).players[0].at).toBe(targets[0]);
    expect(table.view(1).last).toMatchObject({ seat: 0, from: CENTRE, to: targets[0] });
    expect(table.view(1).last.path).toHaveLength(table.view(1).die);
  });

  test('the move is told to the whole table, so it does not use the field that names the recipients', () => {
    const table = land(open(), DICE);
    expect(table.events[0]).toEqual({ type: 'move', seat: 0, from: neighbours(DICE)[0], path: [DICE] });
  });

  test('a new roll can go back the way it came', () => {
    const [from] = neighbours(DICE);
    const ones = Array.from({ length: 30 }, (_, seed) => land(open({ seed }), DICE).act(0, { type: 'roll' }).view(0)).filter(({ die }) => die === 1);
    expect(ones.length).toBeGreaterThan(0);
    for (const { last, targets } of ones) {
      expect(last.from).toBe(from);
      expect(targets).toContain(from);
    }
  });

  test('the dice square rolls again without a question', () => {
    const table = land(open(), DICE);
    expect(types(table)).toEqual(['move', 'again']);
    expect(table.view(0)).toMatchObject({ phase: 'roll', turn: [0], question: null, n: 0 });
  });
});

test.describe('answering', () => {
  for (const category of LETTERS) test(`a square of ${category} asks about it and a right answer rolls again without a wedge`, () => {
    const table = land(open(), coloured(category));
    expect(table.view(0).question).toMatchObject({ category, stake: 'none', family: false });
    expect(bank.find(({ text }) => text === table.view(0).question.text).classic).toBe(category);
    reply(table, right(table));
    expect(table.view(1)).toMatchObject({ phase: 'reveal', turn: [0], reveal: { won: true } });
    proceed(table);
    expect(table.view(1)).toMatchObject({ phase: 'move', turn: [0], question: null, reveal: null });
    expect(table.view(1).players[0].wedges).toBe('');
  });

  test('a wrong answer ends the turn and is counted in its category', () => {
    const table = land(open(), coloured('h'));
    reply(table, wrong(table));
    expect(table.view(0).reveal).toMatchObject({ won: false, pick: wrong(table), correct: right(table) });
    proceed(table);
    expect(table.view(0)).toMatchObject({ phase: 'roll', turn: [1] });
    expect(table.view(0).players[0].misses).toEqual(LETTERS.map((letter) => (letter === 'h' ? 1 : 0)));
  });

  test('running out of time is a wrong answer', () => {
    const table = expire(land(open(), coloured('a')));
    expect(table.view(2)).toMatchObject({ phase: 'reveal', reveal: { won: false, pick: null } });
    expect(expire(table).view(2)).toMatchObject({ phase: 'roll', turn: [1] });
  });

  test('a wedge square gives its wedge once', () => {
    const table = land(open(), wedgeOf('c'), 'g');
    expect(table.view(1).question.stake).toBe('wedge');
    reply(table, right(table));
    expect(types(table)).toEqual(['reveal', 'wedge']);
    expect(table.view(1).players[0].wedges).toBe('gc');
    proceed(table);
    land(table, wedgeOf('c'), 'gc');
    expect(table.view(1).question.stake).toBe('none');
    reply(table, right(table));
    expect(table.view(1).players[0].wedges).toBe('gc');
  });

  test('a wrong answer in a wedge square gives nothing', () => {
    const table = land(open(), wedgeOf('c'));
    reply(table, wrong(table));
    expect(table.view(1).players[0].wedges).toBe('');
  });

  test('in a short game any coloured square gives its wedge', () => {
    for (const square of [coloured('d'), wedgeOf('d')]) {
      const table = land(open({ options: { length: 'short' } }), square);
      expect(table.view(1).question.stake).toBe('wedge');
      reply(table, right(table));
      expect(table.view(1).players[0].wedges).toBe('d');
    }
  });

  test('an answer to another question or after the time does not count', () => {
    const table = land(open(), coloured('g'));
    expect(rejection(() => table.act(0, { type: 'answer', pick: 0, n: 2 }))).toBe('too_late');
    for (const pick of [-1, 4, 1.5, '1', null]) expect(rejection(() => table.act(0, { type: 'answer', pick }))).toBe('bad_action');
    expire(table);
    expect(rejection(() => table.act(0, { type: 'answer', pick: 0, n: 1 }))).toBe('wrong_phase');
  });

  test('the result stays until it can be read, and then the same tap rolls', () => {
    const table = land(open(), coloured('g'));
    reply(table, right(table));
    later(table, 400).act(0, { type: 'next' });
    expect(table.view(0)).toMatchObject({ phase: 'reveal', turn: [] });
    expect(left(table)).toBe(2100);
    expect(expire(table).view(0)).toMatchObject({ phase: 'move', turn: [0] });
  });

  test('if nobody closes a right answer, the player still has to roll', () => {
    const table = land(open(), coloured('g'));
    reply(table, right(table));
    expect(left(table)).toBe(5000);
    expect(expire(table).view(0)).toMatchObject({ phase: 'roll', turn: [0] });
  });
});

test.describe('the centre', () => {
  test('without the six wedges, the player picks the category and wins no wedge', () => {
    for (const length of ['full', 'short']) {
      const table = land(open({ options: { length } }), CENTRE, 'gdhec');
      expect(table.view(1)).toMatchObject({ phase: 'pick', turn: [0], legal: null });
      for (const category of ['x', '', null, 'geo']) expect(rejection(() => table.act(0, { type: 'pick', category }))).toBe('bad_action');
      table.act(0, { type: 'pick', category: 'a' });
      expect(table.view(1).question).toMatchObject({ category: 'a', stake: 'none' });
      reply(table, right(table));
      expect(table.view(1).players[0].wedges).toBe('gdhec');
      expect(table.result()).toBeNull();
    }
  });

  test('with the six, the rivals choose by vote and a right answer wins', () => {
    const table = land(open({ seats: 4 }), CENTRE, ALL);
    expect(table.view(0)).toMatchObject({ phase: 'vote', turn: [1, 2, 3], legal: null });
    expect(rejection(() => table.act(0, { type: 'vote', category: 'g' }))).toBe('not_your_turn');
    expect(rejection(() => table.act(1, { type: 'vote', category: 'z' }))).toBe('bad_action');
    table.act(1, { type: 'vote', category: 'd' });
    expect(rejection(() => table.act(1, { type: 'vote', category: 'g' }))).toBe('not_your_turn');
    table.act(2, { type: 'vote', category: 'h' });
    expect(table.view(0)).toMatchObject({ votes: [null, 'd', 'h', null], turn: [3] });
    table.act(3, { type: 'vote', category: 'h' });
    expect(table.view(0)).toMatchObject({ phase: 'question', votes: [], question: { category: 'h', stake: 'final' } });
    reply(table, right(table));
    expect(table.view(1)).toMatchObject({ phase: 'over', turn: [], reveal: { won: true } });
    expect(table.result()).toEqual({ winners: [0], draw: false, scores: [6, 0, 0, 0], reason: 'won' });
    expect(rejection(() => rules.act(table.state, { type: 'roll' }, table.context(0, true)))).toBe('game_over');
  });

  test('a tie is drawn among the tied ones', () => {
    const chosen = Array.from({ length: 40 }, (_, seed) => {
      const table = land(open({ seed }), CENTRE, ALL);
      table.act(1, { type: 'vote', category: 'e' });
      return table.act(2, { type: 'vote', category: 'c' }).view(0).question.category;
    });
    expect(new Set(chosen)).toEqual(new Set(['e', 'c']));
  });

  test('without votes any of the six can come up, 20 seconds later', () => {
    const chosen = Array.from({ length: 80 }, (_, seed) => {
      const table = land(open({ seed }), CENTRE, ALL);
      expect(left(table)).toBe(20000);
      return expire(table).view(0).question.category;
    });
    expect(new Set(chosen)).toEqual(new Set(LETTERS));
  });

  test('a vote does not give more time to the rest', () => {
    const table = later(land(open(), CENTRE, ALL), 12000);
    table.act(1, { type: 'vote', category: 'e' });
    expect(left(table)).toBe(8000);
    expect(expire(table).view(0).question.category).toBe('e');
  });

  test('a rival who leaves takes the vote away and nobody waits for it', () => {
    const table = land(open({ seats: 4 }), CENTRE, ALL);
    table.act(1, { type: 'vote', category: 'e' });
    table.act(2, { type: 'vote', category: 'c' });
    table.leave(1);
    expect(table.view(0)).toMatchObject({ phase: 'vote', turn: [3], votes: [null, null, 'c', null] });
    table.leave(3);
    expect(table.view(0)).toMatchObject({ phase: 'question', question: { category: 'c', stake: 'final' } });
  });

  test('failing the final question ends the turn and the next roll has to leave the centre', () => {
    const table = land(open({ seats: 2 }), CENTRE, ALL);
    table.act(1, { type: 'vote', category: 'g' });
    reply(table, wrong(table));
    proceed(table);
    expect(table.view(0)).toMatchObject({ phase: 'roll', turn: [1] });
    expect(table.view(0).players[0]).toMatchObject({ at: CENTRE, wedges: ALL });
    for (const n of DIE) expect(reach(CENTRE, n)).not.toContain(CENTRE);
    expire(table);
    table.act(0, { type: 'roll' });
    table.act(0, { type: 'move', to: table.view(0).targets[0] });
    expect(table.view(0).phase).not.toBe('vote');
  });

  test('with the six wedges the other squares win nothing', () => {
    const table = land(open(), wedgeOf('g'), ALL);
    expect(table.view(0).question.stake).toBe('none');
  });
});

test.describe('what each one sees', () => {
  const secrets = (table) => [null, 0, 1, 2].map((seat) => {
    const view = table.view(seat);
    expect(view.reveal).toBeNull();
    expect(Object.keys(view.question).sort()).toEqual(['category', 'family', 'options', 'stake', 'text']);
    return Object.keys(view);
  });

  test('the right answer never travels before the result, not even while a slow answer waits', () => {
    const table = land(open(), coloured('g'));
    const visible = ['bank', 'current', 'die', 'from', 'last', 'legal', 'me', 'n', 'over', 'phase', 'players', 'question', 'reveal', 'targets', 'turn', 'until', 'votes'];
    for (const keys of secrets(table)) expect(keys.sort()).toEqual(visible);
    const { until } = table.view(1);
    table.act(0, { type: 'answer', pick: right(table), ms: 6000 });
    for (const keys of secrets(table)) expect(keys.sort()).toEqual(visible);
    expect(table.events).toEqual([]);
    expect(table.view(1)).toMatchObject({ phase: 'question', turn: [], until });
    expect(left(table)).toBe(8500);
    expect(expire(table).view(null).reveal).toEqual({ id: table.state.question.id, correct: right(table), pick: right(table), won: true });
  });

  test('a time claimed by the player can only delay the answer, and never past the end', () => {
    const table = later(land(open({ options: { seconds: 10 } }), coloured('g')), 9000);
    table.act(0, { type: 'answer', pick: right(table), ms: 1 });
    expect(table.view(0).phase).toBe('reveal');
    const slow = land(open({ options: { seconds: 10 } }), coloured('g'));
    slow.act(0, { type: 'answer', pick: right(slow), ms: 1e9 });
    expect(left(slow)).toBe(12500);
  });

  test('what each one has seen and the family questions stay in the rules', () => {
    const table = start({ options: { family: true } });
    table.act(0, { type: 'ready', seen: 'f', family: [{ text: '¿Secreta?', right: 'Sí', wrong: ['No', 'Quizá', 'Nunca'], category: 'dia' }] });
    expect(table.state.family).toHaveLength(1);
    for (const seat of [null, 0, 1]) expect(JSON.stringify(table.view(seat))).not.toMatch(/Secreta|seen|used/);
  });

  test('only who can act receives actions, and every one of them is accepted', () => {
    const steps = { roll: () => open(), move: () => open().act(0, { type: 'roll' }), question: () => land(open(), coloured('g')), pick: () => land(open(), CENTRE), vote: () => land(open(), CENTRE, ALL), reveal: () => expire(land(open(), coloured('g'))) };
    for (const [phase, make] of Object.entries(steps)) {
      const table = make();
      expect(table.view(0).phase).toBe(phase);
      expect(table.view(null).legal).toBeNull();
      for (const seat of [0, 1, 2]) expect(table.view(seat).legal === null).toBe(!table.turn().includes(seat));
      const [seat] = table.turn();
      for (const action of table.view(seat).legal) expect(rejection(() => make().act(seat, action))).toBeNull();
    }
  });

  test('rejects what is not an action of the moment', () => {
    const table = open();
    for (const action of [null, 'x', {}, []]) expect(rejection(() => table.act(0, action))).toBe('bad_action');
    expect(rejection(() => table.act(0, { type: 'toString' }))).toBe('unknown_action');
    expect(rejection(() => rules.act(table.state, { type: 'roll' }, table.context(1, true)))).toBe('not_your_turn');
    for (const type of ['ready', 'move', 'pick', 'vote', 'answer', 'next']) expect(rejection(() => table.act(0, { type }))).toBe('wrong_phase');
  });
});

test.describe('leaving and being away', () => {
  const phases = {
    roll: () => open(),
    move: () => open().act(0, { type: 'roll' }),
    pick: () => land(open(), CENTRE),
    vote: () => land(open(), CENTRE, ALL),
    question: () => land(open(), coloured('g')),
    waiting: () => {
      const table = land(open(), coloured('g'));
      return table.act(0, { type: 'answer', pick: right(table), ms: 5000 });
    },
    reveal: () => expire(land(open(), coloured('g'))),
  };

  for (const [phase, make] of Object.entries(phases)) test(`who leaves in their own ${phase} passes the turn and the last one left wins`, () => {
    const table = make();
    table.leave(0);
    expect(table.view(1)).toMatchObject({ phase: 'roll', turn: [1], question: null, reveal: null });
    expect(table.view(1).players[0].active).toBe(false);
    expect(left(table)).toBe(30000);
    table.leave(1);
    expect(table.result()).toMatchObject({ winners: [2], draw: false, reason: 'abandon' });
  });

  for (const [phase, make] of Object.entries(phases)) test(`a rival who leaves in the ${phase} of another does not stop it`, () => {
    const table = make();
    const before = table.view(0);
    table.leave(2);
    expect(table.view(0)).toMatchObject({ phase: before.phase, current: 0, until: before.until });
    expect(table.turn()).not.toContain(2);
  });

  test('who leaves while the others load is not waited for', () => {
    const table = start();
    table.act(0, { type: 'ready' });
    table.act(1, { type: 'ready' });
    table.leave(2);
    expect(table.view(0).phase).toBe('roll');
    expect([0, 1]).toContain(table.view(0).current);
  });

  test('the turn skips who has left', () => {
    const table = open({ seats: 4 });
    table.leave(1);
    expect(expire(table).turn()).toEqual([2]);
    expect(expire(expire(table)).turn()).toEqual([0]);
  });

  test('someone away costs 30 seconds per round, and does not move', () => {
    const table = open();
    const before = table.now;
    expire(table);
    expect(table.now - before).toBe(30000);
    expect(table.view(0)).toMatchObject({ phase: 'roll', turn: [1] });
    table.act(1, { type: 'roll' });
    expire(table);
    expect(table.view(0)).toMatchObject({ phase: 'roll', turn: [2], targets: [] });
    expect(table.view(0).players[1].at).toBe(CENTRE);
  });

  test('who does not pick in the centre passes the turn', () => {
    const table = land(open(), CENTRE);
    expect(left(table)).toBe(20000);
    expect(expire(table).view(0)).toMatchObject({ phase: 'roll', turn: [1], question: null });
  });
});

test.describe('which questions come up', () => {
  const askFor = (table, category) => {
    land(table, coloured(category));
    const { id } = table.state.question;
    reply(table, right(table));
    expire(table);
    return id;
  };
  const ids = (category) => bank.filter(({ classic }) => classic === category).map(({ id }) => id);

  const seenBut = (fresh) => Array.from({ length: Math.ceil(bank.length / 4) }, (_, at) => [0, 1, 2, 3].reduce((digit, bit) => (fresh.includes(at * 4 + bit) ? digit : digit | (1 << bit)), 0).toString(16)).join('');
  const ofLevel = (category, level) => ids(category).filter((id) => bank[id].level === level);
  const withSeen = (options, fresh) => {
    const table = start({ options });
    table.act(0, { type: 'ready', seen: seenBut(fresh).slice(0, 40) });
    table.act(1, { type: 'ready', seen: seenBut(fresh) });
    table.act(2, { type: 'ready' });
    table.state.current = 0;
    return table;
  };
  const sorted = (list) => [...list].sort((a, b) => a - b);

  test('none is repeated until the levels of the table run out in its category, and then the oldest comes back', () => {
    for (const [level, levels] of [['kids', [0]], ['hard', [2, 3]]]) {
      const table = open({ options: { level } });
      const allowed = ids('d').filter((id) => levels.includes(bank[id].level));
      const asked = allowed.map(() => askFor(table, 'd'));
      expect(sorted(asked)).toEqual(allowed);
      expect([askFor(table, 'd'), askFor(table, 'd')]).toEqual(asked.slice(0, 2));
    }
  });

  test('the ones of its level that someone at the table has seen wait until the rest of that level are gone', () => {
    const fresh = ofLevel('d', 1).slice(-3);
    const table = withSeen({ level: 'easy' }, fresh);
    expect(sorted([1, 2, 3].map(() => askFor(table, 'd')))).toEqual(fresh);
    expect(fresh).not.toContain(askFor(table, 'd'));
  });

  for (const [level, own] of [['kids', 0], ['easy', 1]]) test(`with the whole level seen, ${level} repeats it instead of asking harder questions that nobody has seen`, () => {
    const table = withSeen({ level }, bank.filter((question) => question.level !== own).map(({ id }) => id));
    for (const category of LETTERS) for (let turn = 0; turn < 5; turn += 1) expect(bank[askFor(table, category)].level).toBe(own);
  });

  test('a map saved before the bank grew still counts', () => {
    const wider = sandboxWith(Array.from({ length: 9 }, (_, i) => `dep1|¿Nueva ${i}|a|b|c|d`)).Trivial;
    const saved = 'f'.repeat(Math.ceil(bank.length / 4));
    expect(wider.questions().length).toBe(bank.length + 9);
    expect(wider.isSeen(saved)).toBe(true);
    expect(bank.every(({ id }) => wider.wasSeen(saved, id))).toBe(true);
    expect(wider.wasSeen(saved, bank.length + 8)).toBe(false);
  });

  test('a broken map of seen questions is ignored', () => {
    for (const seen of ['zz', 5, 'f'.repeat(5000), {}]) expect(start().act(0, { type: 'ready', seen }).state.seen).toBe('');
  });

  for (const [level, levels] of Object.entries({ kids: [0], easy: [1], mixed: [1, 2, 3], hard: [2, 3] })) test(`the ${level} difficulty asks questions of its levels`, () => {
    const table = open({ options: { level } });
    const asked = Array.from({ length: 20 }, () => bank[askFor(table, 'g')].level);
    expect(new Set(asked)).toEqual(new Set(levels));
  });

  const family = (text, category) => ({ text, right: 'Sí', wrong: ['No', 'Quizá', 'Nunca'], category });
  const withFamily = (options, list, seed) => {
    const table = start({ options, seed });
    for (const seat of table.turn()) table.act(seat, { type: 'ready', family: list });
    table.state.current = 0;
    return table;
  };

  test('the family questions come up in their category, once each and in about a third of the questions', () => {
    const list = Array.from({ length: 12 }, (_, i) => family(`¿Nuestra ${i}?`, i % 2 ? 'cas' : 'dia'));
    let count = 0;
    for (let seed = 0; seed < 200; seed += 1) {
      const table = land(withFamily({ family: true }, list, seed), coloured(seed % 2 ? 'g' : 'e'));
      if (!table.view(0).question.family) continue;
      count += 1;
      expect(table.view(0).question.category).toBe(seed % 2 ? 'g' : 'e');
      expect(table.state.family).toHaveLength(11);
      expect(table.view(0).question.options[right(table)]).toBe('Sí');
    }
    expect(count / 200).toBeGreaterThan(0.2);
    expect(count / 200).toBeLessThan(0.4);
    const table = withFamily({ family: true }, list, 1);
    const asked = Array.from({ length: 60 }, () => {
      land(table, coloured('g'));
      const { text, family: ours } = table.view(0).question;
      reply(table, right(table));
      expire(table);
      return ours ? text : null;
    }).filter(Boolean);
    expect(asked).toHaveLength(6);
    expect(new Set(asked).size).toBe(6);
  });

  test('the family questions stay out unless the table asks for them', () => {
    expect(withFamily({}, [family('¿Nuestra?', 'cas')]).state.family).toEqual([]);
  });
});

test('the options that nobody recognises become the usual ones', () => {
  expect(start().options).toEqual({ length: 'full', level: 'mixed', seconds: 30, family: false });
  expect(start({ options: { length: 'x', level: 7, seconds: 31, family: 'yes' } }).options).toEqual({ length: 'full', level: 'mixed', seconds: 30, family: false });
  expect(start({ options: { length: 'short', level: 'kids', seconds: 45, family: true } }).options).toEqual({ length: 'short', level: 'kids', seconds: 45, family: true });
});

test('the clock of each phase is its own', () => {
  const table = start({ options: { seconds: 45 } });
  expect(left(table)).toBe(9000);
  everyone(table, { type: 'ready' });
  table.state.current = 0;
  expect(left(table)).toBe(30000);
  later(table, 20000).act(0, { type: 'roll' });
  expect(left(table)).toBe(30000);
  land(table, coloured('g'));
  expect(left(table)).toBe(47500);
  reply(table, 0);
  expect(left(table)).toBe(5000);
});

test('whole games with absences, hurries and random moves end with someone who has the six wedges', () => {
  for (let seed = 1; seed <= 12; seed += 1) {
    const table = start({ seats: 2 + (seed % 5), seed, options: { length: seed % 2 ? 'short' : 'full', level: 'mixed', seconds: 10 } });
    const luck = randomFrom(seed);
    for (let step = 0; step < 20000 && !table.result(); step += 1) {
      const [seat] = table.turn();
      if (seat === undefined || luck.int(25) === 0) expire(table);
      else table.act(seat, table.state.phase === 'question' && luck.int(2) ? { type: 'answer', pick: right(table) } : luck.pick(table.view(seat).legal));
    }
    const { winners, scores, reason } = table.result();
    expect(reason).toBe('won');
    expect(winners.map((seat) => scores[seat])).toEqual([6]);
  }
});
