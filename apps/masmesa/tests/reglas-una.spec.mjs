import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { act, code, counts, expectNothingHidden, expectSomebodyPlaying, expectWholeDeck, firsts, outOfTurnPlay, play, randomFrom, randomPlay, RULES, set, tableOf, typed } from './mesa-una.mjs';

const COMMON = readFileSync(fileURLToPath(new URL('../code/una-comun.js', import.meta.url)), 'utf8');
const CLASSIC = { stack: false, draw: 'one', wild: true, call: 'auto', jump: false, hands: false, same: false, end: true, cards: 7, final: 'one' };
const HOUSE = { ...CLASSIC, stack: true, draw: 'until', wild: false, hands: true };
const ALL = { mode: 'custom', stack: true, draw: 'until', wild: true, call: 'auto', hands: true, same: true, end: false };
const optionsOf = (input) => JSON.parse(JSON.stringify(RULES.options(input, { seats: 4 })));
const SPARE = ['y1a', 'y2a', 'y3a'];
const OTHER = ['g1a', 'g2a', 'g3a'];
const THIRD = ['b1a', 'b2a', 'b3a'];

test.describe('options of una', () => {
  test('classic is the default, and classic and house impose their rules over anything else that arrives', () => {
    expect(optionsOf({})).toEqual({ mode: 'classic', ...CLASSIC });
    expect(optionsOf(null)).toEqual({ mode: 'classic', ...CLASSIC });
    expect(optionsOf({ mode: 'classic', stack: true, call: 'off', final: 500, cards: 10 })).toEqual({ mode: 'classic', ...CLASSIC });
    expect(optionsOf({ mode: 'house', stack: false, draw: 'one', call: 'off', final: 'last' })).toEqual({ mode: 'house', ...HOUSE });
  });

  test('custom starts from the classic rules and keeps every valid choice', () => {
    expect(optionsOf({ mode: 'custom' })).toEqual({ mode: 'custom', ...CLASSIC });
    const chosen = { stack: true, draw: 'until', wild: false, call: 'off', jump: true, hands: true, same: true, end: false, cards: 10, final: 'last' };
    expect(optionsOf({ mode: 'custom', ...chosen })).toEqual({ mode: 'custom', ...chosen });
    expect(optionsOf({ mode: 'custom', stack: 'yes', draw: 3, call: true, cards: 15, final: '200' })).toEqual({ mode: 'custom', ...CLASSIC });
  });

  test('a valid rule without a mode means custom, and unknown data means nothing', () => {
    expect(optionsOf({ stack: true })).toEqual({ mode: 'custom', ...CLASSIC, stack: true });
    expect(optionsOf({ mode: 'party', final: 200 })).toEqual({ mode: 'custom', ...CLASSIC, final: 200 });
    expect(optionsOf({ starts: 'seat0', cards: 99 })).toEqual({ mode: 'classic', ...CLASSIC });
  });

  test('being caught is a choice of every mode, and jumping in or not calling only of custom', () => {
    for (const mode of ['classic', 'house', 'custom']) expect(optionsOf({ mode, call: 'catch' })).toMatchObject({ mode, call: 'catch', jump: false });
    for (const mode of ['classic', 'house']) {
      expect(optionsOf({ mode, presetCall: 'catch', jump: true })).toMatchObject({ mode, call: 'catch', jump: false });
      expect(optionsOf({ mode, presetCall: 'auto', call: 'catch' }).call).toBe('auto');
      expect(optionsOf({ mode, presetCall: 'off' }).call).toBe('auto');
    }
    expect(optionsOf({ mode: 'custom', jump: true, call: 'off' })).toMatchObject({ jump: true, call: 'off' });
    expect(optionsOf({ jump: true })).toMatchObject({ mode: 'custom', jump: true });
  });

  test('reading the options again changes nothing', () => {
    for (const input of [{}, { mode: 'house' }, { mode: 'house', presetCall: 'catch' }, { stack: true, cards: 5 }]) expect(optionsOf(optionsOf(input))).toEqual(optionsOf(input));
  });
});

test.describe('the deck and the deal of una', () => {
  test('one deck of 108 cards up to seven people and two from eight, with the usual cards', () => {
    for (const [seats, decks] of [[2, 1], [7, 1], [8, 2], [12, 2]]) {
      const game = tableOf({}, seats);
      const all = [...game.state.hands.flat(), ...game.state.stock, ...game.state.discard];
      const many = (pattern) => all.filter((card) => pattern.test(card)).length / decks;
      expectWholeDeck(game);
      expect(game.view(null).decks).toBe(decks);
      expect(['r', 'y', 'g', 'b'].map((color) => many(new RegExp(`^${color}`)))).toEqual([25, 25, 25, 25]);
      expect([many(/^r0/), many(/^r1/), many(/^r9/), many(/^rs/), many(/^rv/), many(/^rd/), many(/^w/), many(/^f/)]).toEqual([1, 2, 2, 2, 2, 2, 4, 4]);
    }
  });

  test('deals five, seven or ten cards and opens with a number that has no effect', () => {
    for (const cards of [5, 7, 10]) for (let seed = 1; seed <= 25; seed += 1) {
      const game = tableOf({ cards, hands: true }, 7, seed);
      expect(counts(game)).toEqual(Array(7).fill(cards));
      expect(game.view(null).top).toMatch(/^[rygb][0-9]/);
      expect(game.turn()).toEqual([(game.state.dealer + 1) % 7]);
    }
  });
});

