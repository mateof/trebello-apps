import { BotLab } from '../../../tests/harness/bots.mjs';
import { expect, SIZES, test } from './taps.mjs';

const RACK = ['p', 'a', 't', 'o', 's', '*', 'e'];
const mine = (state) => {
  state.current = 0;
  state.racks[0] = [...RACK];
};
const tile = (frame, letter) => frame.locator('.cz-atril .cz-ficha:not([data-fuera])').filter({ hasText: letter }).first();
const cell = (frame, at) => frame.locator(`[data-casilla="${at}"]`);

for (const size of SIZES) test(`crosswords: the board, the rack and the message fit at ${size.join('x')}`, async ({ open }) => {
  const { frame, put, fits } = await open('cruzadas', { size, asientos: 4 });
  put(mine);
  await expect(frame.locator('.cz-atril .cz-ficha')).toHaveCount(7);
  await fits('.cz-ventana,.cz-atril,.cz-franja,.cz-mando');
  const sides = await frame.locator('.cz-atril .cz-ficha').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().width));
  expect(Math.min(...sides)).toBeGreaterThanOrEqual(39);
});

test('crosswords: a tap brings the board close, the tiles line up and the button says what the word scores', async ({ open }) => {
  const { frame, put, button, room } = await open('cruzadas');
  put(mine);
  await cell(frame, 112).tap();
  await expect.poll(() => cell(frame, 112).evaluate((node) => node.getBoundingClientRect().width)).toBeGreaterThanOrEqual(43.5);
  for (const letter of 'patos') await tile(frame, letter).tap();
  await expect(frame.locator('.cz-dice')).toContainText('patos');
  const label = await button(/^Jugar por \d+$/).textContent();
  await button(/^Jugar por/).tap();
  await expect.poll(() => room.mesa.state.scores[0]).toBe(Number(label.match(/\d+/)[0]));
  await expect(frame.locator('.cz-atril .cz-ficha')).toHaveCount(7);
  await expect(frame.locator('.cz-ultima')).toHaveCount(5);
  await expect(frame.locator('.cz-ventana')).not.toHaveAttribute('data-cerca', '');
});

test('crosswords: the arrow turns, a tile goes back with a tap and the reason of a bad place is told', async ({ open }) => {
  const { frame, put, button } = await open('cruzadas');
  put(mine);
  await tile(frame, 'p').tap();
  await expect(button('Jugar')).toBeDisabled();
  await expect(frame.locator('.cz-dice')).toHaveText('La primera palabra tiene dos letras o más.');
  await cell(frame, 127).tap();
  await cell(frame, 127).tap();
  await expect(cell(frame, 127)).toHaveAttribute('aria-label', /hacia/);
  await tile(frame, 'a').tap();
  await expect(frame.locator('.cz-dice')).toContainText('pa');
  await cell(frame, 127).tap();
  await expect(frame.locator('.cz-propia')).toHaveCount(1);
  await frame.getByRole('button', { name: 'Devolver las fichas al atril' }).tap();
  await expect(frame.locator('.cz-propia')).toHaveCount(0);
  await expect(button('Cambiar o pasar')).toBeEnabled();
});

test('crosswords: a tile can be dragged, and the blank asks for its letter', async ({ open }) => {
  const { page, frame, put } = await open('cruzadas');
  put(mine);
  await expect(tile(frame, 'p')).toBeVisible();
  const drag = async (from, to) => {
    const [a, b] = [await from.boundingBox(), await to.boundingBox()];
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2 + 9, b.y + b.height / 2 + 9, { steps: 6 });
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 3 });
    await page.mouse.up();
  };
  await drag(tile(frame, 'p'), cell(frame, 112));
  await expect(cell(frame, 112).locator('.cz-propia')).toHaveCount(1);
  await drag(tile(frame, '?'), cell(frame, 113));
  await frame.locator('.cz-letras .cz-ficha').filter({ hasText: 'e' }).first().tap();
  await expect(frame.locator('.cz-dice')).toContainText('pe');
  await expect(cell(frame, 113)).toHaveAttribute('aria-label', /ficha E sin confirmar, 0 puntos/);
});

