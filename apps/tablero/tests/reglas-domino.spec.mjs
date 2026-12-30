import { expect, test } from '@playwright/test';
import { anyAction, event, quickTable, randomFrom, rejection, table, types } from './mesa.mjs';

function start(hands, { options, stock = [], line = [], current = 0 } = {}) {
  const game = table('domino', { seats: hands.length, options });
  Object.assign(game.state, { hands, stock, current, starter: current, opening: null, line: line.map((tile) => ({ tile, seat: 0 })), passed: [] });
  return game;
}

const play = (game, tile, side) => game.act(game.turn()[0], { type: 'play', tile, side });

test('the first hand opens with the highest double of the table', () => {
  for (let seed = 0; seed < 30; seed += 1) {
    const game = table('domino', { seats: 4, seed });
    const [seat] = game.turn();
    expect(game.view(seat).legal).toEqual({ plays: [{ tile: [6, 6], sides: ['right'] }], draw: false });
    const other = game.view(seat).hand.find((tile) => tile.join() !== '6,6');
    expect(rejection(() => play(game, other))).toBe('opening_tile');
    expect(event(play(game, [6, 6]), 'place')).toMatchObject({ seat, tile: [6, 6], double: true });
  }
});

test('tiles turn to match the end they are played on', () => {
  const game = start([[[6, 3], [5, 2], [1, 1]], [[4, 3], [0, 0]]], { line: [[3, 5]] });
  expect(game.view(0).legal.plays).toEqual([{ tile: [6, 3], sides: ['left'] }, { tile: [5, 2], sides: ['right'] }]);
  play(game, [3, 6]);
  expect(event(game, 'place')).toEqual({ type: 'place', seat: 0, tile: [6, 3], side: 'left', double: false });
  expect(game.view(0)).toMatchObject({ ends: [6, 5], origin: 1 });
});

test('a tile that fits both ends needs a side', () => {
  const game = start([[[5, 3], [1, 1]], [[4, 3], [0, 0]]], { line: [[3, 5]] });
  expect(rejection(() => play(game, [5, 3]))).toBe('side_required');
  expect(rejection(() => play(game, [1, 1]))).toBe('no_match');
  expect(rejection(() => play(game, [6, 6]))).toBe('not_your_tile');
  expect(play(game, [5, 3], 'left').view(0).ends).toEqual([5, 5]);
});

test('drawing is only for whoever cannot play and passes when the stock is over', () => {
  const game = start([[[1, 1], [2, 1]], [[4, 3], [0, 0]]], { line: [[3, 5]], stock: [[2, 2]] });
  expect(game.view(0).legal).toEqual({ plays: [], draw: true });
  game.act(0, { type: 'draw' });
  expect(game.events).toEqual([
    { type: 'draw', seat: 0, count: 3, stock: 0 },
    { type: 'drawn', seat: 0, tile: [2, 2], to: [0] },
    { type: 'pass', seat: 0, reason: 'no_move' },
  ]);
  expect(rejection(() => game.act(1, { type: 'draw' }))).toBe('must_play');
});

test('going out takes the points of the rivals and the match waits for everybody', () => {
  const game = play(start([[[5, 3]], [[4, 3], [0, 0]], [[6, 6]]], { line: [[3, 5]] }), [5, 3], 'left');
  expect(event(game, 'round')).toMatchObject({ reason: 'domino', winners: [0], gained: 19 });
  expect(game.view(1)).toMatchObject({ phase: 'summary', turn: [0, 1, 2], summary: { score: [19, 0, 0], pips: [0, 7, 12] } });
  expect(game.rules.timer(game.state, game.context(null))).toBe(20000);
  game.act(1, { type: 'continue' }).timeout(0).act(2, { type: 'continue' });
  expect(game.view(null)).toMatchObject({ round: 2, phase: 'play', turn: [1] });
});

