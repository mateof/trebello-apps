import { expect, test } from '@playwright/test';
import { canto, faltan, PartidaFrancesa, rapido, TAMANOS } from './partida-ronda.mjs';

test.use({ viewport: { width: 360, height: 640 } });

let mesa;
test.beforeEach(() => (mesa = new PartidaFrancesa('continental')));
test.afterEach(() => mesa.cerrar());

const LISTA = ['h7', 'p7', 'd7', 't9', 't10', 't11', 'j1', 'p2', 'h4', 'd12', 'p13b'];
const trio = (seat, rank, cards) => ({ kind: 'set', rank, cards, seat });
const escalera = (seat, suit, low, cards) => ({ kind: 'run', suit, low, cards, seat });
const MIOS = [trio(0, 7, ['h7', 'p7', 'd7']), escalera(0, 't', 9, ['t9', 't10', 't11', 't12b'])];
const AJENOS = [trio(1, 9, ['p9', 'h9', 'd9']), escalera(1, 'p', 3, ['p3', 'p4', 'j2', 'p6', 'p7b'])];
const orden = (marco) => marco.locator('.li-mano .naipe').evaluateAll((nodos) => nodos.map((nodo) => nodo.dataset.carta));

const mano = (cartas, juegos = [], round = 2, cambios = {}) => (estado) => {
  const libres = faltan(estado.seats > 4 ? 3 : 2, cartas, juegos.map(({ cards }) => cards));
  Object.assign(estado, {
    round, turn: 0, step: 'play', offer: null, melds: juegos, laidNow: false, thrower: estado.seats - 1,
    down: estado.down.map((_, seat) => juegos.some((juego) => juego.seat === seat)),
    hands: estado.hands.map((_, seat) => (seat ? libres.splice(4 * seat, 7) : cartas.slice())),
    discards: libres.splice(11, 4), drawn: { from: 'stock', card: cartas.at(-1) }, stock: libres,
    ...cambios,
  });
};

test('a whole game is played with the finger until someone wins', async ({ page }) => {
  test.setTimeout(240000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const marco = await mesa.abrir(page, { ritmo: 40, opciones: '{"hands":3}' }, 1500);
  await mesa.fijar(mano(LISTA, [], 3), 200);
  await mesa.acabar(async (vista) => {
    if (vista.phase === 'between') return marco.locator('[data-li=seguir]').tap(rapido);
    if (vista.step === 'offer') return marco.locator('[data-co=pasar]').tap(rapido);
    if (vista.step === 'draw') return marco.locator('[data-li=mazo]').tap(rapido);
    if (await marco.locator('[data-co=bajar]').count()) {
      await marco.locator('[data-co=bajar]').tap(rapido);
      return marco.locator('.mz-hoja .mz-primario').last().tap(rapido);
    }
    const encaja = vista.legal.find(({ type }) => type === 'add');
    const ligadas = (vista.plan?.groups ?? []).flat();
    const suelta = vista.legal.filter(({ type, card }) => type === 'discard' && !ligadas.includes(card))[0] ?? vista.legal[0];
    const carta = encaja?.card ?? suelta.card;
    const naipe = marco.locator(`.li-mano [data-carta=${carta}]`);
    if (!(await marco.locator('[data-co=tirar]').count())) await naipe.tap({ ...rapido, ...canto });
    if (encaja && (await marco.locator('[data-co=colocar]').count())) {
      await marco.locator('[data-co=colocar]').tap(rapido);
      const donde = marco.locator('.mz-hoja .mz-opcion');
      if (await donde.count()) await donde.first().tap(rapido);
      return;
    }
    return marco.locator('[data-co=tirar]').tap(rapido);
  }, 220000);
});

test('the contract is proposed with one tap and goes to the table after a look', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  await mesa.fijar(mano(LISTA), 900);
  await marco.locator('[data-co=bajar]').tap();
  await expect(marco.locator('.mz-hoja')).toBeVisible();
  expect(mesa.estado.melds).toEqual([]);
  await marco.locator('.mz-hoja .mz-primario').last().tap();
  await expect(marco.locator('.co-juego')).toHaveCount(2);
  expect(mesa.estado.down[0]).toBe(true);
  await expect(marco.locator('[data-co=bajar]')).toHaveCount(0);
  expect(mesa.errores).toEqual([]);
});

test('a card that fits is dropped on the meld of somebody else', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  await mesa.fijar(mano(['h9b', 'h4', 'd12'], [...MIOS, ...AJENOS]), 900);
  await mesa.arrastrar(marco.locator('.li-mano [data-carta=h9b]'), marco.locator('[data-juego="2"]'));
  await expect.poll(() => mesa.estado.melds[2].cards).toContain('h9b');
  await expect(marco.locator('[data-juego="2"] [data-carta=h9b]')).toBeVisible();
  expect(mesa.errores).toEqual([]);
});

test('the card a joker stands for is swapped for the joker', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  await mesa.fijar(mano(['p5', 'h4', 'd12'], [...MIOS, ...AJENOS]), 900);
  await marco.locator('.li-mano [data-carta=p5]').tap(canto);
  await expect(marco.locator('[data-juego="3"]')).toHaveClass(/co-cabe/);
  await marco.locator('[data-co=colocar]').tap();
  await expect(marco.locator('.li-mano [data-carta=j2]')).toBeVisible();
  expect(mesa.estado.melds[3].cards).toEqual(['p3', 'p4', 'p5', 'p6', 'p7b']);
  expect(mesa.errores).toEqual([]);
});

