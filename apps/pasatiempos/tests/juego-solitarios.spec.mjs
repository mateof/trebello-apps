import { expect, test } from '@playwright/test';
import { abrirJuego, seguir, textos } from './mesa.mjs';
import { JUEGOS, Solitario } from './solitarios.mjs';

const ui = textos();
let banco;
let errores;

test.beforeEach(({ page }) => {
  banco = null;
  errores = [];
  page.on('pageerror', (error) => errores.push(error.message));
});

test.afterEach(async () => {
  await banco?.cerrar();
  expect(errores).toEqual([]);
});

async function empezar(page, lista, opciones) {
  const { id, nivel } = JUEGOS[lista];
  banco = await abrirJuego(page, id, nivel, opciones);
  await page.locator('.sl-carta').first().waitFor();
  const clave = opciones?.diario ? `reto.${id}` : `libre.${id}`;
  await expect.poll(() => banco.prefs[clave]?.estado?.s).toBeTruthy();
  return leer(lista, clave);
}

function leer(lista, clave = `libre.${JUEGOS[lista].id}`) {
  const { motor, opciones } = JUEGOS[lista];
  const { s, j, b } = banco.prefs[clave].estado;
  return Solitario.leer(motor.montones, j).reduce((estado, { jugada }) => motor.mover(estado, jugada), b ?? motor.empezar({ semilla: s, ...opciones }));
}

const carta = (page, numero) => page.locator(`[data-carta="${Solitario.nombre(numero)}"]`);
const asentadas = (page) => page.waitForFunction(() => document.getAnimations().every((animacion) => animacion.playState !== 'running' || animacion.effect.getTiming().iterations === Infinity));

async function arrastrar(page, motor, estado, jugada) {
  const { de, a, n } = Solitario.partir(jugada);
  const [primera] = motor.cogidas(estado, de, n);
  await asentadas(page);
  const origen = await carta(page, primera).boundingBox();
  const cima = a[0] === 'c' && a !== 'cc' ? estado.columnas[Number(a[1])].at(-1) : undefined;
  const destino = await (cima === undefined ? page.locator(`[data-monton=${a}]`) : carta(page, cima)).boundingBox();
  const agarre = { x: origen.width / 2, y: 5 };
  await page.mouse.move(origen.x + agarre.x, origen.y + agarre.y);
  await page.mouse.down();
  await page.mouse.move(destino.x + agarre.x + 3, destino.y + agarre.y + 6, { steps: 4 });
  await page.mouse.up();
}

async function jugarEntera(page, lista, estadoInicial) {
  const { motor, resolver } = JUEGOS[lista];
  let estado = estadoInicial;
  let plan = [];
  for (let paso = 0; paso < 500 && !motor.ganada(estado); paso += 1) {
    if (motor.resuelta(estado)) break;
    if (!plan.length || !motor.vale(estado, plan[0])) plan = [...(resolver(estado).pasos ?? [])];
    const jugada = plan.shift();
    expect(jugada, `${lista} sigue teniendo solución`).toBeTruthy();
    if (jugada.startsWith('mz') || jugada.startsWith('dsmz')) {
      await expect(page.locator('[data-util=pista]')).toBeEnabled();
      if (estado.mazo.length) await carta(page, estado.mazo.at(-1)).click({ force: true });
      else await page.locator('[data-monton=mz]').click({ force: true });
    } else {
      await expect(page.locator('[data-util=pista]')).toBeEnabled();
      await arrastrar(page, motor, estado, jugada);
    }
    estado = motor.mover(estado, jugada);
    for (let sube = motor.automatica(estado); sube; sube = motor.automatica(estado)) estado = motor.mover(estado, sube);
  }
  await page.locator('.pt-final').waitFor({ timeout: 40000 });
}

