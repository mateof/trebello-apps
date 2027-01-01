import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';
import { expect, test } from '@playwright/test';
import { loadRules, Table } from '../../../tests/harness/rules.mjs';
import { empaquetar } from '../../../tools/juegos-datos/lexico-formato.mjs';

const LOCALES = ['es', 'gl', 'en'];
const pathOf = (name) => fileURLToPath(new URL(`../code/${name}.js`, import.meta.url));
const modulesOf = (locale) => [`lexico-comun.${locale}`, `lexico-resto.${locale}`, 'cruzadas-comun', 'reglas-cruzadas'].map(pathOf);
const rules = loadRules(modulesOf('es')).cruzadas;

function engine(locale) {
  const sandbox = createContext({ defineGame() {} });
  runInContext(modulesOf(locale).slice(0, 3).map((path) => readFileSync(path, 'utf8')).join('\n;\n'), sandbox);
  return sandbox.Cruzadas;
}

const Spanish = engine('es');
const { SIZE, CENTER } = Spanish;
const at = (row, col) => row * SIZE + col;

function start({ seats = 2, options, rack = ['p', 'a', 't', 'o', 's', '*', 'e'], words = [], seed = 1 } = {}) {
  const table = new Table(rules, { seats, options, seed });
  table.state.current = 0;
  table.state.racks[0] = [...rack];
  const board = [...table.state.board];
  for (const [row, col, step, word] of words) [...word].forEach((mark, i) => (board[at(row, col) + i * step] = mark));
  table.state.board = board.join('');
  return table;
}

const across = (row, col, word, blanks = []) => [...word].map((letter, i) => ({ at: at(row, col + i), letter, ...(blanks.includes(i) && { blank: true }) }));
const down = (row, col, word) => [...word].map((letter, i) => ({ at: at(row + i, col), letter }));
const play = (table, tiles, extra) => table.act(table.turn()[0], { type: 'play', tiles, ...extra });
const types = (table) => table.events.map(({ type }) => type);

function rejection(work) {
  try {
    work();
  } catch (error) {
    if (!error.illegal) throw error;
    return error.illegal;
  }
  return null;
}

test.describe('the board', () => {
  test('has its own squares, the same from the four sides, and doubles the word of the centre', () => {
    const { premiums } = Spanish;
    expect(premiums).toHaveLength(SIZE * SIZE);
    for (let row = 0; row < SIZE; row += 1) for (let col = 0; col < SIZE; col += 1) expect(premiums[at(col, SIZE - 1 - row)]).toBe(premiums[at(row, col)]);
    expect(premiums[CENTER]).toBe('w');
    for (const corner of [at(0, 0), at(0, 14), at(14, 0), at(14, 14)]) expect(premiums[corner]).toBe('.');
  });

  for (const locale of LOCALES) test(`the ${locale} bag has a tile for every letter that its words use often and the blanks cover the rest`, () => {
    const { tilesOf, letters, alphabet, BLANK } = engine(locale);
    const full = tilesOf('full');
    const short = tilesOf('short');
    expect(full).toHaveLength(98);
    expect(short.length).toBeLessThan(76);
    expect(full.filter((tile) => tile === BLANK)).toHaveLength(2);
    expect(new Set(short)).toEqual(new Set(full));
    for (const letter of letters) expect(alphabet).toContain(letter);
    expect(alphabet.includes('ñ')).toBe(locale !== 'en');
  });
});

test.describe('the word lists', () => {
  const samples = {
    es: { yes: ['casa', 'casas', 'cantaba', 'cancion', 'pinguino', 'niño', 'jugais', 'hicieramos', 'oir', 've'], no: ['madrid', 'xyz', 'casaz', 'cantabaz', 'niñx', 'a'] },
    gl: { yes: ['casa', 'xogar', 'xogamos', 'cancion', 'noite', 'unha', 'nenos', 'fixemos', 'auga', 'mazas'], no: ['jugar', 'noche', 'xyz', 'coraçao', 'muller2'] },
    en: { yes: ['house', 'houses', 'playing', 'quickly', 'women', 'zebra', 'ox', 'jumped'], no: ['paris', 'xqz', 'housez', 'niño'] },
  };
  for (const locale of LOCALES) test(`the ${locale} list knows everyday words and their forms, and nothing else`, () => {
    const { known } = engine(locale);
    expect(samples[locale].yes.filter((word) => !known(word))).toEqual([]);
    expect(samples[locale].no.filter(known)).toEqual([]);
  });

  for (const locale of LOCALES) test(`packing again the ${locale} lists that the game reads gives the same text`, () => {
    const sandbox = createContext({});
    runInContext(modulesOf(locale).slice(0, 3).map((path) => readFileSync(path, 'utf8')).join('\n;\n'), sandbox);
    for (const source of [sandbox.LexicoComun, sandbox.LexicoResto]) {
      const families = sandbox.Cruzadas.families(source).flatMap(({ endings, stems }) => [...stems].map((raiz) => ({ raiz, finales: [...endings] })));
      expect(families.length).toBeGreaterThan(2000);
      expect(empaquetar(families)).toBe(source);
    }
  });
});

