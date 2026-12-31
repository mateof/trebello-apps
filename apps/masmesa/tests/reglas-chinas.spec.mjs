import { expect, test } from '@playwright/test';
import { runInContext } from 'node:vm';
import { BotLab } from '../../../tests/harness/bots.mjs';
import { eventOf, randomFrom, rejection, rulesOf, tableOf } from './mesa-dedo.mjs';

const RULES = rulesOf('chinas');
const { CELLS, plan } = runInContext('Estrella', new BotLab('masmesa', 'chinas').context);
const at = (q, r) => CELLS.findIndex(([column, row]) => column === q && row === r);
const count = (board, seat) => [...board].filter((owner) => owner === String(seat)).length;

function boardWith(pieces) {
  const board = Array(CELLS.length).fill('.');
  pieces.forEach((cells, seat) => {
    for (const cell of cells) board[cell] = String(seat);
  });
  return board.join('');
}

function tableWith(pieces, { state = {}, ...setup } = {}) {
  const game = tableOf(RULES, { seats: pieces.length, ...setup });
  Object.assign(game.state, { board: boardWith(pieces), current: 0, ...state });
  return game;
}

const move = (game, from, to, seat = 0) => game.act(seat, { type: 'move', from, to });
const reachable = (game, from) => game.view(0).legal.moves.filter((item) => item.from === from).map(({ to }) => to);
const [ours, theirs] = plan(2, 10);

test('each person starts with ten pieces in their point of a board with 121 holes', () => {
  for (const seats of [2, 3, 4, 6]) {
    const view = tableOf(RULES, { seats }).view(null);
    expect(view.board).toHaveLength(121);
    expect(view.players.map((_player, seat) => count(view.board, seat))).toEqual(Array(seats).fill(10));
    expect(view.players.every(({ tip, goal }) => goal === (tip + 3) % 6)).toBe(true);
  }
});

test('fifteen pieces exist only for two players', () => {
  expect(count(tableOf(RULES, { options: { pieces: 15 } }).view(0).board, 1)).toBe(15);
  expect(tableOf(RULES, { seats: 3, options: { pieces: 15 } }).options.pieces).toBe(10);
  expect(tableOf(RULES, { options: { pieces: 12 } }).options.pieces).toBe(10);
});

test('a piece steps to a free neighbour or chains jumps, and the whole route is told', () => {
  const start = at(0, 0);
  const game = tableWith([[start, at(1, 0)], [at(2, -1)]]);
  expect(reachable(game, start).sort((one, other) => one - other)).toEqual([at(-1, 0), at(0, -1), at(0, 1), at(1, -1), at(-1, 1), at(2, 0), at(2, -2)].sort((one, other) => one - other));
  move(game, start, at(2, -2));
  expect(eventOf(game, 'move')).toMatchObject({ seat: 0, from: start, dest: at(2, -2), path: [start, at(2, 0), at(2, -2)], swapped: null });
  expect(game.view(1).last).toEqual({ seat: 0, path: [start, at(2, 0), at(2, -2)] });
});

test('a step cannot be followed by a jump and a jump needs a free hole behind', () => {
  const game = tableWith([[at(0, 0), at(2, 0), at(0, 1), at(0, 2)], [at(-4, 4)]]);
  expect(rejection(() => move(game, at(0, 0), at(3, 0)))).toBe('illegal_move');
  expect(rejection(() => move(game, at(0, 0), at(0, 2)))).toBe('illegal_move');
});

