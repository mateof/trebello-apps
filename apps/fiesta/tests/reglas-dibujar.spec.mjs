import { expect, test } from '@playwright/test';
import { expire, randomFrom, refusal, tableOf, wait } from './grupo.mjs';

const LOCALES = ['es', 'gl', 'en'];
const stroke = (points = '####%%%%') => `s#$${points}`;
const drawing = (table, ops, ms = 900) => table.act(table.state.artist, { type: 'draw', n: table.state.batches + 1, ms, ops });
const others = (table) => Array.from({ length: table.seats }, (_nothing, seat) => seat).filter((seat) => seat !== table.state.artist);

const fill = 'f%####';

function started(settings = {}, word = 'camión/camioneta', locale = 'es') {
  const table = tableOf('dibujar', { seats: 4, seed: 7, ...settings }, locale);
  table.act(table.state.artist, { type: 'choose', index: 0 });
  table.state.word = word;
  table.state.spots = table.options.hints ? [0, 3] : [];
  return table;
}

test('the artist picks one of three words and only the artist sees them', () => {
  const table = tableOf('dibujar', { seats: 5, seed: 3 });
  const { artist } = table.state;
  expect(table.turn()).toEqual([artist]);
  expect(table.view(artist).choices).toHaveLength(3);
  for (const seat of [...others(table), null]) expect(table.view(seat).choices).toBeNull();
  table.act(artist, { type: 'choose', index: 1 });
  expect(table.view(artist).word).toBe(table.state.word.split('/')[0]);
});

test('capitals, accents, articles and plurals do not spoil a right guess', () => {
  for (const [word, guesses] of [['camión', ['CAMION', 'el camión', 'camiones', ' un  Camion! ']], ['casa de árbol', ['la casa del arbol', 'casa arbol']], ['pez', ['peces']], ['animal', ['animais']], ['paraguas', ['para guas', 'paragua']], ['ice cream', ['an icecream', 'Ice-Cream']], ['cherry', ['cherries', 'the cherry']], ['niña/niño', ['niño']]]) {
    for (const text of guesses) {
      const table = started({}, word);
      const [seat] = others(table);
      table.act(seat, { type: 'guess', text });
      expect(table.state.solved, `${text} for ${word}`).toEqual([seat]);
    }
  }
});

test('a near guess is told only to who wrote it, the artist and whoever already solved it', () => {
  const table = started();
  const [close, solver, blind] = others(table);
  table.act(solver, { type: 'guess', text: 'camion' });
  table.act(close, { type: 'guess', text: 'camon' });
  expect(table.events).toEqual([{ type: 'guess', seat: close, kind: 'near', text: 'camon', to: [close, table.state.artist, solver] }]);
  const reads = (seat) => table.view(seat).feed.some((entry) => entry.text === 'camon');
  expect([close, solver, table.state.artist, blind, null].map(reads)).toEqual([true, true, true, false, false]);
});

test('a phrase with the word inside does not solve it nor give it away', () => {
  const table = started();
  const [seat, blind] = others(table);
  table.act(seat, { type: 'guess', text: 'creo que es camion rojo' });
  expect(table.state.solved).toEqual([]);
  expect(JSON.stringify(table.view(blind))).not.toContain('camion');
});

test('the word stuck to something else, or one letter away when it is short, is hidden without calling it near', () => {
  for (const [word, guesses] of [['camión/camioneta', ['elcamion', 'SuperCamión', 'doscamiones', 'micamioneta']], ['sol', ['soll', 'soldado', 'sal', 'el sil']], ['pez', ['lospeces', 'pes']], ['té', ['elte']], ['casa de árbol', ['lacasadearbol', 'micasaarbol']], ['ice cream', ['myicecream']]]) {
    for (const text of guesses) {
      const table = started({}, word);
      const [seat, solver, blind] = others(table);
      table.act(solver, { type: 'guess', text: word.split('/')[0] });
      table.act(seat, { type: 'guess', text });
      const { artist } = table.state;
      const reads = (who) => table.view(who).feed.some((entry) => entry.text === text);
      expect(table.state.solved, text).toEqual([solver]);
      expect(table.events.map(({ to }) => to), text).toEqual([[seat, artist, solver]]);
      expect([seat, solver, artist, blind, null].map(reads), text).toEqual([true, true, true, false, false]);
    }
  }
  const table = started({}, 'sol');
  const [seat, blind] = others(table);
  for (const text of ['soldado', 'sal']) table.act(seat, { type: 'guess', text });
  expect(table.view(seat).feed).toEqual(['soldado', 'sal'].map((text) => ({ seat, kind: 'miss', text })));
  table.act(seat, { type: 'guess', text: 'luna' });
  expect(table.view(blind).feed).toEqual([{ seat, kind: 'miss', text: 'luna' }]);
});

