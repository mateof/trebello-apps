import { expect, test } from '@playwright/test';
import { BotLab } from '../../../tests/harness/bots.mjs';
import { torneo } from '../../../tools/juegos-torneo.mjs';

const LEVELS = ['easy', 'normal', 'hard'];
const SEEDS = Array.from({ length: 20 }, (_, index) => index + 1);
let shared;
const labOf = () => (shared ??= new BotLab('baraja', 'mus'));

function dealt(seed, hands, changes = {}, options = {}) {
  const lab = labOf();
  lab.reseed(seed, seed);
  const game = lab.start(options, hands.length);
  const { state } = game;
  const used = hands.flat();
  Object.assign(state, { mano: 0, dealer: hands.length - 1, hands, stock: state.hands.flat().concat(state.stock).filter((card) => !used.includes(card)) });
  game.act({ type: 'cut' }, 0);
  Object.assign(game.state, changes);
  return game;
}

const often = (levels, setUp, wanted) => {
  for (const level of levels) for (const seed of SEEDS) {
    const { action } = setUp(seed).ask(level);
    expect(wanted(action), `${level} ${seed} ${JSON.stringify(action)}`).toBe(true);
  }
};

const share = (level, setUp, wanted, seeds = 120) => {
  let hits = 0;
  for (let seed = 1; seed <= seeds; seed += 1) if (wanted(setUp(seed).ask(level).action)) hits += 1;
  return hits / seeds;
};

const NUTS = ['o12', 'c12', 'e12', 'b12'];
const RAG = ['o7', 'c6', 'e5', 'b4'];
const FAIR = ['o11', 'c7', 'e6', 'b10'];

test('its fast hand values are the ones of the rules', () => {
  const lab = labOf();
  const rows = [];
  for (const kings of [8, 4]) for (let seed = 1; seed <= 200; seed += 1) {
    lab.reseed(seed, seed);
    const game = lab.start({ kings }, 2);
    const mine = game.view(0).mine;
    const fast = lab.bot.judge(game.view(0).hand, kings);
    expect([fast.pares, fast.juego], game.view(0).hand.join()).toEqual([mine.pares?.value ?? 0, mine.juegoValue]);
    game.act({ type: 'cut' }, game.turn());
    while (!game.state.last) game.act({ type: 'pass' });
    const [one, two] = [0, 1].map((seat) => lab.bot.judge(game.state.hands[seat], kings));
    const names = ['grande', 'chica', 'pares', 'juego', 'punto'];
    for (const { lance, seat } of game.state.last.rows) {
      const at = names.indexOf(lance);
      if (one.codes[at] !== two.codes[at]) expect(one.codes[at] > two.codes[at] ? 0 : 1, `${lance} ${game.state.hands.join(' ')}`).toBe(seat);
      else expect(seat).toBe(game.state.mano);
      rows.push(lance);
    }
  }
  expect(rows.length).toBeGreaterThan(1000);
});

test('never lets go a lance that it cannot lose, not even to an ordago', () => {
  for (const bet of [{ type: 'bet', amount: 2 }, { type: 'bet', amount: 5 }, { type: 'ordago' }]) {
    often(LEVELS, (seed) => dealt(seed, [NUTS, RAG]).act({ type: 'pass' }, 0).act(bet, 1), (action) => action.type !== 'decline');
  }
});

test('does not accept an ordago with a hand that loses to almost any other', () => {
  often(LEVELS, (seed) => dealt(seed, [['o4', 'c5', 'e6', 'b7'], NUTS]).act({ type: 'pass' }, 0).act({ type: 'ordago' }, 1), (action) => action.type === 'decline');
});

test('risks everything when letting go would lose the game, and not when it is far ahead', () => {
  const ordago = (action) => action.type === 'ordago';
  const lost = (seed) => dealt(seed, [['o12', 'c11', 'e7', 'b6'], RAG], { stones: [10, 39] });
  const ahead = (seed) => dealt(seed, [['o12', 'c11', 'e7', 'b6'], RAG], { stones: [38, 5] });
  for (const level of ['normal', 'hard']) {
    expect(share(level, lost, ordago), level).toBeGreaterThan(0.5);
    expect(share(level, ahead, ordago), level).toBeLessThan(0.1);
  }
});

test('bluffs now and then, never always, and more when it is behind', () => {
  const speaks = (action) => action.type !== 'pass';
  const weak = (stones) => (seed) => dealt(seed, [RAG, FAIR], { stones });
  const [easy, normal, hard] = LEVELS.map((level) => share(level, weak([0, 0]), speaks));
  expect(easy).toBeLessThan(0.15);
  for (const rate of [normal, hard]) {
    expect(rate).toBeGreaterThan(0.03);
    expect(rate).toBeLessThan(0.5);
  }
  expect(share('hard', weak([5, 25]), speaks, 300)).toBeGreaterThan(share('hard', weak([20, 20]), speaks, 300));
});

