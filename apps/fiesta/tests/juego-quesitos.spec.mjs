import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { expect, SIZES, test } from './taps.mjs';

const sandbox = createContext({});
runInContext(readFileSync(new URL('../code/tablero-quesitos.js', import.meta.url), 'utf8'), sandbox);
const { destinos, tipo } = sandbox.QuesitosTablero;
const ALL_SIZES = [...SIZES, [768, 432]];
const SEVEN = { text: '¿Cuál es la capital de Portugal?', options: ['Oporto', 'Lisboa', 'Braga', 'Faro'], correct: 1, id: 7, category: 'g', stake: 'none', family: false };
const LONG = {
  ...SEVEN,
  id: null,
  text: '¿Cómo se llamaba el perro que tenían los abuelos en la casa de la aldea cuando mamá y la tía eran pequeñas?',
  options: ['Un perro negro y muy grande llamado Trosky III', 'Canela', 'Un perro negro y muy grande llamado Trosky II', 'No tenían perro, era el del vecino de enfrente'],
  category: 'e',
  stake: 'final',
  family: true,
};

const phase = (name, more = {}) => (state) => {
  const now = Date.now();
  const clean = { current: 0, due: null, question: null, pick: null, reveal: null, targets: [], from: now, until: now + 30000, over: null };
  Object.assign(state, clean, { done: state.done.map(() => true), votes: state.votes.map(() => null), voted: state.voted.map(() => false), phase: name }, more);
};
const moving = (at, die, more) => (state) => {
  phase('move', { die, targets: [...destinos(at, die)], ...more })(state);
  state.players[state.current].at = at;
};
const asking = (question = SEVEN, more = {}) => (state) => phase('question', { n: state.n + 1, question, ...more })(state);
const answered = (pick, question = SEVEN, more = {}) => (state) => phase('reveal', { n: state.n + 1, question, reveal: { id: question.id, correct: question.correct, pick, won: pick === question.correct }, shown: Date.now() - 2600, ...more })(state);
const voting = (state) => {
  phase('vote', { current: 1 })(state);
  state.players[1] = { ...state.players[1], at: 0, wedges: 'gdheca' };
};

const option = (frame, i) => frame.locator('.tv-opcion').nth(i);
const target = (frame, cell) => frame.locator(`[data-destino="${cell}"]`);
const centreOf = async (locator) => {
  const { x, y, width, height } = await locator.boundingBox();
  return [x + width / 2, y + height / 2];
};

for (const size of ALL_SIZES) for (const seats of [2, 6]) test(`classic: board, dice and targets fit with ${seats} at ${size.join('x')}`, async ({ open }) => {
  const { frame, put, fits } = await open('quesitos', { size, asientos: seats });
  put(phase('roll'));
  await expect(frame.locator('.qs-dado')).toBeEnabled();
  await fits('.qs-tablero,.qs-rueda,.qs-dado,.qs-mando');
  expect(await frame.locator('.qs-dado').evaluate((die) => Math.min(die.offsetWidth, die.offsetHeight))).toBeGreaterThanOrEqual(44);
  put(moving(0, 6));
  await expect(frame.locator('button.qs-destino')).toHaveCount(12);
  await fits('.qs-tablero,.qs-destino');
  expect(await frame.locator('.qs-destino').first().evaluate((ring) => ring.offsetWidth)).toBeGreaterThanOrEqual(24);
});

for (const size of ALL_SIZES) for (const seats of [4, 6]) test(`classic: the longest question, its result and the categories fit with ${seats} at ${size.join('x')}`, async ({ open }) => {
  const { frame, put, fits } = await open('quesitos', { size, asientos: seats });
  const spill = () => frame.locator('.tv-tarjeta').evaluate((card) => card.scrollHeight - card.clientHeight);
  put(asking(LONG));
  await expect(option(frame, 3)).toBeEnabled();
  await fits('.tv-cinta,.tv-tarjeta,.tv-pregunta,.tv-opcion');
  expect(await spill()).toBeLessThanOrEqual(0);
  expect(Math.min(...(await frame.locator('.tv-opcion').evaluateAll((nodes) => nodes.map((node) => node.offsetHeight))))).toBeGreaterThanOrEqual(44);
  put(answered(0, LONG));
  await expect(frame.locator('.qs-dicho')).toHaveText('Casi. Sal del centro y vuelve a entrar.');
  await fits('.tv-cinta,.tv-tarjeta,.tv-pregunta,.qs-dicho,.qs-mando,.tv-opcion');
  expect(await spill()).toBeLessThanOrEqual(0);
  put(phase('pick'));
  await expect(frame.locator('.qs-categoria:enabled')).toHaveCount(6);
  await fits('.tv-cinta,.tv-tarjeta,.qs-categoria');
  expect(await frame.locator('.qs-categoria').evaluateAll((nodes) => Math.max(...nodes.map((node) => node.scrollWidth - node.clientWidth)))).toBeLessThanOrEqual(0);
  expect(Math.min(...(await frame.locator('.qs-categoria').evaluateAll((nodes) => nodes.map((node) => node.offsetHeight))))).toBeGreaterThanOrEqual(50);
});