test.describe('the turn of una', () => {
  test('a card goes on the same colour, the same number or symbol, or is a wild that names a colour', () => {
    const game = set([['r9a', 'b5a', 'g4a', 'w1', 'f1', 'ysa'], OTHER]);
    expect([...new Set(firsts(game))]).toEqual(['r9a', 'b5a', 'w1', 'f1']);
    expect(code(() => play(game, 'g4a'))).toBe('no_match');
    expect(code(() => play(game, 'w1'))).toBe('choose_color');
    expect(code(() => play(game, 'w1', { color: 'w' }))).toBe('choose_color');
    play(game, 'w1', { color: 'g' });
    expect(game.view(1)).toMatchObject({ top: 'w1', color: 'g', turn: [1] });
    expect(firsts(set([['ysa', 'g4a'], OTHER], { top: 'rsa' }))).toEqual(['ysa']);
  });

  test('rejects cards that are not in the hand, badly written lists, other phases and other seats', () => {
    const game = set([['r9a', 'r8a', ...SPARE], OTHER]);
    for (const cards of [undefined, 'r9a', [], ['r9a', 'r9a'], Array(9).fill('r9a')]) expect(code(() => game.act(0, { type: 'play', cards }))).toBe('bad_cards');
    for (const cards of [['g1a'], [null], [3], [{}]]) expect(code(() => game.act(0, { type: 'play', cards }))).toBe('not_your_card');
    expect(code(() => act(game, 'pass'))).toBe('draw_first');
    expect(code(() => act(game, 'challenge'))).toBe('no_challenge');
    expect(code(() => act(game, 'continue'))).toBe('wrong_phase');
    expect(code(() => act(game, 'jump'))).toBe('unknown_action');
    expect(code(() => game.act(1, { type: 'draw' }))).toBe('not_your_turn');
  });

  test('a drawn card that fits can be played or kept, and nothing else', () => {
    const drawn = () => act(set([['g4a', 'r1a'], OTHER], { stock: ['y9a', 'r2a'] }), 'draw');
    const game = drawn();
    expect(game.view(0)).toMatchObject({ drawn: 'r2a', legal: [{ type: 'play', cards: ['r2a'] }, { type: 'pass' }] });
    expect([game.view(1).drawn, game.view(null).drawn]).toEqual([null, null]);
    expect(code(() => play(game, 'r1a'))).toBe('only_drawn');
    expect(code(() => act(game, 'draw'))).toBe('already_drew');
    expect(act(game, 'pass').turn()).toEqual([1]);
    expect(play(drawn(), 'r2a').view(1)).toMatchObject({ top: 'r2a', turn: [1] });
  });

  test('a drawn card that does not fit ends the turn', () => {
    const game = act(set([['g4a'], OTHER], { stock: ['r2a', 'y9a'] }), 'draw');
    expect(game.turn()).toEqual([1]);
    expect(counts(game)).toEqual([2, 3]);
    expect(game.events.filter(({ to }) => !to)).toEqual([{ type: 'draw', seat: 0, count: 1, why: 'turn' }, { type: 'pass', seat: 0 }]);
  });
});

test.describe('the special cards of una', () => {
  test('a skip costs the next person their turn', () => {
    const game = play(set([['rsa', ...SPARE], OTHER, THIRD]), 'rsa');
    expect(game.turn()).toEqual([2]);
    expect(typed(game, 'skip')).toEqual([{ type: 'skip', seats: [1] }]);
  });

  test('a reverse turns the round', () => {
    const game = play(set([['rva', ...SPARE], OTHER, THIRD]), 'rva');
    expect(game.view(0)).toMatchObject({ direction: -1, turn: [2], next: 1 });
  });

  test('with two people, or when only two are left, a reverse skips', () => {
    expect(play(set([['rva', ...SPARE], OTHER]), 'rva').view(0)).toMatchObject({ direction: 1, turn: [0] });
    const three = set([['rva', ...SPARE], OTHER, THIRD]);
    three.leave(1);
    expect(play(three, 'rva').view(0)).toMatchObject({ direction: 1, turn: [0] });
  });

  test('without stacking, a +2 is drawn at once and costs the turn', () => {
    const game = play(set([['rda', ...SPARE], ['gda', ...OTHER], THIRD]), 'rda');
    expect(counts(game)).toEqual([3, 6, 3]);
    expect(game.view(2)).toMatchObject({ debt: 0, turn: [2] });
    expect(typed(game, 'draw')).toEqual([{ type: 'draw', seat: 1, count: 2, why: 'debt' }]);
  });

  test('without challenges or stacking, a +4 is drawn at once and costs the turn', () => {
    const game = play(set([['f1', 'r1a', 'r2a'], OTHER, THIRD], { options: { wild: false } }), 'f1', { color: 'b' });
    expect(counts(game)).toEqual([2, 7, 3]);
    expect(game.view(2)).toMatchObject({ phase: 'play', debt: 0, color: 'b', turn: [2] });
  });
});

test.describe('the stack rule of una', () => {
  const stack = { stack: true, wild: false };

  test('a +2 takes a +2 or a +4, and whoever does not answer draws everything and loses the turn', () => {
    const game = play(set([['rda', ...SPARE], ['gda', 'f1', 'w1', 'r1a', 'r2a'], ['b1a', 'bda']], { options: stack }), 'rda');
    expect([...new Set(firsts(game))]).toEqual(['gda', 'f1']);
    expect(code(() => play(game, 'r1a'))).toBe('must_answer');
    expect(code(() => play(game, 'w1', { color: 'r' }))).toBe('must_answer');
    play(game, 'gda');
    expect(game.view(2)).toMatchObject({ debt: 4, debtKind: 'd', turn: [2] });
    act(game, 'draw');
    expect(counts(game)).toEqual([3, 4, 6]);
    expect(game.view(0)).toMatchObject({ debt: 0, debtKind: null, turn: [0] });
  });

  test('a +4 only takes another +4', () => {
    const game = play(set([['f1', ...SPARE], ['rda', 'f2', 'r1a'], THIRD], { options: stack }), 'f1', { color: 'r' });
    expect([...new Set(firsts(game))]).toEqual(['f2']);
    expect(code(() => play(game, 'rda'))).toBe('must_answer');
    play(game, 'f2', { color: 'g' });
    expect(game.view(2)).toMatchObject({ debt: 8, color: 'g', turn: [2] });
  });

  test('drawing until one fits draws exactly what is owed', () => {
    const game = play(set([['rda', ...SPARE], OTHER], { options: { ...stack, draw: 'until' }, stock: ['y8a', 'r8a', 'r9a'] }), 'rda');
    act(game, 'draw');
    expect(counts(game)).toEqual([3, 5]);
    expect(game.turn()).toEqual([0]);
  });
});

