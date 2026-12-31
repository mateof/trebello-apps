import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadRules, randomFrom, Table } from '../../../tests/harness/rules.mjs';

const file = (name) => fileURLToPath(new URL(`../code/reglas-${name}.js`, import.meta.url));
const SUITS = ['o', 'c', 'e', 'b'];
const RANKS = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
const CARD = /"([oceb](?:1[0-2]|[1-9])|j[12])"/g;

export const GAMES = {
  brisca: [2, 3, 4],
  tute: [2, 4],
  subastado: [3, 4],
  mus: [2, 4],
  escoba: [2, 3, 4],
  chinchon: [2, 3, 4, 5, 6],
  cinquillo: [2, 3, 4, 5, 6],
  sieteymedia: [2, 3, 4, 5, 6, 7, 8],
  pocha: [3, 4, 5, 6],
};

export const rules = Object.fromEntries(Object.keys(GAMES).map((game) => [game, loadRules([file('baraja'), file(game)])[game]]));

export function seated(game, seats, options = {}, seed = 7) {
  return new Table(rules[game], { seats, options, seed });
}

export function prepared(game, seats, options, patch) {
  const table = seated(game, seats, options);
  Object.assign(table.state, typeof patch === 'function' ? patch(table.state) : patch);
  return table;
}

export const code = (run) => {
  try {
    run();
  } catch (error) {
    return error.illegal ?? `crash: ${error.message}`;
  }
  return null;
};

export function resume(table) {
  for (const seat of table.turn()) table.act(seat, { type: 'continue' });
  return table;
}

export const typed = (table, type) => table.events.filter((event) => event.type === type);

export function expand(option, hand, random) {
  if (option.type === 'discard' && option.choose) return { type: 'discard', cards: random.shuffle(hand).slice(0, 1 + random.int(option.choose.max)) };
  if (option.amount?.step) return { type: option.type, amount: option.amount.min + option.amount.step * (random.int(4) ? 0 : random.int((option.amount.max - option.amount.min) / option.amount.step + 1)) };
  if (option.amount?.min) return { type: option.type, amount: option.amount.min + (random.int(4) ? 0 : random.int(option.amount.max - option.amount.min + 1)) };
  return option;
}

export const randomMove = (table, seat, random) => chooseMove(table.view(seat), random);

export function chooseMove(view, random) {
  const close = view.legal.find((option) => option.type === 'close');
  const loose = view.legal.filter((option) => option.type === 'discard' && view.plan?.loose.includes(option.card));
  const option = close && random.int(8) ? close : random.pick(loose.length && random.int(10) ? loose : view.legal);
  return expand(option, view.hand, random);
}

export function hidden(state, viewer) {
  const others = state.hands.flatMap((hand, seat) => {
    if (seat === viewer) return [];
    if (state.game === 'sieteymedia') return state.shown[seat] ? [] : hand.slice(0, 1);
    return state.revealed && state.phase !== 'play' ? [] : hand;
  });
  const cards = others.concat(state.stock ?? [], state.game === 'mus' ? state.discards : []);
  return new Set(cards.filter((card) => card !== state.trump?.card));
}

const cardsIn = (value) => [...JSON.stringify(value).matchAll(CARD)].map((match) => match[1]);

export function reshuffled(state, viewer, random) {
  const secret = [...hidden(state, viewer)];
  const mixed = random.shuffle(secret);
  const swap = (list) => list.map((card) => (secret.includes(card) ? mixed[secret.indexOf(card)] : card));
  const copy = { ...state, hands: state.hands.map((hand, seat) => (seat === viewer ? hand : swap(hand))) };
  if (state.stock) copy.stock = swap(state.stock);
  if (state.game === 'mus') {
    copy.discards = swap(state.discards);
    copy.picks = state.picks.map((cards, seat) => (cards && seat !== viewer ? swap(cards) : cards));
  }
  return copy;
}

