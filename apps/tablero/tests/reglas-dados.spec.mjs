import { expect, test } from '@playwright/test';
import { engine, event, rejection, table, types, withDice } from './mesa.mjs';

const roll = (game) => game.act(game.turn()[0], { type: 'roll' });

test.describe('parchis', () => {
  function start(pieces, { seats = 2, options, current = 0 } = {}) {
    const game = table('parchis', { seats, options });
    Object.assign(game.state, { current, phase: 'roll' });
    if (pieces) game.state.pieces = pieces;
    return game;
  }
  const HOME = [-1, -1, -1, -1];
  const move = (game, piece, value) => game.act(game.turn()[0], { type: 'move', piece, value });
  const legal = (game) => game.view(game.turn()[0]).legal.moves;

  test('the colours face each other with two players and the squares match the Spanish board', () => {
    expect(table('parchis').view(null).players.map((player) => player.color)).toEqual(['yellow', 'red']);
    const game = start([[0, 63, 64, 71], [0, 63, 64, 71]]);
    expect(game.view(null).players.map((player) => player.pieces)).toEqual([[5, 68, 69, 76], [39, 34, 69, 76]]);
  });

  test('only a five leaves home and it is mandatory', () => {
    const none = roll(withDice(start(), 4));
    expect(types(none)).toEqual(['roll', 'pass', 'turn']);
    expect(none.turn()).toEqual([1]);
    const five = roll(withDice(start([[10, -1, -1, -1], HOME]), 5));
    expect(legal(five)).toHaveLength(1);
    expect(legal(five)[0]).toMatchObject({ piece: 1, from: 0, to: 5, exit: true });
    expect(event(move(five, 1), 'enter')).toMatchObject({ dest: 5, path: [5] });
  });

  test('leaving home on a crowded exit takes the last rival to arrive, but not from a shared one', () => {
    const crowded = start([HOME, [34, 34, -1, -1]]);
    crowded.state.arrivals[1] = [2, 1, 0, 0];
    move(roll(withDice(crowded, 5)), 0);
    expect(event(crowded, 'capture')).toMatchObject({ owner: 1, piece: 0, at: 5, bonus: 20 });
    expect(legal(crowded)).toMatchObject([{ piece: 0, from: 5, to: 25, value: 20, kind: 'bonus' }]);
    expect(crowded.view(null).players[1].pieces).toEqual([0, 5, 0, 0]);
    expect(event(move(roll(withDice(start([HOME, [34, -1, -1, -1]]), 5)), 0), 'capture')).toBe(undefined);
    expect(types(roll(withDice(start([[0, 0, -1, -1], HOME]), 5)))).not.toContain('pass');
    expect(legal(roll(withDice(start([[0, 0, -1, -1], HOME]), 5)))[0].exit).toBe(false);
  });

  test('capturing counts twenty and reaching home counts ten', () => {
    const game = start([[1, 30, -1, -1], [38, -1, -1, -1]]);
    roll(withDice(game, 3));
    move(game, 0);
    expect(event(game, 'capture')).toMatchObject({ owner: 1, piece: 0, at: 9 });
    expect(game.turn()).toEqual([0]);
    expect(legal(game).map((item) => [item.piece, item.value, item.kind])).toEqual([[0, 20, 'bonus'], [1, 20, 'bonus']]);
    move(game, 1);
    expect(game.turn()).toEqual([1]);
    const home = start([[68, 10, -1, -1], HOME]);
    move(roll(withDice(home, 3)), 0);
    expect(event(home, 'home')).toMatchObject({ piece: 0, bonus: 10 });
    expect(legal(home).map((item) => [item.piece, item.value])).toEqual([[1, 10]]);
  });

  test('safe squares protect and barriers stop everybody', () => {
    const safe = roll(withDice(start([[3, -1, -1, -1], [41, -1, -1, -1]]), 4));
    expect(legal(safe)[0]).toMatchObject({ to: 12, hit: null });
    expect(move(safe, 0).view(null).players[1].pieces[0]).toBe(12);
    const wall = start([[1, -1, -1, -1], [38, 38, -1, -1]]);
    expect(wall.view(null).barriers).toEqual([9]);
    expect(types(roll(withDice(wall, 4)))).toContain('pass');
    expect(types(roll(withDice(start([[1, 4, 4, -1], HOME]), 4)))).not.toContain('pass');
    expect(legal(roll(withDice(start([[1, 4, 4, -1], HOME]), 4))).map((item) => item.piece)).toEqual([1, 2]);
  });

  test('a six repeats, counts seven with nothing at home, opens the barrier and the third one goes home', () => {
    const six = roll(withDice(start([[1, 4, 4, 20], HOME]), 6));
    expect(legal(six).map((item) => [item.piece, item.value])).toEqual([[1, 7], [2, 7]]);
    move(six, 1);
    expect(types(six)).toContain('roll-again');
    expect(six.turn()).toEqual([0]);
    const third = withDice(start([[1, -1, -1, -1], HOME]), 6, 6, 6);
    move(roll(third), 0);
    move(roll(third), 0);
    roll(third);
    expect(event(third, 'penalty')).toMatchObject({ owner: 0, piece: 0, from: 18, dest: 0 });
    expect(third.view(null)).toMatchObject({ turn: [1], players: [{ pieces: [0, 0, 0, 0] }, {}] });
    const saved = withDice(start([[52, -1, -1, -1], HOME]), 6, 6, 6);
    move(roll(saved), 0);
    move(roll(saved), 0);
    expect(event(roll(saved), 'penalty')).toMatchObject({ piece: null });
  });

  test('home needs the exact count and the fourth piece wins', () => {
    expect(types(roll(withDice(start([[71, 71, 71, 69], HOME]), 3)))).toContain('pass');
    const game = move(roll(withDice(start([[71, 71, 71, 69], HOME]), 2)), 3);
    expect(game.result()).toEqual({ winners: [0], draw: false, scores: [4, 0], reason: 'all_home' });
  });

  test('with two dice each one is played apart and they may add up to five', () => {
    const options = { dice: 2 };
    const sum = roll(withDice(start(null, { options }), 2, 3));
    expect(legal(sum)).toMatchObject([{ piece: 0, value: 5, kind: 'sum' }]);
    expect(move(sum, 0).turn()).toEqual([1]);
    const apart = roll(withDice(start([[1, -1, -1, -1], HOME], { options }), 1, 3));
    expect(rejection(() => move(apart, 0))).toBe('value_required');
    expect(move(apart, 0, 3).turn()).toEqual([0]);
    expect(legal(apart)).toMatchObject([{ piece: 0, value: 1 }]);
  });

  test('partners never capture each other, block together and play for the one still running', () => {
    const options = { teams: true };
    const DONE = [71, 71, 71, 71];
    const together = roll(withDice(start([[1, -1, -1, -1], HOME, [38, -1, -1, -1], HOME], { seats: 4, options }), 3));
    move(together, 0);
    expect(event(together, 'capture')).toBe(undefined);
    expect(together.view(null).barriers).toEqual([9]);
    const helping = roll(withDice(start([DONE, HOME, [71, 71, 71, 69], HOME], { seats: 4, options }), 2));
    expect(legal(helping)).toMatchObject([{ owner: 2, piece: 3 }]);
    expect(move(helping, 3).result()).toMatchObject({ winners: [0, 2], scores: [4, 0, 4, 0] });
  });

  test('the game goes on without whoever leaves and ends when one side remains', () => {
    const game = start(null, { seats: 3, current: 1 });
    game.leave(1);
    expect(game.turn()).toEqual([2]);
    expect(roll(withDice(game, 1)).turn()).toEqual([0]);
    expect(game.leave(0).result()).toMatchObject({ winners: [2], reason: 'abandon' });
    const teams = start(null, { seats: 4, options: { teams: true } }).leave(2);
    expect(teams.result()).toBe(null);
    expect(teams.leave(1).leave(3).result()).toMatchObject({ winners: [0] });
  });
});

