import { expect, test } from '@playwright/test';
import { Banco, cargar } from '../tools/juegos-banco.mjs';
import { Rival } from '../tools/juegos-rivales.mjs';
import { Salas } from '../tools/juegos-salas.mjs';
import { sharedTexts } from '../tools/source.mjs';

const TEXTOS = Object.fromEntries(['es', 'gl', 'en'].map((idioma) => [idioma, sharedTexts('shared:juegos/i18n', idioma)]));
const ES = TEXTOS.es;
const pausa = (ms) => new Promise((listo) => setTimeout(listo, ms));

test.describe('simulated rooms with machines', { tag: '@node' }, () => {
  const app = cargar('demo', 'es', ['easy', 'normal', 'hard']);
  let salas;
  let avisos;

  test.beforeEach(() => {
    avisos = [];
    salas = new Salas({ juegos: app.definicion.rooms.games, reglas: app.reglas, semilla: 5, ritmoBots: 1e6, avisar: (quien, aviso) => avisos.push({ quien, ...aviso }) });
    for (const quien of ['a', 'b', 'c']) salas.persona(quien, { name: quien.toUpperCase() });
  });
  test.afterEach(() => salas.cerrar());

  const contra = (datos = {}, quien = 'a') => salas.crear(quien, { game: 'cartaalta', seats: 2, bots: [{ seat: 1, level: 'normal' }], ...datos });

  test('a table with machines starts in the same call and does not count', () => {
    const foto = salas.foto(contra({ start: true, pace: 'fast' }), 'a');
    expect(foto).toMatchObject({ status: 'playing', me: 0, host: 0, pace: 'fast', counts: false });
    expect(foto.seats[1]).toMatchObject({ name: 'Bip', guest: false, connected: true, ready: true, bot: { level: 'normal' } });
    expect(foto.seats[0].bot).toBeNull();
    expect(salas.lista('a', { scope: 'mine' })[0].seats[1]).toMatchObject({ name: 'Bip', bot: { level: 'normal' } });
  });

  test('whoever creates takes the first seat without a machine', () => {
    expect(salas.foto(contra({ bots: [{ seat: 0, level: 'easy' }] }), 'a')).toMatchObject({ me: 1, host: 1 });
  });

  test('a refused creation leaves no table behind', () => {
    expect(() => contra({ seats: 3, start: true })).toThrow('not_enough_players');
    expect(() => contra({ bots: [{ seat: 1, level: 'expert' }] })).toThrow(expect.objectContaining({ code: 'invalid_options', detail: 'level' }));
    expect(() => contra({ bots: [{ seat: 0, level: 'easy' }, { seat: 1, level: 'easy' }] })).toThrow(expect.objectContaining({ detail: 'seat' }));
    expect(() => contra({ bots: [{ seat: 1, level: 'easy', name: ' a ' }] })).toThrow('name_taken');
    expect(salas.lista('a', { scope: 'mine' })).toEqual([]);
  });

  test('a fourth game against machines is refused until one ends', () => {
    const mesas = [1, 2, 3].map(() => contra({ start: true }));
    expect(() => contra({ start: true })).toThrow('too_many_bot_games');
    const espera = contra();
    expect(() => salas.empezar(espera)).toThrow('too_many_bot_games');
    salas.salir(mesas[0], 'a');
    expect(avisos.filter(({ tipo }) => tipo === 'closed')).toMatchObject([{ quien: 'a', tipo: 'closed', motivo: 'left' }]);
    salas.empezar(espera);
    expect(espera.status).toBe('playing');
  });

  test('filling seats machines in every free seat and never starts', () => {
    const sala = contra({ seats: 4 });
    salas.completar(sala, 'a', 'hard');
    expect(sala.status).toBe('lobby');
    expect(salas.foto(sala, 'a').seats.map((asiento) => asiento.bot?.level ?? null)).toEqual([null, 'normal', 'hard', 'hard']);
    expect(new Set(salas.foto(sala, 'a').seats.map(({ name }) => name)).size).toBe(4);
  });

  test('whoever arrives at a full lobby takes the seat of the last machine', () => {
    const sala = contra({ seats: 3, visibility: 'public' });
    salas.completar(sala, 'a', 'easy');
    salas.persona('b', { name: 'bip' });
    expect(salas.lista('b', { scope: 'open' })[0].canJoin).toBe(true);
    salas.unirse('b', { code: sala.code });
    expect(salas.foto(sala, 'b')).toMatchObject({ me: 2, status: 'lobby' });
    expect(salas.foto(sala, 'b').seats[1].name).not.toBe('Bip');
  });

  test('only the host seats, changes and removes machines', () => {
    const sala = contra({ seats: 3 });
    salas.unirse('b', { code: sala.code });
    expect(() => salas.maquina(sala, 'b', { seat: 1, level: 'easy' })).toThrow('not_host');
    expect(() => salas.maquina(sala, 'a', { seat: 2, level: 'easy' })).toThrow('room_full');
    expect(() => salas.sentar(sala, 'b', 1)).toThrow('room_full');
    const codigo = sala.code;
    salas.maquina(sala, 'a', { seat: 1, level: 'hard' });
    expect(salas.foto(sala, 'b').seats[1]).toMatchObject({ name: 'Bip', bot: { level: 'hard' } });
    salas.echar(sala, 'a', 1);
    expect(sala.seats[1]).toBeNull();
    expect(sala.code).toBe(codigo);
  });

  test('a rematch waits only for people and keeps the new level', () => {
    const sala = salas.crear('a', { game: 'saltarana', seats: 2, bots: [{ seat: 1, level: 'easy' }], start: true });
    sala.forzado = { winners: [0], draw: false, scores: null, reason: 'left' };
    salas.trasJugada(sala);
    expect(sala.status).toBe('finished');
    expect(() => salas.maquina(sala, 'a', { seat: 1, level: null })).toThrow('already_started');
    salas.maquina(sala, 'a', { seat: 1, level: 'hard' });
    salas.revancha(sala, 'a');
    expect(salas.foto(sala, 'a')).toMatchObject({ status: 'playing', seats: [{ bot: null }, { bot: { level: 'hard' } }] });
  });

  test('changing only the pace keeps people ready', () => {
    const sala = contra({ seats: 3 });
    salas.unirse('b', { code: sala.code });
    salas.listo(sala, 'b', true);
    salas.configurar(sala, 'a', { pace: 'calm' });
    expect(sala.seats[2].ready).toBe(true);
    salas.configurar(sala, 'a', { turnSeconds: 60 });
    expect(sala.seats.map(({ ready }) => ready)).toEqual([false, true, false]);
  });

  test('a machine plays a legal move by itself', async () => {
    Object.assign(salas, { ritmoBots: 5 });
    const sala = salas.crear('a', { game: 'saltarana', seats: 2, bots: [{ seat: 0, level: 'easy' }], start: true });
    const antes = sala.seq;
    await pausa(80);
    expect(sala.seq).toBeGreaterThan(antes);
    expect(sala.mesa.turn()).toEqual([1]);
  });

  test('whoever the rules let in acts without the turn, and only a change of turn starts the clock again', () => {
    const fallar = (code) => { throw Object.assign(new Error(code), { illegal: code }); };
    const reglas = {
      setup: () => ({ state: { current: 1, open: true } }),
      act(state, { type }, { seat }) {
        if (type === 'nudge') return { state };
        if (type === 'take') return { state: { ...state, current: seat } };
        if (state.current !== seat) fallar(type === 'late' ? 'too_late' : 'not_your_turn');
        return { state: { ...state, open: false } };
      },
      view: () => ({}),
      turn: ({ current }) => [current],
      outOfTurn: ({ open }) => (open ? [0, 1, 2] : []),
      result: () => null,
    };
    const preguntadas = [];
    const sueltas = new Salas({ juegos: [{ id: 'libre', players: [6], turnSeconds: [60], bots: { levels: ['easy'] } }], reglas: { libre: reglas }, semilla: 5, ritmoBots: 1e6, reaccionar: (_sala, asiento) => void preguntadas.push(asiento) });
    sueltas.persona('a');
    const sala = sueltas.crear('a', { game: 'libre', bots: [1, 2, 3, 4, 5].map((seat) => ({ seat, level: 'easy' })), start: true });
    sala.deadline -= 20000;
    const plazo = sala.deadline;
    expect(sala.reacciones).toHaveLength(1);
    expect(() => sueltas.actuar(sala, 'a', { type: 'move' })).toThrow(expect.objectContaining({ code: 'illegal_move', detail: 'not_your_turn' }));
    expect(() => sueltas.actuar(sala, 'a', { type: 'late' })).toThrow(expect.objectContaining({ code: 'illegal_move', detail: 'too_late' }));
    expect(sala.deadline).toBe(plazo);
    sueltas.actuar(sala, 'a', { type: 'nudge' });
    expect(Math.abs(sala.deadline - plazo)).toBeLessThan(50);
    sueltas.reaccionarBot(sala, 2);
    expect(preguntadas).toEqual([2]);
    sueltas.actuar(sala, 'a', { type: 'take' });
    expect(sala.deadline - plazo).toBeGreaterThan(19000);
    sala.mesa.state = { current: 1, open: false };
    expect(() => sueltas.actuar(sala, 'a', { type: 'nudge' })).toThrow(expect.objectContaining({ code: 'not_your_turn' }));
    sueltas.cerrar();
  });

  test('a game with its own rival asks it, with its level, what it heard and what it remembers', () => {
    const biblioteca = `({ keep }) => { let rival; globalThis.defineBot = (id, uno) => (rival = uno); return ({ view, ctx }) => { const { action, memory } = rival.decide(view, ctx); keep('decided', JSON.stringify(action)); keep('memory', JSON.stringify(memory)); }; }`;
    const modulos = ["defineBot('cartaalta', { decide: (view, ctx) => ({ action: { level: ctx.level, heard: ctx.events.length }, memory: { times: (ctx.memory?.times ?? 0) + 1 } }) });"];
    const sala = contra({ start: true });
    const rival = new Rival({ juego: 'cartaalta', biblioteca, reglas: [], modulos });
    const oidos = sala.seats[1].maquina.oidos.length;
    expect(rival.jugar(sala, 1)).toEqual({ level: 'normal', heard: oidos });
    expect(rival.jugar(sala, 1)).toEqual({ level: 'normal', heard: 0 });
    expect(sala.seats[1].maquina.memoria).toEqual({ times: 2 });
  });
});

