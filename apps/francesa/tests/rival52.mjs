import { expect, test } from '@playwright/test';
import { BotLab } from '../../../tests/harness/bots.mjs';

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
export const DECK = ['p', 'h', 'd', 't'].flatMap((suit) => Array.from({ length: 13 }, (_, index) => suit + (index + 1)));
const labs = {};
const copy = (value) => JSON.parse(JSON.stringify(value));

export const labOf = (id) => (labs[id] ??= new BotLab('francesa', id));

export function dealt(hand, seats = 4) {
  const rest = DECK.filter((card) => !hand.includes(card));
  return [hand, ...Array.from({ length: seats - 1 }, (_, seat) => rest.filter((_card, index) => index % (seats - 1) === seat))];
}

export function every(id, levels, { seats = 4, options = {}, changes, gone = [] }, check) {
  const lab = labOf(id);
  for (const level of levels) for (const seed of SEEDS) {
    lab.reseed(seed, seed);
    const game = lab.start(options, seats);
    Object.assign(game.state, typeof changes === 'function' ? changes(game.state) : changes);
    game.events[game.turn()] = gone.flatMap((card) => [{ type: 'play', seat: 1, card }, { type: 'trick' }]);
    check(game.ask(level).action, `${level} ${seed}`);
  }
}

function stroll(id, seats, options, seed, visit) {
  const lab = labOf(id);
  lab.reseed(seed, seed);
  const game = lab.start(options, seats);
  while (!game.result()) {
    if (game.steps > 5000) throw new Error(`${id} never ends`);
    const seat = game.turn();
    const { answer, view } = visit({ lab, game, seat, level: lab.levels[(seat + seed) % lab.levels.length] });
    expect(answer.hard, `${id} ${JSON.stringify(view.legal)}`).toBe(0);
    game.act(answer.action, seat);
  }
  return game;
}

const answered = ({ game, seat, level }) => {
  const answer = game.ask(level, seat);
  return { answer, view: answer.asked.view };
};

export function fairPlay(id, tables, hide) {
  test(`${id}: plays whole games by the rules at every level and never says a move was hard`, () => {
    test.setTimeout(240000);
    let decisions = 0;
    for (const [seats, options] of tables) for (const seed of [1, 2, 3]) decisions += stroll(id, seats, options, seed, answered).steps;
    expect(decisions).toBeGreaterThan(300);
  });

  test(`${id}: gives the same answer when the cards it cannot see are swapped`, () => {
    test.setTimeout(240000);
    let changed = 0;
    for (const [seats, options] of tables.slice(0, 2)) stroll(id, seats, options, 5, ({ lab, game, seat, level }) => {
      const asked = { seats, options: game.options, level, memory: game.memory[seat], events: game.events[seat] };
      const before = copy(game.state);
      const view = game.view(seat);
      lab.reseed(77, 5 + game.steps);
      const answer = lab.ask(view, asked);
      if (game.state.phase !== 'between') {
        hide(game.state, seat);
        if (JSON.stringify(game.state) !== JSON.stringify(before)) changed += 1;
        const other = game.view(seat);
        expect(other).toEqual(view);
        lab.reseed(77, 5 + game.steps);
        expect(lab.ask(other, asked)).toEqual(answer);
        game.state = before;
      }
      game.memory[seat] = answer.memory;
      game.events[seat] = [];
      return { answer, view };
    });
    expect(changed).toBeGreaterThan(20);
  });

  test(`${id}: still plays by the rules without memory or without time`, () => {
    test.setTimeout(240000);
    const [seats, options] = tables[0];
    stroll(id, seats, options, 3, ({ lab, game, seat, level }) => {
      const view = game.view(seat);
      return { answer: lab.ask(view, { seats, options: game.options, level, missed: true }), view };
    });
    const lab = labOf(id);
    lab.spent = () => 1e9;
    try {
      stroll(id, seats, options, 4, answered);
    } finally {
      lab.spent = () => 0;
    }
  });
}

export function swapHands(state, seat, spare = []) {
  const loose = [...state.hands.flatMap((hand, other) => (other === seat ? [] : hand)), ...spare].reverse();
  state.hands = state.hands.map((hand, other) => (other === seat ? hand : hand.map(() => loose.shift())));
  return loose;
}