test.describe('the draw rule of una', () => {
  test('until draws as many as it takes in a single event and the last one can be played', () => {
    const game = act(set([['g4a', 'g6a'], OTHER], { options: { draw: 'until' }, stock: ['b9a', 'r8a', 'y8a', 'b8a'] }), 'draw');
    expect(game.view(0)).toMatchObject({ drawn: 'r8a', turn: [0] });
    expect(typed(game, 'draw')).toEqual([{ type: 'draw', seat: 0, count: 3, why: 'turn' }]);
    expect(play(game, 'r8a').turn()).toEqual([1]);
  });

  test('drawing with a playable card is allowed and draws only one', () => {
    const game = act(set([['r4a', 'g6a'], OTHER], { options: { draw: 'until' }, stock: ['r8a', 'y8a'] }), 'draw');
    expect(counts(game)).toEqual([3, 3]);
    expect(game.turn()).toEqual([1]);
  });
});

test.describe('the challenge of una', () => {
  const BLUFF = [['f1', 'r1a', 'y2a', 'y3a'], OTHER, THIRD];
  const HONEST = [['f1', ...SPARE], OTHER, THIRD];
  const thrown = (hands, options = {}) => play(set(hands, { options }), 'f1', { color: 'g' });

  test('a +4 can be a bluff and opens twenty seconds to draw or challenge', () => {
    const game = thrown(BLUFF);
    expect(game.view(1)).toMatchObject({ phase: 'challenge', debt: 4, color: 'g', claim: { seat: 0, color: 'r', count: 3 }, legal: [{ type: 'draw' }, { type: 'challenge' }] });
    expect(RULES.timer(game.state, game.context(null))).toBe(20000);
    expect(code(() => play(game, 'g1a'))).toBe('must_answer');
  });

  test('nobody can tell a bluff from an honest +4 before the challenge', () => {
    for (const seat of [1, 2, null]) {
      const [bluff, honest] = [BLUFF, HONEST].map((hands) => thrown(hands));
      expect(bluff.view(seat)).toEqual(honest.view(seat));
      expect(bluff.events).toEqual(honest.events);
      expectNothingHidden(bluff);
    }
  });

  test('accepting draws four and loses the turn, and so does letting the time run out', () => {
    for (const end of [(game) => act(game, 'draw'), (game) => game.timeout()]) {
      const game = end(thrown(BLUFF));
      expect(counts(game)).toEqual([3, 7, 3]);
      expect(game.view(2)).toMatchObject({ phase: 'play', debt: 0, claim: null, turn: [2] });
    }
  });

  test('a right challenge makes the bluffer draw and the challenger plays the chosen colour', () => {
    const game = act(thrown(BLUFF), 'challenge');
    expect(counts(game)).toEqual([7, 3, 3]);
    expect(typed(game, 'challenge')).toEqual([{ type: 'challenge', seat: 1, against: 0, won: true }]);
    expect(game.view(1)).toMatchObject({ phase: 'play', debt: 0, turn: [1] });
    expect(firsts(game)).toEqual(['g1a', 'g2a', 'g3a']);
  });

  test('a wrong challenge draws six and loses the turn', () => {
    const game = act(thrown(HONEST), 'challenge');
    expect(counts(game)).toEqual([3, 9, 3]);
    expect(typed(game, 'challenge')[0].won).toBe(false);
    expect(game.turn()).toEqual([2]);
  });

  test('with stacking, another +4 answers, ends the challenge and cannot be challenged', () => {
    const game = thrown([['f1', 'r1a', 'y2a'], ['f2', 'g1a', 'g2a'], ['f3', 'b1a', 'b2a']], { stack: true });
    expect(game.view(1).legal.map(({ type }) => type)).toEqual(['play', 'play', 'play', 'play', 'draw', 'challenge']);
    play(game, 'f2', { color: 'b' });
    expect(game.view(2)).toMatchObject({ phase: 'play', debt: 8, claim: null });
    expect(code(() => act(game, 'challenge'))).toBe('no_challenge');
    expect(counts(act(game, 'draw'))).toEqual([2, 2, 11]);
  });

  test('a +4 over a stacked +2 cannot be challenged', () => {
    const game = play(set([['rda', ...SPARE], ['f1', 'r1a', 'r2a'], THIRD], { options: { stack: true } }), 'rda');
    play(game, 'f1', { color: 'b' });
    expect(game.view(2)).toMatchObject({ phase: 'play', debt: 6, claim: null });
  });
});

