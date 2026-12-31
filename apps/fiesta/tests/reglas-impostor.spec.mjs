import { expect, test } from '@playwright/test';
import { expire, randomFrom, refusal, rulesOf, tableOf } from './grupo.mjs';

const LOCALES = ['es', 'gl', 'en'];
const SAFE = ['zeta', 'yunque', 'quilate', 'oboe', 'xilema', 'fagot', 'nimbo', 'vudu', 'jota', 'kiwi', 'tundra', 'brasa', 'gleba', 'huso', 'dique', 'lince', 'cripta', 'musgo', 'etapa', 'trapo', 'ronda', 'silbo', 'abeto', 'pompa', 'cable', 'verja', 'tarro', 'lonja', 'cofre', 'pinza'];
const table = (settings = {}, locale) => tableOf('impostor', { seats: 5, seed: 5, ...settings }, locale);
const all = (game, action) => {
  for (const seat of game.turn()) game.act(seat, action);
  return game;
};

function untilVote(game) {
  all(game, { type: 'ready' });
  for (let i = 0; game.state.phase === 'clue'; i += 1) game.act(game.turn()[0], { type: 'clue', text: SAFE[i] });
  return all(game, { type: 'ready' });
}

function voteFor(game, target) {
  for (const seat of game.turn()) game.act(seat, { type: 'vote', seat: seat === target ? (target + 1) % game.seats : target });
  return game;
}

test('everybody sees the word except the impostor, who knows the role', () => {
  const game = table();
  const [impostor] = game.state.impostors;
  const { word } = game.state.secret;
  for (let seat = 0; seat < 5; seat += 1) expect(game.view(seat).mine).toMatchObject(seat === impostor ? { word: null, impostor: true } : { word, impostor: false });
  expect(game.view(null).mine).toBeNull();
});

test('until the end of the round no view and no event tells who the impostor is', () => {
  for (const mode of ['blank', 'similar']) {
    const game = table({ options: { mode } });
    const { impostors: [impostor], secret } = structuredClone(game.state);
    const check = () => {
      for (const seat of [null, 0, 1, 2, 3, 4]) {
        const view = game.view(seat);
        const { mine, ...open } = view;
        expect(JSON.stringify(open)).not.toContain(secret.word);
        expect(JSON.stringify(open)).not.toContain(secret.decoy);
        expect([open.impostors, open.secret, open.votes, open.accused]).toEqual([null, null, null, null]);
        if (mode === 'similar' && mine) expect(mine).toEqual({ word: seat === impostor ? secret.decoy : secret.word, category: secret.category, impostor: null, mates: [] });
      }
      expect(JSON.stringify(game.events)).not.toMatch(/impostor/);
    };
    check();
    all(game, { type: 'ready' });
    for (let i = 0; game.state.phase === 'clue'; i += 1) {
      game.act(game.turn()[0], { type: 'clue', text: SAFE[i] });
      check();
    }
    all(game, { type: 'ready' });
    game.act(game.turn()[0], { type: 'vote', seat: game.turn()[1] });
    check();
  }
});

test('a vote is secret until the last one', () => {
  const game = untilVote(table());
  const [first, second] = game.turn();
  game.act(first, { type: 'vote', seat: second });
  expect(game.events).toEqual([{ type: 'voted', seat: first }]);
  expect(game.view(second)).toMatchObject({ voted: [first], votes: null, myVote: null });
  expect(game.view(first).myVote).toBe(second);
  expect(refusal(() => game.act(second, { type: 'vote', seat: second }))).toBe('bad_vote');
});

test('a caught impostor may still steal the round by naming the word', () => {
  for (const [right, outcome] of [[true, 'stolen'], [false, 'caught']]) {
    const game = untilVote(table());
    const [impostor] = game.state.impostors;
    voteFor(game, impostor);
    expect([game.state.phase, game.turn()]).toEqual(['guess', [impostor]]);
    expect(game.view(impostor).secret).toBeNull();
    game.act(impostor, { type: 'guess', text: right ? `La ${game.state.secret.word.toUpperCase()}` : 'ni idea' });
    expect(game.view(null)).toMatchObject({ outcome, impostors: [impostor] });
    for (let seat = 0; seat < 5; seat += 1) expect(game.state.players[seat].score).toBe(seat === impostor ? (right ? 2 : 0) : right ? 1 : 3);
  }
});

test('blaming someone else or a tie lets the impostor win', () => {
  const wrong = untilVote(table());
  const [impostor] = wrong.state.impostors;
  voteFor(wrong, (impostor + 1) % 5);
  expect(wrong.state.outcome).toBe('hidden');
  expect(wrong.state.players[impostor].score).toBe(3);
  const tie = untilVote(table({ seats: 4 }));
  for (const seat of tie.turn()) tie.act(seat, { type: 'vote', seat: (seat + 1) % 4 });
  expect([tie.state.accused, tie.state.outcome]).toEqual([null, 'hidden']);
});