test('a blocked hand goes to the lowest count and a tie scores nothing', () => {
  const alone = play(start([[[5, 3], [1, 0]], [[4, 4]]], { line: [[3, 1]], options: { draw: false } }), [5, 3]);
  expect(types(alone)).toEqual(['place', 'pass']);
  expect(alone.turn()).toEqual([0]);
  const closed = start([[[5, 3], [2, 0]], [[4, 4]]], { line: [[3, 1]], options: { draw: false } });
  play(closed, [5, 3]);
  expect(types(closed)).toEqual(['place', 'pass', 'pass', 'block', 'round', 'score']);
  expect(event(closed, 'round')).toMatchObject({ reason: 'block', winners: [0], gained: 8 });
  const tie = play(start([[[5, 3], [2, 0]], [[2, 0]]], { line: [[3, 1]], options: { draw: false } }), [5, 3]);
  expect(event(tie, 'round')).toMatchObject({ winners: [], gained: 0 });
});

test('pairs add up their hands when blocked and score together', () => {
  const game = start([[[5, 3], [2, 0]], [[4, 4]], [[2, 2]], [[0, 0]]], { line: [[3, 1]], options: { points: 0 } });
  play(game, [5, 3]);
  expect(game.result()).toEqual({ winners: [0, 2], draw: false, scores: [8, 0, 8, 0], reason: 'block' });
  expect(start([[[5, 3]], [[4, 4]], [[2, 2]], [[0, 0]]], { line: [[3, 1]], options: { points: 0 } }).act(0, { type: 'play', tile: [5, 3] }).result()).toMatchObject({ winners: [0, 2], scores: [8, 0, 8, 0], reason: 'domino' });
});

test('reaching the target ends the match', () => {
  const game = start([[[5, 3]], [[6, 6]]], { line: [[3, 1]] });
  game.state.score = [90, 99];
  expect(play(game, [5, 3]).result()).toEqual({ winners: [0], draw: false, scores: [102, 99], reason: 'points' });
});

test('the hand goes on without whoever leaves and their tiles return to the stock', () => {
  const game = table('domino', { seats: 3 });
  const [seat] = game.turn();
  game.leave(seat);
  expect(game.turn()).toEqual([(seat + 1) % 3]);
  expect(game.view(null).stock).toBe(14);
  expect(game.leave((seat + 1) % 3).result()).toMatchObject({ winners: [(seat + 2) % 3], reason: 'abandon' });
  const pairs = table('domino', { seats: 4 }).leave(1);
  expect(pairs.result()).toBe(null);
  expect(pairs.leave(3).result()).toMatchObject({ winners: [0, 2] });
});

test('hidden tiles never change what the rivals or the public see', () => {
  for (let seed = 0; seed < 60; seed += 1) {
    const seats = 2 + (seed % 3);
    const random = randomFrom(seed);
    const game = quickTable('domino', { seats, seed });
    for (let turn = 0; turn < 50 && !game.result(); turn += 1) {
      if (game.state.phase === 'play') for (const viewer of [null, ...Array(seats).keys()]) {
        const swapped = JSON.parse(JSON.stringify(game.state));
        const hidden = swapped.hands.flatMap((hand, seat) => (seat === viewer ? [] : hand)).concat(swapped.stock);
        const mixed = random.shuffle(hidden);
        swapped.hands = swapped.hands.map((hand, seat) => (seat === viewer ? hand : mixed.splice(0, hand.length)));
        swapped.stock = mixed;
        if (!game.turn().includes(viewer)) swapped.opening = null;
        if (JSON.stringify(game.rules.view(swapped, viewer, game.context(viewer))) !== JSON.stringify(game.view(viewer))) throw new Error(`seed ${seed}: seat ${viewer} can tell hidden tiles apart`);
      }
      const [seat] = game.turn();
      game.act(seat, anyAction(game, 'domino', seat, random));
      for (const item of game.events) {
        const secret = item.type === 'drawn' ? item.to?.join() !== String(item.seat) : !['place', 'round'].includes(item.type) && /tile|hand/.test(JSON.stringify(item));
        if (secret) throw new Error(`leaking event ${JSON.stringify(item)}`);
      }
    }
  }
});