test.describe('playing words', () => {
  test('the first word crosses the centre, has two letters and counts double', () => {
    expect(rejection(() => play(start(), across(0, 0, 'pato')))).toBe('center');
    expect(rejection(() => play(start(), across(7, 7, 'a')))).toBe('too_short');
    const table = play(start(), across(7, 7, 'pato'));
    const { points, words } = table.view(0).last;
    expect(words).toEqual([{ word: 'pato', points }]);
    expect(points % 2).toBe(0);
    expect(table.view(0).players[0].score).toBe(points);
    expect(table.turn()).toEqual([1]);
    expect(table.view(0).rack).toHaveLength(7);
  });

  test('tiles go in one line, without gaps, on free squares, and touch the words that were there', () => {
    const words = [[7, 5, 1, 'CASA']];
    const with_ = () => start({ words });
    expect(rejection(() => play(with_(), []))).toBe('bad_action');
    expect(rejection(() => play(with_(), [{ at: at(6, 5), letter: 'p' }, { at: at(8, 7), letter: 'a' }]))).toBe('not_in_line');
    expect(rejection(() => play(with_(), [{ at: at(6, 5), letter: 'p' }, { at: at(6, 8), letter: 'a' }]))).toBe('gap');
    expect(rejection(() => play(with_(), across(7, 5, 'pa')))).toBe('occupied');
    expect(rejection(() => play(with_(), across(2, 2, 'pato')))).toBe('alone');
    expect(rejection(() => play(with_(), across(7, 9, 'z')))).toBe('not_your_tile');
    expect(play(with_(), across(7, 9, 's')).view(0).last.words[0].word).toBe('casas');
  });

  test('every word that forms has to exist and all of them score', () => {
    const table = start({ words: [[7, 5, 1, 'CASA']] });
    expect(rejection(() => play(table, down(6, 5, 'p')))).toBe('unknown_word');
    const both = start({ words: [[7, 5, 1, 'CASA']], rack: ['s', 'o', 'l', 'a', 'a', 'a', 'a'] });
    play(both, down(7, 9, 'sol'));
    expect(both.view(0).last.words.map(({ word }) => word)).toEqual(['sol', 'casas']);
    expect(both.view(0).last.points).toBe(both.view(0).last.words.reduce((sum, { points }) => sum + points, 0));
  });

  test('squares with a prize only count for the tiles laid on them that turn', () => {
    const { premiums, valueOf } = Spanish;
    const triple = [...premiums].findIndex((kind, cell) => kind === 'W' && cell % SIZE > 3 && cell >= SIZE * 7);
    const [row, col] = [Math.floor(triple / SIZE), triple % SIZE];
    const table = start({ words: [[row, col - 3, 1, 'CAS']], rack: ['a', 's', 'e', 'e', 'e', 'e', 'e'] });
    play(table, [{ at: triple, letter: 'a' }]);
    const base = [...'casa'].reduce((sum, letter) => sum + valueOf(letter), 0);
    expect(table.view(0).last.points).toBe(base * 3);
  });

  test('a blank stands for any letter, stays as that letter and scores nothing', () => {
    const table = play(start(), across(7, 7, 'pato', [0]));
    const plain = play(start(), across(7, 7, 'pato'));
    expect(table.view(1).board.slice(CENTER, CENTER + 4)).toBe('pATO');
    expect(plain.view(0).last.points - table.view(0).last.points).toBeGreaterThanOrEqual(Spanish.valueOf('p') * 2);
  });

  test('using the seven tiles gives forty more points', () => {
    const table = play(start({ rack: [...'patines'] }), across(7, 7, 'patines'));
    expect(table.view(0).last.bonus).toBe(40);
    expect(table.view(0).last.points).toBe(table.view(0).last.words[0].points + 40);
  });
});