test('a piece may jump through the point of someone else but not stop there', () => {
  const [mine] = plan(3, 10);
  const inside = CELLS.findIndex((_cell, i) => !mine.rests[i]);
  expect(inside).toBeGreaterThanOrEqual(0);
  for (let seed = 1; seed <= 6; seed += 1) {
    const random = randomFrom(seed);
    const game = tableOf(RULES, { seats: 3, seed });
    for (let turn = 0; turn < 60 && !game.result(); turn += 1) {
      const [seat] = game.turn();
      const side = plan(3, 10)[seat];
      const { moves } = game.view(seat).legal;
      expect(moves.every(({ to }) => side.rests[to])).toBe(true);
      const { from, to } = random.pick(moves);
      move(game, from, to, seat);
    }
  }
  const game = tableWith([[at(4, 0)], [at(-4, 4)], [at(-4, 0)]]);
  const foreign = [at(5, -1), at(5, 0)].filter((cell) => cell >= 0 && !mine.rests[cell]);
  for (const cell of foreign) expect(rejection(() => move(game, at(4, 0), cell))).toBe('foreign_tip');
  expect(foreign.length).toBeGreaterThan(0);
});

test('a chain of jumps goes in and out of a foreign point', () => {
  const [from, middle, end] = [at(4, -2), at(6, -2), at(4, 0)];
  const [mine] = plan(3, 10);
  expect(mine.rests[middle]).toBe(false);
  const game = tableWith([[from, at(5, -2), at(5, -1)], [at(-4, 4)], [at(-4, 0)]]);
  expect(reachable(game, from)).not.toContain(middle);
  move(game, from, end);
  expect(eventOf(game, 'move').path).toEqual([from, middle, end]);
});

test('a piece that has reached the goal can move inside it but not leave', () => {
  const [edge] = ours.target.filter((cell) => CELLS[cell][1] === -5);
  const game = tableWith([[edge], theirs.target]);
  const targets = reachable(game, edge);
  expect(targets.length).toBeGreaterThan(0);
  expect(targets.every((cell) => ours.target.includes(cell))).toBe(true);
  const [column, row] = CELLS[edge];
  expect(rejection(() => move(game, edge, at(column, row + 1)))).toBe('stay_home');
});

test('whoever keeps pieces at home for thirty moves can no longer block the goal', () => {
  const blocked = ours.target.find((cell) => CELLS[cell][1] === -5);
  const [column, row] = CELLS[blocked];
  const mine = at(column, row + 1);
  const pieces = [[mine], [blocked, at(0, 4)]];
  expect(rejection(() => move(tableWith(pieces, { state: { moved: [40, 29] } }), mine, blocked))).toBe('illegal_move');
  const game = tableWith(pieces, { state: { moved: [40, 30] } });
  expect(game.view(0).legal.moves.find(({ to }) => to === blocked)).toMatchObject({ from: mine, swap: true });
  move(game, mine, blocked);
  expect(game.view(0).board[blocked]).toBe('0');
  expect(game.view(0).board[mine]).toBe('1');
  expect(eventOf(game, 'move').swapped).toBe(1);
});

const almost = (side) => {
  const [entry, ...rest] = [...side.target].sort((one, other) => side.left[other] - side.left[one]);
  const [column, row] = CELLS[entry];
  const outside = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]].map(([q, r]) => at(column + q, row + r)).find((cell) => cell >= 0 && side.rests[cell] && !side.inside.has(cell));
  return { cells: [outside, ...rest], from: outside, to: entry };
};

test('with several players the places follow the order of arrival', () => {
  const sides = plan(3, 10).map(almost);
  const game = tableWith(sides.map(({ cells }) => cells));
  move(game, sides[0].from, sides[0].to);
  expect(game.result()).toBeNull();
  expect(eventOf(game, 'arrive')).toEqual({ type: 'arrive', seat: 0, place: 1 });
  move(game, sides[1].from, sides[1].to, 1);
  expect(game.result()).toEqual({ winners: [0], draw: false, scores: [1, 2, 3], reason: 'arrived' });
});

test('the short race ends with the first arrival and ranks the rest by pieces at home', () => {
  const sides = plan(3, 10).map(almost);
  const game = tableWith([sides[0].cells, plan(3, 10)[1].home, sides[2].cells], { options: { race: 'first' } });
  move(game, sides[0].from, sides[0].to);
  expect(game.result()).toEqual({ winners: [0], draw: false, scores: [1, 3, 2], reason: 'arrived' });
});

