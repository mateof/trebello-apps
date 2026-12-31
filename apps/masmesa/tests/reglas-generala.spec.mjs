import { expect, test } from '@playwright/test';
import { event, randomFrom, rejection, table, types, withDice } from './reglas-mesa.mjs';

const CLASSIC = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'straight', 'full', 'poker', 'generala', 'double'];

function rolled(dice, { boxes = {}, rolls = 2, options, seats = 2 } = {}) {
  const game = table('generala', { options, seats });
  Object.assign(game.state, { current: 0, dice, rolls, served: rolls === 1, kept: [] });
  Object.assign(game.state.players[0].boxes, boxes);
  return game;
}

const offered = (...args) => rolled(...args).view(0).legal.score;

function randomStep(game, seat, random) {
  const { legal } = game.view(seat);
  if (legal.score && (!legal.roll || random.int(3) === 0)) return { type: 'score', box: random.pick(Object.keys(legal.score)) };
  return { type: 'roll', keep: [0, 1, 2, 3, 4].filter(() => random.int(2)).slice(0, 4) };
}

test.describe('generala rules', () => {
  test('rolls three times at most and keeps the dice that were set aside', () => {
    const game = withDice(table('generala'), 1, 2, 3, 4, 6, 6, 6, 5, 5);
    const [seat] = game.turn();
    expect(rejection(() => game.act(seat, { type: 'score', box: 'n1' }))).toBe('wrong_phase');
    game.act(seat, { type: 'roll' });
    expect(game.view(seat)).toMatchObject({ dice: [1, 2, 3, 4, 6], rolls: 1, kept: [] });
    game.act(seat, { type: 'roll', keep: [4, 0, 2] });
    expect(event(game, 'roll')).toMatchObject({ dice: [1, 6, 3, 6, 6], kept: [0, 2, 4], n: 2 });
    game.act(seat, { type: 'roll', keep: [1, 3, 4] });
    expect(game.view(seat).dice).toEqual([5, 6, 5, 6, 6]);
    expect(rejection(() => game.act(seat, { type: 'roll', keep: [] }))).toBe('no_rolls');
    for (const keep of [[0, 0], [5], ['1'], [0, 1, 2, 3, 4]]) expect(rejection(() => rolled([1, 2, 3, 4, 5]).act(0, { type: 'roll', keep }))).toBe('bad_action');
  });

  test('pays numbers by their sum and hands by their fixed points', () => {
    expect(offered([3, 3, 3, 5, 5])).toEqual({ n1: 0, n2: 0, n3: 9, n4: 0, n5: 10, n6: 0, straight: 0, full: 30, poker: 0, generala: 0, double: 0 });
    expect(offered([2, 3, 4, 5, 6]).straight).toBe(20);
    expect(offered([1, 2, 3, 4, 6]).straight).toBe(0);
    expect(offered([4, 4, 4, 4, 1])).toMatchObject({ poker: 40, full: 0, generala: 0 });
    expect(offered([4, 4, 4, 4, 4])).toMatchObject({ poker: 40, full: 30, generala: 50, double: 0 });
  });

  test('the double generala needs a first one that was not crossed out', () => {
    expect(offered([6, 6, 6, 6, 6], { boxes: { generala: 50 } }).double).toBe(100);
    expect(offered([6, 6, 6, 6, 6], { boxes: { generala: 0 } }).double).toBe(0);
  });

  test('a hand on the first roll is worth five more unless the table says no', () => {
    expect(offered([1, 2, 3, 4, 5], { rolls: 1 }).straight).toBe(25);
    expect(offered([1, 2, 3, 4, 5], { rolls: 1, options: { served: 'none' } }).straight).toBe(20);
    expect(offered([5, 5, 5, 5, 5], { rolls: 1 })).toMatchObject({ n5: 25, generala: 55, poker: 45 });
  });

  test('a generala on the first roll wins at once when the table plays it so', () => {
    const game = rolled([5, 5, 5, 5, 5], { rolls: 1, options: { served: 'win' } });
    expect(game.act(0, { type: 'score', box: 'generala' }).result()).toMatchObject({ winners: [0], reason: 'served' });
    expect(rolled([5, 5, 5, 5, 5], { rolls: 1 }).act(0, { type: 'score', box: 'generala' }).result()).toBeNull();
  });

  test('the wide table adds the three of a kind, two straights, the free sum and the bonus', () => {
    const options = { table: 'extended' };
    expect(offered([2, 3, 4, 5, 5], { options })).toMatchObject({ short: 20, long: 0, chance: 19, trio: 0 });
    expect(offered([2, 3, 4, 5, 6], { options })).toMatchObject({ short: 20, long: 40 });
    expect(offered([6, 6, 6, 1, 2], { options }).trio).toBe(21);
    const game = rolled([6, 6, 6, 1, 2], { options, boxes: { n5: 25, n4: 20 } });
    game.act(0, { type: 'score', box: 'n6' });
    expect(types(game)).toEqual(['score', 'bonus', 'turn']);
    expect(game.view(1).players[0]).toMatchObject({ upper: 63, bonus: 35, total: 98 });
  });

  test('a box is used once and the turn moves on', () => {
    const game = rolled([1, 1, 2, 3, 4]);
    game.act(0, { type: 'score', box: 'n1' });
    expect(game.turn()).toEqual([1]);
    expect(game.view(1)).toMatchObject({ dice: [], rolls: 0, last: { seat: 0, box: 'n1', points: 2 } });
    expect(rejection(() => rolled([1, 1, 2, 3, 4], { boxes: { n1: 2 } }).act(0, { type: 'score', box: 'n1' }))).toBe('box_taken');
    expect(rejection(() => rolled([1, 1, 2, 3, 4]).act(0, { type: 'score', box: 'chance' }))).toBe('bad_action');
  });

  test('running out of time writes the best box and never stops the table', () => {
    const game = table('generala', { seats: 3 });
    for (let turn = 0; turn < 33; turn += 1) game.timeout();
    expect(game.result()).not.toBeNull();
    expect(rolled([4, 4, 4, 4, 1]).timeout(0).view(0).players[0].boxes.poker).toBe(40);
  });

  test('whoever leaves loses the turn, and the last one left wins', () => {
    const game = rolled([1, 2, 3, 4, 5], { seats: 3 });
    game.leave(0);
    expect(game.turn()).toEqual([1]);
    game.leave(2);
    expect(game.result()).toMatchObject({ winners: [1], reason: 'abandon' });
  });

  test('any game ends with every box filled and the highest total winning', () => {
    for (const options of [{}, { table: 'extended', served: 'none' }]) for (const seats of [2, 3, 6]) {
      const random = randomFrom(seats);
      const game = table('generala', { seats, options, seed: seats }).playOut((now, seat) => now.act(seat, randomStep(now, seat, random)));
      const { players, boxes } = game.view(null);
      expect(boxes).toHaveLength(options.table ? 14 : CLASSIC.length);
      const totals = players.map(({ total }) => total);
      expect(players.every((player) => Object.values(player.boxes).every(Number.isInteger))).toBe(true);
      const { winners, scores } = game.result();
      expect(scores).toEqual(totals);
      for (const seat of winners) expect(totals[seat]).toBe(Math.max(...totals));
    }
  });
});