test.describe('playing the computer', () => {
  test.use({ viewport: { width: 360, height: 640 } });
  let banco;
  let base;
  let errores;

  test.beforeEach(async () => {
    banco = new Banco();
    errores = [];
    base = `http://127.0.0.1:${await banco.escuchar()}`;
  });
  test.afterEach(async () => {
    await banco.cerrar();
    expect(errores).toEqual([]);
  });

  async function abrir(page, datos = {}) {
    page.on('pageerror', (error) => errores.push(error.message));
    const { width, height } = page.viewportSize();
    await page.goto(`${base}/?${new URLSearchParams({ solo: 1, tam: `${width}x${height}`, vista: 'tablero', maquinas: 1, semilla: 3, ritmo: 1000000, vacio: 1, ...datos })}`);
    const marco = page.frameLocator('iframe').first();
    await marco.locator('.mz-vista').waitFor();
    return marco;
  }
  const ultima = () => [...banco.salas.salas.values()].at(-1);
  const boton = (marco, nombre) => marco.getByRole('button', { name: nombre, exact: true });
  const jugar = async (marco, juego = 'saltarana') => {
    await marco.locator(`[data-juego=${juego}]`).first().click();
    await marco.locator('.mq-jugar').click();
    await marco.locator('.mz-partida').waitFor();
    return ultima();
  };
  const acabar = async (marco, sala, winners = [0]) => {
    sala.forzado = { winners, draw: false, scores: null, reason: 'left' };
    banco.salas.trasJugada(sala);
    await marco.locator('.mz-final').waitFor();
  };
  const crear = async (marco, sillas) => {
    await marco.locator('[data-juego=cartaalta]').first().click();
    await boton(marco, ES['m.crear']).click();
    await marco.locator('.mz-segmento', { hasText: new RegExp(`^${sillas}$`) }).click();
    await boton(marco, ES['m.crear.ya']).click();
    await marco.locator('.mz-clave').waitFor();
    return ultima();
  };

  test('two taps from the lounge start a private game on Normal without a time limit', async ({ page }) => {
    const marco = await abrir(page);
    await marco.locator('[data-juego=saltarana]').first().click();
    await expect(marco.locator('.mq-jugar')).toBeFocused();
    await expect(marco.locator('.mq-niveles input')).toHaveCount(4);
    await expect(marco.getByRole('radio', { name: ES['m.maq.normal'] })).toHaveAccessibleDescription(ES['m.maq.normal.d']);
    await marco.locator('.mq-jugar').click();
    await expect(marco.locator('.mz-partida')).toBeVisible();
    expect(banco.salas.foto(ultima(), 'p1')).toMatchObject({ status: 'playing', visibility: 'private', turnSeconds: 0, me: 0, seats: [{ bot: null }, { bot: { level: 'normal' } }] });
    await expect(marco.locator('.mz-rivales .mz-maquina .mq-cara')).toBeVisible();
    await expect(marco.locator('.mz-rivales .mz-asiento .mz-voz').first()).toContainText('máquina, nivel Normal');
  });

  for (const [nombre, datos] of [['a platform without machines', { maquinas: 'no' }], ['a game that declares none', { maquinas: '' }]]) {
    test(`${nombre} keeps the sheet and the waiting room as they were`, async ({ page }) => {
      const marco = await abrir(page, { vista: 'cartas', ...datos });
      await marco.locator('[data-juego=cartaalta]').first().click();
      await expect(boton(marco, ES['m.rapida'])).toBeFocused();
      await expect(marco.locator('.mz-hoja .mz-grande')).toHaveText(ES['m.rapida']);
      await expect(marco.locator('.mz-hoja')).toContainText(ES['m.rapida.ayuda']);
      await expect(marco.locator('.mz-hoja h3, .mq-bloque')).toHaveCount(0);
      await boton(marco, ES['m.crear']).click();
      await boton(marco, ES['m.crear.ya']).click();
      await expect(marco.locator('.mz-mando .mz-primario')).toBeDisabled();
      await expect(marco.locator('.mz-completar')).toHaveCount(0);
      await expect(boton(marco, 'Sentarme en la silla 2')).toBeVisible();
      await boton(marco, 'Sentarme en la silla 2').click();
      await expect(marco.locator('[data-silla="1"]')).toContainText(ES['m.tu']);
    });
  }

  test('a game with one level has no selector and someone who can only watch gets no machine', async ({ page }) => {
    let marco = await abrir(page, { maquinas: 'hard' });
    await marco.locator('[data-juego=saltarana]').first().click();
    await expect(marco.locator('.mq-niveles')).toHaveCount(0);
    await marco.locator('.mq-jugar').click();
    await marco.locator('.mz-partida').waitFor();
    expect(ultima().seats[1].maquina.level).toBe('hard');
    marco = await abrir(page, { mirar: 1 });
    await marco.locator('[data-juego=saltarana]').first().click();
    await expect(marco.locator('.mq-bloque')).toHaveCount(0);
  });

  test('tapping twice creates one table and a failure leaves the sheet open with its level', async ({ page }) => {
    const marco = await abrir(page);
    await marco.locator('[data-juego=saltarana]').first().click();
    await marco.locator('.mz-segmento', { hasText: ES['m.maq.hard'] }).click();
    banco.corte = new Set(['create']);
    await marco.locator('.mq-jugar').click();
    await expect(marco.locator('.mq-jugar')).toBeEnabled();
    await expect(marco.locator('.mq-jugar')).toHaveText(ES['m.maq.jugar']);
    await expect(marco.getByRole('radio', { name: ES['m.maq.hard'] })).toBeChecked();
    banco.corte = null;
    await marco.locator('.mq-jugar').evaluate((uno) => {
      uno.click();
      uno.click();
    });
    await marco.locator('.mz-partida').waitFor();
    expect(banco.salas.salas.size).toBe(1);
    expect(ultima().seats[1].maquina.level).toBe('hard');
  });

  test('adjusting changes seats, time and pace, and the choice is remembered', async ({ page }) => {
    const marco = await abrir(page, { vista: 'cartas' });
    await marco.locator('[data-juego=cartaalta]').first().click();
    await boton(marco, ES['m.maq.ajustar']).click();
    await expect(marco.locator('input[name=mz-visible]')).toHaveCount(0);
    for (const rotulo of [/^4$/, /^1 min$/, new RegExp(`^${ES['m.maq.ritmo.fast']}$`)]) await marco.locator('.mz-segmento', { hasText: rotulo }).click();
    await boton(marco, ES['m.atras']).click();
    await expect(marco.locator('.mq-datos')).toContainText('4 jugadores · 1 min');
    await marco.locator('.mq-jugar').click();
    await marco.locator('.mz-partida').waitFor();
    expect(banco.salas.foto(ultima(), 'p1')).toMatchObject({ pace: 'fast', turnSeconds: 60, seats: { length: 4 } });
    expect(ultima().seats.filter(({ maquina }) => maquina)).toHaveLength(3);
  });

  const alFormulario = async (marco, juego = 'cartaalta') => {
    await marco.locator(`[data-juego=${juego}]`).first().click();
    await boton(marco, ES['m.crear']).click();
  };
  const elegir = (marco, grupo, valor) => marco.locator(`.mz-segmento:has(input[name=${grupo}][value="${valor}"])`).click();
  const nivelesDe = (sala) => sala.seats.map((asiento) => asiento?.maquina?.level ?? null);

  test('creating a table asks for no machine unless someone chooses it', async ({ page }) => {
    const marco = await abrir(page, { vista: 'cartas' });
    await alFormulario(marco);
    await expect(marco.locator('input[name=mz-maquinas][value="0"]')).toBeChecked();
    await expect(marco.locator('.mq-niveles')).toHaveCount(0);
    await boton(marco, ES['m.crear.ya']).click();
    await marco.locator('.mz-clave').waitFor();
    expect(banco.salas.foto(ultima(), 'p1')).toMatchObject({ status: 'lobby', visibility: 'public', seats: [{ bot: null }, null] });
  });

  test('a new table opens with the chosen machines seated and leaves the other seats to people', async ({ page }) => {
    const marco = await abrir(page, { vista: 'cartas' });
    await alFormulario(marco);
    await elegir(marco, 'mz-asientos', 4);
    await elegir(marco, 'mz-maquinas', 2);
    await marco.locator('.mq-niveles .mz-segmento', { hasText: ES['m.maq.hard'] }).click();
    await elegir(marco, 'mz-visible', 'private');
    await expect(marco.locator('input[name=mz-maquinas][value="2"]')).toBeChecked();
    await expect(marco.getByRole('radio', { name: ES['m.maq.hard'] })).toBeChecked();
    await boton(marco, ES['m.crear.ya']).click();
    await marco.locator('.mz-clave').waitFor();
    expect(ultima()).toMatchObject({ status: 'lobby', visibility: 'private' });
    expect(nivelesDe(ultima())).toEqual([null, null, 'hard', 'hard']);
    await expect(marco.locator('[data-silla="1"].mz-libre')).toBeVisible();
  });

  test('taking seats away never leaves more machines than free seats', async ({ page }) => {
    const marco = await abrir(page, { vista: 'cartas' });
    await alFormulario(marco);
    await elegir(marco, 'mz-asientos', 8);
    await elegir(marco, 'mz-maquinas', 7);
    await elegir(marco, 'mz-asientos', 3);
    await expect(marco.locator('input[name=mz-maquinas]')).toHaveCount(3);
    await expect(marco.locator('input[name=mz-maquinas][value="2"]')).toBeChecked();
    await boton(marco, ES['m.crear.ya']).click();
    await boton(marco, ES['m.empezar']).click();
    await marco.locator('.mz-partida').waitFor();
    expect(nivelesDe(ultima())).toEqual([null, 'normal', 'normal']);
  });

  test('a new table of a game with fewer levels keeps the level you chose for the others', async ({ page }) => {
    let marco = await abrir(page, { app: 'tablero', vista: 'jugar' });
    await marco.locator('[data-juego=ajedrez]').first().click();
    await marco.locator('.mq-niveles .mz-segmento', { hasText: ES['m.maq.expert'] }).click();
    await page.keyboard.press('Escape');
    await expect(marco.locator('.mz-hoja')).toHaveCount(0);
    await alFormulario(marco, 'oca');
    await elegir(marco, 'mz-maquinas', 1);
    await boton(marco, ES['m.crear.ya']).click();
    await marco.locator('.mz-clave').waitFor();
    marco = await abrir(page, { app: 'tablero', vista: 'jugar' });
    await marco.locator('[data-juego=ajedrez]').first().click();
    await expect(marco.getByRole('radio', { name: ES['m.maq.expert'] })).toBeChecked();
  });

  for (const [elegido, propuesto] of [[null, 'easy'], ['easy', 'easy'], ['hard', 'hard'], ['expert', 'hard']]) {
    test(`without a normal level, someone who plays ${elegido ?? 'for the first time'} is offered ${propuesto}`, async ({ page }) => {
      const marco = await abrir(page, { app: 'tablero', vista: 'jugar' });
      if (elegido) {
        await marco.locator('[data-juego=ajedrez]').first().click();
        await marco.locator('.mq-niveles .mz-segmento', { hasText: ES[`m.maq.${elegido}`] }).click();
        await page.keyboard.press('Escape');
        await expect(marco.locator('.mz-hoja')).toHaveCount(0);
      }
      await marco.locator('[data-juego=parchis]').first().click();
      await expect(marco.getByRole('radio', { name: ES[`m.maq.${propuesto}`] })).toBeChecked();
    });
  }

  test('a free chair is called by the word it shows', async ({ page }) => {
    const marco = await abrir(page, { vista: 'cartas' });
    await crear(marco, 4);
    const silla = marco.locator('button[data-silla="2"]');
    await expect(silla).toContainText(ES['m.maq.poner']);
    await expect(silla).toHaveAccessibleName(new RegExp(ES['m.maq.poner'], 'i'));
  });

  test('changing an open table does not offer machines that are seated from the chairs', async ({ page }) => {
    const marco = await abrir(page, { vista: 'cartas' });
    await crear(marco, 4);
    await boton(marco, ES['m.cambiar.mesa']).click();
    await expect(marco.locator('input[name=mz-visible]')).toHaveCount(2);
    await expect(marco.locator('input[name=mz-maquinas]')).toHaveCount(0);
  });

  for (const [sillas, idioma] of [[2, 'es'], [4, 'es'], [8, 'es'], [8, 'gl'], [8, 'en']]) {
    test(`with ${sillas} seats in ${idioma} every free chair and the fill button offer a machine without scrolling`, async ({ page }) => {
      const T = TEXTOS[idioma];
      const marco = await abrir(page, { vista: 'cartas', idioma });
      await marco.locator('[data-juego=cartaalta]').first().click();
      await boton(marco, T['m.crear']).click();
      await elegir(marco, 'mz-asientos', sillas);
      await boton(marco, T['m.crear.ya']).click();
      const libres = marco.locator('.mz-libre .mz-chapa');
      await expect(libres).toHaveText(Array(sillas - 1).fill(T['m.maq.poner']));
      for (const chapa of await libres.all()) expect(await chapa.evaluate((uno) => uno.scrollWidth <= uno.clientWidth)).toBe(true);
      await expect(boton(marco, T['m.maq.completar'])).toBeInViewport({ ratio: 1 });
    });
  }

  test('pure chance has no levels anywhere and says why', async ({ page }) => {
    const marco = await abrir(page, { app: 'tablero', vista: '', maquinas: 'normal' });
    await marco.locator('[data-juego=oca]').first().click();
    await expect(marco.locator('.mq-bloque').first()).toContainText(ES['m.maq.azar']);
    await expect(marco.locator('.mq-niveles')).toHaveCount(0);
    await boton(marco, ES['m.crear']).click();
    await elegir(marco, 'mz-maquinas', 1);
    await expect(marco.locator('.mz-hoja')).toContainText(ES['m.maq.azar']);
    await boton(marco, ES['m.crear.ya']).click();
    await expect(marco.locator('[data-silla="1"] .mz-coger')).toHaveAccessibleName('Bip, máquina');
    await expect(marco.locator('.mq-barras')).toHaveCount(0);
    await boton(marco, ES['m.empezar']).click();
    await marco.locator('.mz-partida').waitFor();
    await expect(marco.locator('.mz-rivales .mz-asiento .mz-voz').first()).not.toContainText('Normal');
    await acabar(marco, ultima());
    await expect(marco.locator('.mz-marcador')).not.toContainText('Normal');
    await boton(marco, ES['m.alsalon']).click();
    await marco.locator('[data-juego=oca]').first().click();
    await expect(marco.locator('.mq-historial')).toHaveText('Has ganado 1 de 1');
  });

  test('playing alone in pairs says that the partner is a machine too', async ({ page }) => {
    const marco = await abrir(page, { app: 'baraja', vista: '', maquinas: 'easy,normal,hard' });
    await marco.locator('[data-juego=mus]').first().click();
    await boton(marco, ES['m.maq.ajustar']).click();
    await elegir(marco, 'mz-asientos', 4);
    await boton(marco, ES['m.atras']).click();
    await expect(marco.locator('.mq-bloque').first()).toContainText(ES['m.maq.pareja']);
    await marco.locator('.mq-jugar').click();
    await marco.locator('.mz-partida').waitFor();
    await expect(marco.locator('.mz-rivales .mz-asiento[data-bando=mio].mz-maquina')).toHaveCount(1);
    await expect(marco.locator('.mz-rivales .mz-asiento[data-bando=suyo].mz-maquina')).toHaveCount(2);
  });

  test('with five rivals on a phone every machine shows its whole name next to its level', async ({ page }) => {
    const marco = await abrir(page, { vista: 'cartas' });
    await marco.locator('[data-juego=cartaalta]').first().click();
    await boton(marco, ES['m.maq.ajustar']).click();
    await elegir(marco, 'mz-asientos', 6);
    await boton(marco, ES['m.maq.jugar.ya']).click();
    await marco.locator('.mz-partida').waitFor();
    const nombres = marco.locator('.mz-rivales .mz-maquina .mz-chapa > span:first-child');
    await expect(nombres).toHaveText(['Pling', 'Tac', 'Zum', 'Clac', 'Bip']);
    expect(await nombres.evaluateAll((todos) => todos.filter((uno) => uno.scrollWidth > uno.clientWidth).map((uno) => uno.textContent))).toEqual([]);
    await expect(marco.locator('.mz-rivales .mq-barras')).toHaveCount(5);
  });

  for (const juego of ['brisca', 'escoba', 'chinchon', 'cinquillo', 'sieteymedia']) {
    test(`${juego}: after going on, three machines that go on one by one give a single notice`, async ({ page }) => {
      const marco = await abrir(page, { app: 'baraja', vista: '', maquinas: 'easy,normal,hard' });
      const sala = banco.salas.crear('p1', { game: juego, seats: 4, bots: [1, 2, 3].map((seat) => ({ seat, level: 'easy' })), start: true, ...(juego === 'brisca' && { options: { wins: 3 } }) });
      while (sala.mesa.view(0).phase !== 'between') banco.salas.jugarBot(sala, sala.mesa.turn()[0]);
      await marco.getByRole('button', { name: /^Mis mesas/ }).click();
      await marco.locator('.mz-mia .mz-primario').click();
      await marco.getByRole('button', { name: /^(Seguir|Siguiente mano)$/ }).click();
      const espera = marco.locator('[data-accion=esperando], [data-es=esperando], [data-ch=esperando], [data-ci=esperando], [data-sm=esperando]');
      await expect(espera).toHaveText(/enseguida/);
      await espera.evaluate((nodo) => (nodo.dataset.primero = 'si'));
      for (const asiento of [1, 2]) {
        banco.salas.jugarBot(sala, asiento);
        await pausa(400);
        await expect(espera).toHaveAttribute('data-primero', 'si');
      }
    });
  }

  test('the host seats a machine, changes its level and removes it without a new code', async ({ page }) => {
    const marco = await abrir(page, { vista: 'cartas' });
    const sala = await crear(marco, 4);
    const codigo = sala.code;
    await marco.locator('[data-silla="2"]').click();
    await marco.locator('.mz-segmento', { hasText: ES['m.maq.easy'] }).click();
    await marco.locator('.mz-hoja .mz-primario').click();
    const silla = marco.locator('[data-silla="2"] .mz-coger');
    await expect(silla).toHaveAccessibleName('Bip, máquina, nivel Fácil');
    await expect(silla).toBeFocused();
    await expect(marco.locator('.mz-nocuenta')).toHaveText(ES['m.maq.nocuenta.mesa']);
    await silla.click();
    await marco.locator('.mz-segmento', { hasText: ES['m.maq.expert'] }).click();
    await expect.poll(() => sala.seats[2].maquina.level).toBe('expert');
    await page.keyboard.press('Escape');
    await expect(silla).toHaveAccessibleName('Bip, máquina, nivel Experto');
    await expect(silla).toBeFocused();
    await boton(marco, 'Quitar a Bip').click();
    await expect(marco.locator('[data-silla="2"].mz-libre')).toBeVisible();
    await expect(marco.locator('.mz-hoja')).toHaveCount(0);
    expect(sala.code).toBe(codigo);
  });

  test('a machine moves to another seat from its sheet', async ({ page }) => {
    const marco = await abrir(page, { vista: 'cartas' });
    const sala = await crear(marco, 4);
    banco.salas.maquina(sala, 'p1', { seat: 1, level: 'easy' });
    await marco.locator('[data-silla="1"] .mz-coger').click();
    await boton(marco, ES['m.maq.mover']).click();
    await marco.locator('[data-silla="3"]').click();
    await expect.poll(() => sala.seats.map((asiento) => Boolean(asiento?.maquina))).toEqual([false, false, false, true]);
  });

  test('the host can still take a free seat', async ({ page }) => {
    const marco = await abrir(page, { vista: 'cartas' });
    const sala = await crear(marco, 4);
    await marco.locator('[data-silla="2"]').click();
    await boton(marco, ES['m.maq.aqui']).click();
    await expect.poll(() => banco.salas.asientoDe(sala, 'p1')).toBe(2);
  });

  test('filling the table does not start it and a latecomer takes the seat of a machine', async ({ page }) => {
    const marco = await abrir(page, { vista: 'cartas' });
    const sala = await crear(marco, 4);
    await boton(marco, ES['m.maq.completar']).click();
    await expect(marco.locator('.mz-ronda .mz-maquina')).toHaveCount(3);
    expect(sala.status).toBe('lobby');
    await expect(boton(marco, ES['m.empezar'])).toBeEnabled();
    banco.salas.unirse('p2', { id: sala.id });
    await expect(marco.locator('.mz-ronda .mz-maquina')).toHaveCount(2);
    await expect(marco.locator('[data-silla="3"]')).toContainText('Lola Ferreiro');
  });

  test('a guest at the table sees machines and levels without controls', async ({ page }) => {
    const marco = await abrir(page, { vista: 'cartas' });
    const sala = banco.salas.crear('p2', { game: 'cartaalta', seats: 3, visibility: 'public', bots: [{ seat: 1, level: 'hard' }, { seat: 2, level: 'easy' }] });
    await boton(marco, ES['m.tira.mesas']).or(marco.getByRole('tab', { name: /^Mesas/ })).click();
    await expect(marco.locator('.mz-ficha')).toContainText(ES['m.maq.cede']);
    await marco.locator('.mz-ficha button').click();
    await marco.locator('.mz-clave').waitFor();
    expect(banco.salas.asientoDe(sala, 'p1')).toBe(2);
    await expect(marco.locator('[data-silla="1"] .mz-voz').first()).toContainText('máquina, nivel Difícil');
    await expect(marco.locator('.mz-coger, .mz-quitar, .mz-completar')).toHaveCount(0);
  });

  test('chat and reactions hide while nobody is on the other side', async ({ page }) => {
    const marco = await abrir(page);
    const sala = await jugar(marco);
    await expect(boton(marco, ES['m.chat'])).toBeHidden();
    await expect(boton(marco, ES['m.reacciones'])).toBeHidden();
    banco.salas.persona('m1', { name: 'Noa' });
    banco.salas.unirse('m1', { code: sala.code }, { spectate: true });
    await expect(boton(marco, ES['m.chat'])).toBeVisible();
  });

  test('a machine that thinks says so on screen and is not announced at every turn', async ({ page }) => {
    const marco = await abrir(page);
    const sala = await jugar(marco);
    if (sala.mesa.turn()[0] === 0) sala.mesa.timeout(0);
    banco.salas.trasJugada(sala);
    await expect(marco.locator('.mz-estado')).toHaveText('Bip está pensando…');
    expect(await marco.locator('[aria-live=polite]').allTextContents()).not.toContain('Turno de Bip');
  });

  test('a rematch starts at once, also on another level, and the ranking expects nothing', async ({ page }) => {
    const marco = await abrir(page, { retraso: 0 });
    const sala = await jugar(marco);
    await acabar(marco, sala);
    await expect(marco.locator('.mz-marcador')).toContainText('máquina, nivel Normal');
    await marco.locator('.mq-nivel').click();
    await expect(marco.locator('.mz-hoja')).toContainText('Puedes probar en Difícil.');
    await expect(marco.getByRole('radio', { name: ES['m.maq.normal'] })).toBeChecked();
    await marco.locator('.mz-segmento', { hasText: ES['m.maq.hard'] }).click();
    await boton(marco, ES['m.guardar']).click();
    await expect(marco.locator('.mz-marcador')).toContainText('máquina, nivel Difícil');
    await boton(marco, ES['m.revancha']).click();
    await expect(marco.locator('.mz-final')).toHaveCount(0);
    expect(sala).toMatchObject({ status: 'playing' });
    expect(sala.seats[1].maquina.level).toBe('hard');
    await acabar(marco, sala, [1]);
    await boton(marco, ES['m.alsalon']).click();
    await marco.getByRole('tab', { name: ES['m.tira.clasificacion'] }).click();
    await expect(marco.getByText(ES['m.clasificacion.nada'])).toBeVisible();
    await expect(marco.locator('.mz-porcontar')).toHaveCount(0);
    expect(banco.resultados).toEqual([]);
  });

  test('a rematch at a mixed table waits for the other person and the host sets each machine on its own', async ({ page }) => {
    const marco = await abrir(page, { vista: 'cartas' });
    const sala = await crear(marco, 4);
    banco.salas.unirse('p2', { id: sala.id });
    await boton(marco, ES['m.maq.completar']).click();
    await expect(marco.locator('.mz-ronda .mz-maquina')).toHaveCount(2);
    banco.salas.listo(sala, 'p2', true);
    await boton(marco, ES['m.empezar']).click();
    await marco.locator('.mz-partida').waitFor();
    await acabar(marco, sala);
    await expect(marco.locator('.mq-nivel')).toHaveCount(2);
    await marco.locator('.mq-nivel').first().click();
    await marco.locator('.mz-segmento', { hasText: ES['m.maq.hard'] }).click();
    await boton(marco, ES['m.guardar']).click();
    await expect.poll(() => sala.seats.map((dato) => dato.maquina?.level)).toEqual([undefined, undefined, 'hard', 'normal']);
    await boton(marco, ES['m.revancha']).click();
    await expect(boton(marco, ES['m.revancha.espera'])).toBeDisabled();
    expect(sala.status).toBe('finished');
    banco.salas.revancha(sala, 'p2');
    await expect(marco.locator('.mz-final')).toHaveCount(0);
    expect(sala.status).toBe('playing');
  });

  test('the private history counts each game once, by level, and disappears without prefs', async ({ page }) => {
    let marco = await abrir(page);
    const sala = await jugar(marco);
    await acabar(marco, sala);
    await page.reload();
    marco = page.frameLocator('iframe').first();
    await marco.locator('.mz-vista').waitFor();
    await jugar(marco).then((otra) => acabar(marco, otra, [1]));
    await boton(marco, ES['m.alsalon']).click();
    await marco.locator('[data-juego=saltarana]').first().click();
    await expect(marco.locator('.mq-historial')).toHaveText('En Normal: has ganado 1 de 2');
    await marco.locator('.mz-segmento', { hasText: ES['m.maq.easy'] }).click();
    await expect(marco.locator('.mq-historial')).toBeHidden();
    marco = await abrir(page, { prefs: 'no' });
    await acabar(marco, await jugar(marco));
    await boton(marco, ES['m.alsalon']).click();
    await marco.locator('[data-juego=saltarana]').first().click();
    await expect(marco.locator('.mq-historial')).toBeHidden();
  });

  test('the history of two open tabs adds up instead of the last one erasing the other', async ({ page, context }) => {
    const marco = await abrir(page);
    const otra = await context.newPage();
    const segundo = await abrir(otra);
    await page.bringToFront();
    await acabar(marco, await jugar(marco));
    await otra.bringToFront();
    await acabar(segundo, await jugar(segundo), [1]);
    await boton(segundo, ES['m.alsalon']).click();
    await segundo.locator('[data-juego=saltarana]').first().click();
    await expect(segundo.locator('.mq-historial')).toHaveText('En Normal: has ganado 1 de 2');
    await segundo.locator('.mz-segmento', { hasText: ES['m.maq.easy'] }).click();
    await otra.reload();
    const tercero = otra.frameLocator('iframe').first();
    await tercero.locator('[data-juego=saltarana]').first().click();
    await expect(tercero.getByRole('radio', { name: ES['m.maq.easy'] })).toBeChecked();
    await tercero.locator('.mz-segmento', { hasText: ES['m.maq.normal'] }).click();
    await expect(tercero.locator('.mq-historial')).toHaveText('En Normal: has ganado 1 de 2');
  });

  const estropear = (page, error, veces) => page.frames().at(-1).evaluate(([fallo, tope]) => {
    window.intentos = 0;
    const { set } = window.trebello.prefs;
    window.trebello.prefs.set = async (clave, valor) => {
      if (!clave.startsWith('maquinas')) return set(clave, valor);
      window.intentos += 1;
      if (window.intentos <= tope) throw Object.assign(new Error(fallo.code), fallo);
      return set(clave, valor);
    };
  }, [error, veces]);

  test('one failure of prefs loses only that change and the next game counts', async ({ page }) => {
    const marco = await abrir(page);
    const sala = await jugar(marco);
    await estropear(page, { code: 'network_error' }, 1);
    await acabar(marco, sala, [1]);
    await boton(marco, ES['m.revancha']).click();
    await expect(marco.locator('.mz-final')).toHaveCount(0);
    await acabar(marco, sala);
    await boton(marco, ES['m.alsalon']).click();
    await marco.locator('[data-juego=saltarana]').first().click();
    await expect(marco.locator('.mq-historial')).toHaveText('En Normal: has ganado 1 de 1');
  });

  test('without permission to save it tries once, shows no error and keeps the history hidden', async ({ page }) => {
    const marco = await abrir(page);
    await marco.locator('[data-juego=saltarana]').first().click();
    await estropear(page, { code: 'participants_only', status: 403 }, 1000);
    await marco.locator('.mz-segmento', { hasText: ES['m.maq.hard'] }).click();
    await marco.locator('.mq-jugar').click();
    await marco.locator('.mz-partida').waitFor();
    await acabar(marco, ultima());
    await boton(marco, ES['m.revancha']).click();
    await expect(marco.locator('.mz-final')).toHaveCount(0);
    await acabar(marco, ultima());
    await boton(marco, ES['m.alsalon']).click();
    await marco.locator('[data-juego=saltarana]').first().click();
    await expect(marco.locator('.mq-historial')).toBeHidden();
    await expect(marco.getByRole('alert')).toHaveText('');
    expect(await page.frames().at(-1).evaluate(() => window.intentos)).toBe(1);
  });

  test('a game left for later waits in My tables from any tab and in the sheet of its game', async ({ page }) => {
    const marco = await abrir(page);
    await expect(marco.locator('.mz-mismesas')).toBeHidden();
    const sala = await jugar(marco);
    await boton(marco, ES['m.menu']).click();
    await boton(marco, ES['m.maq.luego']).click();
    await marco.locator('.mz-salon').waitFor();
    expect(sala.status).toBe('playing');
    for (const pestana of [/^Mesas/, /^Clasificación/, /^Juegos/]) {
      await marco.getByRole('tab', { name: pestana }).click();
      await expect(boton(marco, 'Mis mesas, 1 abierta')).toBeVisible();
    }
    await marco.locator('[data-juego=saltarana]').first().click();
    await expect(marco.locator('.mz-hoja .mz-sigue')).toContainText(ES['m.maq.medias']);
    await page.keyboard.press('Escape');
    await marco.locator('.mz-mismesas').click();
    const mia = marco.locator('.mz-mia');
    await expect(mia).toContainText('Con Bip (máquina)');
    const esperado = sala.mesa.turn()[0] === 0 ? ES['m.tetoca'] : 'Turno de Bip';
    await expect(mia.locator('.mz-aviso')).toHaveText(esperado);
    await mia.locator('.mz-primario').click();
    await expect(marco.locator('.mz-partida')).toBeVisible();
    expect(banco.salas.salas.size).toBe(1);
  });

  test('My tables closes a table after asking, without opening its screen, and says who you leave behind', async ({ page }) => {
    const marco = await abrir(page, { vista: 'cartas' });
    const propia = banco.salas.crear('p1', { game: 'cartaalta', seats: 2, bots: [{ seat: 1, level: 'easy' }], start: true });
    const ajena = banco.salas.crear('p2', { game: 'cartaalta', seats: 3 });
    banco.salas.unirse('p1', { code: ajena.code });
    await boton(marco, 'Mis mesas, 2 abiertas').click();
    const fila = (texto) => marco.locator('.mz-mia', { hasText: texto });
    await fila('Bip').locator('.mz-mia-cerrar').click();
    await expect(marco.locator('.mz-hoja').last()).toContainText(ES['m.maq.abandonar.d']);
    await boton(marco, ES['m.cancelar']).click();
    expect(propia.seats[0].left).toBe(false);
    await fila('Bip').locator('.mz-mia-cerrar').click();
    await boton(marco, ES['m.mismesas.cerrar.si']).last().click();
    await expect(marco.locator('.mz-mia')).toHaveCount(1);
    expect(banco.salas.salas.has(propia.id)).toBe(false);
    await expect(fila('Lola').locator('.mz-mia-cerrar')).toBeFocused();
    await expect(fila('Lola').locator('.mz-mia-cerrar')).toHaveText(ES['m.mismesas.salir']);
    await fila('Lola').locator('.mz-mia-cerrar').click();
    await expect(marco.locator('.mz-hoja').last()).toContainText(ES['m.mismesas.salir.espera']);
    await boton(marco, ES['m.salir']).click();
    await expect(marco.getByText(ES['m.mismesas.nada'])).toBeVisible();
    expect(banco.salas.salas.has(ajena.id)).toBe(true);
    await expect(marco.locator('.mz-salon')).toBeAttached();
    await page.keyboard.press('Escape');
    await expect(marco.locator('.mz-mismesas')).toBeHidden();
  });

  test('entering a table by its link while My tables is open keeps it alive', async ({ page }) => {
    const marco = await abrir(page, { vista: 'cartas' });
    const sala = banco.salas.crear('p1', { game: 'cartaalta', seats: 3 });
    await marco.locator('.mz-mismesas').click();
    await marco.locator('.mz-mia').waitFor();
    await page.waitForTimeout(300);
    await page.frames().at(-1).evaluate((room) => window.trebello.nav.set({ query: { room } }), sala.code);
    await marco.locator('.mz-clave').waitFor();
    await expect(marco.locator('.mz-hoja')).toHaveCount(0);
    banco.salas.unirse('p2', { code: sala.code });
    await expect(marco.locator('.mz-ronda')).toContainText('Lola Ferreiro');
  });

  test('a table that cannot be closed stays in My tables with a warning', async ({ page }) => {
    const marco = await abrir(page);
    banco.salas.crear('p1', { game: 'saltarana', seats: 2 });
    await marco.locator('.mz-mismesas').click();
    banco.corte = new Set(['leave']);
    await marco.locator('.mz-mia-cerrar').click();
    await boton(marco, ES['m.mismesas.cerrar.si']).click();
    await expect(marco.getByRole('alert')).toContainText(ES['m.error.general']);
    await expect(marco.locator('.mz-mia')).toHaveCount(1);
  });

  test('closing asks again when somebody comes in and the game starts while the question is open', async ({ page }) => {
    const marco = await abrir(page, { vista: 'cartas' });
    const sala = banco.salas.crear('p1', { game: 'cartaalta', seats: 2 });
    await marco.locator('.mz-mismesas').click();
    await marco.locator('.mz-mia-cerrar').click();
    await expect(marco.locator('.mz-hoja').last()).toContainText(ES['m.mismesas.cerrar.espera']);
    banco.salas.unirse('p2', { code: sala.code });
    banco.salas.empezar(sala);
    await expect(marco.locator('.mz-mia')).toContainText('Lola Ferreiro');
    await boton(marco, ES['m.mismesas.cerrar.si']).click();
    await expect(marco.locator('.mz-hoja').last()).toContainText(ES['m.mismesas.salir.partida']);
    expect(sala.seats[0].left).toBe(false);
    await boton(marco, ES['m.cancelar']).last().click();
    await expect(boton(marco, ES['m.salir'])).toHaveCount(0);
    await expect(marco.locator('.mz-mia')).toHaveCount(1);
    expect(sala.seats[0].left).toBe(false);
    await marco.locator('.mz-mia-cerrar').click();
    await boton(marco, ES['m.salir']).click();
    await expect.poll(() => sala.seats[0].left).toBe(true);
  });

  test('two taps on close with a slow network open one question, and cancelling or failing lets you try again', async ({ page }) => {
    const marco = await abrir(page);
    banco.salas.crear('p1', { game: 'saltarana', seats: 2 });
    await marco.locator('.mz-mismesas').click();
    await expect(marco.locator('.mz-mia')).toContainText(ES['m.mismesas.sola']);
    await page.waitForTimeout(500);
    await page.frames().at(-1).evaluate(() => {
      const { open } = window.trebello.rooms;
      window.trebello.rooms.open = async (id) => {
        await new Promise((listo) => setTimeout(listo, 400));
        return open(id);
      };
    });
    const cerrar = marco.locator('.mz-mia-cerrar');
    const avisos = marco.locator('.mz-hoja', { hasText: ES['m.mismesas.cerrar.titulo'] });
    await cerrar.evaluate((uno) => {
      uno.click();
      uno.click();
    });
    await expect(avisos).toHaveCount(1);
    await page.waitForTimeout(600);
    await expect(avisos).toHaveCount(1);
    await boton(marco, ES['m.cancelar']).click();
    await expect(avisos).toHaveCount(0);
    banco.corte = new Set(['open']);
    await cerrar.click();
    await expect(marco.getByRole('alert')).toContainText(ES['m.error.general']);
    banco.corte = null;
    await cerrar.click();
    await boton(marco, ES['m.mismesas.cerrar.si']).click();
    await expect(marco.getByText(ES['m.mismesas.nada'])).toBeVisible();
  });

  for (const idioma of ['es', 'gl', 'en']) {
    test(`the question before closing says which table it is and fits a phone in ${idioma}`, async ({ page }) => {
      const t = TEXTOS[idioma];
      const marco = await abrir(page, { idioma, app: 'tablero', vista: 'jugar' });
      banco.salas.persona('p2', { name: 'Maximiliana Fernández de Castro' });
      const sala = banco.salas.crear('p1', { game: 'cuatro', seats: 2 });
      banco.salas.unirse('p2', { code: sala.code });
      await marco.locator('.mz-mismesas').click();
      await marco.locator('.mz-mia-cerrar').click();
      const aviso = marco.locator('.mz-hoja').last();
      const juego = await marco.locator('.mz-mia strong').textContent();
      await expect(aviso).toContainText(t['m.mismesas.salir.titulo']);
      await expect(aviso).toContainText(`${juego}. ${t['m.mismesas.con'].replace('{nombres}', 'Maximiliana Fernández de Castro')}.`);
      await expect(aviso).toContainText(t['m.mismesas.salir.espera']);
      expect(await aviso.evaluate((hoja) => [...hoja.querySelectorAll('h2,p,strong,button')].filter((uno) => uno.scrollWidth > uno.clientWidth + 1 && getComputedStyle(uno).display !== 'inline').map((uno) => uno.textContent))).toEqual([]);
      await expect.poll(async () => {
        const { x, y, width, height } = await aviso.locator('.mz-hoja-caja').boundingBox();
        return x >= 0 && x + width <= 360 && y >= 0 && y + height <= 640;
      }).toBe(true);
    });
  }

  test('going back to a table that has just closed says so instead of showing a dead table', async ({ page }) => {
    const marco = await abrir(page);
    const sala = banco.salas.crear('p1', { game: 'saltarana', seats: 2, bots: [{ seat: 1, level: 'easy' }], start: true });
    await marco.locator('.mz-mismesas').click();
    await expect(marco.locator('.mz-mia .mz-aviso')).toHaveText(/Te toca|Turno de/);
    banco.corte = new Set(['list']);
    banco.salas.clausurar(sala, 'removed');
    await marco.locator('.mz-mia .mz-primario').click();
    await expect(marco.getByRole('alert')).toContainText(ES['m.error.room_not_found']);
    await expect(marco.locator('.mz-salon')).toBeAttached();
    await expect(marco.locator('.mz-partida')).toHaveCount(0);
  });

  for (const [caso, app, vista, datos, seOfrece] of [
    ['no clock', 'tablero', 'jugar', { game: 'ajedrez' }, true],
    ['time for each turn', 'tablero', 'jugar', { game: 'cuatro', turnSeconds: 60 }, false],
    ['its own clock', 'tablero', 'jugar', { game: 'ajedrez', options: { clock: '5+0' } }, false],
  ]) {
    test(`with ${caso} leaving the game for later is ${seOfrece ? 'offered' : 'not offered, because the time keeps running'}`, async ({ page }) => {
      const marco = await abrir(page, { app, vista });
      const sala = banco.salas.crear('p1', { seats: 2, bots: [{ seat: 1, level: 'easy' }], start: true, ...datos });
      await marco.locator('.mz-mismesas').click();
      await marco.locator('.mz-mia .mz-primario').click();
      await marco.locator('.mz-partida').waitFor();
      expect(sala.turnSeconds).toBe(datos.turnSeconds ?? 0);
      await boton(marco, ES['m.menu']).click();
      await expect(boton(marco, ES['m.abandonar.si'])).toBeVisible();
      await expect(boton(marco, ES['m.maq.luego'])).toHaveCount(seOfrece ? 1 : 0);
    });
  }

  test('leaving a game against machines does not talk about other people', async ({ page }) => {
    const marco = await abrir(page);
    await jugar(marco);
    await boton(marco, ES['m.menu']).click();
    await expect(marco.locator('.mz-hoja')).toContainText('Contra la máquina, Normal');
    await boton(marco, ES['m.abandonar.si']).click();
    await expect(marco.locator('.mz-hoja').last()).toContainText(ES['m.maq.abandonar.d']);
    await marco.locator('.mz-hoja').last().getByRole('button', { name: ES['m.abandonar.si'] }).click();
    await marco.locator('.mz-salon').waitFor();
    await expect.poll(() => banco.salas.salas.size).toBe(0);
  });

  test('a fourth game against machines is explained and the sheet stays', async ({ page }) => {
    const marco = await abrir(page);
    for (let i = 0; i < 3; i += 1) banco.salas.crear('p1', { game: 'saltarana', seats: 2, bots: [{ seat: 1, level: 'easy' }], start: true });
    await marco.locator('[data-juego=saltarana]').first().click();
    await marco.locator('.mq-jugar').click();
    await expect(marco.getByRole('alert')).toContainText(ES['m.error.too_many_bot_games']);
    await expect(marco.locator('.mq-jugar')).toBeEnabled();
  });

  const deInvitado = async (page) => {
    const marco = await abrir(page, { invitado: 'todos' });
    await marco.locator('[data-juego=saltarana]').first().click();
    await marco.locator('.mz-segmento', { hasText: ES['m.maq.hard'] }).click();
    await marco.locator('.mq-jugar').click();
    await marco.locator('#mz-nombre').fill('Lola');
    await boton(marco, ES['m.nombre.seguir']).click();
    await marco.locator('.mz-partida').waitFor();
    return marco;
  };
  const otraPartida = async (marco, vieja) => {
    await expect(marco.locator('.mq-caducada')).toContainText(ES['m.maq.caducada.d']);
    await expect(marco.locator('.mz-salon')).toBeAttached();
    await boton(marco, ES['m.maq.otra']).click();
    await marco.locator('.mz-partida').waitFor();
    expect(ultima().id).not.toBe(vieja);
    expect(ultima().seats[1].maquina.level).toBe('hard');
  };

  test('a guest whose game closed while away gets the reason and another game', async ({ page }) => {
    const marco = await deInvitado(page);
    const { id } = ultima();
    banco.salas.clausurar(ultima(), 'removed');
    await otraPartida(marco, id);
  });

  test('a guest who reloads after the minute gets the same explanation', async ({ page }) => {
    await deInvitado(page);
    const { id, code } = ultima();
    const pestana = page.frames().at(-1);
    await pestana.goto('about:blank');
    banco.salas.clausurar(ultima(), 'removed');
    await pestana.goto(`${base}/jugador?${new URLSearchParams({ persona: 'p1', invitado: 'todos', maquinas: 1, room: code })}`);
    await otraPartida(page.frameLocator('iframe').first(), id);
  });

  test('a guest who sat machines in the lobby gets the explanation after reloading, with the last level', async ({ page }) => {
    const marco = await abrir(page, { invitado: 'todos', vista: 'cartas' });
    await marco.locator('[data-juego=cartaalta]').first().click();
    await boton(marco, ES['m.crear']).click();
    await marco.locator('.mz-segmento', { hasText: /^2$/ }).click();
    await boton(marco, ES['m.crear.ya']).click();
    await marco.locator('#mz-nombre').fill('Lola');
    await boton(marco, ES['m.nombre.seguir']).click();
    await marco.locator('.mz-clave').waitFor();
    const { id, code } = ultima();
    const pestana = page.frames().at(-1);
    await pestana.evaluate(() => {
      window.apuntes = 0;
      const { set } = window.trebello.prefs;
      window.trebello.prefs.set = (clave, valor) => {
        if (clave === 'maquinas' && valor.mesa) window.apuntes += 1;
        return set(clave, valor);
      };
    });
    await marco.locator('.mz-completar').click();
    await expect.poll(() => pestana.evaluate(() => window.apuntes)).toBe(1);
    banco.salas.persona('m1', { name: 'Noa' });
    banco.salas.unirse('m1', { code }, { spectate: true });
    await expect(marco.locator('.mz-ver-mirones')).toBeVisible();
    expect(await pestana.evaluate(() => window.apuntes)).toBe(1);
    banco.salas.maquina(ultima(), 'p1', { seat: 1, level: 'hard' });
    await expect.poll(() => pestana.evaluate(() => JSON.parse(localStorage.getItem('banco.p1.maquinas')).mesa?.peticion?.bots)).toEqual([{ seat: 1, level: 'hard' }]);
    await pestana.goto('about:blank');
    banco.salas.clausurar(ultima(), 'removed');
    await pestana.goto(`${base}/jugador?${new URLSearchParams({ persona: 'p1', invitado: 'todos', maquinas: 1, vista: 'cartas', room: code })}`);
    await otraPartida(page.frameLocator('iframe').first(), id);
  });

  const apunte = (page) => page.frames().at(-1).evaluate(() => JSON.parse(localStorage.getItem('banco.p1.maquinas'))?.mesa ?? null);
  const invitadoConMaquina = async (page) => {
    const marco = await abrir(page, { invitado: 'todos', vista: 'cartas' });
    banco.salas.persona('p1', { name: 'Lola' });
    const sala = banco.salas.crear('p1', { game: 'cartaalta', seats: 3, bots: [{ seat: 1, level: 'easy' }] });
    await marco.locator('.mz-mismesas').click();
    await marco.locator('.mz-mia .mz-primario').click();
    await marco.locator('#mz-nombre').fill('Lola');
    await boton(marco, ES['m.nombre.seguir']).click();
    await marco.locator('.mz-clave').waitFor();
    await expect.poll(() => apunte(page)).toMatchObject({ code: sala.code });
    return { marco, sala };
  };

  test('a guest who removes the machine to play with people is not told later that the computer closed the table', async ({ page }) => {
    const { sala } = await invitadoConMaquina(page);
    banco.salas.maquina(sala, 'p1', { seat: 1, level: null });
    await expect.poll(() => apunte(page)).toBeNull();
  });

  test('a guest who leaves from My tables forgets that table and only that one', async ({ page }) => {
    const { marco, sala } = await invitadoConMaquina(page);
    const otra = banco.salas.crear('p1', { game: 'cartaalta', seats: 2 });
    await page.frames().at(-1).goto(`${base}/jugador?${new URLSearchParams({ persona: 'p1', invitado: 'todos', maquinas: 1, vista: 'cartas' })}`);
    await marco.locator('.mz-mismesas').click();
    const fila = (texto) => marco.locator('.mz-mia', { hasText: texto });
    await fila(ES['m.mismesas.sola']).locator('.mz-mia-cerrar').click();
    await boton(marco, ES['m.mismesas.cerrar.si']).click();
    await expect(marco.locator('.mz-mia')).toHaveCount(1);
    expect(banco.salas.salas.has(otra.id)).toBe(false);
    await page.waitForTimeout(300);
    expect(await apunte(page)).toMatchObject({ code: sala.code });
    await marco.locator('.mz-mia-cerrar').click();
    await boton(marco, ES['m.mismesas.cerrar.si']).last().click();
    await expect(marco.getByText(ES['m.mismesas.nada'])).toBeVisible();
    await expect.poll(() => apunte(page)).toBeNull();
  });

  test('a guest who leaves a table with people keeps the note of another one against the computer', async ({ page }) => {
    const { marco, sala } = await invitadoConMaquina(page);
    const otra = banco.salas.crear('p2', { game: 'cartaalta', seats: 3 });
    banco.salas.unirse('p1', { code: otra.code });
    await page.frames().at(-1).goto(`${base}/jugador?${new URLSearchParams({ persona: 'p1', invitado: 'todos', maquinas: 1, vista: 'cartas', room: otra.code })}`);
    await marco.locator('.mz-clave').waitFor();
    await boton(marco, ES['m.menu']).click();
    await boton(marco, ES['m.salir']).click();
    await marco.locator('.mz-salon').waitFor();
    await page.waitForTimeout(300);
    expect(await apunte(page)).toMatchObject({ code: sala.code });
  });

  test('duels say you and the computer instead of seat numbers', async ({ page }) => {
    const propios = sharedTexts('shared:juegos/i18n-duelo', 'es');
    const marco = await abrir(page, { app: 'tablero', vista: 'jugar' });
    await marco.locator('[data-juego=cuatro]').first().click();
    await boton(marco, ES['m.maq.ajustar']).click();
    await expect(marco.locator('.mz-hoja')).not.toContainText(propios['duelo.asiento1']);
    await marco.locator('.mz-segmento', { hasText: propios['duelo.tu'] }).click();
    await marco.locator('.mq-jugar').click();
    await marco.locator('.mz-partida').waitFor();
    expect(ultima().mesa.turn()).toEqual([0]);
    await boton(marco, propios['duelo.rendirse']).click();
    await expect(marco.locator('.mz-hoja')).toContainText(propios['duelo.rendirse.maquina']);
  });

  for (const [ancho, alto] of [[360, 640], [640, 360], [390, 844], [1280, 800]]) {
    for (const [idioma, tema] of [['es', 'claro'], ['gl', 'oscuro'], ['en', 'claro']]) {
      test(`the machine screens fit in ${ancho}x${alto} in ${idioma}`, async ({ page }) => {
        await page.setViewportSize({ width: ancho, height: alto });
        const t = TEXTOS[idioma];
        const marco = await abrir(page, { idioma, tema, vista: 'cartas' });
        const cabe = async () => {
          await page.waitForTimeout(500);
          expect(await marco.locator('.mz').evaluate((raiz) => {
            const zona = [...raiz.querySelectorAll('dialog[open]')].at(-1) ?? raiz;
            return [...zona.querySelectorAll('.mz-boton,.mz-segmento span,.mz-chapa>span,.mq-datos span,h2,h3')].filter((uno) => uno.offsetParent && (uno.scrollWidth > uno.clientWidth + 1 || uno.getBoundingClientRect().right > window.innerWidth + 1 || uno.getBoundingClientRect().left < -1)).map((uno) => uno.textContent);
          })).toEqual([]);
        };
        await marco.locator('[data-juego=cartaalta]').first().click();
        await cabe();
        const filas = await marco.locator('.mq-niveles .mz-segmento').evaluateAll((todos) => new Set(todos.map((uno) => uno.offsetTop)).size);
        expect(filas).toBe(1);
        const principal = await marco.locator('.mq-jugar').boundingBox();
        expect(principal.y + principal.height).toBeLessThanOrEqual(alto);
        await boton(marco, t['m.crear']).click();
        await marco.locator('.mz-segmento', { hasText: /^4$/ }).click();
        await boton(marco, t['m.crear.ya']).click();
        await marco.locator('.mz-clave').waitFor();
        await cabe();
        await marco.locator('[data-silla="1"]').click();
        await cabe();
        await marco.locator('.mz-hoja .mz-primario').click();
        await marco.locator('[data-silla="1"] .mz-coger').click();
        await cabe();
        await page.keyboard.press('Escape');
        await marco.locator('.mz-completar').click();
        await boton(marco, t['m.empezar']).click();
        await marco.locator('.mz-partida').waitFor();
        await cabe();
        await acabar(marco, ultima());
        await cabe();
        await marco.locator('.mq-nivel').first().click();
        await cabe();
      });
    }
  }
});
