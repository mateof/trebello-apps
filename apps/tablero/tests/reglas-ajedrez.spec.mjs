import { expect, test } from '@playwright/test';
import { engine, event, rejection, table, types } from './mesa.mjs';

const chess = engine('ajedrez', 'Ajedrez');
const at = (square) => (8 - Number(square[1])) * 8 + 'abcdefgh'.indexOf(square[0]);

function from(fen, options) {
  const game = table('ajedrez', { options: { starts: 'seat0', ...options } });
  game.apply({ state: chess.start(game.context(null, true), () => {}, fen, 0), events: [] });
  return game;
}

function play(game, ...moves) {
  for (const move of moves) game.act(game.turn()[0], { type: 'move', from: at(move.slice(0, 2)), to: at(move.slice(2, 4)), promotion: move[4] });
  return game;
}

for (const [name, fen, depth, nodes] of [
  ['initial position', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -', 4, 197281],
  ['Kiwipete', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -', 3, 97862],
  ['en passant pins', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -', 5, 674624],
  ['promotions', 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -', 4, 422333],
  ['promotion with check', 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ -', 3, 62379],
  ['middlegame', 'r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - -', 3, 89890],
]) test(`perft matches the published count: ${name}`, () => {
  expect(chess.perft(chess.fromFen(fen), depth)).toBe(nodes);
});

test('checkmate ends the game for the side that gives it', () => {
  const game = play(table('ajedrez', { options: { starts: 'seat0' } }), 'f2f3', 'e7e5', 'g2g4', 'd8h4');
  expect(game.result()).toEqual({ winners: [1], draw: false, scores: null, reason: 'checkmate' });
  expect(game.view(null).history).toEqual(['f3', 'e5', 'g4', 'Qh4#']);
  expect(game.view(0).check).toBe(at('e1'));
  expect(game.turn()).toEqual([]);
  expect(rejection(() => game.rules.act(game.state, { type: 'resign' }, game.context(0, true)))).toBe('game_over');
});

test('stalemate is a draw', () => {
  expect(play(from('7k/8/5KQ1/8/8/8/8/8 w - -'), 'g6f7').result()).toMatchObject({ draw: true, winners: [], reason: 'stalemate' });
});

test('en passant works only right after the double step', () => {
  const game = play(from('4k3/3p4/8/4P3/8/8/8/4K2R b K -'), 'd7d5');
  expect(game.view(0).legal.moves).toContainEqual({ from: at('e5'), to: at('d6'), capture: true });
  const late = play(from('4k3/3p4/8/4P3/8/8/8/4K2R b K -'), 'd7d5', 'h1h2', 'e8e7');
  expect(rejection(() => play(late, 'e5d6'))).toBe('illegal_move');
  play(game, 'e5d6');
  expect(event(game, 'capture')).toEqual({ type: 'capture', seat: 0, piece: 'p', at: at('d5') });
  expect(game.view(0).board[at('d5')]).toBe('.');
  expect(game.view(0).last.san).toBe('exd6');
});

test('castling moves the rook and is refused through check, in check or after the king moved', () => {
  const game = play(from('4k3/8/8/8/8/8/8/R3K2R w KQ -'), 'e1g1');
  expect(event(game, 'castle')).toEqual({ type: 'castle', seat: 0, from: at('h1'), dest: at('f1') });
  expect(game.view(0).board.slice(56)).toBe('R....RK.');
  expect(rejection(() => play(from('4kr2/8/8/8/8/8/8/R3K2R w KQ -'), 'e1g1'))).toBe('illegal_move');
  expect(rejection(() => play(from('4k3/4r3/8/8/8/8/8/R3K2R w KQ -'), 'e1c1'))).toBe('in_check');
  expect(play(from('1r2k3/8/8/8/8/8/8/R3K2R w KQ -'), 'e1c1').view(0).last.san).toBe('O-O-O');
  expect(rejection(() => play(from('4k3/8/8/8/8/8/8/R3K2R w KQ -'), 'e1e2', 'e8e7', 'e2e1', 'e7e8', 'e1g1'))).toBe('illegal_move');
});

test('promotion needs a piece and accepts underpromotion', () => {
  const fen = '8/P6k/8/8/8/8/8/K7 w - -';
  expect(rejection(() => play(from(fen), 'a7a8'))).toBe('promotion_required');
  const game = play(from(fen), 'a7a8n');
  expect(game.view(0).last.san).toBe('a8=N');
  expect(event(game, 'promote')).toMatchObject({ at: at('a8'), piece: 'N' });
});

test('algebraic notation tells apart pieces that reach the same square', () => {
  expect(play(from('k7/8/8/8/8/8/K7/R6R w - -'), 'a1d1').view(0).last.san).toBe('Rad1');
  expect(play(from('k7/8/8/R7/8/8/8/R3K3 w - -'), 'a1a3').view(0).last.san).toBe('R1a3+');
  expect(play(from('7k/8/8/8/Q6Q/8/8/K6Q w - -'), 'h4e4').view(0).last.san).toBe('Qh4e4+');
});

test('threefold repetition, fifty moves and dead positions are automatic draws', () => {
  const loop = ['g1f3', 'g8f6', 'f3g1', 'f6g8'];
  const game = play(table('ajedrez', { options: { starts: 'seat0' } }), ...loop, ...loop);
  expect(game.result()).toMatchObject({ draw: true, reason: 'threefold' });
  const quiet = from('k7/8/8/8/8/8/8/K6R w - -');
  quiet.state.half = 99;
  expect(play(quiet, 'h1h2').result()).toMatchObject({ reason: 'fifty_moves' });
  expect(play(from('k7/8/8/8/8/8/1p6/K7 w - -'), 'a1b2').result()).toMatchObject({ reason: 'insufficient_material' });
  expect(chess.insufficient('k.b.....'.padEnd(62, '.') + 'BK')).toBe(false);
  expect(chess.insufficient('kn......'.padEnd(62, '.') + 'NK')).toBe(false);
});

test('a draw offer waits for the rival, who can accept, decline or play on', () => {
  const start = () => play(table('ajedrez', { options: { starts: 'seat0' } }).act(0, { type: 'offer_draw' }), 'e2e4');
  expect(start().view(1).draw).toEqual({ by: 0, canOffer: false, canAnswer: true });
  expect(start().act(1, { type: 'accept_draw' }).result()).toMatchObject({ draw: true, reason: 'agreement' });
  expect(start().act(1, { type: 'decline_draw' }).view(1).draw.by).toBe(null);
  expect(play(start(), 'e7e5').view(0).draw).toEqual({ by: null, canOffer: true, canAnswer: false });
  expect(rejection(() => table('ajedrez', { options: { starts: 'seat0' } }).act(0, { type: 'accept_draw' }))).toBe('no_offer');
});

test('the clock counts only the player to move and adds the increment', () => {
  const game = table('ajedrez', { options: { clock: '10+5', starts: 'seat0' } });
  const timer = () => game.rules.timer(game.state, game.context(null));
  expect(timer()).toBe(600000);
  game.now += 20000;
  expect(timer()).toBe(580000);
  play(game, 'e2e4');
  expect(game.view(1).clock.left).toEqual([585000, 600000]);
  game.now += 1000;
  expect(game.view(1).clock).toMatchObject({ left: [585000, 599000], running: 1 });
  game.now += 700000;
  play(game, 'e7e5');
  expect(game.result()).toMatchObject({ winners: [0], reason: 'timeout' });
  expect(types(game)).toEqual(['end']);
});

test('one day per move gives the full day back and running out against a bare king is a draw', () => {
  const game = table('ajedrez', { options: { clock: '1d', starts: 'seat0' } });
  game.now += 80000000;
  expect(play(game, 'e2e4').view(0).clock.left[0]).toBe(86400000);
  expect(from('k7/8/8/8/8/8/8/K6R w - -', { clock: '5+0' }).timeout().result()).toMatchObject({ draw: true, reason: 'timeout_draw' });
  expect(table('ajedrez').rules.timer(table('ajedrez').state, { now: 0 })).toBe(undefined);
});

test('leaving or resigning gives the game to the rival', () => {
  expect(table('ajedrez').leave(1).result()).toMatchObject({ winners: [0], reason: 'abandon' });
  expect(table('ajedrez', { options: { starts: 'seat1' } }).act(1, { type: 'resign' }).result()).toMatchObject({ winners: [0], reason: 'resign' });
});

test('taken pieces and material are listed for the seat that took them', () => {
  const view = play(table('ajedrez', { options: { starts: 'seat1' } }), 'e2e4', 'd7d5', 'e4d5').view(null);
  expect(view).toMatchObject({ white: 1, taken: [[], ['p']], material: [38, 39] });
});