for (const size of ALL_SIZES) for (const seats of [2, 4, 6]) test(`classic: what is at stake never covers the question with ${seats} at ${size.join('x')}`, async ({ open }) => {
  const { frame, put } = await open('quesitos', { size, asientos: seats });
  for (const text of ['¿Qué ciudad gallega tiene muralla?', '¿Qué reina se ve en el centro del cuadro «Las meninas»?', '¿Qué escritora gallega publicó en 1863 el libro de poemas «Cantares gallegos»?', LONG.text]) {
    put(asking({ ...SEVEN, text, stake: 'wedge' }));
    await expect(frame.locator('.tv-pregunta')).toHaveText(text);
    await expect(option(frame, 3)).toBeEnabled();
    const gaps = await frame.locator('.tv-tarjeta').evaluate((card) => {
      const [whole, note, words] = [card, card.querySelector('.tv-nota'), card.querySelector('.tv-pregunta')].map((node) => node.getBoundingClientRect());
      return [words.top - note.bottom, whole.bottom - words.bottom];
    });
    expect(Math.min(...gaps), text).toBeGreaterThanOrEqual(0);
  }
});

for (const [locale, name] of [['gl', 'Ciencia e natureza'], ['en', 'Science and nature']]) test(`classic: the names of the categories fit on a phone in ${locale}`, async ({ open }) => {
  const { frame, put, fits } = await open('quesitos', { asientos: 6, idioma: locale });
  put(phase('pick'));
  await expect(frame.locator('.qs-categoria', { hasText: name })).toBeVisible();
  await fits('.tv-tarjeta,.qs-categoria');
  expect(await frame.locator('.qs-categoria').evaluateAll((nodes) => Math.max(...nodes.map((node) => node.scrollWidth - node.clientWidth)))).toBeLessThanOrEqual(0);
});

test('classic: each of the twelve targets answers to a tap ten pixels away from it', async ({ open }) => {
  const { page, frame, put, room } = await open('quesitos', { asientos: 4 });
  for (const cell of destinos(0, 6)) {
    put(moving(0, 6));
    const [x, y] = await centreOf(target(frame, cell));
    const [cx, cy] = await centreOf(frame.locator('.qs-tablero'));
    const far = Math.hypot(x - cx, y - cy);
    await page.touchscreen.tap(x - ((x - cx) / far) * 10, y - ((y - cy) / far) * 10);
    await expect.poll(() => room.mesa.state.players[0].at).toBe(cell);
    await expect(frame.locator('.qs-capa')).toBeVisible();
  }
});

test('classic: a tap between two targets only chooses one, and the button moves there', async ({ open }) => {
  const { page, frame, put, room, button } = await open('quesitos', { asientos: 4 });
  put(moving(0, 6));
  const [[ax, ay], [bx, by]] = [await centreOf(target(frame, 26)), await centreOf(target(frame, 60))];
  await page.touchscreen.tap((ax + bx) / 2 + 2, (ay + by) / 2);
  await expect(target(frame, 26)).toHaveAttribute('data-elegido', '');
  expect(room.mesa.state.phase).toBe('move');
  await button('Ir a Historia').tap();
  await expect.poll(() => room.mesa.state.players[0].at).toBe(26);
});

test('classic: nothing happens when the tap is far from every target', async ({ open }) => {
  const { page, frame, put, room } = await open('quesitos', { asientos: 4 });
  put(moving(0, 6));
  await expect(target(frame, 26)).toBeVisible();
  await page.touchscreen.tap(...(await centreOf(frame.locator('.qs-rueda').first())));
  await page.waitForTimeout(300);
  expect(room.mesa.state.phase).toBe('move');
});

