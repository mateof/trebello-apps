import { expect, test } from '@playwright/test';
import { runInContext } from 'node:vm';
import { BotLab } from '../../../tests/harness/bots.mjs';

const LEVELS = ['easy', 'normal', 'hard'];
const lab = new BotLab('masmesa', 'chinas');
const { CELLS, plan } = runInContext('Estrella', lab.context);
const at = (q, r) => CELLS.findIndex(([column, row]) => column === q && row === r);

function viewOf(pieces, state = {}) {
  const game = lab.start({}, pieces.length);
  const board = Array(CELLS.length).fill('.');
  pieces.forEach((cells, seat) => {
    for (const cell of cells) board[cell] = String(seat);
  });
  Object.assign(game.state, { board: board.join(''), current: 0, ...state });
  return game.view(0);
}

test('every level finishes games of every size by arriving, never by the limit', () => {
  test.setTimeout(180000);
  for (let seed = 1; seed <= 8; seed += 1) {
    lab.reseed(seed);
    const seats = [2, 3, 4, 6][seed % 4];
    const game = lab.start(seed > 6 && seats === 2 ? { pieces: 15 } : {}, seats);
    game.play((seat) => LEVELS[(seat + seed) % 3], ({ answer }) => {
      expect(answer.hard).toBeGreaterThanOrEqual(0);
      expect(answer.hard).toBeLessThanOrEqual(1);
    });
    expect(game.result().reason).toBe('arrived');
  }
});

test('hard takes the longest chain when nothing else matters', () => {
  const view = viewOf([[at(0, 4), at(4, 4)], [at(0, 3), at(0, 1), at(0, -1), at(-4, -1)]]);
  expect(lab.ask(view, { level: 'hard' }).action).toEqual({ type: 'move', from: at(0, 4), to: at(0, -2) });
});

test('it finishes at once when the last piece can enter the goal', () => {
  const [mine, other] = plan(2, 10);
  const entry = mine.target.find((cell) => CELLS[cell][1] === -5);
  const [column, row] = CELLS[entry];
  const from = at(column, row + 1);
  const view = viewOf([[from, ...mine.target.filter((cell) => cell !== entry)], other.target.slice(0, 9)]);
  for (const level of ['normal', 'hard']) expect(lab.ask(view, { level }).action).toEqual({ type: 'move', from, to: entry });
});

test('it swaps with a piece that shuts the goal instead of waiting for it', () => {
  const [mine, other] = plan(2, 10);
  const apex = mine.target.find((cell) => CELLS[cell][1] === -8);
  const waiting = at(-2, -3);
  const view = viewOf([[...mine.target.filter((cell) => cell !== apex), waiting], [apex, ...other.target.slice(0, 9)]], { moved: [60, 60] });
  const { action } = lab.ask(view, { level: 'hard' });
  expect(view.legal.moves.find(({ from, to }) => from === action.from && to === action.to).swap).toBe(true);
});

test('it does not hand the victory to the rival with a swap', () => {
  const [mine, other] = plan(2, 10);
  const [from, to] = [at(-1, 5), at(1, -5)];
  const chain = [at(-1, 4), at(-1, 2), at(-1, 0), at(-1, -2), at(0, -4)];
  const view = viewOf([[from, ...chain, ...mine.target.filter((cell) => cell !== to).slice(0, 4)], [to, ...other.target.filter((cell) => cell !== from)]], { moved: [40, 40] });
  expect(view.legal.moves.some((move) => move.from === from && move.to === to && move.swap)).toBe(true);
  for (const level of ['easy', 'normal', 'hard']) for (let seed = 1; seed <= 8; seed += 1) {
    lab.reseed(seed);
    expect(lab.ask(view, { level }).action, `${level} ${seed}`).not.toEqual({ type: 'move', from, to });
  }
});
