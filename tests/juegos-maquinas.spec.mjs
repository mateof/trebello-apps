import { expect, test } from '@playwright/test';
import { cargar } from '../tools/juegos-banco.mjs';
import { Rival } from '../tools/juegos-rivales.mjs';
import { Salas } from '../tools/juegos-salas.mjs';

const pausa = (ms) => new Promise((listo) => setTimeout(listo, ms));

test.describe('simulated rooms with machines', () => {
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
