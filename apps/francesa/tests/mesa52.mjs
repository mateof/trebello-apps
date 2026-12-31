import { expect } from '@playwright/test';
import { loadApp, modulePath } from '../../../tools/source.mjs';
import { loadRules, randomFrom, Table } from '../../../tests/harness/rules.mjs';

const entry = loadApp('francesa');
const fileOf = (id) => modulePath(entry, entry.definition.code.find((module) => module.id === id).file);

export function rulesOf(game) {
  const { module, include = [] } = entry.definition.rooms.games.find(({ id }) => id === game);
  return loadRules([...include, module].map(fileOf))[game];
}

export const seated = (game, seats, options = {}, seed = 7) => new Table(rulesOf(game), { seats, options, seed });

export function prepared(game, seats, options, changes, seed) {
  const table = seated(game, seats, options, seed);
  Object.assign(table.state, typeof changes === 'function' ? changes(table.state) : changes);
  return table;
}

export function code(play) {
  try {
    play();
    return null;
  } catch (error) {
    if (!error.illegal) throw error;
    return error.illegal;
  }
}

export const typed = (table, type) => table.events.filter((event) => event.type === type);
export const plays = (table, seat) => (table.view(seat).legal ?? []).filter(({ type }) => type === 'play').map(({ card }) => card).sort();

export function anyAction(view, random) {
  const option = random.pick(view.legal);
  if (option.choose) {
    const count = option.choose.min + random.int(option.choose.max - option.choose.min + 1);
    return { type: option.type, cards: random.shuffle(view.hand).slice(0, count), ...(option.ranks ? { rank: random.pick(option.ranks) } : {}) };
  }
  if (option.suits) return { type: option.type, card: option.card, suit: random.pick(option.suits), call: true };
  return { ...option, ...(option.type === 'play' && random.int(4) ? { call: true } : {}) };
}

export function cardsIn(value, found = new Set()) {
  if (typeof value === 'string' && /^[phdt]([1-9]|1[0-3])b?$/.test(value)) found.add(value);
  else if (value && typeof value === 'object') for (const item of Object.values(value)) cardsIn(item, found);
  return found;
}

export function playMany(game, seatsList, optionsList, { games = 12, watch = () => {}, limit = 6000 } = {}) {
  for (const seats of seatsList) for (const options of optionsList) for (let seed = 1; seed <= games; seed += 1) {
    const random = randomFrom(seed * 31 + seats);
    const table = seated(game, seats, options, seed);
    watch(table);
    let steps = 0;
    while (!table.result()) {
      steps += 1;
      const waiting = table.turn();
      if (steps > limit || !waiting.length) throw new Error(`${game} ${seats} ${JSON.stringify(options)} ${seed} does not end`);
      const seat = random.pick(waiting);
      const roll = random.int(400);
      if (roll === 0) table.leave(random.pick(table.state.left.flatMap((left, other) => (left ? [] : [other]))));
      else if (roll < 12) table.timeout(seat);
      else table.act(seat, anyAction(table.view(seat), random));
      watch(table);
    }
    expect(table.turn()).toEqual([]);
    expect(table.view(null).over).toEqual(table.result());
  }
}

function expectNothingHeard(table) {
  const { state, events } = table;
  const inPlay = [...state.hands.flat(), ...(state.stock ?? []), ...(state.plays ?? []).flatMap(({ cards }) => cards)];
  const shown = [...(state.discard ?? []), ...events.flatMap(({ type, card, cards }) => (type === 'play' ? [card] : type === 'reveal' ? cards : []))];
  for (let viewer = -1; viewer < state.seats; viewer += 1) {
    const { gave = [], got = [] } = state.swapped?.[viewer] ?? {};
    const own = (state.plays ?? []).filter(({ seat }) => seat === viewer).flatMap(({ cards }) => cards);
    const known = new Set([...shown, ...(state.hands[viewer] ?? []), ...own, ...gave, ...got]);
    for (const event of events.filter(({ type, to }) => type !== 'score' && (!to || to.includes(viewer)))) {
      const leaked = [...cardsIn(event)].filter((card) => inPlay.includes(card) && !known.has(card));
      if (leaked.length) expect(leaked, `heard by ${viewer < 0 ? null : viewer} in ${event.type}`).toEqual([]);
    }
  }
}

export function expectNothingHidden(table) {
  const { state } = table;
  expectNothingHeard(table);
  if (state.over || state.phase === 'between') return;
  for (let viewer = -1; viewer < state.seats; viewer += 1) {
    const seat = viewer < 0 ? null : viewer;
    const known = new Set([...(state.hands[viewer] ?? []), ...(state.discard ?? []), ...(state.trick ?? []).map(({ card }) => card)]);
    const secret = state.hands.flatMap((hand, owner) => (owner === viewer ? [] : hand)).concat(state.stock ?? []).filter((card) => !known.has(card));
    const own = state.swapped?.[viewer] ? [...state.swapped[viewer].gave, ...state.swapped[viewer].got] : [];
    const { history: _history, summary: _summary, last, ...view } = table.view(seat);
    const shown = cardsIn(view);
    const revealed = last?.type === 'reveal' ? last.cards : [];
    const leaked = secret.filter((card) => shown.has(card) && !own.includes(card) && !revealed.includes(card));
    if (leaked.length) expect(leaked, `shown to ${seat}`).toEqual([]);
  }
}
