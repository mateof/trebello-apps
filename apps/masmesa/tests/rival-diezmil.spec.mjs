import { expect, test } from '@playwright/test';
import { lab, wholeGames } from './rivales-mesa.mjs';

function facing(dice, { aside = [], points = 0, mine = 3000, theirs = 3000, closer = null, options = {}, level = 'hard' } = {}) {
  const game = lab('diezmil').start(options);
  const { state } = game;
  const seat = state.current;
  let rolled = false;
  const draws = [...dice];
  game.lab.luck = { ...game.lab.luck, dice: () => (rolled = true) && (draws.shift() ?? 2) };
  Object.assign(state.players[seat], { score: mine });
  Object.assign(state.players[1 - seat], { score: theirs });
  game.act({ type: 'roll' });
  expect(rolled).toBe(true);
  Object.assign(game.state, { aside, points, closer: closer === 'rival' ? 1 - seat : null });
  if (closer) game.state.players[1 - seat].last = true;
  const { action } = game.ask(level);
  return { ...action, kept: action.keep?.map((at) => game.state.dice[at]).sort() };
}

test.describe('computer player of ten thousand', () => {
  test('plays whole games with legal moves on every table', () => {
    wholeGames('diezmil', [[{}, 2], [{ goal: 5000, entry: 0 }, 4], [{ goal: 5000, entry: 1000 }, 8]]);
  });

  test('banks a good turn when only one die would be left', () => {
    expect(facing([1, 5, 3, 3, 3, 4])).toMatchObject({ type: 'bank', kept: [1, 3, 3, 3, 5] });
  });

  test('takes six fresh dice when every die scores and little is at stake', () => {
    expect(facing([1, 1, 5, 5, 2, 2]).type).toBe('roll');
  });

  test('rolls on with five dice after a lone one', () => {
    expect(facing([1, 2, 3, 3, 4, 6])).toMatchObject({ type: 'roll', kept: [1] });
  });

  test('never stops short of the leader in the last round', () => {
    expect(facing([1, 5, 3, 3, 3, 4], { mine: 4000, theirs: 10000, closer: 'rival' }).type).toBe('roll');
  });

  test('stops the moment it is ahead in the last round', () => {
    expect(facing([1, 2, 3, 3, 4, 6], { mine: 9950, theirs: 10000, closer: 'rival' })).toMatchObject({ type: 'bank' });
  });
});
