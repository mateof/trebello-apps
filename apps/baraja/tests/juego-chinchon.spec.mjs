import { expect, test } from '@playwright/test';
import { canto, Partida, rapido, TAMANOS } from './pantallas-b.mjs';

test.use({ viewport: { width: 360, height: 640 } });

let mesa;
test.beforeEach(() => (mesa = new Partida('chinchon')));
test.afterEach(() => mesa.cerrar());

const MANO = ['c3', 'e3', 'b3', 'o4', 'o5', 'o6', 'c2'];
const orden = (marco) => marco.locator('.ch-mano .naipe').evaluateAll((nodos) => nodos.map((nodo) => nodo.dataset.carta));
const conMano = (estado, mano, paso) => {
  const usadas = new Set(mano);
  estado.turn = 0;
  estado.step = paso;
  estado.hands[0] = mano;
  const libres = ['o', 'c', 'e', 'b'].flatMap((palo) => [1, 2, 3, 4, 5, 6, 7, 10, 11, 12].map((n) => `${palo}${n}`)).filter((carta) => !usadas.has(carta));
  estado.hands[1] = libres.splice(0, 7);
  estado.discards = libres.splice(0, 1);
  estado.drawn = { from: 'stock', card: mano.at(-1) };
  estado.stock = libres;
};

test('a whole game is played with the finger until someone wins', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const marco = await mesa.abrir(page, { ritmo: 40, opciones: '{"limit":50,"reentry":false}' }, 1500);
  await mesa.fijar((estado) => (estado.totals = [48, 48]), 100);
  await mesa.acabar(async (vista) => {
    if (vista.phase === 'between') return marco.locator('[data-ch=seguir]').tap(rapido);
    if (vista.legal.some(({ type }) => type === 'draw')) return marco.locator('[data-ch=mazo]').tap(rapido);
    if (await marco.locator('[data-ch=cerrar]').count()) {
      await marco.locator('[data-ch=cerrar]').tap(rapido);
      return marco.locator('.mz-hoja .mz-primario').last().tap(rapido);
    }
    if (!(await marco.locator('[data-ch=tirar]').count())) await marco.locator(`.ch-mano [data-carta=${vista.plan?.loose?.at(-1) ?? vista.hand.at(-1)}]`).tap({ ...rapido, ...canto });
    return marco.locator('[data-ch=tirar]').tap(rapido);
  });
});

test('dragging a card reorders the hand only for me and survives the next snapshot', async ({ page }) => {
  const marco = await mesa.abrir(page);
  await mesa.fijar((estado) => conMano(estado, MANO.slice(), 'draw'));
  const antes = await orden(marco);
  const cdp = await page.context().newCDPSession(page);
  const dedo = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const de = await marco.locator(`.ch-mano [data-carta=${antes.at(-1)}]`).boundingBox();
  const a = await marco.locator(`.ch-mano [data-carta=${antes[0]}]`).boundingBox();
  const [x, y] = [de.x + de.width / 2, de.y + de.height / 2];
  await dedo('touchStart', x, y);
  for (let i = 1; i <= 12; i += 1) await dedo('touchMove', x + ((a.x + 4 - x) * i) / 12, y);
  await dedo('touchEnd');
  await page.waitForTimeout(500);
  const despues = await orden(marco);
  expect(despues.indexOf(antes.at(-1))).toBeLessThan(3);
  expect([...despues].sort()).toEqual([...antes].sort());
  await mesa.fijar(() => {});
  expect(await orden(marco)).toEqual(despues);
  expect(mesa.errores).toEqual([]);
});

test('the keyboard reorders the hand too', async ({ page }) => {
  const marco = await mesa.abrir(page);
  await mesa.fijar((estado) => conMano(estado, MANO.slice(), 'draw'));
  const [primera] = await orden(marco);
  await marco.locator(`.ch-mano [data-carta=${primera}]`).focus();
  await page.keyboard.press('Shift+ArrowRight');
  expect((await orden(marco)).indexOf(primera)).toBe(1);
  await expect(marco.locator(`.ch-mano [data-carta=${primera}]`)).toBeFocused();
});

test('closing asks first and then shows the melds of everybody', async ({ page }) => {
  const marco = await mesa.abrir(page);
  await mesa.fijar((estado) => conMano(estado, [...MANO, 'e12'], 'discard'));
  await marco.locator('[data-ch=cerrar]').tap();
  await expect(marco.locator('.mz-hoja')).toBeVisible();
  expect(mesa.estado.phase).toBe('play');
  await marco.locator('.mz-hoja .mz-primario').last().tap();
  await expect(marco.locator('.ch-filas > *')).toHaveCount(2);
  expect(mesa.estado.last.closer).toBe(0);
  await mesa.cabe('.ch-hoja');
  expect(mesa.errores).toEqual([]);
});

test('reloading paints the same table and someone watching gets no hand', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  const mano = () => marco.locator('.naipe[data-carta]').evaluateAll((nodos) => nodos.map((nodo) => nodo.dataset.carta).sort());
  const antes = await mano();
  await mesa.recargar();
  expect(await mano()).toEqual(antes);
  await mesa.mirar();
  await expect(marco.locator('.ch-mazo')).toBeVisible();
  for (const carta of mesa.vista('p8').hand) await expect(marco.locator(`[data-carta=${carta}]`)).toHaveCount(0);
  expect(mesa.errores).toEqual([]);
});

test('after a hand the breakdown stays until everybody is ready', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  mesa.esperarATodos();
  await mesa.fijar((estado) => {
    conMano(estado, [...MANO, 'e12'], 'discard');
    estado.hands[2] = estado.stock.splice(0, 7);
  });
  await marco.locator('[data-ch=cerrar]').tap();
  await marco.locator('.mz-hoja .mz-primario').last().tap();
  await mesa.esperanTodos('ch', '.ch-hoja');
  await expect(marco.locator('.ch-hoja')).toHaveCount(0);
});

const BLOQUES = [{ nombre: '.ch-mazo' }, { nombre: '.ch-descarte' }, { nombre: '.ch-resto' }, { nombre: '.ch-ordenar' }, { nombre: '.ch-mandos > *' }, { nombre: '.ch-mano .naipe, .ch-bandeja', junto: true, sale: 6 }];

for (const [width, height] of TAMANOS) {
  test(`nothing overlaps or leaves the table at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await mesa.revisar(page, BLOQUES, {
      minimo: 2,
      maximo: 6,
      ajena: (estado) => (estado.turn = 1),
      mia: (estado) => {
        const mano = [...MANO, 'e12'];
        const libres = ['o', 'c', 'e', 'b'].flatMap((palo) => [1, 2, 3, 4, 5, 6, 7, 10, 11, 12].map((n) => `${palo}${n}`)).filter((carta) => !mano.includes(carta));
        Object.assign(estado, { turn: 0, step: 'discard', drawn: { from: 'stock', card: 'e12' }, hands: estado.hands.map((_nada, i) => (i ? libres.splice(0, 5) : mano.slice())), discards: libres.splice(0, 3), stock: libres });
      },
      tras: async (marco) => {
        if (!(await marco.locator('[data-ch=tirar]').count())) await marco.locator('.ch-mano [data-carta=c2]').tap(canto);
        await expect(marco.locator('.ch-mandos .mz-boton')).toHaveCount(2);
      },
    }, process.env.CAPTURAS && ((clave) => page.screenshot({ path: `${process.env.CAPTURAS}/chinchon-${width}-${clave.replaceAll(/[ ,]+/g, '-')}.png` })));
  });
}
