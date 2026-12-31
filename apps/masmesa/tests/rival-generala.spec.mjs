import { expect, test } from '@playwright/test';
import { lab, wholeGames } from './rivales-mesa.mjs';

function facing(dice, { rolls = 1, boxes = {}, options = {}, level = 'hard' } = {}) {
  const bench = lab('generala');
  const game = bench.start(options);
  const seat = game.state.current;
  game.act({ type: 'roll', keep: [] });
  Object.assign(game.state, { dice, rolls });
  Object.assign(game.state.players[seat].boxes, boxes);
  const { action } = game.ask(level);
  return action.type === 'roll' ? { type: 'roll', kept: action.keep.map((at) => dice[at]).sort() } : action;
}

const FULL_CARD = { n1: 1, n2: 6, n3: 9, n4: 12, n5: 15, n6: 18, straight: 20, full: 30 };

test.describe('computer player of generala', () => {
  test('plays whole games with legal moves on every table', () => {
    wholeGames('generala', [[{}, 2], [{ table: 'extended' }, 3], [{ served: 'win' }, 2], [{ served: 'none', table: 'extended' }, 2]]);
  });

  test('keeps four of a kind and rolls the odd die for generala', () => {
    expect(facing([6, 6, 6, 6, 2], { boxes: { poker: 40 } })).toEqual({ type: 'roll', kept: [6, 6, 6, 6] });
  });

  test('scores a served generala and a served straight at once', () => {
    expect(facing([4, 4, 4, 4, 4])).toEqual({ type: 'score', box: 'generala' });
    expect(facing([2, 3, 4, 5, 6])).toEqual({ type: 'score', box: 'straight' });
    expect(facing([4, 4, 4, 4, 4], { options: { served: 'win' }, level: 'easy' })).toEqual({ type: 'score', box: 'generala' });
  });

  test('keeps the pair that leads to the only box left', () => {
    expect(facing([3, 3, 1, 5, 6], { boxes: { ...FULL_CARD, generala: 50, double: 100 } })).toEqual({ type: 'roll', kept: [3, 3] });
  });

  test('gives up the double generala first when nothing fits, because it needs a generala before', () => {
    expect(facing([2, 3, 4, 6, 6], { rolls: 3, boxes: { n2: 6, n3: 9, n4: 12, n6: 18, straight: 20 } })).toEqual({ type: 'score', box: 'double' });
  });

  test('its expected value matches the exact odds of rolling one number', () => {
    const bench = lab('generala');
    const plan = bench.bot.planner({ options: { table: 'classic', served: 'none' }, tune: { exact: { classic: 1, extended: 1 }, thrifty: true } });
    const single = (rolls) => 1 - (5 / 6) ** rolls;
    expect(plan.worth({ open: ['n4'], upper: 0, first: false })).toBeCloseTo(5 * single(3) * 4, 6);
  });
});
