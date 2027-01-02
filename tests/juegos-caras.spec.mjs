import { expect, test } from '@playwright/test';
import { Banco } from '../tools/juegos-banco.mjs';

const TAMANOS = [[360, 640], [1280, 800], [640, 360]];
const HUECOS = { '.mz-charla strong': 0, '.qs-rueda': 0.37, '.qs-quien > i': 0.37, '.qs-ficha': 0.52, '.mz-cara': 1, '.mz-puestos > i': 1, '.mz-mi-cara': 1, '.bz-chapa': 1, '.f5-chapa': 1, '.un-chapa': 1, '.gr-cara': 1, '.tv-quien': 1, '.oc-actor': 1, '.oc-ficha': 1, '.co-juego b': 1 };

const laSala = () => [...banco.salas.salas.values()][0];
const juega = (asiento, accion) => banco.salas.actuar(laSala(), laSala().seats[asiento].persona, accion);

function pon(cambio) {
  const { mesa } = laSala();
  Object.assign(mesa.state, typeof cambio === 'function' ? cambio(mesa.state) : cambio);
  mesa.events = [];
  banco.salas.trasJugada(laSala());
}

const una = (manos, cambio) => () => pon(({ hands }) => ({ phase: 'play', current: 0, color: 'r', discard: ['g5b', 'r9b'], alone: [], hands: hands.map((_cartas, i) => manos[i] ?? ['g1b', 'g2b', 'y3b', 'b4b']), ...cambio }));

const PARTIDAS = [
  { app: 'baraja', juego: 'brisca', sitios: ['.bz-corro', '.bz-repaso'], repasa: '.bz-ultima:has(.naipe)' },
  { app: 'baraja', juego: 'mus', sitios: ['.mu-mano'] },
  { app: 'baraja', juego: 'pocha', sitios: ['.bz-corro', '.bz-lista'] },
  { app: 'baraja', juego: 'subastado', asientos: 3, sitios: ['.bz-corro', '.su-lote'] },
  { app: 'francesa', juego: 'corazones', sitios: ['.f5-corro', '.cz-puesto', '.f5-lista', '.f5-repaso'], repasa: '.f5-ultima:has(.naipe)' },
  { app: 'francesa', juego: 'mentiroso', sitios: ['.me-dicho'] },
  {
    app: 'francesa',
    juego: 'ocholoco',
    sitios: ['.oc-orden', '.f5-lista'],
    opciones: { target: 100 },
    escena() {
      pon({ discard: ['d9', 'h5'], suit: 'h', turn: 1, pending: 0, drawn: null, hands: [['p5', 'd7'], ['h2'], ['t4', 't9'], ['t13']] });
      juega(1, { type: 'play', card: 'h2' });
    },
  },
  { app: 'francesa', juego: 'continental', asientos: 3, sitios: ['.co-juego'], escena: () => pon(({ hands, turn }) => ({ step: 'play', offer: null, drawn: { from: 'stock', card: hands[turn].at(-1) }, down: [true, true, false], melds: [{ kind: 'set', rank: 7, cards: ['h7', 'p7', 'd7'], seat: 0 }, { kind: 'set', rank: 9, cards: ['p9', 'h9', 'd9'], seat: 1 }] })) },
  {
    app: 'masmesa',
    juego: 'una',
    sitios: ['.un-orden', '.un-filas'],
    opciones: { mode: 'custom', final: 200 },
    escena() {
      una([['g1a', 'g2a'], ['r2a']], { current: 1 })();
      juega(1, { type: 'play', cards: ['r2a'] });
    },
  },
  { app: 'masmesa', juego: 'una', sitios: ['.un-pilla'], opciones: { mode: 'custom', call: 'catch' }, escena: () => una([['r2a', 'b8a'], null, ['g1b']], { alone: [{ seat: 2, until: Date.now() + 60000, called: false }] })() },
  {
    app: 'masmesa',
    juego: 'una',
    sitios: ['.un-quien'],
    opciones: { mode: 'house' },
    async escena(marco) {
      una([['r7a', 'r2a', 'b8a']])();
      await expect(async () => {
        await marco.locator('.naipes-mano [data-carta=r7a]').click({ timeout: 1000 });
        await expect(marco.locator('.un-quien').first()).toBeVisible({ timeout: 1000 });
      }).toPass();
    },
  },
  { app: 'tablero', juego: 'oca', sitios: ['.oc-ficha', '.oc-actor'] },
  { app: 'fiesta', juego: 'impostor', sitios: ['.im-lista', '.im-voto', '.im-reo', '.im-caras', '.gr-puntos'] },
  {
    app: 'fiesta',
    juego: 'claves',
    asientos: 6,
    sitios: ['.cl-carta'],
    escena() {
      pon({ guides: [0, 1], team: 0 });
      juega(0, { type: 'signal', word: 'zigzag', count: 1 });
      juega(2, { type: 'point', card: 4 });
    },
  },
  {
    app: 'fiesta',
    juego: 'dibujar',
    sitios: ['.db-dichos', '.db-fin'],
    escena() {
      const pinta = laSala().mesa.view(0).artist;
      juega(pinta, { type: 'choose', index: 1 });
      const { word } = laSala().mesa.view(pinta);
      for (const i of [0, 1, 2, 3]) if (i !== pinta) juega(i, { type: 'guess', text: word });
    },
  },
  { app: 'fiesta', juego: 'trivial', sitios: ['.tv-opcion', '.tv-fila'] },
  { app: 'fiesta', juego: 'quesitos', sitios: ['.qs-rueda', '.qs-ficha', '.qs-quien'] },
  {
    app: 'fiesta',
    juego: 'quesitos',
    sitios: ['.qs-categoria'],
    escena() {
      pon(({ done, votes, voted }) => ({ current: 1, due: null, question: null, pick: null, reveal: null, targets: [], from: Date.now(), until: Date.now() + 30000, over: null, done: done.map(() => true), votes: votes.map(() => null), voted: voted.map(() => false), phase: 'vote' }));
      juega(2, { type: 'vote', category: 'g' });
    },
  },
];