test('classic: a turn goes from the keyboard to the next roll', async ({ open }) => {
  const { page, frame, put, room } = await open('quesitos', { size: [1280, 800], asientos: 3 });
  put(phase('roll'));
  await expect(frame.locator('.qs-dado')).toBeEnabled();
  await frame.locator('.qs-dado').focus();
  await page.keyboard.press('Enter');
  await expect(frame.locator('button.qs-destino').first()).toBeVisible();
  await expect(frame.locator('.qs-destino:focus')).toHaveCount(1);
  await expect(frame.locator('.qs-destino[tabindex="0"]')).toHaveCount(1);
  put(moving(25, 3));
  await expect(frame.locator('.qs-destino:focus')).toHaveCount(1);
  await page.keyboard.press('End');
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  const cell = Number(await frame.locator('.qs-destino:focus').getAttribute('data-destino'));
  await page.keyboard.press('Enter');
  await expect.poll(() => room.mesa.state.players[0].at).toBe(cell);
  put(asking());
  await expect(option(frame, 0)).toBeFocused();
  await page.keyboard.press('b');
  await expect.poll(() => room.mesa.state.phase).toBe('reveal');
  await expect(frame.getByRole('button', { name: 'Tirar otra vez' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => room.mesa.state.phase, { timeout: 6000 }).toBe('move');
});

test('classic: the focus stays in the chat while it is written', async ({ open }) => {
  const { frame, put } = await open('quesitos', { size: [1280, 800], asientos: 3 });
  put(phase('roll', { current: 1 }));
  await frame.locator('body').evaluate((body) => body.append(Object.assign(document.createElement('input'), { id: 'escribo' })));
  await frame.locator('#escribo').focus();
  put(asking());
  await expect(option(frame, 0)).toBeEnabled();
  await expect(frame.locator('#escribo')).toBeFocused();
});

test('classic: a right answer shows itself, flies its wedge and offers another roll', async ({ open }) => {
  const { frame, put, room, button } = await open('quesitos', { asientos: 3 });
  put(asking({ ...SEVEN, stake: 'wedge' }));
  await expect(frame.locator('.tv-nota')).toHaveText('Por el quesito');
  await option(frame, 1).tap();
  await expect(option(frame, 1)).toHaveAttribute('data-es', 'correcta');
  await expect(frame.locator('.qs-dicho')).toHaveText('¡Quesito de Geografía!');
  expect(room.mesa.state.players[0].wedges).toBe('g');
  await expect(frame.locator('.mz-marcas').last()).toHaveText('1');
  await button('Tirar otra vez').tap();
  await expect.poll(() => room.mesa.state.phase, { timeout: 6000 }).toBe('move');
  await expect(frame.locator('.qs-capa')).toBeHidden();
});

test('classic: a wrong answer shows both and passes the turn', async ({ open }) => {
  const { frame, put, room, button } = await open('quesitos', { asientos: 3 });
  put(asking());
  await option(frame, 2).tap();
  await expect(option(frame, 2)).toHaveAttribute('data-es', 'fallada');
  await expect(option(frame, 1)).toHaveAttribute('data-es', 'correcta');
  await button('Seguir').tap();
  await expect.poll(() => room.mesa.state.current, { timeout: 6000 }).toBe(1);
});

test('classic: in the centre one chooses the category, and with the six the rivals vote it', async ({ open }) => {
  const { frame, put, room } = await open('quesitos', { asientos: 3 });
  put(phase('pick'));
  await frame.locator('[data-categoria=c]').tap();
  await expect.poll(() => room.mesa.state.question?.category).toBe('c');
  put(voting);
  await expect(frame.locator('.tv-pregunta')).toHaveText('Elegid su pregunta final');
  await frame.locator('[data-categoria=h]').tap();
  await expect(frame.locator('[data-categoria=h]')).toHaveAttribute('aria-pressed', 'true');
  await expect(frame.locator('[data-categoria=h] .tv-quien')).toHaveCount(1);
  await expect(frame.locator('.qs-dicho')).toHaveText('Falta 1 voto');
  await expect(frame.locator('.qs-categoria:enabled')).toHaveCount(0);
});

test('classic: whoever only watches sees the game without anything to press', async ({ open }) => {
  const { page, put, banco, room } = await open('quesitos', { asientos: 4 });
  banco.salas.unirse('p7', { id: room.id }, { spectate: true });
  const frame = await page.context().newPage();
  await frame.goto(new URL(`/jugador?persona=p7&room=${room.code}`, page.url()).href);
  await frame.getByRole('button', { name: 'Mirar', exact: true }).tap();
  await expect(frame.locator('.qs-ficha')).toHaveCount(4);
  const idle = async () => expect(await frame.locator('.mz-escena button:enabled,[data-accion]:enabled').count()).toBe(0);
  put(moving(0, 6));
  await expect(frame.locator('i.qs-destino')).toHaveCount(12);
  await idle();
  put(asking());
  await expect(option(frame, 0)).toBeVisible();
  await idle();
  put(voting);
  await expect(frame.locator('.tv-pregunta')).toHaveText('Pregunta final');
  await idle();
});

test('classic: reloading in any phase brings back the same screen and the same clock', async ({ open }) => {
  const { page, frame, put, room } = await open('quesitos', { asientos: 3 });
  for (const [state, seen] of [[moving(0, 6), 'button.qs-destino'], [asking(), '.tv-opcion:enabled'], [voting, '.qs-categoria:enabled'], [answered(1), '.tv-opcion[data-es=correcta]']]) {
    put(state);
    room.mesa.state.until = Date.now() + 15000;
    await page.frames().at(-1).evaluate(() => location.reload());
    await expect(frame.locator(seen).first()).toBeVisible();
    if (['question', 'vote'].includes(room.mesa.state.phase)) expect(Number(await frame.locator('.tv-reloj').textContent())).toBeLessThanOrEqual(15);
    await expect(frame.locator('.qs-ficha')).toHaveCount(3);
  }
});

test('classic: with reduced motion the piece is already there and its last square is dotted', async ({ open, page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const { frame, put, room } = await open('quesitos', { asientos: 3 });
  put(moving(25, 1));
  const cell = [...destinos(25, 1)].find((one) => tipo(one) === 'color');
  await expect(target(frame, cell)).toBeVisible();
  expect(await target(frame, cell).evaluate((ring) => getComputedStyle(ring).animationName)).toBe('none');
  await target(frame, cell).tap();
  await expect.poll(() => room.mesa.state.phase).toBe('question');
  await expect(frame.locator('.qs-huella')).toHaveCount(1);
});

test('classic: text over every category keeps a contrast of 4.5 and no two share a colour', async ({ open }) => {
  const { frame, put } = await open('quesitos', { asientos: 3 });
  put(phase('pick'));
  await expect(frame.locator('.qs-categoria')).toHaveCount(6);
  const colours = await frame.locator('.qs-categoria').evaluateAll((nodes) => nodes.map((node) => [getComputedStyle(node).backgroundColor, getComputedStyle(node).color]));
  const light = (colour) => colour.match(/\d+/g).slice(0, 3).map((part) => part / 255).map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4)).reduce((sum, part, i) => sum + part * [0.2126, 0.7152, 0.0722][i], 0);
  for (const [back, ink] of colours) {
    const [dark, bright] = [light(back), light(ink)].sort((a, b) => a - b);
    expect((bright + 0.05) / (dark + 0.05), back).toBeGreaterThanOrEqual(4.5);
  }
  expect(new Set(colours.map(([back]) => back)).size).toBe(6);
});

test('classic: whoever leaves loses the piece and keeps a faded wheel', async ({ open }) => {
  const { frame, put } = await open('quesitos', { asientos: 4 });
  put((state) => {
    phase('roll')(state);
    state.players[2].active = false;
  });
  await expect(frame.locator('[data-ficha="2"]')).toBeHidden();
  await expect(frame.locator('[data-rueda="2"]')).toContainText('se fue');
});

test('classic: the device remembers the question, also on top of an older and shorter memory', async ({ open }) => {
  const { page, frame, put } = await open('quesitos', { asientos: 2 });
  await frame.locator('.qs').evaluate(() => localStorage.setItem('banco.p1.trivial.vistas', JSON.stringify({ total: 1074, bits: '1'.padEnd(269, '0') })));
  await page.frames().at(-1).evaluate(() => location.reload());
  await expect(frame.locator('.qs-ficha')).toHaveCount(2);
  put(asking());
  await option(frame, 1).tap();
  await expect.poll(() => frame.locator('.qs').evaluate(() => JSON.parse(localStorage.getItem('banco.p1.trivial.vistas')).bits.slice(0, 2))).toBe('18');
  expect(await frame.locator('.qs').evaluate(() => JSON.parse(localStorage.getItem('banco.p1.trivial.vistas')).total)).toBeGreaterThan(1300);
});

test('classic: with the six wedges the centre, the vote and a right answer win the game', async ({ open }) => {
  const { frame, put, room } = await open('quesitos', { asientos: 3, ritmo: 200 });
  put((state) => {
    moving(4, 4)(state);
    state.players[0].wedges = 'gdheca';
  });
  await target(frame, 0).tap({ force: true });
  await expect.poll(() => room.mesa.state.question?.stake).toBe('final');
  await expect(frame.locator('.tv-nota')).toHaveText('Pregunta final');
  await option(frame, room.mesa.state.question.correct).tap();
  await expect(frame.locator('.mz-final-motivo').first()).toHaveText('Acertó la pregunta final.');
  expect(room.mesa.state.over.scores[0]).toBe(6);
});
