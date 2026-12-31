import { expect, test } from '@playwright/test';
import { BotLab } from '../../../tests/harness/bots.mjs';

const SEEDS = Array.from({ length: 12 }, (_, index) => index + 1);
const labs = {};
const labOf = (id) => (labs[id] ??= new BotLab('baraja', id));

function every(id, levels, setUp, check) {
  const lab = labOf(id);
  for (const level of levels) for (const seed of SEEDS) {
    lab.reseed(seed, seed);
    const game = setUp(lab);
    check(game.ask(level).action, `${level} ${seed}`, game);
  }
}

function place(lab, seats, changes, options = {}) {
  const game = lab.start(options, seats);
  Object.assign(game.state, changes);
  return game;
}

test.describe('escoba', () => {
  const ALL = ['easy', 'normal', 'hard'];
  const table = (hand, cards, changes = {}) => (lab) => place(lab, 2, { turn: 0, dealer: 1, table: cards, hands: [hand, ['c1', 'c2', 'c4']], ...changes });

  test('sweeps the table when it can', () => {
    every('escoba', ALL, table(['c7', 'e2', 'b10'], ['o3', 'c5']), (action, name) => expect(action, name).toMatchObject({ card: 'c7', capture: expect.arrayContaining(['o3', 'c5']) }));
  });

  test('still sweeps the table when there is no time to imagine a deal', () => {
    const lab = labOf('escoba');
    for (const level of ['normal', 'hard']) for (const seed of SEEDS) {
      lab.reseed(seed, seed);
      const game = table(['c7', 'e2', 'b10'], ['o3', 'c5'])(lab);
      const answer = lab.ask(game.view(0), { level, memory: game.memory[0], events: game.events[0], budget: 10 });
      expect(answer.action, `${level} ${seed}`).toMatchObject({ card: 'c7' });
    }
  });

  test('takes the seven of oros rather than an ordinary card', () => {
    every('escoba', ALL, table(['e10', 'e4', 'b2'], ['o7', 'c7', 'b12']), (action, name) => expect(action, name).toMatchObject({ card: 'e10', capture: ['o7'] }));
  });

  test('does not leave a sum that the next one sweeps when another card is as good', () => {
    every('escoba', ['hard'], table(['e3', 'e10'], ['b11']), (action, name) => expect(action.card, name).toBe('e10'));
  });

  test('knows at the end which cards are left', () => {
    const lab = labOf('escoba');
    for (const seed of SEEDS) {
      lab.reseed(seed, seed);
      const game = lab.start({}, 2);
      while (!game.state.last) {
        const seat = game.turn();
        game.act(game.ask('hard', seat).action, seat);
        const { seen } = game.memory[seat];
        expect(new Set(seen).size).toBe(seen.length);
      }
      expect(Math.max(...game.memory.map((memory) => memory.seen.length))).toBeGreaterThan(20);
    }
  });
});