let banco;
let base;

test.beforeEach(async () => {
  banco = new Banco();
  base = `http://127.0.0.1:${await banco.escuchar()}`;
});

test.afterEach(() => banco.cerrar());

async function abrir(page, datos, [ancho, alto]) {
  await page.setViewportSize({ width: ancho, height: alto });
  await page.goto(`${base}/?${new URLSearchParams({ app: 'tablero', solo: 1, tam: `${ancho}x${alto}`, semilla: 3, ritmo: 1e9, ...datos })}`);
  const marco = page.frameLocator('iframe').first();
  await marco.locator('.mz-vista').waitFor();
  return marco;
}

const vigilar = (marco, sitios) => marco.locator('body').evaluate((_nodo, [huecos, lugares]) => {
  window.vistos = new Set();
  window.torcidas = new Set();
  const medir = () => {
    for (const cara of document.querySelectorAll('.t-face')) {
      if (!cara.checkVisibility()) continue;
      const a = cara.getBoundingClientRect();
      const clase = Object.keys(huecos).find((selector) => cara.closest(selector));
      const lugar = lugares.find((selector) => cara.closest(selector)) ?? clase;
      window.vistos.add(lugar);
      if (!clase) {
        window.torcidas.add(`${cara.parentElement.className} has no place`);
        continue;
      }
      const b = cara.closest(clase).getBoundingClientRect();
      if (b.width < 6) continue;
      const lado = huecos[clase] ? b.width * huecos[clase] : 24;
      const lejos = huecos[clase] ? Math.hypot(a.left + a.width / 2 - b.left - b.width / 2, a.top + a.height / 2 - b.top - b.height / 2) : 0;
      if (Math.abs(a.width - lado) > 1.5 || Math.abs(a.height - lado) > 1.5 || lejos > 1.5) window.torcidas.add(`${lugar}: ${a.width.toFixed(0)}x${a.height.toFixed(0)} in ${lado.toFixed(0)}, ${lejos.toFixed(0)} away`);
    }
  };
  window.medir = medir;
  setInterval(medir, 40);
}, [HUECOS, sitios]);