test.describe('the vote on missing words', () => {
  const rack = [...'pasteo', 'x'];

  test('a word that is not in the list needs a proposal and the votes of the others', () => {
    const table = start({ seats: 3, rack });
    expect(rejection(() => play(table, across(7, 7, 'spteo')))).toBe('unknown_word');
    play(table, across(7, 7, 'spteo'), { propose: true });
    expect(table.view(1)).toMatchObject({ phase: 'vote', turn: [1, 2], vote: { seat: 0, words: ['spteo'], voted: [] }, legal: { vote: true } });
    expect(table.view(0).legal).toBeNull();
    table.act(1, { type: 'vote', choice: 'yes' });
    expect(table.view(2).vote.voted).toEqual([1]);
    expect(JSON.stringify(table.view(2).vote)).not.toContain('yes');
    table.act(2, { type: 'vote', choice: 'pass' });
    expect(table.view(0)).toMatchObject({ phase: 'play', turn: [1], extra: ['spteo'], verdict: { accepted: true } });
    expect(table.view(0).players[0].score).toBeGreaterThan(0);
  });

  test('a tie or silence rejects it, the tiles go back and only one proposal fits in a turn', () => {
    const table = start({ seats: 3, rack });
    play(table, across(7, 7, 'spteo'), { propose: true });
    table.act(1, { type: 'vote', choice: 'yes' }).act(2, { type: 'vote', choice: 'no' });
    expect(table.view(0)).toMatchObject({ phase: 'play', turn: [0], extra: [], verdict: { accepted: false, yes: 1, no: 1 } });
    expect(table.view(0).rack).toEqual(rack);
    expect(rejection(() => play(table, across(7, 7, 'spteo'), { propose: true }))).toBe('already_proposed');
    const silent = start({ seats: 3, rack });
    play(silent, across(7, 7, 'spteo'), { propose: true });
    silent.timeout(1).timeout(2);
    expect(silent.view(0).verdict.accepted).toBe(false);
  });

  test('a table can play without votes', () => {
    expect(rejection(() => play(start({ rack, options: { vote: false } }), across(7, 7, 'spteo'), { propose: true }))).toBe('no_votes');
  });

  test('the game goes on when the person who proposed, or the last voter, leaves', () => {
    const table = start({ seats: 3, rack });
    play(table, across(7, 7, 'spteo'), { propose: true });
    table.leave(0);
    expect(table.view(1)).toMatchObject({ phase: 'play', turn: [1], vote: null });
    const other = start({ seats: 3, rack });
    play(other, across(7, 7, 'spteo'), { propose: true });
    other.act(1, { type: 'vote', choice: 'yes' });
    other.leave(2);
    expect(other.view(0)).toMatchObject({ phase: 'play', turn: [1], verdict: { accepted: true } });
  });
});

test.describe('exchanging, passing and the end', () => {
  test('an exchange returns the tiles, draws as many and uses the turn', () => {
    const table = start({ rack: [...'aaaaaaa'] });
    const bag = table.view(0).bag;
    table.act(0, { type: 'exchange', tiles: ['a', 'a', 'a'] });
    expect(table.view(0)).toMatchObject({ bag, turn: [1], last: { type: 'exchange', count: 3 } });
    expect(table.view(0).rack).toHaveLength(7);
    table.state.current = 0;
    table.state.bag = table.state.bag.slice(0, 6);
    expect(rejection(() => table.act(0, { type: 'exchange', tiles: [table.state.racks[0][0]] }))).toBe('small_bag');
  });

  test('three rounds without a word end the game and each one loses what is left on the rack', () => {
    const table = start();
    const left = table.state.racks.map(Spanish.rackValue);
    for (let i = 0; i < 6; i += 1) table.act(table.turn()[0], { type: 'pass' });
    expect(table.result()).toMatchObject({ reason: 'blocked', scores: left.map((points) => -points || 0) });
  });

  test('whoever runs out of tiles with an empty bag ends the game and takes the points the others kept', () => {
    const table = start({ rack: [...'pato'] });
    table.state.bag = [];
    table.state.racks[1] = ['z', 'a'];
    play(table, across(7, 7, 'pato'));
    const rest = Spanish.valueOf('z') + Spanish.valueOf('a');
    const { points } = table.view(0).last;
    expect(table.result()).toMatchObject({ winners: [0], reason: 'out', scores: [points + rest, -rest] });
  });

  test('time running out passes, and the last one left wins', () => {
    const table = start({ seats: 3 });
    table.timeout();
    expect(table.view(0).last).toMatchObject({ type: 'pass', seat: 0 });
    table.leave(1);
    expect(table.turn()).toEqual([2]);
    table.leave(2);
    expect(table.result()).toMatchObject({ winners: [0], reason: 'abandon' });
  });
});

test('nobody sees the tiles of the others nor the order of the bag, not even in the events', () => {
  const table = start({ seats: 3 });
  play(table, across(7, 7, 'pato'));
  for (const seat of [null, 1, 2]) {
    const view = table.view(seat);
    expect(view.rack).toEqual(seat === null ? null : table.state.racks[seat]);
    expect(view.bag).toEqual(expect.any(Number));
    expect(JSON.stringify(view)).not.toContain('racks');
  }
  expect(table.events.filter(({ type }) => type === 'drawn').map(({ to }) => to)).toEqual([[0]]);
  expect(types(table)).toEqual(['play', 'draw', 'drawn']);
});

test('no order can break the game, whatever it carries', () => {
  const table = start();
  for (const action of [null, 'play', {}, { type: 'constructor' }, { type: 'play' }, { type: 'play', tiles: [null] }, { type: 'play', tiles: [{ at: -1, letter: 'a' }] }, { type: 'play', tiles: [{ at: 1.5, letter: 'a' }] }, { type: 'play', tiles: [{ at: 112, letter: 'á' }] }, { type: 'exchange' }, { type: 'exchange', tiles: [] }, { type: 'vote', choice: 'yes' }]) expect(rejection(() => table.act(0, action)), JSON.stringify(action)).not.toBeNull();
});
