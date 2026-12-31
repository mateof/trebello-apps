import { expect, test } from '@playwright/test';
import { BotLab } from '../../../tests/harness/bots.mjs';

const TABLES = {
  mus: [
    [2, {}], [4, {}], [2, { kings: 4, stones: 30, wins: 2 }], [4, { kings: 4, stones: 30, wins: 3 }], [4, { wins: 2 }],
  ],
  escoba: [
    [2, {}], [3, { target: 21, seventy: 'primiera' }], [4, {}], [4, { pairs: false, forced: true, handSweep: false }], [2, { forced: true, seventy: 'primiera' }],
  ],
  chinchon: [
    [2, {}], [3, { limit: 50, closeAt: 0, jokers: 1 }], [4, { jokers: 2, chinchon: 'minus25', limit: 50 }], [5, { limit: 50, layOff: false, chinchon: 'minus50' }], [6, { limit: 50, closeAt: 3, reentry: false }],
  ],
  cinquillo: [
    [2, {}], [3, { scoring: 'points' }], [4, { hands: 5 }], [5, { hands: 1 }], [6, { scoring: 'points', hands: 3 }],
  ],
  sieteymedia: [
    [2, {}], [3, { bank: 'seven', chips: 50, maxBet: 20 }], [5, { laps: 1 }], [8, { chips: 50, maxBet: 20 }], [4, { laps: 3, maxBet: 5, chips: 200 }],
  ],
};
const IDS = Object.keys(TABLES);
const labs = {};
const labOf = (id) => (labs[id] ??= new BotLab('baraja', id));
const copy = (value) => JSON.parse(JSON.stringify(value));

function stroll(id, seats, options, seed, visit) {
  const lab = labOf(id);
  lab.reseed(seed, seed);
  const game = lab.start(options, seats);
  while (!game.result()) {
    if (game.steps > 5000) throw new Error(`${id} never ends`);
    const seat = game.turn();
    const { answer, asked } = visit({ lab, game, seat, level: lab.levels[(seat + seed) % lab.levels.length] });
    expect(answer.hard, `${id} ${JSON.stringify(asked.view.legal)}`).toBe(0);
    game.act(answer.action, seat);
  }
  return game;
}

const answered = ({ game, seat, level }) => {
  const answer = game.ask(level, seat);
  return { answer, asked: answer.asked };
};

for (const id of IDS) {
  test(`${id}: plays whole games by the rules with every number of players and every option, and never says it was hard`, () => {
    test.setTimeout(180000);
    let decisions = 0;
    for (const [seats, options] of TABLES[id]) for (const seed of [1, 2, 3, 4]) decisions += stroll(id, seats, options, seed, answered).steps;
    expect(decisions).toBeGreaterThan(1000);
  });

  test(`${id}: its view hides what its seat cannot see and the same view gets the same answer`, () => {
    test.setTimeout(180000);
    let changed = 0;
    for (const [seats, options] of TABLES[id].slice(0, 3)) stroll(id, seats, options, 5, ({ lab, game, seat, level }) => {
      const asked = { seats, options: game.options, level, memory: game.memory[seat], events: game.events[seat] };
      const before = copy(game.state);
      const view = game.view(seat);
      lab.reseed(77, 5 + game.steps);
      const answer = lab.ask(view, asked);
      if (game.state.phase !== 'between') {
        hide(game.state, seat, id);
        if (JSON.stringify(game.state) !== JSON.stringify(before)) changed += 1;
        const other = game.view(seat);
        expect(other).toEqual(view);
        lab.reseed(77, 5 + game.steps);
        expect(lab.ask(other, asked)).toEqual(answer);
        game.state = before;
      }
      game.memory[seat] = answer.memory;
      game.events[seat] = [];
      return { answer, asked: { view } };
    });
    expect(changed).toBeGreaterThan(20);
  });

  test(`${id}: still plays by the rules after losing its memory, or with no time left`, () => {
    test.setTimeout(180000);
    for (const [seats, options] of TABLES[id].slice(1, 3)) {
      stroll(id, seats, options, 3, ({ lab, game, seat, level }) => {
        const view = game.view(seat);
        return { answer: lab.ask(view, { seats, options: game.options, level, missed: true }), asked: { view } };
      });
      const lab = labOf(id);
      lab.spent = () => 1e9;
      try {
        stroll(id, seats, options, 4, answered);
      } finally {
        lab.spent = () => 0;
      }
    }
  });
}

function hide(state, seat, id) {
  const others = state.hands.flatMap((hand, other) => (other === seat ? [] : hand.filter((_, index) => id !== 'sieteymedia' || (index === 0 && !state.shown[other]))));
  const deck = [...others, ...(state.stock ?? [])].reverse();
  const loose = id === 'mus' ? redealt(state, seat, deck) : deck;
  state.hands = state.hands.map((hand, other) => (other === seat ? hand : hand.map((card, index) => (id !== 'sieteymedia' || (index === 0 && !state.shown[other]) ? loose.shift() : card))));
  if (state.stock) state.stock = loose;
}

function redealt(state, seat, deck) {
  return state.phase === 'mus' || state.phase === 'discard' || state.phase === 'grande' || state.phase === 'chica' ? deck : [...state.hands.flatMap((hand, other) => (other === seat ? [] : hand.slice().reverse())), ...state.stock.slice().reverse()];
}
