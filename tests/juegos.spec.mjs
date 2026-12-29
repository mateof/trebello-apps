import { existsSync, readFileSync } from 'node:fs';
import { runInContext } from 'node:vm';
import { expect, test } from '@playwright/test';
import { Banco, cargar } from '../tools/juegos-banco.mjs';
import { Salas } from '../tools/juegos-salas.mjs';
import { LOCALES, loadApp, MODULE_BYTES, modulePath, moduleSource, sharedPaths, sharedTexts } from '../tools/source.mjs';
import { loadShared } from './harness/modules.mjs';

const ESTRENO = 1700;

function kit() {
  const nodo = () => ({ style: {}, dataset: {}, append() {}, setAttribute() {} });
  const globals = {
    setTimeout,
    clearTimeout,
    encodeURIComponent,
    window: { matchMedia: () => ({ matches: false }), addEventListener() {}, innerWidth: 360, innerHeight: 640 },
    document: { hidden: false, getElementById: () => null, createElement: nodo, head: { append() {} }, addEventListener() {} },
    navigator: {},
    trebello: { prefs: {}, ui: {} },
  };
  const contexto = loadShared(['juegos/nucleo.js', 'juegos/efectos.js', 'juegos/baraja.js', 'juegos/portadas-baraja.js', 'juegos/portadas-tablero.js', 'juegos/mesa-estilos.js', 'juegos/mesa.js'], { globals, strings: ['juegos/i18n'] });
  return runInContext('({ Nucleo, Efectos, Baraja, Mesa, PortadasBaraja, PortadasTablero })', contexto);
}

const pausa = (ms) => new Promise((listo) => setTimeout(listo, ms));