for (const lista of ['klondike1', 'spider1', 'cartablancaFacil']) {
  test(`${lista}: a whole game is won by dragging the cards and leaves its result`, async ({ page }) => {
    test.setTimeout(420000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await jugarEntera(page, lista, await empezar(page, lista));
    await expect(page.locator('.pt-final')).toContainText(ui['sl.final.movimientos']);
    await expect.poll(() => banco.marcas.find((marca) => marca.juego === JUEGOS[lista].id)?.ganada).toBe(true);
  });
}

for (const tam of [[360, 640], [640, 360], [320, 568]]) {
  for (const lista of ['klondike3', 'spider2', 'cartablancaNormal']) {
    test(`${lista} at ${tam.join('x')}: every card stays inside the table, also with the longest columns`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await empezar(page, lista, { tam });
      const { id, motor, opciones } = JUEGOS[lista];
      const guardada = banco.prefs[`libre.${id}`];
      const larga = Array.from({ length: 12 }, (_nada, i) => 12 - i + (i % 2 && id !== 'spider' ? 13 : 0));
      const base = motor.empezar({ semilla: 1, ...opciones });
      const tapadas = id === 'cartablanca' ? 6 : 5;
      const ocultas = base.columnas.flat().filter((una) => !larga.includes(una)).slice(0, tapadas);
      banco.prefs[`libre.${id}`] = { ...guardada, estado: { s: 1, b: { ...base, mazo: base.mazo?.filter((una) => !larga.includes(una) && !ocultas.includes(una)).slice(0, 10), columnas: base.columnas.map((_columna, i) => (i === 3 ? [...ocultas, ...larga] : [])), ...(base.tapadas ? { tapadas: base.tapadas.map((_n, i) => (i === 3 ? tapadas : 0)) } : {}) }, j: '' } };
      await seguir(page);
      await page.locator('.sl-carta').first().waitFor();
      const medidas = await page.evaluate(() => {
        const mesa = document.querySelector('.sl-mesa').getBoundingClientRect();
        const cartas = [...document.querySelectorAll('.sl-carta')].map((nodo) => nodo.getBoundingClientRect());
        return { fuera: cartas.filter((caja) => caja.left < mesa.left - 1 || caja.right > mesa.right + 1 || caja.top < mesa.top - 1 || caja.bottom > mesa.bottom + 1).length, cabe: mesa.top >= 0 && mesa.bottom <= innerHeight && mesa.left >= 0 && mesa.right <= innerWidth };
      });
      expect(medidas).toEqual({ fuera: 0, cabe: true });
      const franjas = await page.evaluate((nombres) => nombres.map((nombre) => document.querySelector(`[data-carta="${nombre}"]`).getBoundingClientRect().top), larga.map(Solitario.nombre));
      for (let i = 1; i < franjas.length; i += 1) expect(franjas[i] - franjas[i - 1]).toBeGreaterThanOrEqual(tam[1] === 360 ? 9 : 14);
    });
  }
}

test('a tap sends a card to its best place, undo takes it back with the cards that went up on their own, and a reload keeps the game', async ({ page }) => {
  const estado = await empezar(page, 'cartablancaFacil');
  const { motor } = JUEGOS.cartablancaFacil;
  const toque = [0, 1, 2, 3, 4, 5, 6, 7].map((cual) => motor.alTocar(estado, `c${cual}`, 1)).find((jugada) => jugada);
  const [suya] = motor.cogidas(estado, toque.slice(0, 2), 1);
  await carta(page, suya).tap();
  await expect.poll(() => banco.prefs['libre.cartablanca'].estado.j.length).toBeGreaterThan(0);
  const { j } = banco.prefs['libre.cartablanca'].estado;
  expect(Solitario.leer(motor.montones, j)[0].jugada).toBe(toque);
  await seguir(page);
  await expect(page.locator('[data-util=deshacer]')).toBeEnabled();
  await page.locator('[data-util=deshacer]').click();
  await expect.poll(() => banco.prefs['libre.cartablanca'].estado.j).toBe('');
  await expect(page.locator('[data-util=deshacer]')).toBeDisabled();
});

test('the free cell hint is the first step of a real solution and is counted', async ({ page }) => {
  await empezar(page, 'cartablancaNormal');
  await page.locator('[data-util=pista]').click();
  await expect(page.locator('.sl-sube').first()).toBeVisible({ timeout: 30000 });
  await expect(page.locator('[data-util=pista]')).toHaveAttribute('data-cuenta', '1');
});

test('klondike is played with the keyboard: arrows reach the stock and space draws', async ({ page }) => {
  await empezar(page, 'klondike1');
  await page.locator('.sl-mesa [tabindex="0"]').focus();
  await page.keyboard.press('ArrowUp');
  for (let i = 0; i < 12 && !(await page.evaluate(() => document.activeElement.getAttribute('aria-label')))?.startsWith('Mazo'); i += 1) await page.keyboard.press('ArrowRight');
  await expect(page.locator(':focus')).toHaveAttribute('aria-label', /^Mazo/);
  await page.keyboard.press(' ');
  await expect.poll(() => leer('klondike1').descarte.length).toBe(1);
  await page.keyboard.press('Control+z');
  await expect.poll(() => leer('klondike1').descarte.length).toBe(0);
});

test('spider explains why it cannot deal while a column is empty', async ({ page }) => {
  await empezar(page, 'spider1');
  const base = JUEGOS.spider1.motor.empezar({ semilla: 1, palos: 1 });
  banco.prefs['libre.spider'] = { ...banco.prefs['libre.spider'], estado: { s: 1, b: { ...base, columnas: base.columnas.map((columna, i) => (i ? columna : [])), tapadas: base.tapadas.map((n, i) => (i ? n : 0)) }, j: '' } };
  await seguir(page);
  await asentadas(page);
  await carta(page, base.mazo.at(-1)).click({ force: true });
  await expect(page.locator('.pt-cinta')).toContainText(ui['spider.hayhueco']);
});

test('everybody gets the same daily deal and it is one that can be won', async ({ page }) => {
  const nivel = [6, 0].includes(new Date().getDay()) ? 'klondike3' : 'klondike1';
  const estado = await empezar(page, nivel, { diario: true });
  expect(JUEGOS[nivel].resolver(estado).gana).toBe(true);
});
