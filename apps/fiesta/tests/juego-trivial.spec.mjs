import { expect, SIZES, test } from './taps.mjs';

const LONG = {
  id: null,
  category: 'art',
  text: '¿Cómo se llamaba el perro que tenían los abuelos en la casa de la aldea cuando mamá y la tía eran pequeñas?',
  options: ['Un perro negro y muy grande llamado Trosky III', 'Canela', 'Un perro negro y muy grande llamado Trosky II', 'No tenían perro, era el del vecino de enfrente'],
  correct: 1,
};
const CROWN = { id: 7, category: 'geo', text: '¿Cuál es la capital de Portugal?', options: ['Oporto', 'Lisboa', 'Braga', 'Faro'], correct: 1 };

const asking = (question, { round = 1, lead = 0, scores, streaks } = {}) => (state) => {
  const now = Date.now();
  state.deck = Array.from({ length: 10 }, (_, i) => (i === round ? question : CROWN));
  Object.assign(state, { round, phase: 'question', gains: null, from: now + lead, until: now + lead + 20000 });
  state.history = Array.from({ length: round }, (_, i) => ({ round: i + 1, category: 'geo', right: [0] }));
  state.done = state.done.map((_, seat) => seat > 0);
  state.answers = state.answers.map((_, seat) => (seat ? { pick: seat % 2, ms: 4000 } : null));
  if (scores) state.scores = scores;
  if (streaks) state.streaks = streaks;
};
const option = (frame, i) => frame.locator('.tv-opcion').nth(i);

for (const size of SIZES) test(`trivia: a long question, its answers and eight scores fit at ${size.join('x')}`, async ({ open }) => {
  const { frame, put, fits } = await open('trivial', { size, asientos: 8 });
  put(asking(LONG));
  await expect(option(frame, 3)).toBeEnabled();
  await fits('.tv-cinta,.tv-tarjeta,.tv-pregunta,.tv-opcion');
  const heights = await frame.locator('.tv-opcion').evaluateAll((nodes) => nodes.map((node) => node.offsetHeight));
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
  const spill = await frame.locator('.tv-tarjeta').evaluate((card) => card.querySelector('.tv-pregunta').offsetHeight - card.clientHeight);
  expect(spill).toBeLessThanOrEqual(0);
  await option(frame, 1).tap();
  await expect(frame.locator('.tv-fila')).toHaveCount(8);
  await fits('.tv-tabla,.tv-solucion,.tv-fila,.tv-mando');
  const overlap = await frame.locator('.tv-fila').evaluateAll((rows) => Math.max(...rows.map((row) => row.scrollHeight - row.clientHeight)));
  expect(overlap).toBeLessThanOrEqual(1);
});

test('trivia: the category comes first and the answers cannot be chosen until the clock starts', async ({ open }) => {
  const { frame, put } = await open('trivial', { asientos: 3 });
  put(asking(CROWN, { lead: 2500 }));
  await expect(frame.locator('.tv-portadilla')).toContainText('Geografía');
  await expect(option(frame, 0)).toBeHidden();
  await expect(option(frame, 0)).toBeVisible();
  await expect(frame.locator('.tv-portadilla')).toBeHidden();
});

test('trivia: a tap answers once, and the right one is told only when everybody is done', async ({ open }) => {
  const { frame, put, room } = await open('trivial', { asientos: 3 });
  put((state) => {
    asking(CROWN)(state);
    state.done[2] = false;
    state.answers[2] = null;
  });
  await option(frame, 0).tap();
  await expect(option(frame, 0)).toHaveAttribute('data-es', 'elegida');
  await expect(option(frame, 1)).toBeDisabled();
  await expect(frame.locator('[data-es=correcta]')).toHaveCount(0);
  expect(room.mesa.state.answers[0].pick).toBe(0);
  put((state) => {
    state.phase = 'reveal';
    state.done = [false, false, false];
    state.answers[2] = { pick: 1, ms: 3000 };
    state.gains = [0, 190, 180];
    state.scores = [0, 190, 180];
    state.until = Date.now() + 9000;
  });
  await expect(option(frame, 1)).toHaveAttribute('data-es', 'correcta');
  await expect(option(frame, 0)).toHaveAttribute('data-es', 'fallada');
  await expect(option(frame, 1).locator('.tv-quien')).toHaveCount(2);
});

