import { existsSync, readFileSync } from 'node:fs';
import { runInContext } from 'node:vm';
import { expect, test } from '@playwright/test';
import { Banco, cargar } from '../tools/juegos-banco.mjs';
import { agregar, cumple, cumpleReal, esquemasReales, revisar } from '../tools/juegos-contrato.mjs';
import { jugadaLegal, Salas } from '../tools/juegos-salas.mjs';
import { LOCALES, loadApp, MODULE_BYTES, modulePath, moduleSource, sharedPaths, sharedTexts } from '../tools/source.mjs';
import { loadShared } from './harness/modules.mjs';
import { randomFrom, Table } from './harness/rules.mjs';

const ESTRENO = 1700;

function kit(baraja = ['baraja', 'portadas-baraja'], textos = []) {
  const nodo = () => ({ style: {}, dataset: {}, append() {}, setAttribute() {} });
  const globals = {
    setTimeout,
    clearTimeout,
    encodeURIComponent,
    window: { matchMedia: () => ({ matches: false }), addEventListener() {}, innerWidth: 360, innerHeight: 640 },
    document: { hidden: false, documentElement: { toggleAttribute() {} }, querySelectorAll: () => [], getElementById: () => null, createElement: nodo, head: { append() {} }, addEventListener() {} },
    navigator: {},
    trebello: { prefs: {}, ui: {} },
  };
  const contexto = loadShared(['nucleo', 'efectos', 'naipes', ...baraja, 'portadas-tablero', 'mesa-estilos', 'mesa'].map((modulo) => `juegos/${modulo}.js`), { globals, strings: ['juegos/i18n', ...textos] });
  return runInContext(`({ Nucleo, Efectos, Baraja, Mesa${baraja.includes('portadas-baraja') ? ', PortadasBaraja' : ''}, PortadasTablero })`, contexto);
}

const pausa = (ms) => new Promise((listo) => setTimeout(listo, ms));