test.describe('the last card of una', () => {
  test('whoever keeps one card without calling draws two, and nobody has to be quick', () => {
    const silent = play(set([['r9a', 'g4a'], OTHER]), 'r9a');
    expect(counts(silent)).toEqual([3, 3]);
    expect(typed(silent, 'draw')).toEqual([{ type: 'draw', seat: 0, count: 2, why: 'forgot' }]);
    const said = play(set([['r9a', 'g4a'], OTHER]), 'r9a', { call: true });
    expect(counts(said)).toEqual([1, 3]);
    expect(typed(said, 'play')[0]).toMatchObject({ called: true, left: 1 });
    expect(counts(play(set([['r9a', 'g4a'], OTHER], { options: { call: 'off' } }), 'r9a'))).toEqual([1, 3]);
  });

  test('calling with more cards left means nothing', () => {
    expect(typed(play(set([['r9a', ...SPARE], OTHER]), 'r9a', { call: true }), 'play')[0].called).toBe(false);
  });

  test('a special card can end the hand unless the table forbids it', () => {
    for (const card of ['rsa', 'rva', 'rda', 'w1', 'f1']) {
      expect(play(set([[card], OTHER]), card, { color: 'b' }).result(), card).toMatchObject({ winners: [0], reason: 'empty' });
      const strict = set([[card], OTHER], { options: { end: false } });
      expect(strict.view(0).legal, card).toEqual([{ type: 'draw' }]);
      expect(code(() => play(strict, card, { color: 'b' })), card).toBe('no_special_end');
    }
    for (const card of ['r7a', 'r0a']) expect(play(set([[card], OTHER], { options: { end: false, hands: true } }), card).result()).toMatchObject({ winners: [0] });
  });

  test('whoever holds only a special card they cannot end with draws until another one fits', () => {
    const game = act(set([['rsa'], OTHER], { options: { end: false, draw: 'until' }, stock: ['r2a', 'r8a', 'y8a'] }), 'draw');
    expect(game.view(0)).toMatchObject({ drawn: 'r8a', hand: ['r8a', 'rsa', 'y8a'] });
  });

  test('a last +2 or +4 is drawn before counting and cannot be challenged', () => {
    const two = play(set([['rda'], ['g1a'], ['b9a']], { options: { final: 200 }, stock: ['y3a', 'y4a'] }), 'rda');
    expect(two.view(null).summary).toMatchObject({ winner: 0, points: [0, 8, 9], won: 17, counts: [0, 3, 1] });
    const four = play(set([['f1'], ['g1a']], { options: { stack: true } }), 'f1', { color: 'r' });
    expect(four.result()).toMatchObject({ winners: [0], reason: 'empty' });
    expect(counts(four)).toEqual([0, 5]);
  });
});

test.describe('the hands rule of una', () => {
  const hands = { hands: true };

  test('a seven swaps hands with a chosen person who is still playing', () => {
    const game = set([['r7a', ...SPARE], ['g1a', 'g2a'], THIRD, ['b9a']], { options: hands });
    game.leave(3);
    for (const extra of [{}, { with: 0 }, { with: 3 }, { with: 9 }, { with: '1' }]) expect(code(() => play(game, 'r7a', extra))).toBe('choose_player');
    expect(game.view(0).legal.filter(({ with: other }) => other !== undefined).map((option) => option.with)).toEqual([1, 2]);
    play(game, 'r7a', { with: 1 });
    expect(game.view(0).hand).toEqual(['g1a', 'g2a']);
    expect(game.view(1).hand).toEqual(SPARE);
    expect(typed(game, 'swap')).toEqual([{ type: 'swap', seat: 0, with: 1 }]);
    expectNothingHidden(game);
  });

  test('a zero passes every hand on in the direction of play', () => {
    const deal = () => [['r0a', ...SPARE], OTHER, THIRD];
    expect(play(set(deal(), { options: hands }), 'r0a').state.hands).toEqual([THIRD, SPARE, OTHER]);
    expect(play(set(deal(), { options: hands, direction: -1 }), 'r0a').state.hands).toEqual([OTHER, THIRD, SPARE]);
  });

  test('with two people both cards swap the two hands', () => {
    expect(play(set([['r0a', ...SPARE], OTHER], { options: hands }), 'r0a').state.hands).toEqual([OTHER, SPARE]);
    expect(play(set([['r7a', ...SPARE], OTHER], { options: hands }), 'r7a', { with: 1 }).state.hands).toEqual([OTHER, SPARE]);
  });

  test('without the rule they are plain numbers', () => {
    expect(play(set([['r7a', ...SPARE], OTHER]), 'r7a').state.hands).toEqual([SPARE, OTHER]);
    expect(play(set([['r0a', ...SPARE], OTHER]), 'r0a').state.hands).toEqual([SPARE, OTHER]);
  });

  test('as a last card they win without moving any hand', () => {
    for (const card of ['r7a', 'r0a']) expect(play(set([[card], OTHER], { options: hands }), card).result()).toMatchObject({ winners: [0], reason: 'empty' });
  });

  test('the call counts what is left before the swap, the fine goes to the new hand and who receives one card owes no call', () => {
    const silent = play(set([['r7a', 'y1a'], OTHER], { options: hands, stock: ['b8a', 'b9a'] }), 'r7a', { with: 1 });
    expect(silent.state.hands).toEqual([[...OTHER, 'b9a', 'b8a'], ['y1a']]);
    const said = play(set([['r7a', 'y1a'], OTHER], { options: hands }), 'r7a', { with: 1, call: true });
    expect(counts(said)).toEqual([3, 1]);
    const receives = play(set([['r7a', ...SPARE], ['g1a']], { options: hands }), 'r7a', { with: 1 });
    expect(counts(receives)).toEqual([1, 3]);
  });
});