test('a game that never ends is closed for whoever has more pieces at home', () => {
  const { cells, from } = almost(ours);
  const game = tableWith([cells, theirs.home], { state: { moved: [149, 150] } });
  const away = reachable(game, from).find((cell) => !ours.inside.has(cell));
  move(game, from, away);
  expect(game.result()).toMatchObject({ winners: [0], scores: [1, 2], reason: 'limit' });
});

test('running out of time moves forward and leaving removes the pieces', () => {
  const game = tableOf(RULES, { seats: 4 });
  const [first] = game.turn();
  game.timeout();
  expect(eventOf(game, 'move').seat).toBe(first);
  const [second] = game.turn();
  game.leave(second);
  expect(count(game.view(null).board, second)).toBe(0);
  expect(game.turn()).toEqual([(second + 1) % 4]);
  game.leave(first);
  game.leave((second + 1) % 4);
  expect(game.result()).toMatchObject({ winners: [(second + 2) % 4], reason: 'abandon' });
});

test('resigning is only for two players', () => {
  const duel = tableOf(RULES);
  const [seat] = duel.turn();
  duel.act(seat, { type: 'resign' });
  expect(duel.result()).toMatchObject({ winners: [1 - seat], reason: 'resign' });
  const crowd = tableOf(RULES, { seats: 3 });
  expect(rejection(() => crowd.act(crowd.turn()[0], { type: 'resign' }))).toBe('unknown_action');
});

test('games played forward finish with every piece still on the board', () => {
  for (const seats of [2, 3, 4, 6]) {
    const game = tableOf(RULES, { seats, seed: seats });
    game.playOut((table) => {
      table.timeout();
      expect([...table.state.board].filter((owner) => owner !== '.')).toHaveLength(seats * 10);
    });
    expect([...game.result().scores].sort()).toEqual(Array.from({ length: seats }, (_nothing, i) => i + 1));
  }
});

const LADDER = { from: at(-1, 5), to: at(1, -5), overs: [at(-1, 4), at(-1, 2), at(-1, 0), at(-1, -2), at(0, -4)] };

test('a swap that puts the last piece of the rival at home makes the rival arrive', () => {
  const spare = ours.target.filter((cell) => cell !== LADDER.to).slice(0, 4);
  const pieces = [[LADDER.from, ...LADDER.overs, ...spare], [LADDER.to, ...theirs.target.filter((cell) => cell !== LADDER.from)]];
  const game = tableWith(pieces, { state: { moved: [40, 40] } });
  move(game, LADDER.from, LADDER.to);
  expect(eventOf(game, 'move').swapped).toBe(1);
  expect(eventOf(game, 'arrive')).toEqual({ type: 'arrive', seat: 1, place: 1 });
  expect(game.events.filter(({ type }) => type === 'home')).toEqual([{ type: 'home', seat: 0, count: 5 }, { type: 'home', seat: 1, count: 10 }]);
  expect(game.result()).toEqual({ winners: [1], draw: false, scores: [2, 1], reason: 'arrived' });
});

test('when a swap takes both home, whoever moved arrives first', () => {
  const sides = plan(4, 10);
  const pieces = [
    [LADDER.from, ...sides[0].target.filter((cell) => cell !== LADDER.to)],
    [...LADDER.overs, at(4, 0)],
    [LADDER.to, ...sides[2].target.filter((cell) => cell !== LADDER.from)],
    [at(-4, 0)],
  ];
  const game = tableWith(pieces, { state: { moved: [40, 0, 40, 0] } });
  move(game, LADDER.from, LADDER.to);
  expect(game.events.filter(({ type }) => type === 'arrive')).toEqual([{ type: 'arrive', seat: 0, place: 1 }, { type: 'arrive', seat: 2, place: 2 }]);
  expect(game.view(null).order).toEqual([0, 2]);
  expect(game.turn()).toEqual([1]);
});
