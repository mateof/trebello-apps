import { expect, test } from '@playwright/test';
import { Banco } from '../tools/juegos-banco.mjs';

const BIEN = ['transform', 'translate', 'rotate', 'scale', 'opacity'];
const MESAS = [
  ['baraja', 'cinquillo', 3], ['baraja', 'chinchon', 3], ['francesa', 'ocholoco', 3], ['francesa', 'holdem', 3], ['masmesa', 'una', 4], ['masmesa', 'diezmil', 3], ['masmesa', 'numeros', 3],
  ['tablero', 'parchis', 3], ['tablero', 'oca', 3], ['tablero', 'backgammon', 2], ['tablero', 'flota', 2],
];

test.use({ trace: 'off' });

let banco;
let errores;

test.beforeEach(({ page }) => {
  errores = [];
  page.on('pageerror', (error) => errores.push(error.message));
});

test.afterEach(async () => {
  await banco.cerrar();
  expect(errores).toEqual([]);
});

const laSala = () => [...banco.salas.salas.values()][0];
const turno = () => laSala().mesa.turn();

async function abrir(page, app, juego, asientos, { tiempo = 60, opciones } = {}) {
  banco = new Banco({ app, juego, asientos, fase: 'partida', semilla: 7, ritmo: 1e9, ...(tiempo && { tiempo }), ...(opciones && { opciones: JSON.stringify(opciones) }) });
  const puerto = await banco.escuchar();
  await page.goto(`http://127.0.0.1:${puerto}/jugador?persona=p1&room=${laSala().code}`);
  await page.locator('.mz-partida').waitFor();
}

async function hastaQueToque(mio) {
  for (let i = 0; i < 80 && turno().includes(0) !== mio; i += 1) banco.salas.jugarBot(laSala(), turno().at(-1));
  expect(turno().includes(0)).toBe(mio);
}

function poner(cambio) {
  cambio(laSala().mesa.state);
  laSala().mesa.events = [];
  banco.salas.trasJugada(laSala());
}

const quieta = (page) => expect.poll(() => page.evaluate(() => document.getAnimations().filter((una) => una.playState !== 'finished' && !['mz-aro', 'mz-aro-tiempo'].some((aro) => una.effect.target.closest?.(`.${aro}`)) && una.effect.getTiming().iterations !== Infinity).length), { timeout: 15000 }).toBe(0);

async function trazar(page, hacer) {
  const sesion = await page.context().browser().newBrowserCDPSession();
  const sucesos = [];
  sesion.on('Tracing.dataCollected', ({ value }) => sucesos.push(...value));
  await sesion.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline', 'blink.animations', 'blink.user_timing'], excludedCategories: ['*'] } });
  await page.evaluate(() => performance.mark('inicio'));
  await hacer();
  await page.evaluate(() => performance.mark('final'));
  const acabada = new Promise((listo) => sesion.once('Tracing.tracingComplete', listo));
  await sesion.send('Tracing.end');
  await acabada;
  await sesion.detach();
  const inicio = sucesos.find(({ name }) => name === 'inicio');
  const final = sucesos.find(({ name }) => name === 'final');
  const suyos = sucesos.filter(({ pid, ts }) => pid === inicio.pid && ts >= inicio.ts && ts <= final.ts);
  const animaciones = [];
  const abiertas = new Map();
  for (const { name, ph, id2, id, args } of suyos) {
    if (name !== 'Animation') continue;
    const clave = id2?.local ?? id;
    if (ph === 'b') animaciones.push(abiertas.set(clave, {}).get(clave));
    Object.assign(abiertas.get(clave) ?? {}, args?.data);
  }
  return { pintados: suyos.filter(({ name }) => name === 'Paint').length, estilos: suyos.filter(({ name }) => name === 'UpdateLayoutTree').length, animaciones };
}

for (const [app, juego, asientos] of MESAS) {
  for (const mio of [true, false]) {
    test(`a quiet table of ${juego} does not repaint while ${mio ? 'my' : 'another'} clock runs`, async ({ page }) => {
      await abrir(page, app, juego, asientos);
      await hastaQueToque(mio);
      await page.waitForTimeout(2500);
      await quieta(page);
      const { pintados, estilos } = await trazar(page, () => page.waitForTimeout(2000));
      expect(pintados, 'paints in two seconds').toBeLessThan(50);
      expect(estilos, 'style passes in two seconds').toBeLessThan(50);
      const infinitas = await page.evaluate(() => document.getAnimations().filter((una) => una.effect.getTiming().iterations === Infinity || una.effect.target.closest?.('.mz-aro')).flatMap((una) => una.effect.getKeyframes().flatMap((cuadro) => Object.keys(cuadro))).filter((clave) => !['offset', 'computedOffset', 'easing', 'composite'].includes(clave)));
      expect([...new Set(infinitas)].filter((propiedad) => !BIEN.includes(propiedad))).toEqual([]);
    });
  }
}