test('crosswords: the keyboard moves over the board, writes and erases', async ({ open }) => {
  const { page, frame, put } = await open('cruzadas', { size: [1280, 800] });
  put(mine);
  await expect(tile(frame, 'p')).toBeVisible();
  await cell(frame, 111).focus();
  await page.keyboard.press('ArrowRight');
  await expect(cell(frame, 112)).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.type('pato');
  await expect(frame.locator('.cz-dice')).toContainText('pato');
  await page.keyboard.press('Backspace');
  await expect(frame.locator('.cz-propia')).toHaveCount(3);
  await page.keyboard.press('Escape');
  await expect(frame.locator('.cz-propia')).toHaveCount(0);
});

test('crosswords: a word that is missing is proposed after a warning and the table votes', async ({ open }) => {
  const { frame, put, button, room } = await open('cruzadas', { asientos: 3 });
  put(mine);
  await cell(frame, 112).tap();
  for (const letter of 'spteo') await tile(frame, letter).tap();
  await expect(frame.locator('.cz-dice')).toContainText('no está en el diccionario');
  await button('Proponer').tap();
  await frame.locator('dialog').getByRole('button', { name: 'Proponer' }).tap();
  await expect(frame.locator('.cz-voto')).toContainText('La mesa está votando tu palabra');
  expect(room.mesa.state.phase).toBe('vote');
  put((state) => Object.assign(state, { phase: 'vote', current: 1, vote: { ...state.vote, seat: 1, votes: [null, null, null] } }));
  await frame.locator('.cz-voto').getByRole('button', { name: 'La admito' }).tap();
  await expect.poll(() => room.mesa.state.vote?.votes[0]).toBe('yes');
});

test('crosswords: against the computer alone a missing word cannot be proposed', async ({ open }) => {
  const { frame, put, button } = await open('cruzadas', {
    enter: async (lounge) => {
      await lounge.locator('[data-juego=cruzadas]').first().tap();
      await lounge.locator('.mq-jugar').tap();
    },
  });
  put(mine);
  await cell(frame, 112).tap();
  for (const letter of 'spteo') await tile(frame, letter).tap();
  await expect(button('No vale')).toBeDisabled();
});

test('crosswords: a whole game, with words and then passes, reaches the final', async ({ open }) => {
  test.setTimeout(180000);
  const { banco, frame, button, room } = await open('cruzadas', { options: { length: 'short' } });
  const lab = new BotLab('fiesta', 'cruzadas');
  let words = 0;
  const over = frame.getByRole('button', { name: 'Revancha' });
  await expect(async () => {
    if (await over.count()) return;
    if (room.mesa.turn()[0] !== 0) {
      room.mesa.act(1, { type: 'pass' });
      banco.salas.trasJugada(room);
    } else {
      const { action } = lab.ask(room.mesa.view(0), { level: 'easy' });
      const giveBack = frame.getByRole('button', { name: 'Devolver las fichas al atril' });
      if (await giveBack.count()) await giveBack.tap({ timeout: 1500 });
      if (action.type === 'play' && words < 4 && action.tiles.every(({ blank }) => !blank)) {
        for (const { at, letter } of action.tiles) {
          await cell(frame, at).tap({ timeout: 1500 });
          await tile(frame, letter).tap({ timeout: 1500 });
        }
        await button(/^Jugar por/).tap({ timeout: 1500 });
        words += 1;
      } else {
        await button('Cambiar o pasar').tap({ timeout: 1500 });
        await button('Pasar sin cambiar').tap({ timeout: 1500 });
      }
      await expect.poll(() => room.mesa.turn()[0] !== 0 || Boolean(room.mesa.result()), { timeout: 4000 }).toBe(true);
    }
    expect(await over.count()).toBe(1);
  }).toPass({ timeout: 160000, intervals: [120] });
  expect(words).toBeGreaterThan(1);
  expect(room.mesa.result().reason).toBe('blocked');
});
