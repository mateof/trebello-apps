import { expect, test } from '@playwright/test';
import { expire, randomFrom, refusal, tableOf } from './grupo.mjs';

const LOCALES = ['es', 'gl', 'en'];
const table = (settings = {}, locale) => tableOf('claves', { seats: 6, seed: 9, ...settings }, locale);
const cardOf = (game, kind) => [...game.state.key].findIndex((item, i) => item === kind && !game.state.open[i]);
const signal = (game, count = 2, word = 'xilófono') => game.act(game.turn()[0], { type: 'signal', word, count });

function touch(game, kind, seat = game.turn()[0]) {
  const card = cardOf(game, kind);
  game.act(seat, { type: 'point', card });
  return game.act(seat, { type: 'touch', card });
}

test('the map has 9 and 8 islands, 7 of fog and one storm, and whoever has 9 opens', () => {
  for (let seed = 1; seed < 12; seed += 1) {
    const { key, first, team, words } = table({ seed }).state;
    const count = (kind) => [...key].filter((item) => item === kind).length;
    expect([count(String(first)), count(String(1 - first)), count('n'), count('t'), team]).toEqual([9, 8, 7, 1, first]);
    expect(new Set(words).size).toBe(25);
  }
});

test('only the two guides see the map, never the crews nor who watches', () => {
  const game = signal(table());
  for (const seat of [null, 0, 1, 2, 3, 4, 5]) {
    const kinds = game.view(seat).cards.map(({ kind }) => kind);
    if (game.state.guides.includes(seat)) expect(kinds.join('')).toBe(game.state.key);
    else expect(kinds).toEqual(Array(25).fill(null));
    expect(game.view(seat)).not.toHaveProperty('key');
  }
  touch(game, 'n');
  expect(game.view(null).cards.filter(({ kind }) => kind)).toHaveLength(1);
});

test('a crew finds up to the number plus one and then the turn passes', () => {
  const game = signal(table(), 2);
  const { team } = game.state;
  touch(game, String(team));
  touch(game, String(team));
  expect(game.state.team).toBe(team);
  touch(game, String(team));
  expect([game.state.team, game.state.phase]).toEqual([1 - team, 'signal']);
});

test('fog and the other crew end the turn, and the storm loses the game', () => {
  for (const kind of ['n', 'rival']) {
    const game = signal(table());
    const { team } = game.state;
    touch(game, kind === 'rival' ? String(1 - team) : kind);
    expect(game.state.team).toBe(1 - team);
  }
  const game = signal(table());
  const { team } = game.state;
  touch(game, 't');
  expect(game.result()).toMatchObject({ winners: [0, 1, 2, 3, 4, 5].filter((seat) => seat % 2 !== team), draw: false, reason: 'storm' });
});

test('a crew wins with its last island even if the rival uncovers it', () => {
  const game = signal(table());
  const { team } = game.state;
  const rival = String(1 - team);
  const last = cardOf(game, rival);
  game.state.open = [...game.state.key].map((kind, i) => kind === rival && i !== last);
  touch(game, rival);
  expect(game.result()).toMatchObject({ reason: 'found' });
  expect(game.result().winners.every((seat) => seat % 2 === 1 - team)).toBe(true);
});

test('a card is touched only after pointing at it, and pointing is seen by all', () => {
  const game = signal(table());
  const [a, b] = game.turn();
  expect(refusal(() => game.act(a, { type: 'touch', card: 3 }))).toBe('point_first');
  game.act(a, { type: 'point', card: 3 });
  expect(refusal(() => game.act(b, { type: 'touch', card: 3 }))).toBe('point_first');
  expect(game.view(null).marks[a]).toBe(3);
  game.act(a, { type: 'point', card: null });
  expect(game.view(null).marks[a]).toBeNull();
});

test('the turn cannot be ended before touching a card', () => {
  const game = signal(table());
  const { team } = game.state;
  expect(refusal(() => game.act(game.turn()[0], { type: 'end' }))).toBe('touch_first');
  touch(game, String(team));
  game.act(game.turn()[0], { type: 'end' });
  expect(game.state.team).toBe(1 - team);
});

test('a signal is one word and cannot be on the table', () => {
  const game = table();
  game.state.words[0] = 'camión';
  for (const [word, code] of [['Camiones', 'on_board'], ['dos palabras', 'one_word'], ['', 'empty']]) expect(refusal(() => signal(game, 1, word))).toBe(code);
  for (const count of [0, 10, 1.5]) expect(refusal(() => signal(game, count))).toBe('bad_action');
  game.state.open[0] = true;
  expect(refusal(() => signal(game, 1, 'camiones'))).toBeNull();
});

test('a signal that starts with a short word of the table is refused, and one that only hides it inside is not', () => {
  const game = table();
  game.state.words = game.state.words.map((_word, i) => ['pan', 'sol', 'camión'][i] ?? 'xilófono');
  for (const word of ['panadero', 'Soleado', 'supercamión', 'cami', 'pa']) expect(refusal(() => signal(game, 1, word)), word).toBe('on_board');
  expect(refusal(() => signal(game, 1, 'consola'))).toBeNull();
});

test('with odd seats the crews differ in one and with fewer than two the game is lost', () => {
  const game = table({ seats: 5 });
  expect(game.leave(1).result()).toMatchObject({ winners: [0, 2, 4], reason: 'abandon' });
});

test('when a guide leaves, the next of the crew takes the map', () => {
  const game = table({ seats: 8 });
  const [guide] = game.state.guides;
  const heir = [0, 2, 4, 6].find((seat) => seat > guide) ?? 0;
  game.leave(guide);
  expect(game.state.guides[0]).toBe(heir);
  expect(game.view(heir).guide).toBe(true);
  expect(game.view(guide).cards.every(({ kind }) => kind === null)).toBe(true);
});

test('a late guide or crew only loses the turn', () => {
  const game = table();
  const { team } = game.state;
  expire(game);
  expect([game.state.team, game.state.phase]).toEqual([1 - team, 'signal']);
  expire(signal(game));
  expect([game.state.team, game.state.phase]).toEqual([team, 'signal']);
});

for (const seats of [4, 7, 10]) {
  test(`random games for ${seats} always reach the end`, () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const game = table({ seats, seed, options: { clock: seed % 2 ? 120 : 0, guides: seed % 3 ? 'random' : 'first' } }, LOCALES[seed % 3]);
      const random = randomFrom(seed);
      for (let step = 0; !game.result(); step += 1) {
        expect(step).toBeLessThan(3000);
        const seat = random.pick(game.turn());
        const { legal } = game.view(seat);
        const firm = legal.find(({ type }) => type === 'touch');
        const action = firm && random.int(2) ? firm : random.pick(legal);
        if (random.int(40) === 0) expire(game);
        else game.act(seat, action.write ? { type: 'signal', word: 'qwz', count: 1 + random.int(3) } : action);
      }
      expect(game.result().winners.length).toBeGreaterThan(0);
    }
  });
}