export function checkSecrets(table, before, random) {
  for (let seat = -1; seat < table.seats; seat += 1) {
    const viewer = seat < 0 ? null : seat;
    const secret = hidden(table.state, viewer);
    const { last, ...view } = table.view(viewer);
    const seen = JSON.stringify({ ...view, last });
    assert.deepEqual(cardsIn(view).filter((card) => secret.has(card)), [], `view of ${viewer} in ${table.state.game}`);
    if (['between', 'over'].includes(table.state.phase) && last?.round === table.state.round) assert.deepEqual(cardsIn(last).filter((card) => secret.has(card)), [], `summary for ${viewer} in ${table.state.game}`);
    const { last: same, ...other } = table.rules.view(reshuffled(table.state, viewer, random), viewer, table.context(viewer));
    assert.equal(JSON.stringify({ ...other, last: same }), seen, `hidden cards change what ${viewer} sees in ${table.state.game}`);
    const heard = table.events.filter((event) => !event.to || (viewer !== null && event.to.includes(viewer)));
    const fresh = heard.findIndex((event) => event.type === 'round');
    const old = before ? hidden(before, viewer) : secret;
    heard.forEach((event, index) => {
      const known = fresh >= 0 && index > fresh ? secret : new Set([...secret].filter((card) => old.has(card)));
      assert.deepEqual(cardsIn(event).filter((card) => known.has(card)), [], `event ${event.type} for ${viewer} in ${table.state.game}`);
    });
  }
}

export function allCards(state) {
  const rows = state.game === 'cinquillo' ? Object.entries(state.rows).flatMap(([suit, row]) => (row ? RANKS.filter((rank) => rank >= row.low && rank <= row.high).map((rank) => suit + rank) : [])) : [];
  return [
    ...state.hands.flat(), ...(state.stock ?? []), ...(state.trick ?? []).map((played) => played.card), ...(state.piles ?? []).flat(), ...(state.discards ?? []),
    ...(state.table ?? []), ...(state.removed ?? []), ...rows, ...(state.game === 'pocha' && state.trump.seat === null ? [state.trump.card] : []),
  ].sort();
}

export function fullDeck({ options }) {
  const ranks = options.deck === 48 ? [...RANKS, 8, 9] : RANKS;
  return SUITS.flatMap((suit) => ranks.map((rank) => suit + rank)).concat(['j1', 'j2'].slice(0, options.jokers ?? 0)).sort();
}

export function randomOptions(game, seats, random) {
  const wild = {
    wins: [1, 2, 3], swap: ['none', 'seven', 'seven_two'], mode: ['points', 'hands'], tute: ['match', 'game', 'off'], kings: [4, 8], stones: [30, 40], target: [15, 21, 300, 500, 1000], minimum: [50, 60, 70, 80], step: [5, 10], allPass: ['redeal', 'last'], lead: ['mano', 'bidder'], pairs: [true, false],
    seventy: ['sevens', 'primiera'], handSweep: [true, false], forced: [true, false], deck: [40, 48], jokers: [0, 1, 2], closeAt: [0, 3, 5], limit: [50, 100], reentry: [true, false],
    layOff: [true, false], chinchon: ['win', 'minus25', 'minus50'], hands: [1, 3, 5], scoring: ['cards', 'points'], chips: [50, 100, 200], maxBet: [5, 10, 20], laps: [1, 2, 3], bank: ['rotate', 'seven'],
    top: [5, 8, 'max'], down: [true, false], hook: [true, false], strict: [true, false],
  };
  return Object.fromEntries(Object.entries(wild).map(([key, values]) => [key, random.pick(values)]));
}

export function checkCards(state) {
  assert.equal(allCards(state).join(), fullDeck(state).join());
}

export function checkTable(table) {
  const { state } = table;
  checkCards(state);
  assert.ok(table.events.length <= 50, 'too many events');
  const result = table.result();
  const turn = table.turn();
  if (!result) {
    assert.ok(turn.length > 0, 'nobody can move');
    assert.ok(turn.every((seat) => !state.left[seat] && !state.out[seat]), 'waiting for somebody who is gone');
    return;
  }
  assert.deepEqual(turn, []);
  assert.ok(result.winners.length > 0);
  assert.equal(result.scores.length, table.seats);
  assert.ok(result.winners.every((seat) => !state.left[seat]), 'somebody who left has won');
}

export { randomFrom };