test.describe('oca', () => {
  function start(positions, { seats = positions.length, options } = {}) {
    const game = table('oca', { seats, options });
    game.state.current = 0;
    positions.forEach((at, seat) => { game.state.players[seat].at = at; });
    return game;
  }
  const one = (at, dice, options) => roll(withDice(start([at, 0], { options }), dice));

  test('goose, bridge and dice jump and roll again', () => {
    for (const [at, dice, dest, kind] of [[1, 4, 9, 'goose'], [2, 4, 12, 'bridge'], [10, 2, 6, 'bridge'], [24, 2, 53, 'dice'], [52, 1, 26, 'dice']]) {
      const game = one(at, dice);
      expect(event(game, 'jump')).toMatchObject({ kind, from: at + dice, dest });
      expect(game.turn()).toEqual([0]);
      expect(types(game)).toContain('roll-again');
    }
  });

  test('maze and death send back without another roll', () => {
    expect(one(40, 2).view(null)).toMatchObject({ turn: [1], players: [{ at: 30 }, {}] });
    expect(one(55, 3).view(null)).toMatchObject({ turn: [1], players: [{ at: 1 }, {}] });
  });

  test('inn and jail lose turns, which are announced when they pass', () => {
    const inn = withDice(start([18, 0]), 1, 2, 1);
    roll(inn);
    expect(event(inn, 'skip')).toEqual({ type: 'skip', seat: 0, turns: 1, reason: 'inn' });
    roll(inn);
    expect(event(inn, 'pass')).toEqual({ type: 'pass', seat: 0, reason: 'skip', left: 0 });
    expect(inn.turn()).toEqual([1]);
    expect(roll(inn).turn()).toEqual([0]);
    expect(one(55, 1).view(null).players[0].skip).toBe(2);
    expect(one(55, 1, { jail: 3 }).view(null).players[0].skip).toBe(3);
  });

  test('the well frees whoever is inside when another player goes past', () => {
    const game = withDice(start([30, 28], { options: { well: 'rescue' } }), 1, 1, 4);
    roll(game);
    expect(game.view(null).players[0].trapped).toBe(true);
    roll(game);
    expect(game.turn()).toEqual([1]);
    roll(game);
    expect(event(game, 'rescue')).toEqual({ type: 'rescue', seat: 0, by: 1 });
    expect(one(30, 1).view(null).players[0].skip).toBe(2);
  });

  test('flying over the well also frees whoever is inside', () => {
    for (const [from, dice, dest] of [[26, 1, 32], [25, 1, 53]]) {
      const game = withDice(start([30, from], { options: { well: 'rescue' } }), 1, dice);
      roll(roll(game));
      expect(game.view(null).players[1].at).toBe(dest);
      expect(event(game, 'rescue')).toEqual({ type: 'rescue', seat: 0, by: 1 });
    }
  });

  test('the goal needs the exact roll and bounces', () => {
    const bounced = one(61, 5);
    expect(event(bounced, 'move')).toMatchObject({ path: [62, 63, 62, 61, 60], dest: 60, bounce: true });
    expect(one(61, 2).result()).toMatchObject({ winners: [0], reason: 'goal', scores: [63, 0] });
    expect(one(58, 1).result()).toMatchObject({ winners: [0] });
  });

  test('whoever leaves is skipped and the last one wins', () => {
    const game = start([10, 20, 30]).leave(0);
    expect(game.turn()).toEqual([1]);
    expect(game.leave(2).result()).toMatchObject({ winners: [1], reason: 'abandon' });
  });
});