for (const [app, juego, asientos] of [['masmesa', 'una', 4], ['baraja', 'cinquillo', 2], ['baraja', 'chinchon', 3], ['francesa', 'gin', 2], ['tablero', 'damas', 2], ['masmesa', 'numeros', 3]]) {
  test(`the pieces of ${juego} fly on the compositor`, async ({ page }) => {
    await abrir(page, app, juego, asientos);
    await hastaQueToque(true);
    await page.waitForTimeout(2500);
    const { animaciones } = await trazar(page, async () => {
      for (let i = 0; i < asientos * 2; i += 1) {
        banco.salas.jugarBot(laSala(), turno().at(-1));
        await page.waitForTimeout(900);
      }
    });
    const vuelos = animaciones.filter(({ name, nodeName = '' }) => !name && /naipe|ficha|fx-/.test(nodeName));
    expect(vuelos.length).toBeGreaterThan(0);
    expect(vuelos.filter(({ compositeFailed }) => compositeFailed).map(({ nodeName, compositeFailed, unsupportedProperties }) => `${nodeName} ${compositeFailed} ${unsupportedProperties}`)).toEqual([]);
  });
}

test('a hand that moves is measured whole before the first card starts to fly', async ({ page }) => {
  await abrir(page, 'masmesa', 'una', 2);
  await page.waitForTimeout(3000);
  await page.evaluate(() => {
    window.tandas = [];
    let tanda = null;
    const apuntar = (nodo, paso) => {
      if (!nodo.matches('.naipe')) return;
      if (!tanda) {
        window.tandas.push((tanda = []));
        queueMicrotask(() => (tanda = null));
      }
      tanda.push(paso);
    };
    for (const [clave, paso] of [['getBoundingClientRect', 'mide'], ['animate', 'vuela']]) {
      const original = Element.prototype[clave];
      Element.prototype[clave] = function anotado(...datos) {
        apuntar(this, paso);
        return original.apply(this, datos);
      };
    }
  });
  for (let i = 0; i < 6; i += 1) {
    banco.salas.jugarBot(laSala(), turno().at(-1));
    await page.waitForTimeout(900);
  }
  const conVuelos = (await page.evaluate(() => window.tandas)).filter((tanda) => tanda.filter((paso) => paso === 'vuela').length > 1);
  expect(conVuelos.length).toBeGreaterThan(0);
  for (const tanda of conVuelos) expect(tanda.lastIndexOf('mide')).toBeLessThan(tanda.indexOf('vuela'));
});

test('the ring of the clock is full at the start, half way at the half, and empty at the end', async ({ page }) => {
  await abrir(page, 'baraja', 'cinquillo', 2);
  await hastaQueToque(true);
  const aro = page.locator('.mz-asiento.mz-turno .mz-aro');
  await expect(aro).toHaveCSS('opacity', '1');
  await page.waitForTimeout(2200);
  const giros = await aro.evaluate((nodo) => {
    const una = nodo.getAnimations({ subtree: true }).filter(({ transitionProperty }) => !transitionProperty);
    una.forEach((giro) => giro.pause());
    const grados = () => una.map(({ effect }) => {
      const { a, b } = new DOMMatrix(getComputedStyle(effect.target).transform);
      return Math.round((Math.atan2(b, a) * 180) / Math.PI);
    });
    const dura = una[0].effect.getTiming().duration;
    return [dura / 2, dura * 0.75, dura - 1].map((ms) => {
      una.forEach((giro) => (giro.currentTime = ms));
      return grados();
    });
  });
  const [derecha, izquierda, punta] = [0, 1, 2].map((pieza) => giros.map((paso) => paso[pieza]));
  expect(punta.map((grados) => (grados + 360) % 360)).toEqual([180, 90, 0].map((grados, i) => expect.closeTo(grados, i === 2 ? 0.5 : -0.9)));
  expect(derecha[2]).toBeCloseTo(-180, 0);
  expect(Math.abs(izquierda[1])).toBe(0);
});

