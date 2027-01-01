import { expect, test } from '@playwright/test';
import { act, code, counts, expectNothingHidden, play, RULES, set, typed } from './mesa-una.mjs';

const SPARE = ['y1a', 'y2a', 'y3a'];
const OTHER = ['g1a', 'g2a', 'g3a'];
const THIRD = ['b1a', 'b2a', 'b3a'];
const JUMP = { jump: true };
const CATCH = { call: 'catch' };
const jump = (game, seat, card = 'r9b', call = true) => game.act(seat, { type: 'jump', card, call });
const accuse = (game, seat, by) => game.act(by, { type: 'catch', seat });
const nine = (options = JUMP, changes = {}) => play(set([['r9a', ...SPARE], OTHER, ['r9b', ...THIRD], ['y8a', 'y9a', 'b9a']], { options, ...changes }), 'r9a');
const forgetful = (options = CATCH, others = [OTHER, THIRD], changes = {}) => play(set([['r9a', 'g4a'], ...others], { options, ...changes }), 'r9a');
const publicOf = (game, seat) => ({ free: game.outOfTurn(), view: game.view(seat), events: game.events.filter(({ to }) => !to || to.includes(seat)) });

test.describe('jumping in', () => {
  test('whoever holds the identical card plays it without the turn, and the game goes on from there', () => {
    const game = nine();
    expect(game.turn()).toEqual([1]);
    expect(game.outOfTurn()).toEqual([1, 2, 3]);
    expect([0, 1, 2, 3, null].map((seat) => game.view(seat).jump)).toEqual([null, null, ['r9b'], null, null]);
    jump(game, 2);
    expect(typed(game, 'play')[0]).toMatchObject({ seat: 2, cards: ['r9b'], jumped: true });
    expect(game.view(0)).toMatchObject({ turn: [3], top: 'r9b', last: { seat: 2, type: 'play' } });
    expect(counts(game)).toEqual([3, 3, 3, 3]);
    expect(game.outOfTurn()).toEqual([0, 1, 3]);
    expectNothingHidden(game);
  });

  test('another colour, another number, a card of somebody else or a card already played do not jump in', () => {
    const game = nine();
    expect(code(() => jump(game, 3, 'b9a'))).toBe('no_match');
    expect(code(() => jump(game, 2, 'b1a'))).toBe('no_match');
    for (const card of ['r9b', undefined, null, ['r9b']]) expect(code(() => game.act(3, { type: 'jump', card }))).toBe('not_your_card');
    expect(code(() => jump(game, 0))).toBe('not_your_turn');
  });

  test('the chance ends with any turn of whoever has it, on time out and when somebody leaves', () => {
    const ends = [(game) => act(game, 'draw'), (game) => play(game, 'g9a'), (game) => game.timeout(1), (game) => game.leave(3), (game) => game.leave(1)];
    for (const end of ends) {
      const game = play(set([['r9a', ...SPARE], ['g9a', ...OTHER], ['r9b', ...THIRD], ['y8a', 'y9a']], { options: JUMP, stock: ['y6a', 'r6a'] }), 'r9a');
      end(game);
      expect(game.view(2).jump).toBeNull();
      expect(['not_your_turn', 'too_late', 'no_match']).toContain(code(() => jump(game, 2)));
    }
  });

  test('two identical cards at once go in one after the other, in the order they arrive', () => {
    const game = play(set([['r9a', ...SPARE], OTHER, ['r9b', ...THIRD], ['r9c', 'y8a', 'y9a']], { options: JUMP }), 'r9a');
    jump(game, 2);
    jump(game, 3, 'r9c');
    expect(game.view(1)).toMatchObject({ top: 'r9c', turn: [0] });
    expect(counts(game)).toEqual([3, 3, 3, 2]);
  });

  test('only a number opens it, and with the hands rule neither a seven nor a zero', () => {
    for (const [card, extra] of [['rsa'], ['rva'], ['rda'], ['w1', { color: 'b' }], ['f1', { color: 'b' }]]) expect(play(set([[card, ...SPARE], OTHER, THIRD, ['b8a']], { options: JUMP }), card, extra).outOfTurn(), card).toEqual([]);
    for (const card of ['r7a', 'r0a']) {
      const hands = () => [[card, ...SPARE], OTHER, THIRD];
      expect(play(set(hands(), { options: { ...JUMP, hands: true } }), card, { with: 1 }).outOfTurn(), card).toEqual([]);
      expect(play(set(hands(), { options: JUMP }), card).outOfTurn(), card).toEqual([1, 2]);
    }
  });

  test('a debt or a challenge leaves no room to jump in', () => {
    const debt = play(set([['rda', ...SPARE], OTHER, ['rdb', ...THIRD]], { options: { ...JUMP, stack: true } }), 'rda');
    expect(debt.view(1).debt).toBe(2);
    expect(code(() => jump(debt, 2, 'rdb'))).toBe('not_your_turn');
    const challenge = play(set([['f1', ...SPARE], OTHER, ['f2', ...THIRD]], { options: JUMP }), 'f1', { color: 'b' });
    expect(code(() => jump(challenge, 2, 'f2'))).toBe('not_your_turn');
  });

  test('after several alike the top card counts, and whoever jumps in plays just one', () => {
    const game = play(set([['r9a', 'b9a', ...SPARE], OTHER, ['r9b', 'b9b', 'g9b', 'y1b']], { options: { ...JUMP, same: true } }), ['r9a', 'b9a']);
    expect(game.view(2).jump).toEqual(['b9b']);
    expect(code(() => jump(game, 2, 'r9b'))).toBe('no_match');
    expect(counts(jump(game, 2, 'b9b'))).toEqual([3, 3, 3]);
  });

  test('jumping in with the second to last card calls by itself, as the button sends the call', () => {
    for (const call of ['auto', 'catch']) {
      const game = jump(play(set([['r9a', ...SPARE], OTHER, ['r9b', 'b1a']], { options: { ...JUMP, call } }), 'r9a'), 2);
      expect(typed(game, 'play')[0]).toMatchObject({ left: 1, called: true });
      expect(counts(game)).toEqual([3, 3, 1]);
    }
  });

  test('jumping in with the last card wins, or takes a place with the last person ending', () => {
    const start = (options) => play(set([['r9a', ...SPARE], OTHER, ['r9b'], THIRD], { options: { ...JUMP, ...options } }), 'r9a');
    expect(jump(start({}), 2).result()).toMatchObject({ winners: [2], reason: 'empty' });
    const game = jump(start({ final: 'last' }), 2);
    expect(typed(game, 'out')).toEqual([{ type: 'out', seat: 2, place: 1 }]);
    expect(game.turn()).toEqual([3]);
    expect(game.outOfTurn()).toEqual([0, 1, 3]);
  });

  test('with two people still playing there is nobody to jump in', () => {
    expect(play(set([['r9a', ...SPARE], ['r9b', ...OTHER]], { options: JUMP }), 'r9a').outOfTurn()).toEqual([]);
    const game = set([['r9a', ...SPARE], OTHER, ['r9b', ...THIRD]], { options: { ...JUMP, final: 'last' }, place: [null, 1, null] });
    expect(play(game, 'r9a').outOfTurn()).toEqual([]);
  });

  test('without the rule the action does not exist and nobody is let in', () => {
    const game = nine({});
    expect(game.outOfTurn()).toEqual([]);
    expect(game.view(2).jump).toBeNull();
    expect(code(() => jump(game, 2))).toBe('not_your_turn');
    expect(code(() => jump(game, 1))).toBe('unknown_action');
  });
});