test.describe('the same rule of una', () => {
  const same = { same: true };

  test('several alike of any colour go together: the first has to fit and the last sets the colour', () => {
    const game = set([['r9a', 'b9a', 'g9a', 'y1a', 'y2a'], OTHER], { options: same });
    expect(code(() => play(game, ['b9a', 'r9a']))).toBe('no_match');
    expect(code(() => play(game, ['r9a', 'y1a']))).toBe('not_same');
    expect(firsts(game)).toEqual(['r9a', 'r9a,b9a,g9a']);
    play(game, ['r9a', 'g9a', 'b9a']);
    expect(game.view(1)).toMatchObject({ top: 'b9a', color: 'b', last: { seat: 0, type: 'play', cards: ['r9a', 'g9a', 'b9a'] } });
    expect(code(() => play(set([['r9a', 'b9a', 'y1a'], OTHER]), ['r9a', 'b9a']))).toBe('not_same');
  });

  test('a drawn card goes alone', () => {
    const game = act(set([['b9a', 'y1a'], OTHER], { options: same, stock: ['r9a'] }), 'draw');
    expect(firsts(game)).toEqual(['r9a']);
    expect(code(() => play(game, ['r9a', 'b9a']))).toBe('only_drawn');
  });

  test('the effects of several special cards add up', () => {
    const four = (cards) => play(set([[...cards, ...SPARE], OTHER, THIRD, ['b7a', 'b8a', 'b9a']], { options: same }), cards);
    expect(four(['rsa', 'bsa']).turn()).toEqual([3]);
    expect(typed(four(['rsa', 'bsa']), 'skip')[0].seats).toEqual([1, 2]);
    expect(four(['rva', 'bva']).view(0)).toMatchObject({ direction: 1, turn: [1] });
    expect(four(['rva', 'bva', 'gva']).view(0)).toMatchObject({ direction: -1, turn: [3] });
    expect(counts(four(['rda', 'bda']))).toEqual([3, 7, 3, 3]);
  });

  test('several +4 name one colour and open one challenge over the whole debt', () => {
    const thrown = (rest) => play(set([['f1', 'f2', ...rest], OTHER, THIRD], { options: same }), ['f1', 'f2'], { color: 'b' });
    const honest = thrown(SPARE);
    expect(honest.view(1)).toMatchObject({ phase: 'challenge', debt: 8, color: 'b' });
    expect(counts(act(honest, 'challenge'))).toEqual([3, 13, 3]);
    expect(counts(act(thrown(['r1a', 'r2a']), 'challenge'))).toEqual([10, 3, 3]);
  });

  test('several +2 answer a stacked debt', () => {
    const game = play(set([['rda', ...SPARE], ['gda', 'bda', 'g1a', 'g2a'], THIRD], { options: { same: true, stack: true } }), 'rda');
    play(game, ['gda', 'bda']);
    expect(game.view(2)).toMatchObject({ debt: 6, color: 'b', turn: [2] });
  });

  test('several sevens or zeros move the hands only once', () => {
    const options = { same: true, hands: true };
    expect(play(set([['r7a', 'b7a', ...SPARE], OTHER], { options }), ['r7a', 'b7a'], { with: 1 }).state.hands).toEqual([OTHER, SPARE]);
    expect(play(set([['r0a', 'b0a', ...SPARE], OTHER, THIRD], { options }), ['r0a', 'b0a']).state.hands).toEqual([THIRD, SPARE, OTHER]);
  });

  test('the call and the special ending look at the whole group', () => {
    expect(counts(play(set([['r9a', 'b9a', 'y1a'], OTHER], { options: same }), ['r9a', 'b9a']))).toEqual([3, 3]);
    const game = set([['rsa', 'bsa'], OTHER], { options: { same: true, end: false } });
    expect(firsts(game)).toEqual(['rsa']);
    expect(code(() => play(game, ['rsa', 'bsa']))).toBe('no_special_end');
    expect(play(set([['r9a', 'b9a'], OTHER], { options: { same: true, end: false } }), ['r9a', 'b9a']).result()).toMatchObject({ winners: [0] });
  });
});

test.describe('the endings of una', () => {
  test('one hand ends with the first empty hand, worth what the rest hold', () => {
    const game = play(set([['r9a'], ['g1a', 'gsa'], ['w1', 'f1', 'b7a']]), 'r9a');
    expect(game.result()).toEqual({ winners: [0], draw: false, scores: [128, 0, 0], reason: 'empty' });
  });

  test('the end of a hand shows how many cards and points were left, never which cards', () => {
    const game = play(set([['r9a'], ['g1a', 'gsa'], ['w1', 'b7a']], { options: { final: 500 } }), 'r9a');
    expect(game.view(null).summary).toEqual({ round: 1, reason: 'empty', winner: 0, won: 78, points: [0, 21, 57], counts: [0, 2, 2], place: [null, null, null], totals: [78, 0, 0] });
    expectNothingHidden(game);
  });

  test('with points the hands go on until somebody reaches the target', () => {
    const game = play(set([['r9a'], ['w1', 'w2'], ['g1a']], { options: { final: 200 }, totals: [50, 150, 0] }), 'r9a');
    expect(game.view(1)).toMatchObject({ phase: 'summary', turn: [0, 1, 2], next: null, legal: [{ type: 'continue' }], restUntil: game.now + 12000 });
    expect(code(() => act(game, 'draw'))).toBe('wrong_phase');
    const { dealer } = game.state;
    act(game, 'continue', 2);
    game.timeout(0);
    game.timeout(1);
    expect(game.view(0)).toMatchObject({ phase: 'play', round: 2, dealer: (dealer + 1) % 3, summary: null });
    Object.assign(game.state, { hands: [['r9a'], ['g1a', 'w3'], []], discard: ['r5a'], color: 'r', current: 0 });
    play(game, 'r9a');
    expect(game.result()).toEqual({ winners: [0], draw: false, scores: [202, 150, 0], reason: 'target' });
  });

  test('after sixty hands the highest total wins', () => {
    const game = play(set([['r9a'], ['g1a']], { options: { final: 500 }, round: 60, totals: [10, 300] }), 'r9a');
    expect(game.result()).toEqual({ winners: [1], draw: false, scores: [11, 300], reason: 'limit' });
  });

  test('a tie after sixty hands is won by everybody who shares the lead', () => {
    const game = play(set([['r9a'], ['g5a'], ['b6a']], { options: { final: 500 }, round: 60, totals: [9, 20, 3] }), 'r9a');
    expect(game.result()).toEqual({ winners: [0, 1], draw: false, scores: [20, 20, 3], reason: 'limit' });
  });

  test('whoever wins a hand cut short does not score the cards they still hold', () => {
    const game = set([['g4a', 'g6a'], ['b1a', 'b2a'], ['y8a']], { options: { final: 500 }, turns: 599, stock: ['y6a'] }).timeout();
    expect(game.view(null)).toMatchObject({ summary: { reason: 'limit', winner: 1, won: 24, points: [16, 3, 8], totals: [0, 24, 0] } });
  });

  test('with the last person ending, whoever goes out takes a place and the first one wins', () => {
    const game = set([['r9a'], ['r8a'], THIRD, ['b9a']], { options: { final: 'last' } });
    play(game, 'r9a');
    expect(typed(game, 'out')).toEqual([{ type: 'out', seat: 0, place: 1 }]);
    expect(game.view(0)).toMatchObject({ turn: [1], players: [{ place: 1 }, { place: null }, { place: null }, { place: null }] });
    play(game, 'r8a');
    act(game, 'draw');
    expect(game.turn()).not.toEqual([0]);
    Object.assign(game.state, { current: 3, color: 'b', drawn: null, hands: [[], [], THIRD, ['b9a']] });
    play(game, 'b9a');
    expect(game.result()).toEqual({ winners: [0], draw: false, scores: [3, 2, 0, 1], reason: 'last' });
    expect(game.view(null).summary).toMatchObject({ place: [1, 2, 4, 3], counts: [0, 0, 3, 0] });
  });

  test('whoever follows a person who goes out with a +2 inherits the debt and can answer it', () => {
    const options = { final: 'last', stack: true };
    const hands = [['rda'], ['gda', ...OTHER], THIRD];
    const game = play(set(hands, { options }), 'rda');
    expect(game.view(1)).toMatchObject({ phase: 'play', debt: 2, turn: [1] });
    expect(play(game, 'gda').view(2).debt).toBe(4);
    const plain = play(set(hands, { options: { final: 'last' } }), 'rda');
    expect(counts(plain)).toEqual([0, 6, 3]);
    expect(plain.turn()).toEqual([2]);
  });

  test('a last +4 with the last person ending is inherited without a challenge', () => {
    const game = play(set([['f1'], OTHER, THIRD], { options: { final: 'last', stack: true } }), 'f1', { color: 'b' });
    expect(game.view(1)).toMatchObject({ phase: 'play', debt: 4, claim: null });
  });

  test('going out with a skip or a reverse still counts as played', () => {
    const final = { options: { final: 'last' } };
    expect(play(set([['rsa'], OTHER, THIRD], final), 'rsa').turn()).toEqual([2]);
    expect(play(set([['rva'], OTHER, THIRD], final), 'rva').view(0)).toMatchObject({ direction: -1, turn: [2] });
  });

  test('going out with several skips goes round whoever is left and never gives the turn back', () => {
    const options = { final: 'last', same: true };
    for (const [skips, direction, turn] of [[2, 1, 1], [3, 1, 2], [2, -1, 2], [3, -1, 1]]) {
      const cards = ['rsa', 'bsa', 'gsa'].slice(0, skips);
      const game = play(set([cards, OTHER, THIRD], { options, direction }), cards);
      expect(game.turn(), `${skips} skips towards ${direction}`).toEqual([turn]);
      expect(typed(game, 'skip')[0].seats).not.toContain(0);
      expect(game.state.place).toEqual([1, null, null]);
    }
    const four = play(set([['rsa', 'bsa', 'gsa'], OTHER, THIRD, SPARE], { options }), ['rsa', 'bsa', 'gsa']);
    expect(four.turn()).toEqual([1]);
  });
});