test('a clue is one new word that does not contain your own, and the refusal never helps the impostor', () => {
  const game = table();
  all(game, { type: 'ready' });
  game.state.secret = { category: 'x', word: 'manzana', decoy: 'pera' };
  game.state.impostors = [game.state.queue[1].seat];
  const [honest] = game.turn();
  expect(refusal(() => game.act(honest, { type: 'clue', text: 'dos palabras' }))).toBe('one_word');
  expect(refusal(() => game.act(honest, { type: 'clue', text: 'Manzanas' }))).toBe('own_word');
  expect(refusal(() => game.act(honest, { type: 'clue', text: '   ' }))).toBe('empty');
  game.act(honest, { type: 'clue', text: 'roja' });
  const [impostor] = game.turn();
  expect(refusal(() => game.act(impostor, { type: 'clue', text: 'Rojas' }))).toBe('repeated');
  expect(refusal(() => game.act(impostor, { type: 'clue', text: 'manzana' }))).toBeNull();
});

test('a clue cannot start with your own word when it is short', () => {
  const game = table();
  all(game, { type: 'ready' });
  game.state.secret = { category: 'x', word: 'pan', decoy: 'sol' };
  game.state.impostors = [game.state.queue[1].seat];
  const [honest] = game.turn();
  expect(refusal(() => game.act(honest, { type: 'clue', text: 'Panadero' }))).toBe('own_word');
  expect(refusal(() => game.act(honest, { type: 'clue', text: 'empanada' }))).toBeNull();
});

test('two impostors play only from six people and know each other', () => {
  expect(rulesOf('impostor').options({ impostors: 2 }, { seats: 5 }).impostors).toBe(1);
  const game = table({ seats: 7, options: { impostors: 2 } });
  const [a, b] = game.state.impostors;
  expect(game.view(a).mine.mates).toEqual([b]);
  expect(game.view(0).many).toBe(2);
});

test('spoken clues need no text and nothing is stored', () => {
  const game = table({ options: { clues: 'spoken', laps: 1 } });
  all(game, { type: 'ready' });
  while (game.state.phase === 'clue') game.act(game.turn()[0], { type: 'clue', text: 'nadie lo lee' });
  expect(game.state.clues.map(({ text }) => text)).toEqual([null, null, null, null, null]);
});

test('without a category the impostor is told nothing', () => {
  const game = table({ options: { category: false } });
  const [impostor] = game.state.impostors;
  expect(game.view(impostor).mine.category).toBeNull();
  expect(game.view((impostor + 1) % 5).mine.category).toBe(game.state.secret.category);
  expect(JSON.stringify(game.view(null))).not.toContain(game.state.secret.category);
});

test('the round goes on without who leaves and ends when the impostor leaves', () => {
  const game = untilVote(table({ seats: 6 }));
  const [impostor] = game.state.impostors;
  const honest = [0, 1, 2, 3, 4, 5].filter((seat) => seat !== impostor);
  game.act(honest[0], { type: 'vote', seat: honest[1] });
  game.leave(honest[1]);
  expect(game.turn()).toContain(honest[0]);
  game.leave(impostor);
  expect([game.state.phase, game.state.outcome]).toEqual(['reveal', 'gone']);
  game.leave(honest[0]);
  game.leave(honest[2]);
  expect(game.result()).toMatchObject({ reason: 'abandon' });
});

for (const seats of [3, 6, 10]) {
  test(`random games for ${seats} always reach the end, with people leaving and late`, () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const options = { mode: seed % 2 ? 'blank' : 'similar', impostors: 1 + (seed % 2), clues: seed % 3 ? 'written' : 'spoken', laps: 1 + (seed % 3), rounds: 3 };
      const game = table({ seats, seed, options }, LOCALES[seed % 3]);
      const random = randomFrom(seed);
      for (let step = 0; !game.result(); step += 1) {
        expect(step).toBeLessThan(2000);
        const seat = random.pick(game.turn());
        const action = random.pick(game.view(seat).legal);
        if (random.int(25) === 0) expire(game);
        else if (seed % 4 === 0 && random.int(60) === 0) game.leave(random.pick(game.state.players.flatMap((player, i) => (player.active ? [i] : []))));
        else if (refusal(() => game.act(seat, action.write ? { type: action.type, text: random.pick(SAFE) } : action))) expire(game);
      }
      expect(game.result().scores).toHaveLength(seats);
    }
  });
}