test.describe('games kit', () => {
  const { Nucleo, Efectos, Baraja, Mesa, PortadasBaraja, PortadasTablero } = kit();

  test('the queue paints in order and drops stale snapshots', async () => {
    const vistas = [];
    const cola = new Efectos.Cola(async (foto) => {
      vistas.push(foto.seq);
      await pausa(5);
    });
    cola.meter({ seq: 1 });
    cola.meter({ seq: 3 });
    await cola.meter({ seq: 2 });
    expect(vistas).toEqual([1, 3]);
  });

  test('the queue jumps to the last snapshot when they pile up', async () => {
    const vistas = [];
    let saltos = 0;
    const cola = new Efectos.Cola(async (foto, eventos, { salto }) => {
      vistas.push([foto.seq, eventos.length, salto]);
      await pausa(15);
    }, { alSaltar: () => (saltos += 1) });
    for (let seq = 1; seq <= 6; seq += 1) cola.meter({ seq }, [{ type: 'x' }]);
    await cola.trabajo;
    expect(vistas).toEqual([[1, 1, false], [6, 0, true]]);
    expect(saltos).toBeGreaterThan(0);
  });

  test('an animation that fails or never ends does not block the game', async () => {
    const vistas = [];
    const fallos = [];
    const cola = new Efectos.Cola((foto) => {
      vistas.push(foto.seq);
      if (foto.seq === 1) throw new Error('rota');
      return foto.seq === 2 ? new Promise(() => {}) : Promise.resolve();
    }, { limite: 20, alFallar: (error) => fallos.push(error.message) });
    for (const seq of [1, 2, 3]) await cola.meter({ seq });
    expect(vistas).toEqual([1, 2, 3]);
    expect(fallos).toEqual(['rota']);
    cola.cerrar();
    cola.meter({ seq: 4 });
    expect(vistas).toEqual([1, 2, 3]);
  });

  test('paths leave the origin, bend and end in place', () => {
    const puntos = Efectos.trayectoria({ x: 0, y: 0 }, { x: 100, y: 50 }, { arco: 0.3 });
    expect(puntos[0].x).toBeCloseTo(-100);
    expect(puntos[0].y).toBeCloseTo(-50);
    expect(puntos.at(-1).x).toBeCloseTo(0);
    expect(puntos.at(-1).y).toBeCloseTo(0);
    expect(Math.min(...puntos.map(({ y }) => y))).toBeLessThan(-50);
  });

  test('everyone sees themselves at the bottom and each rival has a place', () => {
    for (let n = 2; n <= 8; n += 1) {
      for (let yo = 0; yo < n; yo += 1) {
        expect(Nucleo.puestoRelativo(yo, yo, n)).toBe(0);
        for (const sentido of [true, false]) {
          const lugares = Nucleo.lugares(n, yo, sentido);
          expect(lugares.map(({ asiento }) => asiento).sort()).toEqual([...Array(n).keys()].filter((i) => i !== yo));
          expect(lugares.every(({ lado }) => ['izquierda', 'arriba', 'derecha'].includes(lado))).toBe(true);
        }
      }
    }
  });

  test('arrow keys and near taps find the square', () => {
    const rejilla = Array.from({ length: 9 }, (_nada, i) => ({ x: (i % 3) * 40, y: Math.floor(i / 3) * 40 }));
    expect(Nucleo.vecino(rejilla[4], rejilla, 'ArrowUp')).toBe(1);
    expect(Nucleo.vecino(rejilla[4], rejilla, 'ArrowRight')).toBe(5);
    expect(Nucleo.vecino(rejilla[2], rejilla, 'ArrowRight')).toBeNull();
    expect(Nucleo.masCerca({ x: 44, y: 5 }, rejilla, 20)).toBe(1);
    expect(Nucleo.masCerca({ x: 300, y: 300 }, rejilla, 20)).toBeNull();
  });

  test('the deck reads card ids and draws every card differently', () => {
    expect(Baraja.id('o7')).toBe('o7');
    expect(Baraja.id({ palo: 'bastos', numero: 12 })).toBe('b12');
    expect(Baraja.id('j2')).toBe('j2');
    expect(Baraja.leer('')).toBeNull();
    expect(Baraja.nombre('e1')).not.toContain('b.');
    const cartas = [...'oceb'].flatMap((palo) => Array.from({ length: 12 }, (_nada, i) => `${palo}${i + 1}`)).concat('j1', 'j2');
    expect(new Set(cartas.map((carta) => Baraja.marcado(carta))).size).toBe(50);
  });

  test('the hand fits in 350 px and leaves part of every card to tap', () => {
    for (const total of [1, 5, 10, 12]) {
      const sitios = Baraja.abanico(total, 350, 75);
      expect(sitios).toHaveLength(total);
      for (const { x, giro } of sitios) {
        const radianes = (Math.abs(giro) * Math.PI) / 180;
        expect(Math.abs(x) + 37.5 * Math.cos(radianes) + 75 * 1.848 * Math.sin(radianes), `${total} cartas`).toBeLessThanOrEqual(175);
      }
      for (let i = 1; i < total; i += 1) expect(sitios[i].x - sitios[i - 1].x).toBeGreaterThanOrEqual(17);
    }
    expect(Baraja.filasDe(12, 350, 75)).toBe(1);
    expect(Baraja.filasDe(20, 350, 75)).toBe(2);
    const alzada = Baraja.abanico(12, 350, 75, { alzada: 5 });
    expect(alzada[6].x - alzada[5].x).toBeGreaterThan(alzada[8].x - alzada[7].x);
  });

  test('the ranking groups by person and sorts by wins', () => {
    const filas = Mesa.ordenar([
      { key: { persona: 'owner', nombre: 'Ana', ganada: true }, count: 2, metrics: { 'sum:puntos': 10 } },
      { key: { persona: 'owner', nombre: 'Ana', ganada: false }, count: 1, metrics: { 'sum:puntos': 1 } },
      { key: { persona: 'participant:4', nombre: 'Ana', ganada: true }, count: 3, metrics: {} },
    ]);
    expect(filas.map(({ ganadas, jugadas }) => [ganadas, jugadas])).toEqual([[3, 3], [2, 3]]);
  });

  test('every game has its own cover and colour', () => {
    const { adorno: _adorno, ...tablero } = PortadasTablero;
    const todas = { ...PortadasBaraja, ...tablero };
    for (const id of ['brisca', 'tute', 'mus', 'escoba', 'chinchon', 'cinquillo', 'sieteymedia', 'pocha', 'subastado', 'ajedrez', 'damas', 'flota', 'cuatro', 'reversi', 'parchis', 'oca', 'domino', 'backgammon', 'molino']) expect(todas[id], id).toBeTruthy();
    expect(new Set(Object.values(todas).map(({ color }) => color)).size).toBe(Object.keys(todas).length);
  });
});

