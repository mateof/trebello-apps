import { expect } from '@playwright/test';
import { loadRules, randomFrom, Table } from '../../../tests/harness/rules.mjs';
import { loadApp, modulePath } from '../../../tools/source.mjs';

const ENTRY = loadApp('masmesa');
const pathOf = (id) => modulePath(ENTRY, ENTRY.definition.code.find((module) => module.id === id).file);
export const RULES = loadRules(['reglas-comun', 'una-comun', 'reglas-una'].map(pathOf)).una;
const CARD = /"((?:[rygb][0-9svd][a-d])|(?:[wf][1-8]))"/g;
const DECK = ['r', 'y', 'g', 'b'].flatMap((color) => [...'0123456789svd'].flatMap((face) => (face === '0' ? ['a'] : ['a', 'b']).map((copy) => color + face + copy))).concat(['w', 'f'].flatMap((face) => [1, 2, 3, 4].map((copy) => face + copy)));
const cardsIn = (value) => [...JSON.stringify(value).matchAll(CARD)].map(([, card]) => card);

export const tableOf = (options, seats = 2, seed = 1) => new Table(RULES, { seats, options, seed });

export function set(hands, { options = {}, top = 'r5a', stock, ...changes } = {}) {
  const game = tableOf({ mode: 'custom', ...options }, hands.length);
  const used = [...hands.flat(), top, ...(stock ?? []), ...(changes.discard ?? [])];
  Object.assign(game.state, { hands, discard: [top], color: top[0], stock: stock ?? DECK.filter((card) => !used.includes(card)), current: 0, dealer: hands.length - 1, ...changes });
  return game;
}

export const play = (game, cards, extra = {}, seat = game.turn()[0]) => game.act(seat, { type: 'play', cards: [cards].flat(), ...extra });
export const act = (game, type, seat = game.turn()[0]) => game.act(seat, { type });
export const counts = (game) => game.state.hands.map((hand) => hand.length);
export const typed = (game, type) => game.events.filter((event) => event.type === type);
export const firsts = (game, seat = game.turn()[0]) => game.view(seat).legal.filter(({ type }) => type === 'play').map(({ cards }) => cards.join());

export function code(work) {
  try {
    work();
  } catch (error) {
    if (!error.illegal) throw error;
    return error.illegal;
  }
  return null;
}

export function expectNothingHidden(game) {
  const { hands, discard, last } = game.state;
  const problems = [];
  const open = new Set([discard[discard.length - 1], ...(last?.cards ?? [])]);
  for (let seat = -1; seat < hands.length; seat += 1) {
    const view = game.view(seat < 0 ? null : seat);
    for (const card of cardsIn(view)) if (!open.has(card) && !hands[seat]?.includes(card)) problems.push(`the view of ${seat} shows ${card}`);
    if (JSON.stringify(view).includes('guilty')) problems.push(`the view of ${seat} tells who is guilty`);
  }
  for (const event of game.events) {
    if (JSON.stringify(event).includes('guilty')) problems.push(`${event.type} tells who is guilty`);
    if (event.to ? event.to.length !== 1 || event.to[0] !== event.seat || event.cards.some((card) => !hands[event.seat].includes(card)) : !['open', 'play'].includes(event.type) && cardsIn(event).length) problems.push(`${event.type} gives cards away`);
  }
  if (problems.length) expect(problems).toEqual([]);
}

export function expectWholeDeck(game) {
  const { hands, stock, discard, decks } = game.state;
  const all = [...hands.flat(), ...stock, ...discard];
  if (all.length !== 108 * decks || new Set(all).size !== all.length) expect(all.sort()).toEqual([]);
}

export function expectSomebodyPlaying(game) {
  const { left, place, phase } = game.state;
  const turn = game.turn();
  const result = game.result();
  const wrong = result ? [] : turn.filter((seat) => left[seat] || (phase !== 'summary' && place[seat] !== null));
  if (wrong.length || Boolean(result) === turn.length > 0) expect({ turn, wrong, result }).toEqual({ turn: [expect.any(Number)], wrong: [], result: null });
  const winners = result?.winners ?? [0];
  if (!winners.length || new Set(winners).size !== winners.length || winners.some((seat) => !Number.isInteger(seat) || seat < 0 || seat >= game.seats)) expect(winners).toBe('seats of the table');
}

export function randomPlay(random) {
  return (game, seat) => {
    const { legal, hand } = game.view(seat);
    const plays = legal.filter(({ type }) => type === 'play');
    if (random.int(25) === 0) return game.timeout(seat);
    const pool = plays.length && random.int(8) ? plays : legal;
    const action = random.pick(pool);
    return game.act(seat, action.type === 'play' && hand.length === action.cards.length + 1 && random.int(4) ? { ...action, call: true } : action);
  };
}

export function outOfTurnPlay(game, random) {
  const seats = game.outOfTurn();
  const actions = seats.flatMap((seat) => {
    const { jump, alone } = game.view(seat);
    const silent = alone.filter(({ called }) => !called);
    return [...(jump ?? []).map((card) => [seat, { type: 'jump', card, call: true }]), ...silent.map((item) => [seat, item.seat === seat ? { type: 'call' } : { type: 'catch', seat: item.seat }])];
  });
  return actions.length ? game.act(...random.pick(actions)) : null;
}

export { randomFrom };