test('trivia: the scoreboard puts whoever overtakes first and the button moves on', async ({ open }) => {
  const { frame, put, button, room } = await open('trivial', { asientos: 3 });
  put((state) => {
    asking(CROWN, { scores: [350, 420, 380], streaks: [2, 0, 0] })(state);
    state.answers[1].pick = 0;
  });
  await option(frame, 1).tap();
  await expect(frame.locator('.tv-fila')).toHaveCount(3);
  await expect(frame.locator('.tv-fila').first()).toHaveAttribute('data-yo', '');
  await expect(frame.locator('.tv-fila').first().locator('b')).toHaveText(String(room.mesa.state.scores[0]));
  await expect(frame.locator('.tv-solucion')).toContainText('Lisboa');
  await button('Siguiente').tap();
  await expect.poll(() => room.mesa.state.done[0]).toBe(true);
  await expect(button(/Faltan 2 personas/)).toBeDisabled();
});

test('trivia: numbers and letters answer from the keyboard', async ({ open }) => {
  const { page, frame, put, room } = await open('trivial', { size: [1280, 800], asientos: 3 });
  put(asking(CROWN));
  await expect(option(frame, 2)).toBeEnabled();
  await option(frame, 0).focus();
  await page.keyboard.press('c');
  await expect.poll(() => room.mesa.state.answers[0]?.pick).toBe(2);
  put(asking(CROWN, { round: 2 }));
  await expect(option(frame, 3)).toBeEnabled();
  await option(frame, 0).focus();
  await page.keyboard.press('4');
  await expect.poll(() => room.mesa.state.answers[0]?.pick).toBe(3);
});

test('trivia: questions written by the family reach the table only when it asks for them', async ({ open }) => {
  const written = { pregunta: '¿Cómo se llama el gato de la abuela?', correcta: 'Mico', falsa1: 'Tigre', falsa2: 'Luna', falsa3: 'Pelusa', categoria: 'dia' };
  const { banco, frame, room } = await open('trivial', { asientos: 2, options: { family: true, count: 5 }, prepare: (bench) => (bench.registros.preguntas = [written]) });
  await expect.poll(() => room.mesa.state.phase, { timeout: 15000 }).toBe('question');
  expect(room.mesa.state.deck.filter(({ text }) => text === written.pregunta)).toHaveLength(1);
  expect(room.mesa.state.deck).toHaveLength(5);
  await expect(frame.locator('.tv-opcion')).toHaveCount(4);
  expect(banco.rechazos).toEqual([]);
});

test('trivia: the device remembers the questions it has already seen', async ({ open }) => {
  const { frame, put } = await open('trivial', { asientos: 2 });
  put(asking(CROWN));
  await option(frame, 1).tap();
  await expect(frame.locator('.tv-fila')).toHaveCount(2);
  const saved = await frame.locator('.tv').evaluate(() => JSON.parse(localStorage.getItem('banco.p1.trivial.vistas')));
  expect(saved.total).toBeGreaterThan(1000);
  expect(saved.bits).toMatch(/^080*$/);
});

test('trivia: a short game reaches the final', async ({ open }) => {
  test.setTimeout(180000);
  const { frame, button, room } = await open('trivial', { ritmo: 1, options: { count: 5, seconds: 10 }, asientos: 2 });
  await expect(async () => {
    const { state } = room.mesa;
    if (!state.over && !state.done[0]) {
      if (state.phase === 'question') await option(frame, state.deck[state.round].correct).tap({ timeout: 4000 });
      if (state.phase === 'reveal') await button(/Siguiente|Ver el final/).tap({ timeout: 4000 });
    }
    expect(room.mesa.state.over).not.toBeNull();
  }).toPass({ timeout: 150000, intervals: [300] });
  expect(room.mesa.state.hits[0]).toBe(5);
  await expect(frame.locator('.mz-final-motivo').first()).toHaveText('Se acabaron las preguntas.');
});

test('trivia: a right answer throws sparks from its button', async ({ open }) => {
  const { frame, put } = await open('trivial', { asientos: 3 });
  put(asking(CROWN));
  await expect(option(frame, 1)).toBeEnabled();
  await expect(frame.locator('.fx-motas')).toHaveCount(0);
  await option(frame, 1).tap();
  await expect(frame.locator('.fx-motas')).toHaveCount(1);
});

test('trivia: the answers come in one after another', async ({ open }) => {
  const { frame, put } = await open('trivial', { asientos: 3 });
  await frame.locator('.mz-escena').evaluate(() => {
    const { animate } = Element.prototype;
    window.delays = [];
    Element.prototype.animate = function (frames, timing) {
      if (this.matches('.tv-opcion')) window.delays.push(timing.delay);
      return animate.call(this, frames, timing);
    };
  });
  put(asking(CROWN));
  await expect(option(frame, 3)).toBeEnabled();
  const delays = await frame.locator('.mz-escena').evaluate(() => window.delays);
  expect(delays).toHaveLength(4);
  for (const [i, delay] of delays.entries()) expect(delay).toBeGreaterThan(i ? delays[i - 1] : 0);
});