test.describe('shared code', () => {
  const demo = loadApp('demo', 'shared/juegos');

  test('the three languages have the same texts and placeholders', () => {
    const textos = Object.fromEntries(LOCALES.map((idioma) => [idioma, sharedTexts('shared:juegos/i18n', idioma)]));
    const huecos = (texto) => (texto.match(/\{\w+\}/g) ?? []).sort().join();
    for (const idioma of LOCALES) {
      expect(Object.keys(textos[idioma]).sort()).toEqual(Object.keys(textos.es).sort());
      for (const [clave, texto] of Object.entries(textos[idioma])) expect(huecos(texto), `${idioma} ${clave}`).toBe(huecos(textos.es[clave]));
    }
  });

  test('every room error code has a text', () => {
    const textos = sharedTexts('shared:juegos/i18n', 'es');
    for (const codigo of ['not_enough_players', 'already_started', 'not_playing', 'not_finished', 'invalid_options', 'game_not_found', 'rules_error', 'rules_busy', 'view_as_read_only', 'storage_unavailable', 'room_full', 'not_host']) expect(textos[`m.error.${codigo}`], codigo).toBeTruthy();
  });

  test('a shared path cannot leave its folder', () => {
    expect(modulePath(demo, 'shared:juegos/mesa.js')).toBe('shared/juegos/mesa.js');
    expect(() => modulePath(demo, 'shared:../tools/check.mjs')).toThrow();
    expect(() => modulePath(demo, 'shared:juegos/../../x.js')).toThrow();
  });

  test('shared dependencies are known and fit in a module', () => {
    expect(sharedPaths(demo)).toContain('shared/juegos/mesa.js');
    expect(sharedPaths(demo)).toContain('shared/juegos/i18n');
    for (const modulo of demo.definition.code) {
      expect(existsSync(modulePath(demo, modulo.file))).toBe(true);
      for (const idioma of LOCALES) expect(Buffer.byteLength(moduleSource(demo, modulo, idioma)), modulo.id).toBeLessThan(MODULE_BYTES);
    }
  });

  test('no sample game injects HTML', () => {
    for (const archivo of ['juego-cartaalta', 'juego-saltarana']) expect(readFileSync(`shared/juegos/demo/code/${archivo}.js`, 'utf8')).not.toMatch(/innerHTML|insertAdjacentHTML/);
  });
});