test('nobody who has not solved it receives the word, not even in the events', () => {
  for (const [locale, word, traces] of [['es', 'camión', /cami[oó]n/i], ['gl', 'bolboreta', /bolboreta/i], ['en', 'butterfly', /butterfly/i]]) {
    const table = started({ seed: 11 }, word, locale);
    const [solver, blind] = others(table);
    table.act(solver, { type: 'guess', text: word });
    expect(JSON.stringify([table.view(blind), table.view(null), table.events]), locale).not.toMatch(traces);
    expect(table.view(solver).word).toBe(word);
    expect(refusal(() => table.act(solver, { type: 'guess', text: word }))).toBe('not_your_turn');
  }
});

test('faster guessers score more and the artist scores with every one', () => {
  const table = started();
  const [a, b, c] = others(table);
  for (const seat of [a, b, c]) table.act(seat, { type: 'guess', text: 'camión' });
  const score = (seat) => table.state.players[seat].score;
  expect([a, b, c, table.state.history[0].seat].map(score)).toEqual([10, 8, 7, 7]);
  expect(table.state.phase).toBe('reveal');
});

test('strokes and guesses never move the end of the round', () => {
  const table = started();
  const end = table.state.until;
  for (let i = 0; i < 20; i += 1) {
    wait(table, 1000);
    drawing(table, [i ? 'c%%' : stroke()]);
    table.act(others(table)[0], { type: 'guess', text: `cosa${i}` });
    expect(table.now + table.rules.timer(table.state, table.context(null))).toBe(end);
  }
});

test('letters are uncovered as the time passes and only when the hints are on', () => {
  const table = started();
  const [seat] = others(table);
  expect(table.view(seat).mask).toBe('______');
  wait(table, 33000).act(seat, { type: 'hint' });
  expect(table.view(seat).mask).toBe('c_____');
  wait(table, 25000).act(table.state.artist, { type: 'hint' });
  expect(table.view(seat).mask).toBe('c__i__');
  const mute = started({ options: { hints: false } });
  wait(mute, 70000).act(others(mute)[0], { type: 'hint' });
  expect(mute.view(others(mute)[0]).mask).toBe('______');
  expect(mute.view(others(mute)[0]).nextHint).toBeNull();
});

test('batches join the last stroke, a repeated one counts once and a skipped one is refused', () => {
  const table = started();
  drawing(table, [stroke(), 'c&&']);
  const again = { type: 'draw', n: 1, ms: 900, ops: [stroke()] };
  table.act(table.state.artist, again);
  expect(table.view(null).strokes).toEqual(['s#$####%%%%&&']);
  expect(refusal(() => table.act(table.state.artist, { ...again, n: 5 }))).toBe('out_of_order');
  drawing(table, ['x']);
  drawing(table, ['u']);
  expect(table.view(null).strokes).toHaveLength(1);
  drawing(table, ['x', stroke(), 'f%####']);
  expect(table.view(null).strokes).toEqual([stroke(), 'f%####']);
});

test('malformed strokes are refused and the drawing never outgrows the view', () => {
  const table = started();
  for (const ops of [null, 'x', [1], ['s'], ['s#$ab'], ['z####'], ['c'], ['s#$####"'], ['f#'], Array(61).fill('u')]) expect(refusal(() => drawing(table, ops)), JSON.stringify(ops)).toBe('bad_action');
  expect(refusal(() => drawing(table, ['c%%']))).toBe('bad_action');
  let full = null;
  while (!full) full = refusal(() => drawing(table, [stroke('%'.repeat(7000))]));
  expect(full).toBe('paper_full');
  expect(JSON.stringify(table.view(0)).length).toBeLessThan(60 * 1024);
  expect(refusal(() => table.act(others(table)[0], { type: 'draw', n: 1, ms: 0, ops: [] }))).toBe('wrong_phase');
});

