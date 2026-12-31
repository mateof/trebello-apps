import { expect, test } from '@playwright/test';
import { event, randomFrom, rejection, table, types, withDice } from './reglas-mesa.mjs';

function rolling(dice, { points = 0, aside = [], options, seats = 2, scores = [0, 0], closer = null } = {}) {
  const game = withDice(table('diezmil', { options, seats }), ...dice);
  Object.assign(game.state, { current: 0, points, aside, dice: [], closer });
  scores.forEach((score, seat) => Object.assign(game.state.players[seat], { score, last: closer === seat }));
  if (aside.length) {
    game.state.dice = Array(6 - aside.length).fill(1);
    game.state.picks = [{ dice: [0], points: 0 }];
  }
  return game;
}

const worth = (...dice) => {
  const game = rolling(dice).act(0, { type: 'roll' });
  return game.view(0).legal?.picks.find((pick) => pick.dice.length === dice.length)?.points ?? 0;
};

function randomStep(game, seat, random) {
  const { legal, dice } = game.view(seat);
  if (!dice.length) return { type: 'roll' };
  const pick = random.pick(legal.picks);
  return { type: pick.points >= legal.need && random.int(2) ? 'bank' : 'roll', keep: pick.dice };
}

test.describe('ten thousand rules', () => {
  test('pays ones, fives, equal dice, straights and three pairs', () => {
    expect(worth(1, 2, 3, 4, 5, 6)).toBe(1500);
    expect(worth(2, 2, 3, 3, 6, 6)).toBe(1000);
    expect(worth(2, 2, 2, 2, 3, 3)).toBe(1000);
    expect(worth(1, 1, 1, 1, 5, 5)).toBe(2100);
    expect(worth(1, 1, 1, 1, 1, 1)).toBe(8000);
    expect(worth(4, 4, 4, 4, 5, 1)).toBe(950);
    expect(worth(2, 2, 2, 3, 3, 3)).toBe(500);
  });

  test('only dice that score can be set aside, and at least one of them', () => {
    const game = rolling([1, 5, 2, 3, 4, 4]).act(0, { type: 'roll' });
    expect(game.view(0).legal.picks).toEqual([{ dice: [0], points: 100 }, { dice: [1], points: 50 }, { dice: [0, 1], points: 150 }]);
    expect(rejection(() => game.act(0, { type: 'roll', keep: [0, 2] }))).toBe('no_points');
    expect(rejection(() => game.act(0, { type: 'roll', keep: [] }))).toBe('bad_action');
    expect(rejection(() => game.act(0, { type: 'bank' }))).toBe('bad_action');
  });

  test('keeping goes on with the dice that are left', () => {
    const game = rolling([1, 5, 2, 3, 4, 4, 5, 3, 3, 2, 6]).act(0, { type: 'roll' });
    game.act(0, { type: 'roll', keep: [0] });
    expect(types(game)).toEqual(['aside', 'roll']);
    expect(game.view(1)).toMatchObject({ dice: [5, 3, 3, 2, 6], aside: [1], points: 100, legal: null });
  });

  test('a roll with nothing loses the points of the turn but not the score', () => {
    const game = rolling([1, 5, 2, 3, 4, 4, 2, 3, 3, 4, 6], { scores: [900, 0] }).act(0, { type: 'roll' });
    game.act(0, { type: 'roll', keep: [0] });
    expect(event(game, 'bust')).toEqual({ type: 'bust', seat: 0, dice: [2, 3, 3, 4, 6], lost: 100 });
    expect(game.turn()).toEqual([1]);
    expect(game.view(0).players[0].score).toBe(900);
    expect(game.view(0)).toMatchObject({ dice: [], points: 0, last: { seat: 0, points: 0, lost: 100 } });
  });

  test('six scoring dice give six new dice in the same turn', () => {
    const game = rolling([1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 6, 6]).act(0, { type: 'roll' });
    game.act(0, { type: 'roll', keep: [0, 1, 2, 3, 4, 5] });
    expect(event(game, 'roll')).toMatchObject({ hot: true, aside: [], dice: [1, 2, 3, 4, 6, 6] });
    expect(game.view(0).points).toBe(1500);
  });

  test('the first points need the minimum of the table', () => {
    const game = rolling([1, 5, 2, 3, 4, 4]).act(0, { type: 'roll' });
    expect(game.view(0).legal.need).toBe(500);
    expect(rejection(() => game.act(0, { type: 'bank', keep: [0, 1] }))).toBe('below_entry');
    const free = rolling([1, 5, 2, 3, 4, 4], { options: { entry: 0 } }).act(0, { type: 'roll' });
    expect(free.act(0, { type: 'bank', keep: [0, 1] }).view(0).players[0].score).toBe(150);
    const inside = rolling([1, 5, 2, 3, 4, 4], { scores: [500, 0] }).act(0, { type: 'roll' });
    expect(inside.act(0, { type: 'bank', keep: [1] }).view(0).players[0].score).toBe(550);
  });

  test('reaching the goal gives everybody else one last turn', () => {
    const game = rolling([1, 5, 2, 3, 4, 4, 1, 1, 1, 1, 2, 3], { seats: 3, scores: [9900, 9000, 200] }).act(0, { type: 'roll' });
    game.act(0, { type: 'bank', keep: [0] });
    expect(types(game)).toEqual(['bank', 'last-round', 'turn']);
    expect(game.view(1).closer).toBe(0);
    game.act(1, { type: 'roll' }).act(1, { type: 'bank', keep: [0, 1, 2, 3] });
    expect(game.turn()).toEqual([2]);
    game.leave(2);
    expect(game.result()).toMatchObject({ winners: [1], reason: 'goal', scores: [10000, 11000, 200] });
  });

  test('running out of time banks what it can and never stops the table', () => {
    const inside = rolling([1, 5, 2, 3, 4, 4], { scores: [500, 0] }).act(0, { type: 'roll' }).timeout(0);
    expect(inside.view(0).players[0].score).toBe(650);
    const outside = rolling([1, 5, 2, 3, 4, 4]).act(0, { type: 'roll' }).timeout(0);
    expect(outside.view(0).players[0].score).toBe(0);
    expect(types(outside)).toContain('pass');
    expect(outside.turn()).toEqual([1]);
    const alone = table('diezmil', { seats: 4 });
    for (let turn = 0; turn < 200 && !alone.result(); turn += 1) alone.timeout();
    expect(alone.view(null).players.some(({ score }) => score > 1000)).toBe(true);
  });

  test('any game ends with the highest score winning', () => {
    for (const seats of [2, 4, 8]) for (const goal of [5000, 10000]) {
      const random = randomFrom(seats * goal);
      const game = table('diezmil', { seats, options: { goal, entry: 0 }, seed: seats }).playOut((now, seat) => now.act(seat, randomStep(now, seat, random)), 20000);
      const { winners, scores } = game.result();
      expect(Math.max(...scores)).toBeGreaterThanOrEqual(goal);
      for (const seat of winners) expect(scores[seat]).toBe(Math.max(...scores));
    }
  });
});