test.describe('simulated rooms', () => {
  const app = cargar('demo');
  const montar = () => {
    const avisos = [];
    const salas = new Salas({ juegos: app.definicion.rooms.games, reglas: app.reglas, semilla: 5, ritmoBots: 1e6, avisar: (quien, aviso) => avisos.push({ quien, ...aviso }) });
    for (const quien of ['a', 'b', 'c']) salas.persona(quien, { name: quien.toUpperCase() });
    return { salas, avisos };
  };
  const codigo = (accion) => {
    try {
      accion();
    } catch (error) {
      return error.code;
    }
    return null;
  };

  test('a room starts private, without a view and with a seated host', () => {
    const { salas } = montar();
    const sala = salas.crear('a', { game: 'cartaalta', seats: 2 });
    expect(salas.foto(sala, 'a')).toMatchObject({ visibility: 'private', view: null, host: 0, me: 0, status: 'lobby' });
    expect(codigo(() => salas.empezar(sala))).toBe('not_enough_players');
    expect(codigo(() => salas.actuar(sala, 'a', {}))).toBe('not_playing');
    expect(codigo(() => salas.revancha(sala, 'a'))).toBe('not_finished');
    expect(codigo(() => salas.crear('a', { game: 'nada' }))).toBe('game_not_found');
    salas.cerrar();
  });

  test('nobody receives another hand or the recipients of an event', () => {
    const { salas, avisos } = montar();
    const sala = salas.crear('a', { game: 'cartaalta', seats: 2 });
    salas.unirse('b', { id: sala.id });
    salas.unirse('c', { id: sala.id }, { spectate: true });
    salas.empezar(sala);
    const manoA = salas.foto(sala, 'a').view.mano;
    expect(manoA.length).toBeGreaterThan(0);
    for (const quien of ['b', 'c']) {
      const recibido = JSON.stringify(avisos.filter((aviso) => aviso.quien === quien));
      for (const carta of manoA) expect(recibido).not.toContain(`"${carta}"`);
      expect(recibido).not.toContain('"to"');
    }
    expect(codigo(() => salas.empezar(sala))).toBe('already_started');
    salas.cerrar();
  });

  test('a quick room starts when it fills and the last to join gets the game', () => {
    const { salas } = montar();
    salas.rapida('a', { game: 'cartaalta', seats: 2 });
    const sala = salas.rapida('b', { game: 'cartaalta', seats: 2 });
    expect(salas.foto(sala, 'b')).toMatchObject({ status: 'playing', me: 1 });
    salas.cerrar();
  });

  test('a rematch with someone missing goes back to the lobby', () => {
    const { salas } = montar();
    const sala = salas.crear('a', { game: 'saltarana' });
    salas.unirse('b', { id: sala.id });
    salas.empezar(sala);
    salas.salir(sala, 'a');
    expect(sala.status).toBe('finished');
    salas.revancha(sala, 'b');
    expect(salas.foto(sala, 'b')).toMatchObject({ status: 'lobby', host: 1, me: 1, view: null, result: null });
    expect(sala.seats[0]).toBeNull();
    salas.cerrar();
  });

  test('a taken seat stays taken and a kicked person cannot return', () => {
    const { salas } = montar();
    const sala = salas.crear('a', { game: 'cartaalta', seats: 3 });
    salas.unirse('b', { id: sala.id });
    expect(codigo(() => salas.sentar(sala, 'b', 0))).toBe('room_full');
    expect(codigo(() => salas.echar(sala, 'b', 0))).toBe('not_host');
    salas.echar(sala, 'a', 1);
    expect(codigo(() => salas.unirse('b', { id: sala.id }))).toBe('forbidden');
    expect(codigo(() => salas.echar(sala, 'a', 2))).toBe('empty_seat');
    salas.cerrar();
  });
});