const resultado = (marco) => marco.locator('body').evaluate(() => {
  window.medir();
  return { vistos: [...window.vistos], torcidas: [...window.torcidas] };
});

function aJugar(ritmo) {
  banco.salas.persona('p1', { bot: true });
  banco.salas.ritmoBots = ritmo;
  banco.salas.trasJugada(laSala());
}

for (const { app, juego, asientos = 4, sitios, opciones = {}, escena, repasa } of PARTIDAS)
  for (const tam of TAMANOS)
    test(`${juego}: every face fills its place in ${sitios.join(' ')} at ${tam.join('x')}`, async ({ page }) => {
      test.setTimeout(120000);
      const marco = await abrir(page, { app, juego, asientos, fase: 'partida', opciones: JSON.stringify(opciones) }, tam);
      await marco.locator('.mz-escena').waitFor();
      await vigilar(marco, sitios);
      if (escena) {
        await page.waitForTimeout(1500);
        await escena(marco);
      } else aJugar(250);
      if (repasa) {
        await marco.locator(repasa).waitFor({ timeout: 20000 });
        aJugar(1e9);
        await page.waitForTimeout(1200);
        await marco.locator(repasa).click();
        await page.waitForTimeout(600);
        aJugar(250);
      }
      await expect.poll(async () => {
        const { vistos } = await resultado(marco);
        return sitios.filter((sitio) => !vistos.includes(sitio));
      }, { timeout: 25000 }).toEqual([]);
      expect((await resultado(marco)).torcidas).toEqual([]);
    });

for (const tam of TAMANOS)
  test(`the lounge and the table fill the place of every face at ${tam.join('x')}`, async ({ page }) => {
    const comprobar = async (marco, sitios) => {
      await expect.poll(async () => {
        const { vistos } = await resultado(marco);
        return sitios.filter((sitio) => !vistos.includes(sitio));
      }).toEqual([]);
      await page.waitForTimeout(400);
      expect((await resultado(marco)).torcidas).toEqual([]);
    };
    const salon = await abrir(page, { app: 'baraja' }, tam);
    const deSalon = ['.mz-mi-cara', '.mz-puestos', '.mz-podio', '.mz-tabla'];
    await vigilar(salon, deSalon);
    await salon.getByRole('tab').nth(1).click();
    await expect(salon.locator('.mz-puestos .t-face').first()).toBeVisible();
    await salon.getByRole('tab').nth(2).click();
    await comprobar(salon, deSalon);

    const espera = await abrir(page, { juego: 'oca', fase: 'espera', asientos: 4, mirones: 2 }, tam);
    await vigilar(espera, ['.mz-silla', '.mz-mirones', '.mz-mi-cara']);
    await espera.locator('.mz-ver-mirones').click();
    await comprobar(espera, ['.mz-silla', '.mz-mirones', '.mz-mi-cara']);

    const partida = await abrir(page, { juego: 'oca', fase: 'partida', asientos: 3 }, tam);
    await vigilar(partida, ['.mz-asiento', '.mz-charla', '.mz-marcador']);
    await partida.locator('.mz-asiento .t-face').first().waitFor();
    banco.salas.mensaje(laSala(), 'p2', 'text', 'Hola');
    await partida.locator('.mz-herramientas button').last().click();
    await comprobar(partida, ['.mz-asiento', '.mz-charla']);
    laSala().forzado = { winners: [0], draw: false, scores: [30, 20, 10], reason: 'finished' };
    banco.salas.trasJugada(laSala());
    await comprobar(partida, ['.mz-marcador']);
  });