test.describe('games kit', { tag: '@node' }, () => {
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

  test('the French deck reads card ids, two mixed decks included, and draws every card differently', () => {
    const { Baraja: Francesa } = kit(['francesa'], ['juegos/i18n-francesa']);
    const cartas = [...'phdt'].flatMap((palo) => Array.from({ length: 13 }, (_nada, i) => `${palo}${i + 1}`)).concat('j1', 'j2');
    expect(cartas.map((carta) => Francesa.id(carta))).toEqual(cartas);
    expect(new Set(cartas.map((carta) => Francesa.marcado(carta))).size).toBe(54);
    expect(Francesa.id('p7b')).toBe('p7b');
    expect(Francesa.marcado('p7b')).toBe(Francesa.marcado('p7'));
    expect(['p1', 'h12b', 't10', 'd11'].map((carta) => Francesa.nombre(carta))).toEqual(['As de picas', 'Dama de corazones', '10 de tréboles', 'Jota de diamantes']);
    for (const mala of ['', 'p14', 'p0', 'o7', 'j3', null, undefined]) expect(Francesa.leer(mala)).toBeNull();
  });

  test('four colours tell the four suits of the French deck apart and two colours come back', () => {
    const { Baraja: Francesa } = kit(['francesa'], ['juegos/i18n-francesa']);
    const deDos = Francesa.marcado('d7');
    expect(new Set(Francesa.PALOS.map((palo) => Francesa.tintaDe(palo))).size).toBe(2);
    Francesa.pintarDe(4);
    expect(new Set(Francesa.PALOS.map((palo) => Francesa.tintaDe(palo))).size).toBe(4);
    expect(Francesa.marcado('d7')).not.toBe(deDos);
    Francesa.pintarDe(2);
    expect(Francesa.marcado('d7')).toBe(deDos);
  });

  test('both decks offer the games the same way to draw and move cards', () => {
    const { Baraja: Francesa } = kit(['francesa'], ['juegos/i18n-francesa']);
    expect(Object.keys(Baraja).filter((metodo) => !(metodo in Francesa))).toEqual([]);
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

test.describe('shared code', { tag: '@node' }, () => {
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
    for (const codigo of ['not_enough_players', 'already_started', 'not_playing', 'not_finished', 'invalid_options', 'game_not_found', 'rules_error', 'rules_busy', 'view_as_read_only', 'storage_unavailable', 'room_full', 'not_host', 'too_many_streams', 'empty_seat', 'room_closed', 'room_not_found', 'rate_limited']) expect(textos[`m.error.${codigo}`], codigo).toBeTruthy();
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

  test('only tablero and masmesa take the duels, with their rules, rival and texts, and keep no copy', () => {
    const comunes = ['duelo.js', 'i18n-duelo', 'reglas-comun.js', 'rival-comun.js'].map((nombre) => `shared/juegos/${nombre}`);
    for (const id of ['tablero', 'masmesa']) {
      const entrada = loadApp(id);
      expect(sharedPaths(entrada), id).toEqual(expect.arrayContaining(comunes));
      for (const idioma of LOCALES) expect(Object.keys(entrada.i18n[idioma].ui).filter((clave) => clave.startsWith('duelo.')), `${id}/${idioma}`).toEqual([]);
    }
    for (const id of ['baraja', 'francesa', 'fiesta']) expect(sharedPaths(loadApp(id)).filter((ruta) => comunes.includes(ruta)), id).toEqual([]);
  });

  test('no sample game injects HTML', () => {
    for (const archivo of ['juego-cartaalta', 'juego-saltarana']) expect(readFileSync(`shared/juegos/demo/code/${archivo}.js`, 'utf8')).not.toMatch(/innerHTML|insertAdjacentHTML/);
  });
});

test.describe('simulated rooms', { tag: '@node' }, () => {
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
    salas.unirse('b', { code: sala.code });
    salas.unirse('c', { code: sala.code }, { spectate: true });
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
    salas.unirse('b', { code: sala.code });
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
    salas.unirse('b', { code: sala.code });
    expect(codigo(() => salas.sentar(sala, 'b', 0))).toBe('room_full');
    expect(codigo(() => salas.echar(sala, 'b', 0))).toBe('not_host');
    salas.echar(sala, 'a', 1);
    expect(codigo(() => salas.unirse('b', { code: sala.code }))).toBe('forbidden');
    expect(codigo(() => salas.echar(sala, 'a', 2))).toBe('empty_seat');
    salas.cerrar();
  });

  test('the host swaps two seats in the lobby, keeps the role and both stop being ready', () => {
    const { salas } = montar();
    const sala = salas.crear('a', { game: 'cartaalta', seats: 3 });
    salas.unirse('b', { code: sala.code });
    salas.unirse('c', { code: sala.code });
    for (const quien of ['b', 'c']) salas.listo(sala, quien, true);
    expect(codigo(() => salas.cambiarSillas(sala, 'b', 0, 1))).toBe('not_host');
    expect(codigo(() => salas.cambiarSillas(sala, 'a', 0, 7))).toBe('invalid_options');
    salas.cambiarSillas(sala, 'a', 0, 1);
    expect(salas.foto(sala, 'a')).toMatchObject({ me: 1, host: 1 });
    expect(salas.foto(sala, 'b')).toMatchObject({ me: 0, host: 1 });
    expect(sala.seats.map(({ ready }) => ready)).toEqual([false, false, true]);
    salas.empezar(sala);
    expect(codigo(() => salas.cambiarSillas(sala, 'a', 0, 1))).toBe('already_started');
    salas.cerrar();
  });

  test('only the host sees who watches and can remove them during the game, which changes the code', () => {
    const { salas, avisos } = montar();
    const sala = salas.crear('a', { game: 'cartaalta', seats: 2 });
    salas.unirse('b', { code: sala.code });
    salas.unirse('c', { code: sala.code }, { spectate: true });
    salas.empezar(sala);
    const [mira] = salas.foto(sala, 'a').watchers;
    expect(mira).toMatchObject({ name: 'C', guest: false, connected: true });
    for (const quien of ['b', 'c']) expect(salas.foto(sala, quien)).not.toHaveProperty('watchers');
    const antes = sala.code;
    expect(codigo(() => salas.echar(sala, 'b', { watcher: mira.id }))).toBe('not_host');
    salas.echar(sala, 'a', { watcher: mira.id });
    expect(sala.code).not.toBe(antes);
    expect(avisos.some((aviso) => aviso.quien === 'c' && aviso.motivo === 'kicked')).toBe(true);
    expect(codigo(() => salas.echar(sala, 'a', { watcher: mira.id }))).toBe('empty_seat');
    expect(codigo(() => salas.unirse('c', { code: sala.code }, { spectate: true }))).toBe('forbidden');
    salas.cerrar();
  });
});

test.describe('contract with Trebello', { tag: '@node' }, () => {
  const sala = { id: 'sala1' };
  const muestras = {
    'records.aggregate': [
      {}, { groupBy: ['persona', 'ganada'], metrics: ['sum:puntos'], limit: 200, order: '-count' }, { groupBy: [{ field: 'fecha', by: 'month' }] }, { groupBy: ['a', 'b', 'c'] }, { limit: 201 }, { limit: 0 }, { limit: 500 }, { metrics: Array(7).fill('sum:puntos') }, { order: 'nombre' }, { cursor: 'x' },
      { where: { persona: { $gt: 'a' } } }, { where: { persona: { $mayor: 'a' } } }, { where: { $or: [{ juego: 'mus' }, { juego: 'tute' }] } }, { where: { $or: [{}] } }, { where: { $or: [] } }, { where: { juego: ['mus'] } }, { where: { a: { $in: Array(101).fill(1) } } },
      { where: { $or: [{ $or: [{ $or: [{ $or: [{ a: 1 }] }] }] }] } }, { where: Object.fromEntries(Array.from({ length: 13 }, (_nada, i) => [`c${i}`, 1])) },
    ],
    'records.list': [{}, { limit: 500, order: '-fecha' }, { limit: 501 }, { limit: 1.5 }, { fields: [] }, { fields: ['nombre'] }, { cursor: null }, { order: 'x'.repeat(201) }, { groupBy: ['juego'] }],
    'rooms.list': [{}, { game: 'mus', scope: 'mine' }, { scope: 'finished' }, { game: '1mus' }, { limit: 3 }],
    'rooms.create': [{ game: 'mus', seats: 4, visibility: 'public' }, { game: 'mus', visibility: 'public' }, { game: 'mus', seats: 4 }, { game: 'mus', seats: 13, visibility: 'public' }, { game: 'mus', seats: 4, visibility: 'link' }, { game: 'mus', seats: 4, visibility: 'private', name: ' ' }, { game: 'mus', seats: 4, visibility: 'private', name: 'x'.repeat(41) }, { game: 'mus', seats: 4, visibility: 'private', options: { a: 'x'.repeat(9000) } }, { game: 'mus', seats: 4, visibility: 'private', turnSeconds: 604801 }, { game: 'mus', seats: 4, visibility: 'private', bots: [{ seat: 1, level: 'hard' }, { seat: 2, level: 'easy', name: 'Bip' }], pace: 'fast', start: true }, { game: 'mus', seats: 4, visibility: 'private', bots: [{ seat: 12, level: 'hard' }] }, { game: 'mus', seats: 4, visibility: 'private', bots: [{ seat: 1, level: 'hero' }] }, { game: 'mus', seats: 4, visibility: 'private', bots: Array(12).fill({ seat: 1, level: 'easy' }) }, { game: 'mus', seats: 4, visibility: 'private', pace: 'slow' }, { game: 'mus', seats: 4, visibility: 'private', start: 'yes' }],
    'rooms.quick': [{ game: 'mus' }, { game: 'mus', seats: 2, name: 'Ana' }, { seats: 2 }, { game: 'mus', options: {} }],
    'rooms.join': [{ id: 'sala1' }, { code: 'abc-234' }, { code: 'ABC 234', spectate: true, name: 'Ana' }, { code: 'ABC10O' }, { code: 'ABC' }, {}, { id: 'sala1', code: 'ABC234' }, { id: 'sala 1' }, { id: 'sala1', watch: true }],
    'rooms.avatars': [['owner'], ['owner', 'participant:abc'], [], ['owner abc'], ['ana@example.org'], Array(50).fill('owner'), Array(51).fill('owner'), 'owner', [null]],
    'rooms.invite': ['ABC234', 'abc-234', 'ABC10O', '', 'ABC234ABC234ABC234ABC'],
    'rooms.command': [
      { do: 'act', action: { type: 'draw' } }, { do: 'act' }, { do: 'act', action: 'x'.repeat(9000) }, { do: 'ready', ready: true }, { do: 'ready' }, { do: 'sit', seat: 11 }, { do: 'sit', seat: 12 }, { do: 'configure' }, { do: 'configure', seats: 0 }, { do: 'configure', visibility: 'private', options: {} }, { do: 'start', now: true },
      { do: 'kick', seat: 1 }, { do: 'kick', watcher: 'abcdefghij' }, { do: 'kick', watcher: 'abc' }, { do: 'kick' }, { do: 'kick', seat: 1, watcher: 'abcdefghij' }, { do: 'swap', a: 0, b: 1 }, { do: 'swap', a: 0 }, { do: 'rematch' }, { do: 'react', key: 'fire' }, { do: 'react', key: 'boom' }, { do: 'say', text: 'hola' }, { do: 'say', text: ' ' }, { do: 'say', text: 'x'.repeat(201) }, { do: 'leave' }, { do: 'close' },
      { do: 'bot', seat: 1, level: 'expert' }, { do: 'bot', seat: 1, level: null }, { do: 'bot', seat: 1, level: 'easy', name: 'Bip' }, { do: 'bot', seat: 1 }, { do: 'bot', seat: 12, level: 'easy' }, { do: 'bot', seat: 1, level: 'hero' }, { do: 'fill', level: 'normal' }, { do: 'fill' }, { do: 'fill', level: null }, { do: 'configure', pace: 'calm' }, { do: 'configure', pace: 'slow' },
    ],
  };

  test('the limits written here are the ones of the real schemas', async () => {
    test.skip(!process.env.TREBELLO_DIR, 'needs TREBELLO_DIR');
    const reales = await esquemasReales();
    for (const [tipo, lista] of Object.entries(muestras)) {
      const propias = lista.map((peticion) => cumple(tipo, peticion));
      expect(propias, tipo).toEqual(lista.map((peticion) => cumpleReal(reales, tipo, peticion)));
      expect(new Set(propias).size, tipo).toBe(2);
    }
  });

  test('three groups, 500 rows, unknown fields and bad metrics are refused', () => {
    const { collections: colecciones } = loadApp('baraja').definition;
    const pedir = (op, consulta) => revisar(op, { coleccion: 'resultados', consulta }, { colecciones });
    expect(pedir('records.aggregate', { groupBy: ['persona', 'ganada'], metrics: ['max:fecha'], limit: 200 })).toBeNull();
    expect(pedir('records.aggregate', { groupBy: ['persona', 'nombre', 'ganada'] }).code).toBe('invalid_message');
    expect(pedir('records.aggregate', { groupBy: ['persona'], limit: 500 }).code).toBe('invalid_message');
    expect(pedir('records.aggregate', { groupBy: ['apodo'] }).detail).toContain('apodo');
    expect(pedir('records.aggregate', { metrics: ['sum:nombre'] }).detail).toContain('sum:nombre');
    expect(pedir('records.list', { where: { apodo: 'x' } }).detail).toContain('apodo');
    expect(revisar('kick', { ...sala, valor: 99 }).code).toBe('invalid_message');
    expect(revisar('say', { ...sala, valor: 'x'.repeat(900) })).toBeNull();
  });

  test('a bench that saw a refused call does not close quietly', async () => {
    const banco = new Banco();
    await banco.escuchar();
    expect(() => banco.llamar('p1', 'records.aggregate', { coleccion: 'resultados', consulta: { limit: 500 } })).toThrow();
    await expect(banco.cerrar()).rejects.toThrow('records.aggregate');
  });

  test('groups come sorted by key and say when some are missing', () => {
    const filas = ['c', 'a', 'b', 'a'].map((persona, fecha) => ({ persona, fecha }));
    expect(agregar(filas, { groupBy: ['persona'], metrics: ['max:fecha'], limit: 2 })).toEqual({ groups: [{ key: { persona: 'a' }, count: 2, metrics: { 'max:fecha': 3 } }, { key: { persona: 'b' }, count: 1, metrics: { 'max:fecha': 2 } }], truncated: true });
    expect(agregar(filas, { where: { persona: { $gt: 'a' } }, groupBy: ['persona'] }).groups.map(({ key }) => key.persona)).toEqual(['b', 'c']);
  });

  test('people who can only watch are refused a seat and can watch a public table', () => {
    const app = cargar('demo');
    const salas = new Salas({ juegos: app.definicion.rooms.games, reglas: app.reglas, semilla: 5, ritmoBots: 1e6 });
    for (const quien of ['a', 'b']) salas.persona(quien, { name: quien });
    salas.persona('b', { play: false });
    const abierta = salas.crear('a', { game: 'cartaalta', seats: 2, visibility: 'public' });
    const cerrada = salas.crear('a', { game: 'cartaalta', seats: 2 });
    expect(salas.lista('b', { scope: 'open' })).toMatchObject([{ canJoin: false, canWatch: true }]);
    expect(() => salas.unirse('b', { code: abierta.code })).toThrow('forbidden');
    expect(() => salas.unirse('b', { id: cerrada.id }, { spectate: true })).toThrow('room_not_found');
    salas.unirse('b', { code: cerrada.code }, { spectate: true });
    expect(salas.lista('b', { scope: 'mine' }).map(({ id }) => id)).toEqual([cerrada.id]);
    salas.cerrar();
  });
});

test.describe('bots', { tag: '@node' }, () => {
  for (const nombre of ['baraja', 'tablero']) {
    test(`they always find a legal move in ${nombre}`, () => {
      const { reglas, definicion } = cargar(nombre);
      for (const { id, players, minPlayers } of definicion.rooms.games) {
        const azar = randomFrom(9);
        const mesa = new Table(reglas[id], { seats: players?.[0] ?? minPlayers, seed: 9 });
        for (let paso = 0; paso < 120 && !mesa.result(); paso += 1) {
          const [asiento] = mesa.turn();
          const accion = jugadaLegal(mesa.view(asiento), azar);
          expect(accion, id).not.toBeNull();
          mesa.act(asiento, accion);
        }
      }
    });
  }

  test('they play a duel instead of losing it on time, and a huge delay does not fire at once', async () => {
    const { reglas, definicion } = cargar('tablero');
    for (const [ritmoBots, jugadas] of [[1, 3], [1e9, 0], [1e12, 0]]) {
      const salas = new Salas({ juegos: definicion.rooms.games, reglas, semilla: 5, ritmoBots });
      for (const quien of ['a', 'b']) salas.persona(quien, { bot: true });
      const sala = salas.crear('a', { game: 'ajedrez' });
      salas.unirse('b', { code: sala.code });
      salas.empezar(sala);
      await pausa(120);
      expect(sala.mesa.view(null).history.length).toBeGreaterThanOrEqual(jugadas);
      if (!jugadas) expect(sala.mesa.view(null).history).toEqual([]);
      expect(sala.mesa.result()?.reason).not.toBe('timeout');
      salas.cerrar();
    }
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

  test('a tap right after closing a sheet reaches the page', async ({ page }) => {
    const { marco } = await abrir(page);
    await marco.locator('[data-juego=cartaalta]').first().click();
    const tras = await marco.locator('.mz-hoja').evaluate((hoja) => {
      hoja.querySelector('.mz-hoja-cab button').click();
      const { left, top, width } = document.querySelector('.mz-tira').getBoundingClientRect();
      return { hoja: document.elementFromPoint(left + width / 2, top + 20).closest('.mz-tira,.mz-hoja')?.className, foco: document.activeElement.dataset.juego };
    });
    expect(tras).toEqual({ hoja: 'mz-tira', foco: 'cartaalta' });
    await expect(marco.locator('.mz-hoja')).toHaveCount(0);
  });

  test('full screen is offered once per visit at the start of a game and leaves by itself', async ({ page }) => {
    const { marco } = await abrir(page, { fase: 'partida', ritmo: 1000000 }, 2600);
    const invita = marco.locator('.mz-invita');
    await expect(invita).toBeVisible();
    await invita.click();
    await expect(marco.locator('.mz-plena')).toHaveCount(1);
    await expect(invita).toHaveCount(0);
  });

  test.describe('lying down', () => {
    test.use({ viewport: { width: 640, height: 360 } });

    test('the full screen offer stays off the table', async ({ page }) => {
      const { marco } = await abrir(page, { fase: 'partida', ritmo: 1000000, tam: '640x360' }, 2600);
      const oferta = await marco.locator('.mz-invita').boundingBox();
      const juego = await marco.locator('.mz-escena').boundingBox();
      expect(oferta.width).toBeGreaterThanOrEqual(44);
      expect(oferta.x + oferta.width).toBeLessThanOrEqual(juego.x + 1);
    });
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

  const nombres = (marco) => marco.locator('.mz-silla').evaluateAll((sillas) => sillas.map((silla) => silla.querySelector('.mz-chapa').title));
  const laSala = () => [...banco.salas.salas.values()][0];

  test('with a full table the host taps two seats to choose partners', async ({ page }) => {
    const { marco, errores } = await abrir(page, { fase: 'espera', asientos: 4, llena: 1, opciones: '{"parejas":true}' });
    const antes = await nombres(marco);
    await marco.locator('[data-silla="1"] .mz-coger').tap();
    await expect(marco.locator('[data-silla="1"].mz-elegida')).toHaveCount(1);
    await expect(marco.locator('.mz-destino')).toHaveCount(3);
    await expect(marco.locator('.mz-quitar')).toHaveCount(0);
    await marco.locator('[data-silla="2"] .mz-coger').tap();
    await expect.poll(() => nombres(marco)).toEqual([antes[0], antes[2], antes[1], antes[3]]);
    await expect(marco.locator('.mz-elegida, .mz-destino')).toHaveCount(0);
    await expect(marco.locator('.mz-parejas li[data-bando=mio]')).toContainText(antes[1]);
    expect(errores).toEqual([]);
  });

  test('the host moves to another seat, stays at the bottom and keeps the role', async ({ page }) => {
    const { marco } = await abrir(page, { fase: 'espera', asientos: 4, llena: 1 });
    await marco.locator('[data-silla="0"] .mz-coger').tap();
    await marco.locator('[data-silla="1"] .mz-coger').tap();
    await expect(marco.locator('[data-silla="1"] .mz-chapa')).toHaveText('Tú');
    await page.waitForTimeout(900);
    const alturas = await marco.locator('.mz-silla').evaluateAll((sillas) => sillas.map((silla) => silla.getBoundingClientRect().top));
    expect(alturas.indexOf(Math.max(...alturas))).toBe(1);
    await expect(marco.locator('.mz-mando .mz-primario')).toBeEnabled();
    banco.salas.mensaje(laSala(), 'p1', 'text', 'hola');
    await marco.getByRole('button', { name: /^Chat/ }).click();
    await expect(marco.locator('.mz-mio')).toHaveText('hola');
  });

  test('a picked person can go to a free seat, and picking can be undone', async ({ page }) => {
    const { marco } = await abrir(page, { fase: 'espera', asientos: 4 });
    const persona = marco.locator('[data-silla="1"] .mz-coger');
    await persona.tap();
    await persona.tap();
    await expect(marco.locator('.mz-elegida')).toHaveCount(0);
    await persona.tap();
    await marco.locator('button[data-silla="3"]').tap();
    await expect(marco.locator('button[data-silla="1"]')).toBeVisible();
    expect(laSala().seats.map((asiento) => asiento?.persona ?? null)).toEqual(['p1', null, 'p3', 'p2']);
  });

  test('seats are swapped with the keyboard and the focus follows', async ({ page }) => {
    const { marco } = await abrir(page, { fase: 'espera', asientos: 3, llena: 1 });
    await marco.locator('[data-silla="1"] .mz-coger').focus();
    await page.keyboard.press('Enter');
    await expect(marco.locator('[data-silla="1"] .mz-coger')).toBeFocused();
    await expect(marco.locator('[data-silla="1"] .mz-coger')).toHaveAttribute('aria-pressed', 'true');
    await marco.locator('[data-silla="2"] .mz-coger').focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => laSala().seats[1].persona).toBe('p3');
    await expect(marco.locator('[data-silla="2"] .mz-coger')).toBeFocused();
  });

  test('a refused swap leaves everyone in place and says why', async ({ page }) => {
    const { marco } = await abrir(page, { fase: 'espera', asientos: 3, llena: 1, fallo: 'rules_busy' });
    const antes = await nombres(marco);
    await marco.locator('[data-silla="1"] .mz-coger').tap();
    await marco.locator('[data-silla="2"] .mz-coger').tap();
    await expect(marco.getByText('El servidor está ocupado').first()).toBeAttached();
    expect(await nombres(marco)).toEqual(antes);
  });

  test('people who are not the host cannot pick seats or see who watches', async ({ page }) => {
    await page.goto(`${base}/?${new URLSearchParams({ tam: '360x640', vista: 'cartas', fase: 'espera', asientos: 4, llena: 1, paneles: 2, mirones: 2, opciones: '{"parejas":true}' })}`);
    const otra = page.frameLocator('iframe').nth(1);
    await expect(otra.locator('.mz-parejas-nota')).toHaveText('El anfitrión puede cambiar las parejas.');
    await expect(otra.locator('.mz-coger, .mz-quitar, .mz-ver-mirones')).toHaveCount(0);
  });

  test('the host removes someone who watches and every shared code is the new one', async ({ page }) => {
    const { marco, errores } = await abrir(page, { fase: 'espera', asientos: 3, mirones: 2 });
    const antes = laSala().code;
    await marco.locator('.mz-ver-mirones').tap();
    await expect(marco.locator('.mz-mirones li')).toHaveCount(2);
    await marco.getByRole('button', { name: 'Echar a Noa Prieto' }).tap();
    await marco.locator('.mz-hoja .mz-peligro').tap();
    await expect(marco.locator('.mz-mirones li')).toHaveCount(1);
    const { code } = laSala();
    expect(code).not.toBe(antes);
    await marco.locator('.mz-hoja .mz-redondo').first().tap();
    await expect(marco.locator('.mz-tarjeta .mz-clave')).toHaveText(code);
    expect(await page.frames()[1].evaluate(() => trebello.context.nav.query.room)).toBe(code);
    await page.frames()[1].evaluate(() => {
      window.copiado = [];
      trebello.ui.copy = async (texto) => window.copiado.push(texto);
    });
    await marco.locator('.mz-botonera button').first().tap();
    await expect.poll(() => page.frames()[1].evaluate(() => window.copiado.join())).toContain(code);
    expect(errores).toEqual([]);
  });

  test('an open invitation follows a change of code', async ({ page }) => {
    const { marco } = await abrir(page, { fase: 'espera', asientos: 3, mirones: 1 });
    await marco.locator('.mz-botonera button').last().tap();
    const sala = laSala();
    await expect(marco.locator('.mz-hoja .mz-clave')).toHaveText(sala.code);
    banco.salas.echar(sala, 'p1', { watcher: banco.salas.foto(sala, 'p1').watchers[0].id });
    await expect(marco.locator('.mz-hoja .mz-clave')).toHaveText(sala.code);
    await marco.locator('.mz-hoja .mz-primario').tap();
    await expect.poll(() => page.frames()[1].evaluate(() => window.invitaciones)).toEqual([sala.code]);
    await expect(page.locator('#invitacion')).toContainText(sala.code);
  });

  test('the host can remove someone who watches during the game', async ({ page }) => {
    const { marco } = await partida(page, { asientos: 2, mirones: 1 });
    await marco.locator('.mz-barra button').first().tap();
    await marco.getByRole('button', { name: '1 persona mirando' }).tap();
    await marco.getByRole('button', { name: 'Echar a Noa Prieto' }).tap();
    await marco.locator('.mz-hoja .mz-peligro').tap();
    await expect(marco.getByText('Ahora no mira nadie.')).toBeVisible();
    expect(laSala().status).toBe('playing');
  });

  test('a table with guests says it does not count for the ranking', async ({ page }) => {
    const { marco } = await abrir(page, { fase: 'espera', asientos: 3, invitado: 1 });
    await expect(marco.locator('.mz-nocuenta')).toBeVisible();
    banco.salas.persona('p2', { guest: false });
    banco.salas.persona('p3', { guest: false });
    banco.salas.difundir(laSala());
    await expect(marco.locator('.mz-nocuenta')).toHaveCount(0);
  });

  test('the ranking explains a result that is on its way and shows it when it arrives', async ({ page }) => {
    const { marco } = await partida(page, { vista: 'tablero', retraso: 6000, vacio: 1 });
    banco.salas.salir(laSala(), 'p2');
    await marco.getByRole('button', { name: 'Volver al salón' }).tap();
    await marco.getByText('Clasificación').first().tap();
    await expect(marco.locator('.mz-porcontar')).toBeVisible();
    await expect(marco.locator('.mz-historia li')).toHaveCount(1);
    await expect(marco.locator('.mz-porcontar')).toHaveCount(0);
  });

  test('a busy server is retried once before giving up on a move', async ({ page }) => {
    const { marco } = await partida(page, { asientos: 2, fallo: 'rules_busy' });
    const antes = await quedan(marco);
    await marco.locator('.naipes-mano .naipe').first().tap();
    await page.waitForTimeout(320);
    await marco.locator('.naipe-alzado').tap();
    await expect(marco.locator('.naipes-mano .naipe')).toHaveCount(antes - 1);
  });

  for (const [ancho, alto] of [[360, 640], [640, 360]]) {
    test(`the lobby fits at ${ancho}x${alto} with pairs, guests and people watching`, async ({ page }) => {
      await page.setViewportSize({ width: ancho, height: alto });
      const { marco } = await abrir(page, { fase: 'espera', asientos: 4, llena: 1, invitado: 1, mirones: 3, opciones: '{"parejas":true}' });
      const medidas = await marco.locator('.mz').evaluate((mesa) => {
        const caja = (nodo) => nodo.getBoundingClientRect();
        const panel = caja(mesa.querySelector('.mz-mando'));
        const barra = caja(mesa.querySelector('.mz-barra'));
        const vista = caja(mesa.querySelector('.mz-vista'));
        const botones = [...mesa.querySelectorAll('.mz-coger,.mz-quitar,.mz-mando button:not([hidden] *)')].map(caja);
        const caras = [...mesa.querySelectorAll('.mz-silla')].map(caja);
        const pisa = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
        return { menor: Math.min(...botones.map(({ width, height }) => Math.min(width, height))), dentro: caras.every(({ left, right, top, bottom }) => left >= vista.left - 1 && right <= vista.right + 1 && top >= vista.top - 1 && bottom <= vista.bottom + 1), pisan: caras.some((cara) => pisa(cara, panel) || pisa(cara, barra)), panel: panel.bottom <= vista.bottom + 1 };
      });
      expect(medidas).toMatchObject({ dentro: true, pisan: false, panel: true });
      expect(medidas.menor).toBeGreaterThanOrEqual(44);
    });
  }

  test('a room link asks a guest for a name', async ({ page }) => {
    await page.goto(`${base}/?${new URLSearchParams({ tam: '360x640', vista: 'cartas', fase: 'espera', asientos: 3, invitado: 1, paneles: 3 })}`);
    const marco = page.frameLocator('iframe').nth(2);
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
      test(`${asientos} players fit at ${ancho}x${alto} without overlapping, with wide scores, in and out of full screen`, async ({ page }) => {
        await page.setViewportSize({ width: ancho, height: alto });
        const { marco } = await abrir(page, { asientos, fase: 'partida', ritmo: 1000000 }, 3500);
        const comprobar = async () => {
          const cajas = await marco.locator('.mz-asiento').evaluateAll((nodos) => {
            const dibujo = '<span><svg width="10" height="10"></svg>100</span>';
            for (const nodo of nodos) nodo.querySelector('.mz-marcas').innerHTML = dibujo;
            return nodos.flatMap((nodo, i) => ['.mz-cara', '.mz-chapa', '.mz-marcas span'].map((parte) => {
              const { left, top, right, bottom } = nodo.querySelector(parte).getBoundingClientRect();
              return { i, parte, left, top, right, bottom, ancho: innerWidth, alto: innerHeight };
            }));
          });
          expect(cajas).toHaveLength(asientos * 3);
          for (const [n, caja] of cajas.entries()) {
            expect(caja.left).toBeGreaterThanOrEqual(0);
            expect(caja.top).toBeGreaterThanOrEqual(0);
            expect(caja.right).toBeLessThanOrEqual(caja.ancho);
            expect(caja.bottom).toBeLessThanOrEqual(caja.alto);
            for (const otra of cajas.slice(n + 1)) {
              if (otra.i === caja.i) continue;
              const pisa = Math.min(caja.right, otra.right) - Math.max(caja.left, otra.left) > 1 && Math.min(caja.bottom, otra.bottom) - Math.max(caja.top, otra.top) > 1;
              expect(pisa, `${caja.parte} ${caja.i} and ${otra.parte} ${otra.i}`).toBe(false);
            }
          }
        };
        await comprobar();
        await plena(page, marco);
        await comprobar();
        const sobra = await page.frames()[1].evaluate(() => [document.documentElement.scrollHeight - window.innerHeight, document.documentElement.scrollWidth - window.innerWidth]);
        expect(Math.max(...sobra)).toBeLessThanOrEqual(1);
      });
    }
  }
});