test.describe('chinchon', () => {
  const ALL = ['easy', 'normal', 'hard'];
  const RUN = ['o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'o7'];
  const held = (hand, changes = {}, options = {}) => (lab) => place(lab, 2, { turn: 0, step: 'discard', drawn: { card: hand.at(-1), from: 'stock' }, hands: [hand, ['c1', 'c4', 'e7', 'b2', 'b10', 'e12', 'c11']], ...changes }, options);

  test('its fast count is the one of the rules', () => {
    const lab = labOf('chinchon');
    let counted = 0;
    for (const [deck, jokers] of [[40, 0], [48, 0], [40, 1], [48, 2]]) for (const seed of SEEDS) {
      lab.reseed(seed, seed);
      const game = lab.start({ deck, jokers }, 2);
      for (let step = 0; step < 60 && game.state.phase !== 'between'; step += 1) {
        const view = game.view(1 - game.turn());
        const mine = lab.bot.left(view.hand, deck, false);
        const { points } = view.plan;
        if (mine > -20 && jokers < 2) expect(mine, view.hand.join()).toBe(points || -10);
        if (mine > -20) expect(mine, view.hand.join()).toBeGreaterThanOrEqual(points || -10);
        counted += 1;
        const { legal, step: moment } = game.view();
        game.act(moment === 'draw' ? { type: 'draw', from: lab.random.pick(['stock', 'discard']) } : { type: 'discard', card: lab.random.pick(legal.filter(({ type }) => type === 'discard')).card });
      }
    }
    expect(counted).toBeGreaterThan(2000);
  });

  test('closes with a chinchon, and with everything in groups', () => {
    every('chinchon', ALL, held([...RUN, 'b12']), (action, name) => expect(action, name).toEqual({ type: 'close', card: 'b12' }));
    every('chinchon', ALL, held(['o1', 'c1', 'e1', 'b5', 'b6', 'b7', 'b10', 'e4']), (action, name) => expect(action, name).toEqual({ type: 'close', card: 'e4' }));
  });

  test('takes the card that completes a group and never breaks one to discard', () => {
    every('chinchon', ALL, held(['o7', 'c7', 'e2', 'e3', 'e4', 'b1', 'c12'], { step: 'draw', drawn: null, discards: ['b7'] }), (action, name) => expect(action, name).toEqual({ type: 'draw', from: 'discard' }));
    every('chinchon', ALL, held(['o7', 'c7', 'b7', 'e2', 'e3', 'e4', 'b12', 'c11'], {}, { closeAt: 0 }), (action, name) => expect(['b12', 'c11'], name).toContain(action.card));
  });

  test('does not give the next one the card that it is collecting', () => {
    every('chinchon', ['hard'], (lab) => {
      const game = held(['o1', 'c3', 'e5', 'b6', 'c12', 'e12', 'b10', 'o10'], { discards: ['b1'] })(lab);
      game.memory[0] = { round: 1, pile: ['b1'], takes: 0, held: [[], ['o11', 'o12']] };
      game.events[0] = [];
      return game;
    }, (action, name) => expect(action.card, name).not.toBe('o10'));
  });

  test('ends the hand when there is nothing left to draw, instead of taking discards for ever', () => {
    const lab = labOf('chinchon');
    for (const level of ALL) for (const seed of SEEDS.slice(0, 4)) {
      lab.reseed(seed, seed);
      const game = lab.start({ closeAt: 0 }, 4);
      Object.assign(game.state, { recycled: 3, stock: game.state.stock.slice(0, 2) });
      let steps = 0;
      while (game.state.phase !== 'between' && !game.result()) {
        game.act(game.ask(level).action);
        steps += 1;
        expect(steps, level).toBeLessThan(200);
      }
    }
  });
});

test.describe('cinquillo', () => {
  const rows = { o: { low: 4, high: 6 }, c: { low: 5, high: 5 }, e: null, b: null };
  const table = (hand, others, options) => (lab) => place(lab, 2, { turn: 0, opened: true, rows, lastPlay: null, hands: [hand, others] }, options);

  const MINE = ['o7', 'o10', 'o11', 'o12', 'c6'];
  const THEIRS = ['o', 'c', 'e', 'b'].flatMap((suit) => [1, 2, 3, 4, 5, 6, 7, 10, 11, 12].map((rank) => suit + rank)).filter((card) => !['o4', 'o5', 'o6', 'c5', ...MINE].includes(card));

  test('goes out when it can', () => {
    every('cinquillo', ['easy', 'normal'], table(['o7'], ['c4', 'c3']), (action, name) => expect(action, name).toEqual({ type: 'play', card: 'o7' }));
  });

  test('opens the way to its own cards and holds the one that the other needs', () => {
    every('cinquillo', ['normal'], table(MINE, THEIRS), (action, name) => expect(action, name).toEqual({ type: 'play', card: 'o7' }));
  });

  test('a rival who passed is never imagined with the card that it lacked', () => {
    const lab = labOf('cinquillo');
    lab.reseed(2, 2);
    const game = lab.start({}, 4);
    let passes = 0;
    while (!game.result()) {
      const seat = game.turn();
      const paused = game.state.phase === 'between';
      game.act(game.ask('normal', seat).action, seat);
      const { lacks } = game.memory[seat];
      if (paused || game.state.phase === 'between') continue;
      lacks.forEach((masks, other) => masks.forEach((mask, suit) => {
        for (const card of game.state.hands[other]) if (card[0] === 'oceb'[suit]) expect(mask & (1 << [1, 2, 3, 4, 5, 6, 7, 10, 11, 12].indexOf(Number(card.slice(1))))).toBe(0);
        passes += mask ? 1 : 0;
      }));
    }
    expect(passes).toBeGreaterThan(50);
  });
});

test.describe('siete y media', () => {
  const BOTH = ['easy', 'normal'];
  const table = (mine, changes = {}) => (lab) => {
    const game = place(lab, 2, { dealer: 1, bank: 1, phase: 'players', status: ['playing', 'bank'], bets: [5, 0], hands: [mine, ['c3']], shown: [false, false], ...changes });
    return game;
  };

  test('asks for more with half a point and stands with seven', () => {
    every('sieteymedia', BOTH, table(['o12']), (action, name) => expect(action, name).toEqual({ type: 'hit' }));
    every('sieteymedia', BOTH, table(['o7']), (action, name) => expect(action, name).toEqual({ type: 'stand' }));
  });

  test('as the bank it stands as soon as it beats everybody, and goes on while it surely loses', () => {
    const bank = (mine, open) => table(['o4'], { dealer: 0, bank: 0, phase: 'bank', status: ['playing', 'stood'], bets: [0, 5], hands: [mine, open], shown: [true, false] });
    every('sieteymedia', ['normal'], bank(['o2', 'c1'], ['b1', 'e6']), (action, name) => expect(action, name).toEqual({ type: 'hit' }));
    every('sieteymedia', BOTH, bank(['o5', 'c1'], ['b12', 'e6']), (action, name) => expect(action, name).toEqual({ type: 'hit' }));
    every('sieteymedia', BOTH, bank(['o7'], ['b1', 'e12']), (action, name) => expect(action, name).toEqual({ type: 'stand' }));
  });

  test('counts the cards on the table before asking for another', () => {
    const lab = labOf('sieteymedia');
    const figures = ['o10', 'o11', 'o12', 'c10', 'c11', 'c12', 'e10', 'e11', 'e12', 'b10', 'b11', 'b12'];
    const ask = (seen) => {
      lab.reseed(1, 1);
      const game = table(['o5'])(lab);
      const view = game.view(0);
      view.players[1].shown = [null, ...seen];
      return lab.ask(view, { level: 'normal', options: game.options }).action.type;
    };
    expect(ask(figures)).toBe('stand');
    expect(ask(['e3', 'e4', 'e5', 'e6', 'e7', 'b3', 'b4', 'b5', 'b6', 'b7', 'c3', 'c4', 'c5', 'c6', 'c7', 'o3', 'o4', 'o6', 'o7'])).toBe('hit');
  });

  test('bets more with a good first card than with a bad one', () => {
    const lab = labOf('sieteymedia');
    const mean = (card) => SEEDS.reduce((total, seed) => {
      lab.reseed(seed, seed);
      const game = place(lab, 2, { dealer: 1, bank: 1, hands: [[card], ['c3']], phase: 'bets', status: ['betting', 'bank'] });
      return total + game.ask('normal', 0).action.amount;
    }, 0) / SEEDS.length;
    expect(mean('o7')).toBeGreaterThan(mean('o4') + 2);
  });
});