test.describe('una always ends', () => {
  test('no table, seat or direction keeps the search of who comes next going for ever', () => {
    const answer = (call) => JSON.parse(runInNewContext(`${COMMON};JSON.stringify(${call})`, {}, { timeout: 1000 }) ?? 'null');
    for (const seat of ['undefined', 'null', 'NaN', '-1', '9', '1']) for (const direction of ['1', '-1', '0', 'undefined']) for (const players of ['[]', '[false, false, false]', '[true, false, true]']) {
      const going = JSON.parse(players).flatMap((plays, index) => (plays ? [index] : []));
      const list = answer(`Una.order(${players}, ${seat}, ${direction})`);
      expect(list.every((one) => going.includes(one)), `${seat} ${direction} ${players}`).toBe(true);
      answer(`Una.follow(${players}, ${seat}, ${direction}, 4)`);
    }
    expect(answer('Una.order([true, false, true, true], 2, -1)')).toEqual([2, 0, 3]);
    expect(answer('Una.order([true, false, true, true], 1, 1)')).toEqual([2, 3, 0]);
    expect(answer('Una.follow([false, false, true], 2, 1, 3)')).toBe(2);
    expect(answer('Una.follow([false, false, false], 1, 1, 3)')).toBe(1);
  });

  test('the discards are shuffled back without the top card when the stock runs out', () => {
    const game = act(set([['g4a', 'g6a'], OTHER], { stock: [], discard: ['y8a', 'y9a', 'r5a'] }), 'draw');
    expect(typed(game, 'reshuffle')).toEqual([{ type: 'reshuffle', count: 2 }]);
    expect(game.state.discard).toEqual(['r5a']);
    expect(counts(game)).toEqual([3, 3]);
  });

  test('a debt larger than the cards left takes the ones there are', () => {
    const game = play(set([['rda', ...SPARE], OTHER], { stock: ['b8a'], discard: ['r5a'] }), 'rda');
    expect(counts(game)).toEqual([3, 5]);
    const bare = play(set([['f1', ...SPARE], OTHER], { options: { wild: false }, stock: ['b8a'] }), 'f1', { color: 'b' });
    expect(counts(bare)).toEqual([3, 5]);
    expectNothingHidden(bare);
  });

  test('when nobody can draw or play in a whole round, the lightest hand wins', () => {
    for (const final of ['one', 'last']) {
      const game = set([['g4a', 'g6a'], ['b1a', 'b2a'], ['y8a']], { options: { final }, stock: [] });
      for (const seat of [0, 1]) expect(act(game, 'draw', seat).result()).toBeNull();
      expect(act(game, 'draw').result()).toMatchObject({ winners: [1], reason: 'blocked' });
    }
  });

  test('whoever already went out counts neither for a stuck game nor for the turn limit', () => {
    const stuck = set([[], ['g8a', 'g9a'], ['b1a', 'b2a']], { options: { final: 'last' }, place: [1, null, null], current: 1, stock: [] });
    expect(act(stuck, 'draw').result()).toBeNull();
    expect(act(stuck, 'draw').result()).toEqual({ winners: [0], draw: false, scores: [2, 0, 1], reason: 'blocked' });
    const crowd = tableOf({ mode: 'custom', final: 'last' }, 12);
    crowd.state.place[3] = 1;
    expect(crowd.view(0).turnsLeft).toBe(660);
  });

  test('drawing the last card starts the count of idle turns again', () => {
    const game = set([['g4a'], ['b1a']], { stock: ['y8a'], passes: 1 });
    act(game, 'draw');
    act(game, 'draw');
    expect(game.result()).toBeNull();
    expect(act(game, 'draw').result()).toMatchObject({ reason: 'blocked' });
  });

  test('the turn limit gives the hand to the lightest one and orders the rest with the last person ending', () => {
    const one = set([['g4a', 'g6a'], ['b1a', 'b2a']], { turns: 599 });
    expect(one.view(0).turnsLeft).toBe(1);
    expect(one.timeout().result()).toMatchObject({ winners: [1], reason: 'limit' });
    const many = set([[], ['g8a', 'g9a'], ['b1a', 'b2a']], { options: { final: 'last' }, place: [1, null, null], current: 1, turns: 599, stock: ['y6a'] });
    expect(many.timeout().result()).toEqual({ winners: [0], draw: false, scores: [2, 0, 1], reason: 'limit' });
  });

  test('a tie at the limit goes to fewer cards and then to who sits closer after the dealer', () => {
    const tie = (hands) => set(hands, { turns: 599, stock: ['y9a'] }).timeout().result().winners;
    expect(tie([['g9a'], ['b2a', 'b1a'], ['y3a']])).toEqual([2]);
    expect(tie([['g9a'], ['b3a'], ['y3a']])).toEqual([1]);
  });

  test('the limit grows with the people and starts again when somebody goes out or leaves', () => {
    expect(tableOf({}, 2).view(0).turnsLeft).toBe(600);
    expect(tableOf({}, 12).view(0).turnsLeft).toBe(720);
    const hands = [['r9a'], OTHER, THIRD, SPARE];
    const out = play(set(hands, { options: { final: 'last' }, turns: 598 }), 'r9a');
    expect(out.view(1).turnsLeft).toBe(600);
    const left = set(hands, { turns: 598 });
    left.leave(2);
    expect(left.view(1).turnsLeft).toBe(600);
  });
});