test.describe('bench on a 360 px phone', () => {
  test.use({ viewport: { width: 360, height: 640 } });
  let banco;
  let base;

  test.beforeEach(async () => {
    banco = new Banco();
    base = `http://127.0.0.1:${await banco.escuchar()}`;
  });
  test.afterEach(() => banco.cerrar());

  async function abrir(page, datos = {}, espera = ESTRENO) {
    const errores = [];
    page.on('pageerror', (error) => errores.push(error.message));
    const { width, height } = page.viewportSize();
    await page.goto(`${base}/?${new URLSearchParams({ solo: 1, tam: `${width}x${height}`, vista: 'cartas', semilla: 3, ...datos })}`);
    const marco = page.frameLocator('iframe').first();
    await marco.locator('.mz-vista').waitFor();
    await page.waitForTimeout(espera);
    return { marco, errores };
  }
  const plena = async (page, marco) => {
    await marco.locator('.mz-barra button').last().click();
    await page.waitForTimeout(700);
  };
  const partida = async (page, datos = {}) => {
    const mesa = await abrir(page, { fase: 'partida', ritmo: 1000000, ...datos }, 3500);
    await plena(page, mesa.marco);
    return mesa;
  };
  const quedan = (marco) => marco.locator('.naipes-mano .naipe').count();

  test('the lounge opens a new table and the host waits for people', async ({ page }) => {
    const { marco, errores } = await abrir(page);
    await marco.locator('[data-juego=cartaalta]').first().click();
    await marco.getByRole('button', { name: /crear/i }).first().click();
    await marco.locator('.mz-hoja .mz-primario').last().click();
    await expect(marco.locator('.mz-clave')).toBeVisible();
    await expect(marco.locator('.mz-mando .mz-primario')).toBeDisabled();
    expect(errores).toEqual([]);
  });

  test('with every seat taken the host starts even if someone is not ready', async ({ page }) => {
    const { marco } = await abrir(page, { fase: 'espera', asientos: 3, llena: 1 });
    banco.salas.listo([...banco.salas.salas.values()][0], 'p2', false);
    await marco.locator('.mz-mando .mz-primario').click();
    await expect(marco.locator('.mz-partida, .mz-tapete').first()).toBeVisible();
    await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(5);
  });

  test('with free seats the host starts with the people there', async ({ page }) => {
    const { marco } = await abrir(page, { fase: 'espera', asientos: 4 });
    await marco.getByRole('button', { name: 'Empezar con 3' }).click();
    await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(5);
    expect([...banco.salas.salas.values()][0].seats).toHaveLength(3);
  });

  test('chat and names are painted as text', async ({ page }) => {
    const { marco, errores } = await partida(page, { asientos: 2 });
    const sala = [...banco.salas.salas.values()][0];
    banco.salas.persona('p2', { name: '<img src=x onerror=alert(1)>' });
    banco.salas.mensaje(sala, 'p2', 'text', '<b id="colado">hola</b>');
    banco.salas.difundir(sala);
    await marco.getByRole('button', { name: /^Chat/ }).click();
    await expect(marco.getByText('<b id="colado">hola</b>').first()).toBeVisible();
    await expect(marco.locator('#colado, img[src=x]')).toHaveCount(0);
    expect(errores).toEqual([]);
  });

  test('a double tap does not play a card and two separate taps do', async ({ page }) => {
    const { marco } = await partida(page, { asientos: 2 });
    const carta = marco.locator('.naipes-mano .naipe').first();
    const antes = await quedan(marco);
    await carta.dblclick();
    await page.waitForTimeout(500);
    expect(await quedan(marco)).toBe(antes);
    await expect(marco.locator('.naipe-alzado')).toHaveCount(1);
    await page.waitForTimeout(320);
    await marco.locator('.naipe-alzado').click();
    await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(antes - 1);
  });

  test('sliding the finger changes the card and lifting it up plays it', async ({ page }) => {
    const { marco } = await partida(page, { asientos: 2, opciones: '{"bazas":10}' });
    const cdp = await page.context().newCDPSession(page);
    const caja = await marco.locator('.naipes-mano .naipe').nth(2).boundingBox();
    const dedo = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    const [x, y] = [caja.x + 8, caja.y + 60];
    await dedo('touchStart', x, y);
    for (let i = 1; i <= 8; i += 1) await dedo('touchMove', x + i * 12, y);
    await page.waitForTimeout(300);
    await expect(marco.locator('.naipe-alzado')).toHaveCount(1);
    const elegida = await marco.locator('.naipe-alzado').getAttribute('data-carta');
    expect(elegida).not.toBe(await marco.locator('.naipes-mano .naipe').nth(2).getAttribute('data-carta'));
    for (let i = 1; i <= 8; i += 1) await dedo('touchMove', x + 96, y - i * 26);
    await dedo('touchEnd');
    await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(9);
    await expect(marco.locator(`.ca-mesa [data-carta="${elegida}"]`)).toBeVisible();
  });

  test('a piece moves with the keyboard', async ({ page }) => {
    const { marco } = await partida(page, { vista: 'tablero' });
    const sala = [...banco.salas.salas.values()][0];
    const { legales } = banco.salas.foto(sala, 'p1').view;
    const [de, [a]] = Object.entries(legales).find(([, destinos]) => destinos.length);
    await marco.locator(`[data-casilla="${de}"]`).focus();
    await page.keyboard.press('Enter');
    await expect(marco.locator('.fx-destino').first()).toBeVisible();
    await marco.locator(`[data-casilla="${a}"]`).focus();
    await page.keyboard.press('Enter');
    await expect(marco.locator(`[data-casilla="${a}"] [data-pieza]`)).toBeVisible();
    await expect(marco.locator(`[data-casilla="${de}"] [data-pieza]`)).toHaveCount(0);
  });

  test('a table in pairs shows them and lets people change seats', async ({ page }) => {
    const { marco } = await abrir(page, { fase: 'espera', asientos: 4, opciones: '{"parejas":true}' });
    await expect(marco.locator('.mz-parejas li')).toHaveCount(2);
    const antes = await marco.locator('.mz-parejas li[data-bando=mio]').textContent();
    await marco.locator('button.mz-silla').click();
    await expect.poll(() => marco.locator('.mz-parejas li[data-bando=mio]').textContent()).not.toBe(antes);
  });

  test('a room link asks a guest for a name', async ({ page }) => {
    await page.goto(`${base}/?${new URLSearchParams({ tam: '360x640', vista: 'cartas', fase: 'espera', asientos: 3, invitado: 1, paneles: 2 })}`);
    const marco = page.frameLocator('iframe').nth(1);
    await marco.locator('#mz-nombre').fill('Brais <b>');
    await page.keyboard.press('Enter');
    await expect(marco.locator('.mz-ronda')).toContainText('Brais <b>');
    await expect(marco.locator('.mz-ronda b b')).toHaveCount(0);
  });

  test('the end shows the result and a rematch without the rival goes back to the lobby', async ({ page }) => {
    const { marco, errores } = await partida(page, { vista: 'tablero' });
    const sala = [...banco.salas.salas.values()][0];
    banco.salas.salir(sala, 'p2');
    await expect(marco.locator('.mz-final')).toBeVisible();
    await marco.getByRole('button', { name: 'Revancha' }).click();
    await expect(marco.locator('.mz-ronda')).toBeVisible();
    expect(errores).toEqual([]);
  });

  test('rotating the phone and coming back from a lock keep the game', async ({ page }) => {
    const { marco, errores } = await partida(page, { asientos: 4 });
    await page.setViewportSize({ width: 640, height: 360 });
    await page.waitForTimeout(500);
    await expect(marco.locator('.naipes-mano .naipe').first()).toBeInViewport({ ratio: 0.4 });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.frames()[1].evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await page.waitForTimeout(500);
    expect(await quedan(marco)).toBe(5);
    expect(errores).toEqual([]);
  });

  for (const [ancho, alto] of [[360, 640], [390, 844], [640, 360], [844, 390], [1280, 800]]) {
    for (const asientos of [4, 8]) {
      test(`${asientos} players fit at ${ancho}x${alto} without overlapping`, async ({ page }) => {
        await page.setViewportSize({ width: ancho, height: alto });
        const { marco } = await partida(page, { asientos });
        const cajas = await marco.locator('.mz-asiento .mz-cara').evaluateAll((nodos) => nodos.map((nodo) => {
          const { left, top, right, bottom } = nodo.getBoundingClientRect();
          return { left, top, right, bottom };
        }));
        expect(cajas).toHaveLength(asientos);
        for (const [i, caja] of cajas.entries()) {
          expect(caja.left).toBeGreaterThanOrEqual(0);
          expect(caja.top).toBeGreaterThanOrEqual(0);
          expect(caja.right).toBeLessThanOrEqual(ancho);
          expect(caja.bottom).toBeLessThanOrEqual(alto);
          for (const otra of cajas.slice(i + 1)) expect(Math.min(caja.right, otra.right) - Math.max(caja.left, otra.left) > 2 && Math.min(caja.bottom, otra.bottom) - Math.max(caja.top, otra.top) > 2).toBe(false);
        }
        const sobra = await page.frames()[1].evaluate(() => [document.documentElement.scrollHeight - window.innerHeight, document.documentElement.scrollWidth - window.innerWidth]);
        expect(Math.max(...sobra)).toBeLessThanOrEqual(1);
      });
    }
  }
});