test.describe('catching who forgot to call', () => {
  test('anybody can catch them for six seconds, also whoever has the turn, and they draw two', () => {
    for (const by of [1, 2]) {
      const game = forgetful();
      expect(counts(game)).toEqual([1, 3, 3]);
      expect(game.outOfTurn()).toEqual([0, 1, 2]);
      expect(game.view(null).alone).toEqual([{ seat: 0, until: game.now + 5000, called: false }]);
      const before = game.turn();
      accuse(game, 0, by);
      expect(game.events.filter(({ to }) => !to)).toEqual([{ type: 'catch', seat: 0, by }, { type: 'draw', seat: 0, count: 2, why: 'caught' }]);
      expect([counts(game), game.turn(), game.view(0).alone, game.outOfTurn()]).toEqual([[3, 3, 3], before, [], []]);
      expect(code(() => accuse(game, 0, by))).toBe(by === 1 ? 'too_late' : 'not_your_turn');
      expectNothingHidden(game);
    }
  });

  test('the button lasts five seconds and the server forgives one more', () => {
    const game = forgetful();
    game.now += 4999;
    expect(game.view(1).alone).toHaveLength(1);
    game.now += 1;
    expect(game.view(1).alone).toEqual([]);
    game.now += 999;
    expect(game.outOfTurn()).toEqual([0, 1, 2]);
    game.now += 1;
    expect(game.outOfTurn()).toEqual([]);
    expect(code(() => accuse(game, 0, 1))).toBe('too_late');
    expect(code(() => accuse(game, 0, 2))).toBe('not_your_turn');
    expect(code(() => act(game, 'call', 0))).toBe('not_your_turn');
  });

  test('calling late saves them, and accusing who called costs nothing', () => {
    const late = forgetful();
    act(late, 'call', 0);
    expect(typed(late, 'call')).toEqual([{ type: 'call', seat: 0 }]);
    const said = play(set([['r9a', 'g4a'], OTHER, THIRD], { options: CATCH }), 'r9a', { call: true });
    for (const game of [late, said]) {
      expect(game.view(1).alone).toMatchObject([{ seat: 0, called: true }]);
      expect(code(() => accuse(game, 0, 2))).toBe('did_call');
      expect(code(() => act(game, 'call', 0))).toBe('already_called');
      expect(counts(game)).toEqual([1, 3, 3]);
    }
  });

  test('nobody catches themselves, a seat that does not exist or somebody who never had one card', () => {
    const game = forgetful();
    for (const seat of [0, 9, -1, '1', undefined]) expect(code(() => accuse(game, seat, 0))).toBe('choose_player');
    expect(code(() => accuse(game, 2, 1))).toBe('too_late');
    expect(code(() => act(game, 'call', 1))).toBe('too_late');
  });

  test('a debt does not stop it, and drawing the debt closes it', () => {
    const start = () => play(set([['rda', 'g4a'], ['g1a', 'gda'], THIRD], { options: { ...CATCH, stack: true } }), 'rda');
    expect(counts(accuse(start(), 0, 2))).toEqual([3, 2, 3]);
    for (const stack of [true, false]) {
      const owes = play(forgetful({ ...CATCH, stack }, [['rda', ...OTHER]]), 'rda');
      if (stack) {
        expect(owes.view(1).alone).toHaveLength(1);
        act(owes, 'draw');
      }
      expect([counts(owes), owes.view(1).alone]).toEqual([[3, 3], []]);
    }
  });

  test('in a challenge it neither gives more time nor changes the truth, and the cards of the challenge close it', () => {
    const start = (rest) => play(set([['f1', rest], OTHER, THIRD], { options: CATCH }), 'f1', { color: 'b' });
    for (const [rest, won] of [['r4a', true], ['g4a', false]]) {
      const game = start(rest);
      const left = () => RULES.timer(game.state, game.context(null));
      game.now += 3000;
      expect(left()).toBe(17000);
      accuse(game, 0, 2);
      expect([left(), game.view(1).phase, game.view(1).claim]).toEqual([17000, 'challenge', { seat: 0, color: 'r', count: 1 }]);
      expect(typed(act(game, 'challenge'), 'challenge')[0].won).toBe(won);
    }
    const bluff = act(start('r4a'), 'challenge');
    expect(counts(bluff)).toEqual([5, 3, 3]);
    expect(bluff.view(2).alone).toEqual([]);
    expect(bluff.outOfTurn()).toEqual([]);
  });

  test('after a seven or a zero only who still has one card can be caught, and who receives it owes nothing', () => {
    const hands = { ...CATCH, hands: true };
    const swapped = play(set([['r7a', 'y1a'], OTHER, THIRD], { options: hands }), 'r7a', { with: 1 });
    expect([counts(swapped), swapped.view(2).alone]).toEqual([[3, 1, 3], []]);
    const both = play(set([['r7a', 'y1a'], ['g1a'], THIRD], { options: hands }), 'r7a', { with: 1 });
    expect(both.view(2).alone).toMatchObject([{ seat: 0, called: false }]);
    const receives = play(set([['r7a', ...SPARE], ['g1a'], THIRD], { options: hands }), 'r7a', { with: 1 });
    expect([counts(receives), receives.view(2).alone]).toEqual([[1, 3, 3], []]);
    const turned = forgetful(hands, [['r0a', 'g1a', 'g2a'], THIRD]);
    expect(turned.view(2).alone).toHaveLength(1);
    expect(play(turned, 'r0a').view(2).alone).toEqual([]);
  });

  test('a last card played before being caught wins', () => {
    const game = play(set([['rsa', 'r4a'], OTHER], { options: CATCH }), 'rsa');
    expect(game.turn()).toEqual([0]);
    expect(play(game, 'r4a').result()).toMatchObject({ winners: [0], reason: 'empty' });
    const points = play(set([['rsa', 'r4a'], OTHER], { options: { ...CATCH, final: 500 } }), 'rsa');
    play(points, 'r4a');
    expect(code(() => accuse(points, 0, 1))).toBe('too_late');
    expect(points.outOfTurn()).toEqual([]);
  });

  test('with two people it works the same', () => {
    expect(counts(accuse(forgetful(CATCH, [OTHER]), 0, 1))).toEqual([3, 3]);
  });

  test('the window goes away with who forgot', () => {
    const game = forgetful();
    game.leave(0);
    expect([game.view(1).alone, game.outOfTurn()]).toEqual([[], []]);
  });

  test('with the last person ending, who already went out neither jumps in nor catches', () => {
    const game = forgetful({ ...CATCH, ...JUMP, final: 'last' }, [OTHER, THIRD, []], { place: [null, null, null, 1] });
    expect(game.outOfTurn()).toEqual([0, 1, 2]);
    for (const action of [{ type: 'catch', seat: 0 }, { type: 'jump', card: 'r9b' }]) expect(code(() => game.act(3, action))).toBe('not_your_turn');
  });

  test('with an empty stock they draw what there is and the window closes', () => {
    for (const [stock, cards] of [[[], 1], [['y8a'], 2]]) {
      const game = forgetful(CATCH, [OTHER, THIRD], { stock });
      Object.assign(game.state, { discard: ['r9a'] });
      accuse(game, 0, 2);
      expect([counts(game)[0], game.view(1).alone]).toEqual([cards, []]);
    }
  });

  test('a card in the hand of who forgot is never a reason to play again on the same window', () => {
    const game = forgetful({ ...CATCH, same: true }, [['r1a', 'g1a'], THIRD]);
    play(game, 'r1a', { call: true });
    expect(game.view(2).alone).toMatchObject([{ seat: 0, called: false }, { seat: 1, called: true }]);
    accuse(game, 0, 1);
    expect(game.view(2).alone).toMatchObject([{ seat: 1 }]);
  });
});