test.describe('leaving una', () => {
  test('the cards of whoever leaves go under the discards and the turn moves on', () => {
    const game = set([SPARE, OTHER, THIRD]);
    game.leave(0);
    expect(game.state.discard).toEqual([...SPARE, 'r5a']);
    expect(game.view(1)).toMatchObject({ turn: [1], players: [{ count: 0, active: false }, { active: true }, { active: true }] });
    expectNothingHidden(game);
    game.leave(2);
    expect(game.result()).toMatchObject({ winners: [1], reason: 'abandon' });
  });

  test('when one person is left nobody comes next and nobody can be caught any more', () => {
    for (const final of ['one', 'last']) {
      const game = play(set([['r9a', 'g4a'], OTHER, THIRD], { options: { final, call: 'catch' } }), 'r9a');
      game.leave(1);
      expect(game.view(2).alone).toHaveLength(1);
      game.leave(2);
      expect(game.view(0)).toMatchObject({ turn: [], next: null, alone: [], over: { winners: [0], reason: 'abandon' } });
      expect(game.outOfTurn()).toEqual([]);
    }
  });

  test('someone else leaving does not touch the turn, and a card already drawn is forgotten with its owner', () => {
    const game = act(set([['g4a'], OTHER, THIRD], { stock: ['y9a', 'r2a'] }), 'draw');
    game.leave(1);
    expect(game.view(0)).toMatchObject({ turn: [0], drawn: 'r2a', next: 2 });
    const gone = act(set([['g4a'], OTHER, THIRD], { stock: ['y9a', 'r2a'] }), 'draw');
    gone.leave(0);
    expect(gone.view(1)).toMatchObject({ turn: [1], drawn: null });
  });

  test('a debt disappears with whoever owed it', () => {
    const game = play(set([['rda', ...SPARE], ['gda', ...OTHER], THIRD], { options: { stack: true } }), 'rda');
    game.leave(1);
    expect(game.view(2)).toMatchObject({ debt: 0, debtKind: null, turn: [2] });
    expect(counts(game)).toEqual([3, 0, 3]);
  });

  test('a challenge ends when either side leaves', () => {
    const thrown = (options) => play(set([['f1', 'r1a', 'r2a'], ['f2', ...OTHER], THIRD, ['y8a', 'y9a']], { options }), 'f1', { color: 'b' });
    const challenger = thrown({});
    challenger.leave(1);
    expect(challenger.view(2)).toMatchObject({ phase: 'play', debt: 0, claim: null, turn: [2] });
    const bluffer = thrown({});
    bluffer.leave(0);
    expect(bluffer.view(2)).toMatchObject({ phase: 'play', debt: 0, claim: null, turn: [2] });
    expect(counts(bluffer)).toEqual([0, 8, 3, 2]);
    const stacked = thrown({ stack: true });
    stacked.leave(0);
    expect(stacked.view(1)).toMatchObject({ phase: 'play', debt: 4, claim: null, turn: [1] });
    expect(code(() => act(stacked, 'challenge'))).toBe('no_challenge');
    const bystander = thrown({});
    bystander.leave(3);
    expect(bystander.view(1)).toMatchObject({ phase: 'challenge', debt: 4, turn: [1] });
  });

  test('between hands nobody waits for who left, and the last one in the table wins', () => {
    const summary = () => play(set([['r9a'], OTHER, THIRD], { options: { final: 500 } }), 'r9a');
    const game = act(act(summary(), 'continue', 0), 'continue', 1);
    game.leave(2);
    expect(game.view(0)).toMatchObject({ phase: 'play', round: 2, players: [{ count: 7 }, { count: 7 }, { count: 0 }] });
    const alone = summary();
    alone.leave(0);
    alone.leave(2);
    expect(alone.result()).toMatchObject({ winners: [1], reason: 'abandon' });
  });

  test('with the last person ending, whoever went out keeps the place after leaving and wins when one remains', () => {
    const game = play(set([['r9a'], OTHER, THIRD], { options: { final: 'last' } }), 'r9a');
    game.leave(0);
    expect(game.result()).toBeNull();
    game.leave(2);
    expect(game.result()).toEqual({ winners: [0], draw: false, scores: [2, 1, 0], reason: 'abandon' });
    const nobody = set([['r9a'], OTHER, THIRD], { options: { final: 'last' } });
    nobody.leave(0);
    nobody.leave(1);
    expect(nobody.result()).toMatchObject({ winners: [2], reason: 'abandon' });
  });
});