test('keeps its kings and throws the card that is worth the least', () => {
  for (const level of ['normal', 'hard']) for (const seed of SEEDS) {
    const lab = labOf();
    lab.reseed(seed, seed);
    const game = lab.start({}, 4);
    game.state.hands[0] = ['o12', 'c12', 'e4', 'b6'];
    const { action, memory } = lab.ask({ ...game.view(0), phase: 'discard' }, { level, seats: 4, options: game.options });
    expect(action.cards, `${level} ${seed}`).toContain('e4');
    expect(action.cards.some((card) => card.endsWith('12')), `${level} ${seed}`).toBe(false);
    expect(memory.gone).toEqual(action.cards);
  }
});

test('cuts with a great hand and wants mus with a poor one', () => {
  const lab = labOf();
  const say = (hand, seed, level) => {
    lab.reseed(seed, seed);
    const game = lab.start({}, 2);
    game.state.hands[game.turn()] = hand;
    return game.ask(level).action.type;
  };
  for (const level of LEVELS) for (const seed of SEEDS) {
    expect(say(['o12', 'c12', 'e12', 'b1'], seed, level), level).toBe('cut');
    expect(say(RAG, seed, level), level).toBe('mus');
  }
});

const simple = (open, answer) => (view) => {
  if (view.phase === 'between') return { type: 'continue' };
  if (view.phase === 'mus') return { type: 'cut' };
  return view.bet.seat === null ? open(view) : answer(view);
};
const FIXED = {
  'bets on everything': simple(() => ({ type: 'bet', amount: 2 }), () => ({ type: 'accept' })),
  'bets high on everything': simple(() => ({ type: 'bet', amount: 5 }), () => ({ type: 'accept' })),
  'bets on everything and runs from any raise': simple(() => ({ type: 'bet', amount: 2 }), () => ({ type: 'decline' })),
  'passes on everything': simple(() => ({ type: 'pass' }), () => ({ type: 'decline' })),
  'passes and accepts everything': simple(() => ({ type: 'pass' }), () => ({ type: 'accept' })),
  'raises everything': simple(() => ({ type: 'bet', amount: 2 }), (view) => (view.legal.some((action) => action.type === 'raise') && view.bet.pending < 10 ? { type: 'raise', amount: 2 } : { type: 'accept' })),
  'throws an ordago at everything': simple(() => ({ type: 'ordago' }), (view) => ({ type: view.bet.ordago ? 'accept' : 'ordago' })),
};

for (const [name, plan] of Object.entries(FIXED)) {
  test(`cannot be beaten by somebody who ${name}`, () => {
    test.setTimeout(180000);
    const lab = labOf();
    for (const [level, least] of [['easy', 0.5], ['hard', 0.65]]) for (const seats of [2, 4]) {
      let won = 0;
      const games = 40;
      for (let number = 0; number < games; number += 1) {
        lab.reseed(number + 1, (number >> 1) + 1);
        const game = lab.start({}, seats);
        while (!game.result()) {
          const seat = game.turn();
          game.act(seat % 2 === number % 2 ? game.ask(level, seat).action : plan(game.view(seat)), seat);
        }
        if (game.result().winners[0] % 2 === number % 2) won += 1;
      }
      expect(won / games, `${level} ${seats}`).toBeGreaterThan(least);
    }
  });
}

test('learns who folds and who accepts, and forgets nothing between hands', () => {
  const lab = labOf();
  lab.reseed(3, 3);
  const game = lab.start({ stones: 40, wins: 3 }, 2);
  const [first] = [game.turn()];
  let hands = 0;
  while (!game.result() && hands < 6) {
    const seat = game.turn();
    if (game.state.phase === 'between') hands += seat === first ? 1 : 0;
    game.act(seat === first ? game.ask('hard', seat).action : FIXED['passes on everything'](game.view(seat)), seat);
  }
  const { habits } = game.memory[first];
  expect(habits[1 - first].open).toBeGreaterThan(3);
  expect(habits[1 - first].bets).toBe(0);
  expect(habits[1 - first].folds).toBe(habits[1 - first].faced);
});

test('a rival that hears no events still knows from the table who has bet', () => {
  const game = dealt(1, [RAG, NUTS]).act({ type: 'pass' }, 0).act({ type: 'bet', amount: 2 }, 1);
  const answer = labOf().ask(game.view(0), { level: 'hard', seats: 2, options: game.options });
  expect(['accept', 'decline', 'raise', 'ordago']).toContain(answer.action.type);
});

test('a tournament with the same seed is the same tournament', async () => {
  const match = { app: 'baraja', juego: 'mus', asientos: 4, flojo: 'easy', fuerte: 'hard', partidas: 4 };
  expect(await torneo(match)).toEqual(await torneo(match));
});
