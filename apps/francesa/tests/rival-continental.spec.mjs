import { expect, test } from '@playwright/test';
import { faltan } from './partida-ronda.mjs';
import { arranged, fairPlay } from './rival-ronda.mjs';

const lab = fairPlay('continental', [[3, { hands: 3 }], [2, { hands: 3, buy: 'free' }], [4, { hands: 3, buy: 'none', rescue: false }], [6, { hands: 3 }], [5, { hands: 5, buy: 'free' }]]);

const holding = (mine, { melds = [], step = 'play', round = 2, top = 'd13', ...more } = {}) => (state) => {
  const free = faltan(state.seats > 4 ? 3 : 2, mine, top, melds.map(({ cards }) => cards));
  return {
    round, turn: 0, step, offer: null, melds, laidNow: false, thrower: state.seats - 1, drawn: step === 'play' ? { from: 'stock', card: mine.at(-1) } : null,
    down: state.down.map((_, seat) => melds.some((meld) => meld.seat === seat)), hands: state.hands.map((_, seat) => (seat ? free.splice(0, 7) : mine.slice())), discards: [free.pop(), top], stock: free, ...more,
  };
};
const MINE = [{ kind: 'set', rank: 7, cards: ['h7', 'p7', 'd7'], seat: 0 }, { kind: 'run', suit: 't', low: 9, cards: ['t9', 't10', 't11', 't12b'], seat: 0 }];

for (const level of lab.levels) {
  test(`continental: ${level} lays the contract down as soon as it holds it`, () => {
    const game = arranged(lab, 3, {}, holding(['h7', 'p7', 'd7', 't9', 't10', 't11', 'j1', 'p2', 'h4']));
    const { action } = game.ask(level, 0);
    expect(action.type).toBe('lay');
    expect(action.melds).toHaveLength(2);
  });

  test(`continental: ${level} gets rid of what fits on the table before throwing`, () => {
    const game = arranged(lab, 3, {}, holding(['h7b', 'p2', 'd12'], { melds: MINE }));
    expect(game.ask(level, 0).action).toMatchObject({ type: 'add', card: 'h7b', meld: 0 });
  });

  test(`continental: ${level} never throws a joker while it has another card to throw`, () => {
    const game = arranged(lab, 3, {}, holding(['h7', 'p3', 'd9', 't1', 't10', 'h12', 'j1', 'p5', 'h4']));
    for (let time = 0; time < 12; time += 1) expect(game.ask(level, 0).action.card).not.toBe('j1');
  });

  test(`continental: ${level} takes a joker from the pile`, () => {
    const game = arranged(lab, 3, {}, holding(['h7', 'p3', 'd9', 't1', 't10', 'h12', 'p5', 'h4'], { step: 'draw', top: 'j1' }));
    expect(game.ask(level, 0).action).toEqual({ type: 'draw', from: 'discard' });
  });
}

test('continental: hard buys the card it needs and lets the useless one go', () => {
  const mine = ['h7', 'p7', 't9', 't10', 't11', 'h2', 'p13', 'd4'];
  const offer = { asked: [0], answers: {}, until: 1e15 };
  const asking = (top) => arranged(lab, 3, {}, holding(mine, { step: 'offer', top, turn: 2, thrower: 1, offer })).ask('hard', 0).action.type;
  expect(asking('d7')).toBe('buy');
  expect(asking('d11')).toBe('pass');
});
