import { expect, test } from '@playwright/test';
import { Partida, rapido, TAMANOS } from './pantallas-b.mjs';

test.use({ viewport: { width: 360, height: 640 } });

let mesa;
test.beforeEach(() => (mesa = new Partida('cinquillo')));
test.afterEach(() => mesa.cerrar());

test('a whole game is played with the finger until someone wins', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const marco = await mesa.abrir(page, { ritmo: 40, asientos: 4, opciones: '{"hands":1}' }, 1500);
  await mesa.acabar(async (vista) => {
    if (vista.phase === 'between') return marco.locator('[data-ci=seguir]').tap(rapido);
    if (vista.legal[0].type === 'pass') return marco.locator('[data-ci=pasar]').tap(rapido);
    const casilla = marco.locator(`[data-celda=${vista.legal[0].card}].ci-mia`);
    await casilla.tap(rapido);
    await page.waitForTimeout(300);
    return casilla.tap(rapido);
  });
});

test('the four full ladders and twenty cards fit without scrolling', async ({ page }) => {
  const marco = await mesa.abrir(page);
  await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(20);
  await mesa.cabe('.ci-mano .naipe, .ci-celda, .ci-aviso');
  await mesa.fijar((estado) => {
    estado.opened = true;
    estado.rows = Object.fromEntries(['o', 'c', 'e', 'b'].map((palo) => [palo, { low: 1, high: 12 }]));
  });
  await expect(marco.locator('.ci-tablero .naipe')).toHaveCount(40);
  await mesa.cabe('.ci-tablero .naipe');
  expect(mesa.errores).toEqual([]);
});

test('a card that does not fit says which one is missing and is not played', async ({ page }) => {
  const marco = await mesa.abrir(page);
  await mesa.fijar((estado) => {
    estado.turn = 0;
    estado.opened = true;
    estado.rows = { o: { low: 4, high: 7 }, c: null, e: null, b: null };
    estado.hands[0] = ['o1', 'o10'];
    estado.hands[1] = ['c1', 'c2'];
  });
  await marco.locator('.naipes-mano [data-carta=o1]').tap({ force: true });
  await expect(marco.locator('.ci-aviso')).toContainText('Antes falta: 3 de oros');
  expect(mesa.estado.hands[0]).toHaveLength(2);
});

test('passing is only offered when nothing fits', async ({ page }) => {
  const marco = await mesa.abrir(page);
  await mesa.fijar((estado) => {
    estado.turn = 0;
    estado.opened = true;
    estado.rows = { o: { low: 4, high: 7 }, c: null, e: null, b: null };
    estado.hands[0] = ['o1', 'o3'];
    estado.hands[1] = ['c1', 'c2'];
  });
  await expect(marco.locator('[data-ci=pasar]')).toHaveCount(0);
  await mesa.fijar((estado) => (estado.hands[0] = ['o1', 'c3']));
  await marco.locator('[data-ci=pasar]').tap();
  await expect.poll(() => mesa.estado.turn).toBe(1);
});

test('reloading paints the same table and someone watching gets no hand', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  const mano = () => marco.locator('.naipe[data-carta]').evaluateAll((nodos) => nodos.map((nodo) => nodo.dataset.carta).sort());
  const antes = await mano();
  await mesa.recargar();
  expect(await mano()).toEqual(antes);
  await mesa.mirar();
  await expect(marco.locator('.ci-tablero')).toBeVisible();
  for (const carta of mesa.vista('p8').hand) await expect(marco.locator(`[data-carta=${carta}]`)).toHaveCount(0);
  expect(mesa.errores).toEqual([]);
});

test('after a hand the breakdown stays until everybody is ready', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  mesa.esperarATodos();
  await mesa.fijar((estado) => {
    estado.turn = 0;
    estado.opened = true;
    estado.rows = { o: { low: 4, high: 7 }, c: null, e: null, b: null };
    estado.hands = [['o3'], ['c1', 'c2'], ['e1']];
  });
  await marco.locator('.naipes-mano [data-carta=o3]').tap();
  await page.waitForTimeout(400);
  await marco.locator('.naipes-mano [data-carta=o3]').tap();
  await mesa.esperanTodos('ci', '.ci-panel');
  await expect(marco.locator('.ci-panel')).toHaveCount(0);
});

const BLOQUES = [{ nombre: '.ci-fila' }, { nombre: '.ci-aviso > *' }, { nombre: '.ci-mano .naipe', junto: true, sale: 12 }];

for (const [width, height] of TAMANOS) {
  test(`nothing overlaps or leaves the table at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await mesa.revisar(page, BLOQUES, {
      minimo: 2,
      maximo: 6,
      ajena: (estado) => (estado.turn = 1),
      mia: (estado) => {
        estado.turn = 0;
        estado.opened = true;
        estado.rows = { o: { low: 4, high: 7 }, c: null, e: { low: 1, high: 12 }, b: null };
        const mano = estado.hands[0].map((carta) => (['o3', 'o10', 'c5', 'b5'].includes(carta) ? null : carta)).filter(Boolean);
        estado.hands[0] = mano;
      },
    }, process.env.CAPTURAS && ((clave) => page.screenshot({ path: `${process.env.CAPTURAS}/cinquillo-${width}-${clave.replaceAll(/[ ,]+/g, '-')}.png` })));
  });
}
