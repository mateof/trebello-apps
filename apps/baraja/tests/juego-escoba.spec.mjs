import { expect, test } from '@playwright/test';
import { canto, Partida, rapido } from './pantallas-b.mjs';

test.use({ viewport: { width: 360, height: 640 } });

let mesa;
test.beforeEach(() => (mesa = new Partida('escoba')));
test.afterEach(() => mesa.cerrar());

const mia = (estado, mano, tapete) => {
  estado.turn = 0;
  estado.hands[0] = mano;
  estado.hands[1] = ['b1', 'b2'];
  estado.table = tapete;
};

test('a whole game is played with the finger until someone wins', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const marco = await mesa.abrir(page, { ritmo: 40 }, 1500);
  await mesa.fijar((estado) => (estado.score = [14, 14]), 100);
  await mesa.acabar(async (vista) => {
    if (vista.phase === 'between') return marco.locator('[data-es=seguir]').tap(rapido);
    if (!(await marco.locator('[data-es]').count())) await marco.locator('.naipes-mano .naipe').first().tap({ ...rapido, ...canto });
    const llevar = marco.locator('[data-es=llevar]:not(:disabled)');
    return (await llevar.count()) ? llevar.tap(rapido) : marco.locator('[data-es=dejar]').tap(rapido);
  });
});

test('raising a card proposes fifteen and sweeping the table is an escoba', async ({ page }) => {
  const marco = await mesa.abrir(page);
  await mesa.fijar((estado) => mia(estado, ['o7', 'c1'], ['e3', 'b5']));
  await marco.locator('.naipes-mano [data-carta=o7]').tap(canto);
  await expect(marco.locator('[data-es=llevar]')).toBeEnabled();
  await marco.locator('[data-es=llevar]').tap();
  await expect.poll(() => mesa.estado.table.length).toBe(0);
  expect(mesa.errores).toEqual([]);
});

test('touching the table changes the sum and a wrong sum cannot be taken', async ({ page }) => {
  const marco = await mesa.abrir(page);
  await mesa.fijar((estado) => mia(estado, ['o7', 'c1'], ['e3', 'b5', 'c6']));
  await marco.locator('.naipes-mano [data-carta=o7]').tap(canto);
  await expect(marco.locator('[data-es=llevar]')).toBeEnabled();
  await marco.locator('.es [data-carta=c6]').tap();
  await expect(marco.locator('[data-es=llevar]')).toBeDisabled();
  expect(mesa.estado.hands[0]).toHaveLength(2);
});

test('reloading paints the same table and someone watching gets no hand', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  const mano = () => marco.locator('.naipe[data-carta]').evaluateAll((nodos) => nodos.map((nodo) => nodo.dataset.carta).sort());
  const antes = await mano();
  await mesa.recargar();
  expect(await mano()).toEqual(antes);
  await mesa.mirar();
  await expect(marco.locator('.es-mesa')).toBeVisible();
  for (const carta of mesa.vista('p8').hand) await expect(marco.locator(`[data-carta=${carta}]`)).toHaveCount(0);
  expect(mesa.errores).toEqual([]);
});

test('after a hand the breakdown stays until everybody is ready', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  mesa.esperarATodos();
  await mesa.fijar((estado) => {
    mia(estado, ['o7'], ['e3', 'b5']);
    estado.hands = [['o7'], [], []];
    estado.stock = [];
  });
  await marco.locator('.naipes-mano [data-carta=o7]').tap();
  await marco.locator('[data-es=llevar]').tap();
  await mesa.esperanTodos('es', '.es-tabla');
  await expect(marco.locator('.es-tabla')).toHaveCount(0);
});