const gradosDe = (piezas) => piezas.reduce((suma, pieza) => {
  const { a, b } = new DOMMatrix(getComputedStyle(pieza).transform);
  return suma + (Math.atan2(b, a) * 180) / Math.PI;
}, 180) / 360;
const parteDelAro = { selector: '.mz-asiento.mz-turno .mz-aro-tiempo span > i', medir: gradosDe };
const RELOJES = {
  'the ring of the turn': { app: 'masmesa', juego: 'una', tiempo: 20, total: 20000, espera: 9000, ...parteDelAro, hasta: () => laSala().deadline, preparar: () => banco.salas.jugarBot(laSala(), turno().at(-1)) },
  'the clock of the trivia question': {
    app: 'fiesta', juego: 'trivial', total: 20000, selector: '.tv-reloj b > i', medir: gradosDe, hasta: () => laSala().mesa.state.until,
    preparar(ahora) {
      banco.salas.vencer(laSala());
      poner((estado) => Object.assign(estado, { from: ahora - 10000, until: ahora + 10000 }));
    },
  },
  'the bar of the group games': {
    app: 'fiesta', juego: 'claves', total: 60000, opciones: { clock: 60 }, selector: '.gr-tiempo i', hasta: () => laSala().mesa.state.until,
    medir: ([barra]) => new DOMMatrix(getComputedStyle(barra).transform).a,
    preparar: (ahora) => poner((estado) => (estado.until = ahora + 30000)),
  },
  'the bar of the crosswords vote': {
    app: 'fiesta', juego: 'cruzadas', total: 30000, selector: '.cz-voto i', hasta: () => laSala().mesa.state.vote.until,
    medir: ([barra]) => 1 + new DOMMatrix(getComputedStyle(barra, '::before').transform).e / barra.clientWidth,
    preparar: (ahora) => poner((estado) => Object.assign(estado, { phase: 'vote', current: 1, vote: { seat: 1, tiles: [], words: ['spteo'], points: 9, votes: estado.active.map(() => null), until: ahora + 15000 } })),
  },
};

for (const [nombre, { app, juego, tiempo = null, opciones, total, espera = 0, selector, medir, hasta, preparar }] of Object.entries(RELOJES)) {
  test(`${nombre} shows the time that is really left`, async ({ page }) => {
    await abrir(page, app, juego, 4, { tiempo, opciones });
    preparar?.(Date.now());
    await page.waitForTimeout(1500 + espera);
    for (let i = 0; i < 3; i += 1) {
      const piezas = page.locator(selector);
      await expect(piezas.first()).toBeVisible();
      const parte = await piezas.evaluateAll(medir);
      expect(Math.abs(parte - (hasta() - Date.now()) / total), `shows ${parte} of ${total} ms`).toBeLessThan(0.02);
      await page.waitForTimeout(1500);
    }
  });
}

test('the ring of the turn keeps showing the time that is really left after reloading', async ({ page }) => {
  await abrir(page, 'masmesa', 'una', 4, { tiempo: 20 });
  banco.salas.jugarBot(laSala(), turno().at(-1));
  await page.waitForTimeout(8000);
  await page.reload();
  const piezas = page.locator(parteDelAro.selector);
  await expect(piezas.first()).toBeVisible();
  await page.waitForTimeout(1500);
  const parte = await piezas.evaluateAll(gradosDe);
  expect(Math.abs(parte - (laSala().deadline - Date.now()) / 20000), `shows ${parte}`).toBeLessThan(0.02);
});

test('a card of the cinquillo that is still landing already lets me play, once', async ({ page }) => {
  await abrir(page, 'baraja', 'cinquillo', 2);
  await hastaQueToque(false);
  await page.waitForTimeout(3000);
  await page.evaluate(() => {
    const { animate } = Element.prototype;
    Element.prototype.animate = function volar(...datos) {
      const vuelo = animate.apply(this, datos);
      if (this.matches('.ci-tablero .naipe')) vuelo.pause();
      return vuelo;
    };
  });
  const jugadas = [];
  const { actuar } = banco.salas;
  banco.salas.actuar = function anotar(sala, persona, accion) {
    if (persona === 'p1') jugadas.push(accion);
    return actuar.call(this, sala, persona, accion);
  };
  await hastaQueToque(true);
  const mia = page.locator('.naipes-mano .naipe-legal').first();
  await expect(mia).toBeVisible({ timeout: 2500 });
  await expect(page.locator('.ci-tablero .fx-alto')).toHaveCount(1);
  const puestas = await page.locator('.ci-tablero .naipe').count();
  await mia.evaluate((nodo) => {
    for (let i = 0; i < 4; i += 1) nodo.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    for (let i = 0; i < 4; i += 1) nodo.click();
  });
  await expect(page.locator('.ci-tablero .naipe')).toHaveCount(puestas + 1);
  expect(jugadas).toHaveLength(1);
});