test('the discard is bought out of turn with its penalty card', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  await mesa.fijar((estado) => {
    mano(['p5', 'h5', 't8', 'd2'], [], 1, { turn: 2, thrower: 1, step: 'offer', drawn: null })(estado);
    estado.offer = { asked: [0], answers: {}, until: Date.now() + 1e6 };
  }, 900);
  const cima = mesa.estado.discards.at(-1);
  await expect(marco.locator('[data-co=nunca]')).toBeVisible();
  await marco.locator('[data-co=comprar]').tap();
  await expect(marco.locator(`.li-mano [data-carta=${cima}]`)).toBeVisible();
  await expect(marco.locator('.li-mano .naipe')).toHaveCount(6);
  expect(mesa.estado.turn).toBe(2);
  expect(mesa.errores).toEqual([]);
});

test('sorting goes round melds, suits and numbers without losing a card', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  await mesa.fijar(mano(LISTA), 900);
  const vistas = [];
  for (let vez = 0; vez < 3; vez += 1) {
    await marco.locator('.li-ordenar').tap();
    await page.waitForTimeout(600);
    vistas.push((await orden(marco)).join());
  }
  expect(new Set(vistas).size).toBe(3);
  for (const vista of vistas) expect(vista.split(',').sort()).toEqual([...LISTA].sort());
  expect(vistas[2]).toContain('t9,t10,t11,j1');
});

test('reloading paints the same table and someone watching gets no hand', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  await mesa.fijar(mano(['h9b', 'h4', 'd12'], [...MIOS, ...AJENOS]), 900);
  const todo = () => marco.locator('.naipe[data-carta]').evaluateAll((nodos) => nodos.map((nodo) => nodo.dataset.carta).sort());
  const antes = await todo();
  await mesa.recargar();
  expect(await todo()).toEqual(antes);
  await mesa.mirar();
  await expect(marco.locator('.co-juego')).toHaveCount(4);
  for (const carta of mesa.estado.hands.flat()) await expect(marco.locator(`[data-carta=${carta}]`)).toHaveCount(0);
  expect(mesa.errores).toEqual([]);
});

test('after a hand the breakdown stays until everybody is ready', async ({ page }) => {
  const marco = await mesa.abrir(page, { asientos: 3 });
  await mesa.fijar(mano(['d12'], [...MIOS, ...AJENOS]), 900);
  await marco.locator('.li-mano [data-carta=d12]').tap(canto);
  await marco.locator('[data-co=tirar]').tap();
  await mesa.esperanTodos('li', '.li-hoja');
  await expect(marco.locator('.li-hoja')).toHaveCount(0);
});

const BLOQUES = [{ nombre: '.co-contrato' }, { nombre: '[data-li=mazo]' }, { nombre: '[data-li=descarte]' }, { nombre: '.co-juegos' }, { nombre: '.li-ordenar' }, { nombre: '.co-botones > *' }, { nombre: '.li-mano .naipe, .li-bandeja', junto: true, sale: 6 }];
const LLENA = ['p13', 'h13', 't13', 'd13', 'p1', 'h1', 't1', 'd1', 'p13b', 'h13b', 't13b', 'd13b', 'p1b', 'h1b', 't1b', 'd1b', 'j1'];
const MUCHOS = [1, 2, 3, 4, 5].flatMap((seat) => [trio(seat, 2 + seat, ['p', 'h', 'd', 't'].map((palo) => `${palo}${2 + seat}`)), escalera(seat, 'pthd'[seat % 4], 8, [8, 9, 10, 11].map((numero) => `${'pthd'[seat % 4]}${numero}${seat > 3 ? 'b' : ''}`)), trio(seat, 2 + seat, ['p', 'h', 'd'].map((palo) => `${palo}${2 + seat}b`))]);

for (const [width, height] of TAMANOS) {
  test(`nothing overlaps or leaves the table at ${width}x${height}, from two players to a full table`, async ({ page }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width, height });
    const marco = await mesa.abrir(page, { asientos: 6 });
    const selector = '.co-juego, .co-botones > *, .li-mano .naipe';
    await mesa.limpio(BLOQUES, selector);
    await mesa.plena();
    await mesa.fijar(mano(LISTA, MUCHOS.slice(0, 3)), 900);
    await marco.locator('.li-mano [data-carta=h4]').tap(canto);
    await expect(marco.locator('.co-botones .mz-boton')).toHaveCount(2);
    await page.waitForTimeout(400);
    await mesa.limpio(BLOQUES, selector);
    await mesa.fijar(mano(LLENA, MUCHOS, 7), 1200);
    await mesa.limpio(BLOQUES, selector);
    await mesa.fijar(mano(['d12'], [...MIOS, ...AJENOS]), 900);
    await marco.locator('.li-mano [data-carta=d12]').tap(canto);
    await marco.locator('[data-co=tirar]').tap();
    await expect(marco.locator('[data-li=seguir]')).toBeVisible({ timeout: 20000 });
    await mesa.cabe('.li-hoja, .li-fila, [data-li=seguir]');
    expect(mesa.errores).toEqual([]);
  });
}