test.describe('whole games of una', () => {
  const TABLES = [{}, { mode: 'house' }, { ...ALL, cards: 5 }, { ...ALL, final: 'last', cards: 10 }, { mode: 'custom', final: 'last' }, { mode: 'custom', final: 200, same: true }, { mode: 'custom', stack: true, call: 'off', end: false, final: 'last' }];

  for (const seats of [2, 4, 8, 12]) {
    test(`with ${seats} people every table ends, no card is lost and nobody sees a hidden one`, () => {
      test.setTimeout(180000);
      for (const [index, options] of TABLES.entries()) for (let seed = 1; seed <= 3; seed += 1) {
        const random = randomFrom(seed * 100 + index);
        const choose = randomPlay(random);
        const game = tableOf(options, seats, seed * 31 + index);
        expectNothingHidden(game);
        game.playOut((table, seat, step) => {
          choose(table, seat);
          if (seats > 2 && step % 97 === 96 && seed === 3) table.leave(random.int(seats));
          expectNothingHidden(table);
          expectSomebodyPlaying(table);
          expectWholeDeck(table);
        }, 60000);
        const { winners, scores, reason } = game.result();
        expect(winners.length).toBeGreaterThan(0);
        expect(scores).toHaveLength(seats);
        expect(['empty', 'target', 'last', 'limit', 'abandon']).toContain(reason);
      }
    });
  }

  test('with everybody jumping in, catching and calling late, every table still ends and hides the cards', () => {
    test.setTimeout(180000);
    const tables = [{ mode: 'custom', jump: true, call: 'catch' }, { ...ALL, jump: true, call: 'catch', final: 'last' }, { ...ALL, jump: true }, { mode: 'custom', jump: true, call: 'catch', final: 200 }, { mode: 'house', call: 'catch' }];
    const seen = {};
    for (const [index, options] of tables.entries()) for (const seats of [2, 3, 5, 9, 12]) {
      const random = randomFrom(seats * 50 + index);
      const choose = randomPlay(random);
      const game = tableOf(options, seats, seats * 7 + index);
      const check = () => {
        for (const { type, jumped } of game.events) if (['catch', 'call'].includes(type) || jumped) seen[jumped ? 'jump' : type] = (seen[jumped ? 'jump' : type] ?? 0) + 1;
        expectNothingHidden(game);
        expectSomebodyPlaying(game);
        expectWholeDeck(game);
      };
      game.playOut((table, seat) => {
        if (random.int(3) && outOfTurnPlay(table, random)) check();
        if (!table.result() && table.turn().includes(seat)) choose(table, seat);
        check();
      }, 60000);
      expect(game.result().reason).not.toBe('abandon');
    }
    for (const type of ['jump', 'catch', 'call']) expect(seen[type], type).toBeGreaterThan(0);
  });

  test('every mix of the seven switches plays whole games', () => {
    test.setTimeout(180000);
    const rules = { stack: [true, false], draw: ['one', 'until'], wild: [true, false], call: ['auto', 'off'], hands: [true, false], same: [true, false], end: [true, false] };
    const names = Object.keys(rules);
    for (let mix = 0; mix < 2 ** names.length; mix += 1) {
      const options = { mode: 'custom', final: mix % 3 ? 'one' : 'last', ...Object.fromEntries(names.map((name, index) => [name, rules[name][(mix >> index) & 1]])) };
      const choose = randomPlay(randomFrom(mix + 1));
      const game = tableOf(options, 2 + (mix % 4), mix + 1).playOut((table, seat) => {
        choose(table, seat);
        expectNothingHidden(table);
        expectSomebodyPlaying(table);
        expectWholeDeck(table);
      }, 20000);
      expect(game.result().winners, JSON.stringify(options)).toHaveLength(1);
    }
  });

  test('until one person is left and with several alike, every mix of rules keeps the turn among who still plays, also when people leave', () => {
    test.setTimeout(180000);
    const rules = { stack: [true, false], draw: ['one', 'until'], wild: [true, false], call: ['auto', 'catch', 'off'], jump: [true, false], hands: [true, false], end: [true, false] };
    const mixes = Object.entries(rules).reduce((list, [name, values]) => list.flatMap((mix) => values.map((value) => ({ ...mix, [name]: value }))), [{ mode: 'custom', final: 'last', same: true, cards: 5 }]);
    const reasons = new Set();
    for (const [index, options] of mixes.entries()) for (const leaving of [false, true]) {
      const random = randomFrom(index * 2 + Number(leaving) + 1);
      const choose = randomPlay(random);
      const game = tableOf(options, 3 + (index % 4), index + 1);
      const check = () => {
        expectSomebodyPlaying(game);
        expectWholeDeck(game);
      };
      game.playOut((table, seat) => {
        if (leaving && !random.int(40)) table.leave(random.int(table.seats));
        else if (!random.int(3) && outOfTurnPlay(table, random)) check();
        if (!table.result() && table.turn().includes(seat)) choose(table, seat);
        check();
      }, 20000);
      reasons.add(game.result().reason);
    }
    expect([...reasons]).toEqual(expect.arrayContaining(['last', 'abandon']));
  });
});