test.describe('backgammon', () => {
  const { legalSteps } = engine('backgammon', 'Backgammon');
  const men = (spots) => Array.from({ length: 26 }, (_, pip) => spots[pip] ?? 0);
  const steps = (mine, theirs, dice) => legalSteps(men(mine), men(theirs), dice).map((item) => [item.pip, item.dest, item.die]);

  function start(mine, theirs, options, extra) {
    const game = table('backgammon', { options });
    Object.assign(game.state, { men: [men(mine), men(theirs)], current: 0, phase: 'roll', dice: [], moves: [], ...extra });
    return game;
  }

  test('the opening roll is never a double and starts whoever rolled more', () => {
    for (let seed = 0; seed < 50; seed += 1) {
      const game = table('backgammon', { seed });
      const { dice, seat } = event(game, 'roll');
      expect(dice[seat]).toBeGreaterThan(dice[1 - seat]);
      expect(game.view(null)).toMatchObject({ phase: 'move', turn: [seat], pips: [167, 167] });
    }
  });

  test('the board is seen from the numbering of the first seat', () => {
    const { board } = table('backgammon').view(null);
    expect([board[23], board[12], board[7], board[5]]).toEqual([2, 5, 3, 5]);
    expect([board[0], board[11], board[16], board[18]]).toEqual([-2, -5, -3, -5]);
  });

  test('checkers on the bar enter first', () => {
    expect(steps({ 25: 1, 6: 5 }, { 5: 2 }, [5, 3])).toEqual([[25, 22, 3]]);
    expect(steps({ 25: 2, 6: 5 }, {}, [5, 3])).toEqual([[25, 20, 5], [25, 22, 3]]);
    const game = start({ 25: 1, 6: 14 }, { 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2 });
    roll(withDice(game, 3, 4));
    expect(event(game, 'pass')).toEqual({ type: 'pass', seat: 0, reason: 'no_move', dice: [3, 4] });
  });

  test('both dice must be used when possible, or else the higher one', () => {
    expect(steps({ 24: 1, 1: 1 }, { 4: 2, 7: 2 }, [6, 3])).toEqual([]);
    expect(steps({ 24: 1 }, { 10: 2 }, [6, 3])).toEqual([[24, 18, 6]]);
    expect(steps({ 14: 1 }, { 16: 2, 18: 2 }, [2, 5])).toEqual([[14, 12, 2]]);
    expect(steps({ 20: 1, 14: 1 }, { 10: 2, 18: 2 }, [2, 5])).toEqual([[20, 18, 2], [14, 9, 5]]);
  });

  test('doubles are played four times', () => {
    const game = start({ 24: 2, 13: 5 }, {});
    roll(withDice(game, 2, 2));
    for (let i = 0; i < 4; i += 1) {
      expect(game.turn()).toEqual([0]);
      game.act(0, { type: 'move', from: 13, die: 2 });
    }
    expect(game.turn()).toEqual([1]);
    expect(game.view(null).history.at(-1)).toEqual({ seat: 0, dice: [2, 2], moves: '13/11 13/11 13/11 13/11' });
  });

  test('bearing off needs everything home and a higher die takes the farthest checker', () => {
    expect(steps({ 7: 1, 3: 1 }, {}, [3]).map(([pip]) => pip)).toEqual([7]);
    expect(steps({ 4: 1, 2: 1 }, {}, [6])).toEqual([[4, 0, 6]]);
    expect(steps({ 6: 1, 4: 1 }, {}, [5])).toEqual([[6, 1, 5]]);
  });

  test('a hit sends the checker to the bar and the errors tell why a move fails', () => {
    const game = start({ 13: 2, 6: 13 }, { 15: 1, 1: 14 });
    roll(withDice(game, 3, 1));
    expect(rejection(() => game.act(0, { type: 'move', from: 13, die: 5 }))).toBe('die_not_available');
    expect(rejection(() => game.act(0, { type: 'move', from: 20, die: 3 }))).toBe('not_your_piece');
    expect(rejection(() => game.act(0, { type: 'move', from: 'off', die: 3 }))).toBe('bad_action');
    game.act(0, { type: 'move', from: 13, die: 3 });
    expect(event(game, 'capture')).toMatchObject({ owner: 1, at: 10, dest: 'bar' });
    expect(game.view(null).bar).toEqual([0, 1]);
  });

  test('single, gammon and backgammon score one, two and three', () => {
    for (const [theirs, reason, gained] of [[{ 0: 1, 3: 14 }, 'single', 1], [{ 3: 15 }, 'gammon', 2], [{ 3: 14, 22: 1 }, 'backgammon', 3], [{ 3: 14, 25: 1 }, 'backgammon', 3]]) {
      const game = start({ 0: 14, 1: 1 }, theirs, { points: 7 });
      roll(withDice(game, 1, 2));
      game.act(0, { type: 'move', from: 1, die: game.view(0).legal.moves[0].die });
      expect(event(game, 'round')).toMatchObject({ reason, gained, winners: [0] });
      expect(game.view(null)).toMatchObject({ phase: 'summary', turn: [0, 1], score: [gained, 0] });
      expect(game.rules.timer(game.state, game.context(null))).toBe(20000);
      expect(game.act(1, { type: 'continue' }).turn()).toEqual([0]);
      expect(game.timeout(0).view(null)).toMatchObject({ phase: 'move', round: 2, pips: [167, 167] });
    }
  });

  test('the cube changes hands, can be dropped and is off in the Crawford game', () => {
    const options = { cube: true, points: 5 };
    const game = start({ 24: 2, 13: 13 }, { 24: 2, 13: 13 }, options).act(0, { type: 'double' });
    expect(game.view(1)).toMatchObject({ phase: 'double', turn: [1], legal: { take: true, drop: true } });
    game.act(1, { type: 'take' });
    expect(game.view(0)).toMatchObject({ turn: [0], cube: { value: 2, owner: 1 }, legal: { roll: true, double: false } });
    expect(rejection(() => game.act(0, { type: 'double' }))).toBe('cannot_double');
    const dropped = start({ 13: 15 }, { 13: 15 }, options).act(0, { type: 'double' }).act(1, { type: 'drop' });
    expect(dropped.view(null).score).toEqual([1, 0]);
    const crawford = start({ 13: 15 }, { 13: 15 }, options, { score: [3, 0] }).act(0, { type: 'double' }).act(1, { type: 'drop' });
    crawford.act(0, { type: 'continue' }).act(1, { type: 'continue' });
    expect(crawford.view(null).cube.crawford).toBe(true);
    expect(rejection(() => table('backgammon').rules.act({ ...crawford.state, phase: 'roll', current: 1 }, { type: 'double' }, crawford.context(1, true)))).toBe('cannot_double');
    expect(rejection(() => start({ 13: 15 }, { 13: 15 }).act(0, { type: 'double' }))).toBe('cannot_double');
  });

  test('a timeout rolls and moves until the turn passes', () => {
    const game = start({ 24: 2, 13: 5, 8: 3, 6: 5 }, { 24: 2, 13: 5, 8: 3, 6: 5 });
    expect(game.timeout().turn()).toEqual([1]);
    expect(types(game).slice(0, 2)).toEqual(['roll', 'move']);
  });
});

test('parchis: running out of time still tells the dice that were rolled', () => {
  for (const dice of [1, 2]) {
    for (let seed = 1; seed <= 40; seed += 1) {
      const game = table('parchis', { seats: 2, seed, options: { dice } });
      const [seat] = game.turn();
      game.timeout(seat);
      const rolls = game.events.filter(({ type }) => type === 'roll');
      expect(rolls.length).toBeGreaterThan(0);
      for (const roll of rolls) expect(roll.dice).toHaveLength(dice);
    }
  }
});
