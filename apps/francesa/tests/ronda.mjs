import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadRules, randomFrom, Table } from '../../../tests/harness/rules.mjs';

const file = (name) => fileURLToPath(new URL(`../code/reglas-${name}.js`, import.meta.url));
const CARD = /"([phdt](?:1[0-3]|[1-9])[bc]?|j[12][bc]?)"/g;

export const GAMES = { holdem: [2, 3, 4, 5, 6, 7, 8], continental: [2, 3, 4, 5, 6], gin: [2] };
export const rules = Object.fromEntries(Object.keys(GAMES).map((game) => [game, loadRules([file('ronda'), ...(game === 'continental' ? [new URL('../code/contrato.js', import.meta.url).pathname] : []), file(game)])[game]]));

export const seated = (game, seats, options = {}, seed = 7) => new Table(rules[game], { seats, options, seed });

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

export const typed = (table, type) => table.events.filter((event) => event.type === type);

export function resume(table) {
  for (const seat of table.turn()) table.act(seat, { type: 'continue' });
  return table;
}

export function chooseMove(view, random) {
  const { legal, plan } = view;
  const eager = legal.find((option) => ['lay', 'knock'].includes(option.type));
  if (eager && random.int(8)) return { type: eager.type, card: eager.card, melds: eager.melds };
  const kept = new Set((plan?.groups ?? plan?.melds ?? []).flat());
  const loose = legal.filter((option) => option.type === 'discard' && !kept.has(option.card));
  const adds = legal.filter((option) => ['add', 'swap'].includes(option.type));
  const option = random.pick(adds.length && random.int(4) ? adds : loose.length && random.int(10) ? loose : legal);
  if (!option.amount) return option;
  const { min, max } = option.amount;
  return { type: option.type, amount: random.int(4) ? min : random.int(5) ? min + random.int(Math.min(max - min, 200) + 1) : max };
}

export const randomOptions = (game, random) => {
  const wild = { stack: [1000, 2000, 4000], pace: ['fast', 'normal', 'slow'], hands: game === 'holdem' ? [0, 10, 20] : [3, 5, 7], buy: ['penalty', 'free', 'none'], rescue: [true, false], target: [50, 100, 200], oklahoma: ['none', 'card', 'spades'], bonus: ['modern', 'classic'] };
  return Object.fromEntries(Object.entries(wild).map(([key, values]) => [key, random.pick(values)]));
};

export function hidden(state, viewer) {
  const shown = (seat) => seat === viewer || (state.game === 'holdem' ? state.shown[seat] : state.revealed);
  return new Set(state.hands.flatMap((hand, seat) => (shown(seat) ? [] : hand)).concat(state.stock));
}

const cardsIn = (value) => [...JSON.stringify(value ?? null).matchAll(CARD)].map((match) => match[1]);

export function reshuffled(state, viewer, random) {
  const secret = [...hidden(state, viewer)];
  const mixed = random.shuffle(secret);
  const swap = (list) => list.map((card) => (secret.includes(card) ? mixed[secret.indexOf(card)] : card));
  return { ...state, hands: state.hands.map(swap), stock: swap(state.stock) };
}

export function checkSecrets(table, before, random) {
  for (let seat = -1; seat < table.seats; seat += 1) {
    const viewer = seat < 0 ? null : seat;
    const secret = hidden(table.state, viewer);
    const { last, ...view } = table.view(viewer);
    const name = `${viewer} in ${table.state.game}`;
    assert.deepEqual(cardsIn(view).filter((card) => secret.has(card)), [], `view of ${name}`);
    if (last?.round === table.state.round) assert.deepEqual(cardsIn(last).filter((card) => secret.has(card)), [], `summary for ${name}`);
    const other = table.rules.view(reshuffled(table.state, viewer, random), viewer, table.context(viewer));
    assert.equal(JSON.stringify(other), JSON.stringify(table.view(viewer)), `hidden cards change what ${name} sees`);
    const heard = table.events.filter((event) => !event.to || (viewer !== null && event.to.includes(viewer)));
    const fresh = heard.findIndex((event) => event.type === 'round');
    const old = before ? hidden(before, viewer) : secret;
    heard.forEach((event, index) => {
      const known = fresh >= 0 && index > fresh ? secret : new Set([...secret].filter((card) => old.has(card)));
      assert.deepEqual(cardsIn(event).filter((card) => known.has(card)), [], `event ${event.type} for ${name}`);
    });
  }
}

export function checkTable(table) {
  const { state } = table;
  const all = [...state.hands.flat(), ...state.stock, ...(state.board ?? []), ...(state.discards ?? []), ...(state.melds ?? []).flatMap((meld) => meld.cards)];
  const total = state.game === 'continental' ? (table.seats > 4 ? 162 : 108) : 52;
  assert.equal(all.length, total);
  assert.equal(new Set(all).size, total);
  if (state.game === 'holdem') {
    const chips = state.chips.reduce((sum, value) => sum + value, 0) + (state.phase === 'play' ? state.put.reduce((sum, value) => sum + value, 0) : 0);
    assert.equal(chips, table.seats * state.options.stack);
    assert.ok(state.chips.every((value) => Number.isInteger(value) && value >= 0));
  }
  assert.ok(table.events.length <= 50, `too many events: ${table.events.length}`);
  const turn = table.turn();
  if (!table.result()) {
    assert.ok(turn.length > 0 && turn.every((seat) => seat !== undefined && !state.left[seat] && !state.out[seat]), 'waiting for nobody');
    return;
  }
  const { winners, scores } = table.result();
  assert.deepEqual(turn, []);
  assert.ok(winners.length > 0 && winners.every((seat) => !state.left[seat]));
  assert.equal(scores.length, table.seats);
}

export function finishing(table, random, visit = () => {}) {
  for (let step = 0; step < 20000; step += 1) {
    if (table.result()) return table;
    const before = table.state;
    visit(table, step);
    if (table.result()) return table;
    const seat = random.pick(table.turn());
    table.act(seat, chooseMove(table.view(seat), random));
    checkTable(table);
    if (step % 7 === 0 || typed(table, 'round').length) checkSecrets(table, before, random);
  }
  throw new Error('endless_game');
}

export { randomFrom };
