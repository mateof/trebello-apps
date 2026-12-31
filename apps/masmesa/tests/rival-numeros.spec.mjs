import { expect, test } from '@playwright/test';
import { BotLab } from '../../../tests/harness/bots.mjs';

const LEVELS = ['easy', 'normal', 'hard'];
const [RED, BLUE, GREEN, BLACK] = [0, 1, 2, 3];
const JOKER = 104;
const tile = (number, color, copy = 0) => copy * 52 + color * 13 + number - 1;
const run = (from, to, color, copy = 0) => Array.from({ length: to - from + 1 }, (_nothing, i) => tile(from + i, color, copy));

function viewOf(lab, { hand, table = [], opened = true, counts = [hand.length, 9] }) {
  const game = lab.start();
  Object.assign(game.state, { current: 0, table, opened: [opened, true], hands: [hand, Array.from({ length: counts[1] }, (_nothing, i) => 90 + i)] });
  return game.view(0);
}

const placed = ({ action }, view) => (action.groups ?? []).flat().filter((id) => !view.table.flat().includes(id)).sort((one, other) => one - other);

test('every level finishes whole games with legal turns only', () => {
  const lab = new BotLab('masmesa', 'numeros');
  for (let seed = 1; seed <= 9; seed += 1) {
    lab.reseed(seed);
    const game = lab.start({ opening: [0, 30, 50][seed % 3], rounds: seed % 4 ? 1 : 3 }, 2 + (seed % 3));
    game.play((seat) => LEVELS[(seat + seed) % 3], ({ answer }) => expect(answer.hard).toBe(0));
    expect(game.result().winners.length).toBeGreaterThan(0);
  }
});

test('its answer does not change with the hidden tiles', () => {
  const lab = new BotLab('masmesa', 'numeros');
  lab.reseed(4);
  const game = lab.start();
  for (let turn = 0; turn < 30 && !game.result(); turn += 1) {
    const seat = game.turn();
    lab.reseed(turn);
    const { action } = game.ask('hard', seat);
    const other = 1 - seat;
    const hidden = lab.random.shuffle([...game.state.hands[other], ...game.state.stock]);
    const original = structuredClone(game.state);
    game.state.hands[other] = hidden.splice(0, original.hands[other].length);
    game.state.stock = hidden;
    lab.reseed(turn);
    expect(game.ask('hard', seat).action).toEqual(action);
    game.state = original;
    game.act(action, seat);
  }
});

test('waits until it can open and then opens with enough points', () => {
  const lab = new BotLab('masmesa', 'numeros');
  for (const level of LEVELS) {
    const low = viewOf(lab, { hand: [...run(1, 4, RED), tile(9, BLUE)], opened: false });
    expect(lab.ask(low, { level }).action).toEqual({ type: 'draw' });
    const high = viewOf(lab, { hand: [...run(1, 4, RED), ...run(9, 11, BLUE), tile(6, BLACK)], opened: false });
    expect(placed(lab.ask(high, { level }), high)).toEqual([...run(1, 4, RED), ...run(9, 11, BLUE)]);
  }
});

test('normal takes a tile from one group to finish its own and hard rearranges several', () => {
  const lab = new BotLab('masmesa', 'numeros');
  const one = viewOf(lab, { hand: [tile(7, RED), tile(7, GREEN), tile(1, BLACK)], table: [run(4, 7, BLUE)] });
  expect(placed(lab.ask(one, { level: 'normal' }), one)).toEqual([tile(7, RED), tile(7, GREEN)]);
  const several = viewOf(lab, { hand: [tile(7, RED), tile(1, BLACK, 1)], table: [run(4, 7, BLUE), run(7, 10, GREEN)] });
  expect(lab.ask(several, { level: 'normal' }).action.type).toBe('draw');
  expect(placed(lab.ask(several, { level: 'hard' }), several)).toEqual([tile(7, RED)]);
});

test('hard keeps its joker while nobody is close to going out and spends it in danger', () => {
  const lab = new BotLab('masmesa', 'numeros');
  const hand = [JOKER, ...run(3, 5, RED), tile(9, BLUE), tile(12, BLACK), tile(1, GREEN)];
  const calm = viewOf(lab, { hand, counts: [7, 12] });
  expect(placed(lab.ask(calm, { level: 'hard' }), calm)).toEqual(run(3, 5, RED));
  const danger = viewOf(lab, { hand, counts: [7, 2] });
  expect(placed(lab.ask(danger, { level: 'hard' }), danger)).toContain(JOKER);
});

test('goes out whenever the whole rack fits', () => {
  const lab = new BotLab('masmesa', 'numeros');
  const view = viewOf(lab, { hand: [JOKER, tile(8, BLUE), tile(3, BLUE)], table: [run(4, 7, BLUE), run(10, 12, RED)] });
  expect(placed(lab.ask(view, { level: 'hard' }), view)).toHaveLength(3);
});

test('leaves alone the groups it does not need', () => {
  const lab = new BotLab('masmesa', 'numeros');
  const table = [run(1, 6, RED), run(7, 9, RED), [tile(2, BLUE), tile(2, GREEN), tile(2, BLACK)]];
  const view = viewOf(lab, { hand: [tile(10, RED), tile(5, BLACK)], table });
  const { action } = lab.ask(view, { level: 'hard' });
  expect(action.groups).toEqual([table[0], [...table[1], tile(10, RED)], table[2]]);
});