test('forty fills fit on the paper and one more is refused until something is undone or wiped', () => {
  const table = started();
  drawing(table, Array(40).fill(fill));
  expect(refusal(() => drawing(table, [fill]))).toBe('paper_full');
  expect(refusal(() => drawing(table, ['u', fill]))).toBeNull();
  expect(refusal(() => drawing(table, ['x', fill]))).toBeNull();
  expect(table.view(null).strokes).toEqual([fill]);
});

test('a full paper can always be wiped', () => {
  const table = started();
  drawing(table, [stroke('%'.repeat(7000))]);
  for (let i = 0; i < 4; i += 1) drawing(table, [stroke('%'.repeat(7000))]);
  drawing(table, [stroke('%'.repeat(40000 - table.state.ink - 6))]);
  expect(table.state.ink).toBe(40000);
  expect(refusal(() => drawing(table, ['c%']))).toBe('paper_full');
  expect(refusal(() => drawing(table, ['x']))).toBeNull();
  expect(refusal(() => drawing(table, [stroke()]))).toBeNull();
  expect(table.view(null).strokes).toEqual([stroke()]);
});

test('the round never goes past the last one, not even when the game is over', () => {
  const table = tableOf('dibujar', { seats: 3, seed: 5, options: { rounds: 2 } });
  while (!table.result()) expire(table);
  expect(table.view(0)).toMatchObject({ round: 2, rounds: 2 });
});

test('when the time runs out the word is shown and the next artist is not skipped', () => {
  const table = started();
  const before = table.state.artist;
  expire(table);
  expect(table.state.phase).toBe('reveal');
  expect(table.view(null).word).toBe('camión');
  expire(table);
  expect([table.state.phase, table.state.artist]).toEqual(['choose', (before + 1) % 4]);
});

test('an artist who leaves ends the drawing and with one person left the game ends', () => {
  const table = started({ seats: 3 });
  const { artist } = table.state;
  table.leave(artist);
  expect(table.state.phase).toBe('reveal');
  for (const seat of table.turn()) table.act(seat, { type: 'continue' });
  expect(table.state.artist).not.toBe(artist);
  const [gone, stays] = others(table).includes(artist) ? [table.state.artist, others(table).find((seat) => seat !== artist)] : [];
  table.leave(gone);
  expect(table.result()).toMatchObject({ winners: [stays], draw: false, reason: 'abandon' });
});

for (const seats of [3, 5, 8]) {
  test(`random games for ${seats} always reach the end`, () => {
    for (let seed = 1; seed <= 25; seed += 1) {
      const table = tableOf('dibujar', { seats, seed, options: { rounds: 1 + (seed % 3), level: ['easy', 'mixed', 'hard'][seed % 3] } }, LOCALES[seed % 3]);
      const random = randomFrom(seed);
      const drawn = [];
      for (let step = 0; !table.result(); step += 1) {
        expect(step).toBeLessThan(3000);
        const turn = table.turn();
        expect(turn.length).toBeGreaterThan(0);
        const seat = random.pick(turn);
        const [action] = random.shuffle(table.view(seat).legal);
        if (random.int(12) === 0) expire(table);
        else if (action.write) table.act(seat, { type: 'guess', text: random.int(3) ? table.state.word.split('/')[0] : 'nada' });
        else table.act(seat, action);
        if (table.state.phase === 'choose') drawn.push(...table.state.choices);
      }
      expect(table.state.history).toHaveLength(seats * table.options.rounds);
      expect(table.result().scores).toHaveLength(seats);
    }
  });
}

test('the word lists have enough drawable words, without repeats', () => {
  for (const locale of LOCALES) {
    const table = tableOf('dibujar', { seats: 8, seed: 1, options: { rounds: 3 } }, locale);
    const seen = [];
    while (!table.result()) {
      seen.push(...(table.state.phase === 'choose' ? table.state.choices : []));
      expire(table);
    }
    expect(new Set(seen).size, locale).toBe(72);
  }
});