test.describe('acting out of turn', () => {
  test('whoever is let in can only jump in, catch and call: every action of a turn is turned down', () => {
    const game = play(set([['r9a', 'g4a'], OTHER, ['r9b', ...THIRD]], { options: { ...JUMP, ...CATCH } }), 'r9a');
    expect(game.outOfTurn()).toContain(2);
    const before = JSON.stringify(game.state);
    for (const action of [{ type: 'play', cards: ['r9b'] }, { type: 'draw' }, { type: 'pass' }, { type: 'challenge' }, { type: 'continue' }]) expect(code(() => game.act(2, action)), action.type).toBe('not_your_turn');
    expect(code(() => game.act(2, { type: 'dance' }))).toBe('unknown_action');
    expect(JSON.stringify(game.state)).toBe(before);
  });

  test('neither the list nor what the rest see changes with the cards in anybody else hand', () => {
    const start = (hand) => play(set([['r9a', 'g4a'], OTHER, hand, ['y8a', 'y9a']], { options: { ...JUMP, ...CATCH }, stock: ['y4a', 'y5a', 'y6a'] }), 'r9a');
    const [holds, lacks] = [start(['r9b', 'b1a']), start(['b2a', 'b1a'])];
    expect([holds.view(2).jump, lacks.view(2).jump]).toEqual([['r9b'], null]);
    for (const seat of [0, 1, 3, null]) expect(publicOf(holds, seat)).toEqual(publicOf(lacks, seat));
    for (const game of [holds, lacks]) accuse(game, 0, 3);
    for (const seat of [0, 1, 3, null]) expect(publicOf(holds, seat)).toEqual(publicOf(lacks, seat));
  });

  test('catching and calling late leave the chance to jump in as it was', () => {
    const start = () => play(set([['r9a', 'g4a'], OTHER, ['r9b', ...THIRD], ['y8a', 'y9a']], { options: { ...JUMP, ...CATCH } }), 'r9a');
    for (const meanwhile of [(game) => accuse(game, 0, 3), (game) => act(game, 'call', 0)]) {
      const game = start();
      meanwhile(game);
      expect(game.view(2).jump).toEqual(['r9b']);
      jump(game, 2);
      expect(game.view(0)).toMatchObject({ top: 'r9b', turn: [3] });
    }
  });

  test('whoever opened the chance cannot jump in on their own card, although they are let in to call late', () => {
    const game = play(set([['r9a', 'r9b'], OTHER, THIRD], { options: { ...JUMP, ...CATCH } }), 'r9a');
    expect(game.outOfTurn()).toContain(0);
    expect(game.view(0).jump).toBeNull();
    expect(code(() => jump(game, 0))).toBe('not_your_turn');
    expect(counts(game)).toEqual([1, 3, 3]);
  });

  test('whoever has the turn is not told to jump in: that card is played as usual', () => {
    const game = play(set([['r9a', ...SPARE], ['r9b', ...OTHER], ['r9c', ...THIRD]], { options: JUMP }), 'r9a');
    expect([game.view(1).jump, game.view(2).jump]).toEqual([null, ['r9c']]);
  });

  test('a jump uses up its chance even when it opens no other', () => {
    const game = set([['y1a'], [], ['r9b', ...THIRD]], { options: { ...JUMP, final: 'last' }, discard: ['r9a'], place: [null, 1, null], chance: { seat: 0 }, current: 0 });
    jump(game, 2);
    expect(game.state.chance).toBeNull();
  });

  test('playing again ends the window of the card before it, also when it was the last one', () => {
    const game = forgetful({ ...CATCH, final: 'last' }, [['r1a', 'g1a', 'g2a'], ['r2a', 'b1a', 'b2a']]);
    play(game, 'r1a');
    play(game, 'r2a');
    Object.assign(game.state, { color: 'g' });
    play(game, 'g4a');
    expect(game.view(1)).toMatchObject({ players: [{ place: 1 }, { place: null }, { place: null }], alone: [] });
    expect(game.outOfTurn()).toEqual([]);
  });

  test('calling late has the same deadline although somebody else keeps the door open', () => {
    const game = forgetful(CATCH, [['r1a', 'g1a'], THIRD]);
    game.now += 4000;
    play(game, 'r1a');
    game.now += 2000;
    expect(game.outOfTurn()).toEqual([0, 1, 2]);
    expect(code(() => act(game, 'call', 0))).toBe('too_late');
    expect(typed(act(game, 'call', 1), 'call')).toEqual([{ type: 'call', seat: 1 }]);
  });
});
