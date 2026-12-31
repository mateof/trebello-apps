import { expect, test } from '@playwright/test';
import { canto, faltan, PartidaFrancesa, rapido, TAMANOS } from './partida-ronda.mjs';

test.use({ viewport: { width: 360, height: 640 } });

let mesa;
test.beforeEach(() => (mesa = new PartidaFrancesa('gin')));
test.afterEach(() => mesa.cerrar());

const MANO = ['p4', 'p5', 'p6', 'p7', 'h9', 'd9', 't9', 'h2', 'd3', 't1', 'h13'];
const orden = (marco) => marco.locator('.li-mano .naipe').evaluateAll((nodos) => nodos.map((nodo) => nodo.dataset.carta));
const miTurno = (estado) => {
  const libres = faltan(1, MANO);
  Object.assign(estado, { turn: 0, step: 'discard', drawn: { from: 'stock', card: 'h13' }, hands: [MANO.slice(), libres.splice(3, 10)], discards: libres.splice(0, 5), stock: libres });
};

test('a whole game is played with the finger until someone wins', async ({ page }) => {
  test.setTimeout(150000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const marco = await mesa.abrir(page, { ritmo: 40, opciones: '{"target":50}' }, 1500);
  await mesa.fijar((estado) => (estado.totals = [45, 45]), 100);
  await mesa.acabar(async (vista) => {
    if (vista.phase === 'between') return marco.locator('[data-li=seguir]').tap(rapido);
    if (vista.step === 'offer') return marco.locator('[data-gi=pasar]').tap(rapido);
    if (vista.step === 'draw') return marco.locator('[data-li=mazo]').tap(rapido);
    if (await marco.locator('[data-gi=cerrar]').count()) {
      await marco.locator('[data-gi=cerrar]').tap(rapido);
      return marco.locator('.mz-hoja .mz-primario').last().tap(rapido);
    }
    if (!(await marco.locator('[data-gi=tirar]').count())) await marco.locator(`.li-mano [data-carta=${vista.plan.loose.at(-1) ?? vista.hand.at(-1)}]`).tap({ ...rapido, ...canto });
    return marco.locator('[data-gi=tirar]').tap(rapido);
  }, 130000);
});

test('the hand arrives with its melds together and dragging a card to the pile throws it away', async ({ page }) => {
  const marco = await mesa.abrir(page);
  await mesa.fijar(miTurno, 900);
  const cartas = (await orden(marco)).join();
  expect(cartas).toContain('p4,p5,p6,p7');
  expect(cartas).toMatch(/([hdt]9,?){3}/);
  await mesa.arrastrar(marco.locator('.li-mano [data-carta=h13]'), marco.locator('[data-li=descarte]'));
  await expect.poll(() => mesa.estado.discards.at(-1)).toBe('h13');
  expect(mesa.estado.turn).toBe(1);
  expect(mesa.errores).toEqual([]);
});

test('the keyboard reorders the hand, only for me, and the order survives the next snapshot', async ({ page }) => {
  const marco = await mesa.abrir(page);
  await mesa.fijar(miTurno, 900);
  const [primera] = await orden(marco);
  await marco.locator(`.li-mano [data-carta=${primera}]`).focus();
  await page.keyboard.press('Shift+ArrowRight');
  await expect.poll(async () => (await orden(marco)).indexOf(primera)).toBe(1);
  await expect(marco.locator(`.li-mano [data-carta=${primera}]`)).toBeFocused();
  const despues = await orden(marco);
  await mesa.fijar(() => {});
  expect(await orden(marco)).toEqual(despues);
  expect(mesa.errores).toEqual([]);
});

test('the card just taken from the pile cannot be thrown back and the table says why', async ({ page }) => {
  const marco = await mesa.abrir(page);
  await mesa.fijar((estado) => {
    miTurno(estado);
    estado.drawn = { from: 'discard', card: 'h13' };
  }, 900);
  await marco.locator('.li-mano [data-carta=h13]').tap(canto);
  await marco.locator('[data-gi=tirar]').tap();
  await expect(marco.locator('.gi-mandos [role=alert]')).toBeVisible();
  expect(mesa.estado.turn).toBe(0);
  expect(mesa.errores).toEqual([]);
});

test('knocking asks first and then shows the melds of both players with the sum', async ({ page }) => {
  const marco = await mesa.abrir(page);
  await mesa.fijar(miTurno, 900);
  await marco.locator('[data-gi=cerrar]').tap();
  await expect(marco.locator('.mz-hoja')).toBeVisible();
  expect(mesa.estado.phase).toBe('play');
  await marco.locator('.mz-hoja .mz-primario').last().tap();
  await expect(marco.locator('.li-filas .li-fila')).toHaveCount(2, { timeout: 15000 });
  expect(mesa.estado.last).toMatchObject({ closer: 0, card: 'h13' });
  await expect(marco.locator('.li-hoja')).toContainText(String(mesa.estado.last.added));
  await mesa.cabe('.li-hoja');
  expect(mesa.errores).toEqual([]);
});

test('reloading paints the same table and someone watching gets no hand', async ({ page }) => {
  const marco = await mesa.abrir(page);
  const mano = async () => (await orden(marco)).sort();
  const antes = await mano();
  await mesa.recargar();
  expect(await mano()).toEqual(antes);
  await mesa.mirar();
  await expect(marco.locator('[data-li=mazo]')).toBeVisible();
  for (const carta of mesa.estado.hands.flat()) await expect(marco.locator(`[data-carta=${carta}]`)).toHaveCount(0);
  expect(mesa.errores).toEqual([]);
});

const BLOQUES = [{ nombre: '[data-li=mazo]' }, { nombre: '[data-li=descarte]' }, { nombre: '.gi-aviso' }, { nombre: '.gi-resto' }, { nombre: '.li-ordenar' }, { nombre: '.gi-mandos > *' }, { nombre: '.li-mano .naipe, .li-bandeja', junto: true, sale: 6 }];

for (const [width, height] of TAMANOS) {
  test(`nothing overlaps or leaves the table at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const marco = await mesa.abrir(page);
    await mesa.fijar((estado) => (estado.turn = 0), 900);
    await mesa.limpio(BLOQUES, '.gi-mandos > *, .li-mano .naipe');
    await mesa.plena();
    await mesa.fijar(miTurno, 900);
    await marco.locator('.li-mano [data-carta=h13]').tap(canto);
    await expect(marco.locator('.gi-mandos .mz-boton')).toHaveCount(2);
    await page.waitForTimeout(400);
    await mesa.limpio(BLOQUES, '.gi-mandos > *, .li-mano .naipe');
    await marco.locator('[data-gi=cerrar]').tap();
    await marco.locator('.mz-hoja .mz-primario').last().tap();
    await expect(marco.locator('[data-li=seguir]')).toBeVisible({ timeout: 15000 });
    await mesa.cabe('.li-hoja, .li-fila, [data-li=seguir]');
    expect(mesa.errores).toEqual([]);
  });
}
