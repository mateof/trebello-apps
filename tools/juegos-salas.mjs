import { createHash } from 'node:crypto';
import { randomFrom, Table } from '../tests/harness/rules.mjs';

const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const iniciales = (nombre) => nombre.split(/\s+/).slice(0, 2).map((parte) => parte[0]).join('').toUpperCase();
const error = (code, detail) => Object.assign(new Error(code), { code, ...(detail ? { detail } : {}) });

const TOPE = 2 ** 31 - 1;
const acotar = (ms) => Math.min(TOPE, Math.max(0, Number(ms) || 0));
const PALABRAS_SUELTAS = ['mesa', 'luna', 'verde', 'tren', 'queso', 'lluvia', 'campana', 'zapato', 'sopa', 'nube', 'martillo', 'isla', 'reloj', 'limón', 'puente', 'gato'];
export const PERSONAJES = ['fox', 'cat+glasses', 'owl', 'panda+scarf', 'frog', 'astronaut', 'penguin+tophat', 'dragon', 'avocado', 'octopus', 'wizard', 'rabbit+bow', 'ghost', 'cactus', 'lion+crown', 'donut'];
const PIEZAS = ['q', 'r', 'b', 'n'];
const NOMBRES_MAQUINA = ['Bip', 'Clac', 'Zum', 'Tac', 'Pling', 'Chas', 'Runrún', 'Tilín', 'Plof', 'Cric', 'Zas', 'Boing', 'Toc'];
const RITMOS = { calm: 2, normal: 1, fast: 0.4 };
const REACCION = { preguntadas: 2, desde: 1500, hasta: 4000, personas: 2000, ritmoReal: 900 };
const CON_MAQUINAS = { app: 20, reserva: 5, persona: 3, enlace: 6 };
const plano = (nombre) => nombre.normalize('NFKC').toLowerCase().replace(/\s/gu, '');
const mismoNombre = (a, b) => plano(a) === plano(b);
const esMaquina = (asiento) => Boolean(asiento?.maquina);
const paraAsiento = (eventos, asiento) => eventos.filter((evento) => !evento.to || (asiento !== null && evento.to.includes(asiento))).map(({ to: _para, ...evento }) => evento);
const conMaquinas = (sala) => sala.seats.some(esMaquina);

function deJugada(jugada) {
  if (jugada.path && jugada.piece === undefined) return { type: 'move', path: jugada.path };
  if (jugada.flips) return { type: 'place', at: jugada.at };
  if (jugada.piece !== undefined) return { type: 'move', piece: jugada.piece, value: jugada.value };
  if (jugada.die !== undefined) return { type: 'move', from: jugada.from, die: jugada.die };
  return { type: 'move', from: jugada.from, to: jugada.to, ...(jugada.promotion && { promotion: PIEZAS[0] }) };
}

function deLista(opcion, vista, azar) {
  if (opcion.write) return { type: opcion.type, [opcion.write]: azar.pick(PALABRAS_SUELTAS) };
  if (opcion.choose) return { type: opcion.type, cards: azar.shuffle(vista.hand).slice(0, 1 + azar.int(opcion.choose.max)) };
  return opcion.amount?.min === undefined ? opcion : { type: opcion.type, amount: opcion.amount.min };
}

export function jugadaLegal(vista, azar) {
  const { legal } = vista ?? {};
  if (!legal) return null;
  if (Array.isArray(legal)) {
    const cierra = legal.find((opcion) => opcion.type === 'close');
    const sueltas = legal.filter((opcion) => opcion.type === 'discard' && vista.plan?.loose.includes(opcion.card));
    const elegida = cierra ?? azar.pick(sueltas.length ? sueltas : legal);
    return elegida ? deLista(elegida, vista, azar) : null;
  }
  if (legal.moves?.length) return deJugada(azar.pick(legal.moves));
  if (legal.cols) return { type: 'drop', col: azar.pick(legal.cols) };
  if (Array.isArray(legal.place)) return { type: 'place', at: azar.pick(legal.place) };
  if (legal.remove) return { type: 'remove', at: azar.pick(legal.remove) };
  if (legal.place) {
    const depie = azar.int(2) === 0;
    return { type: 'place', ships: vista.fleet.map((_largo, i) => ({ cell: depie ? (i % 5) * 2 + (i < 5 ? 0 : 60) : (i % 5) * 20 + (i < 5 ? 0 : 6), dir: depie ? 'v' : 'h' })) };
  }
  if (legal.cells) return { type: 'fire', cells: azar.shuffle(legal.cells).slice(0, legal.shots) };
  if (legal.take) return { type: 'take' };
  if (legal.roll) return { type: 'roll' };
  if (legal.continue) return { type: 'continue' };
  if (legal.draw) return { type: 'draw' };
  if (!legal.plays?.length) return null;
  const ficha = azar.pick(legal.plays);
  return { type: 'play', tile: ficha.tile, side: ficha.sides[0] };
}

const claveMiron = (sala, quien) => createHash('sha256').update(`${sala.id}|${quien}`).digest('base64url').slice(0, 10);

export class Salas {
  constructor({ juegos, reglas, avisar = () => {}, alTerminar = () => {}, semilla, ritmoBots = REACCION.ritmoReal, pensar = () => null, reaccionar = () => null }) {
    this.codigos = 0;
    Object.assign(this, { juegos, reglas, avisar, alTerminar, semilla, ritmoBots, pensar, reaccionar, salas: new Map(), personas: new Map(), cerradas: [], serie: 0 });
  }

  persona(id, datos = {}) {
    if (!this.personas.has(id)) this.personas.set(id, { id, name: id, guest: false, avatar: PERSONAJES[this.personas.size % PERSONAJES.length], bot: false, connected: true, play: true, watch: true });
    return Object.assign(this.personas.get(id), datos);
  }

  elegirPersonaje(quien, avatar) {
    this.persona(quien, { avatar });
    for (const sala of this.salas.values()) if (this.esMiembro(sala, quien)) this.difundir(sala);
  }

  buscar({ id, code }, quien) {
    const sala = id ? this.salas.get(id) : [...this.salas.values()].find((una) => una.code === code);
    if (!sala) throw error(this.cerradas.some((una) => (una.id === id || (code && una.code === code)) && una.gente.includes(quien)) ? 'room_closed' : 'room_not_found');
    return sala;
  }

  mira(sala, quien) {
    return sala.spectators.has(quien);
  }

  esMiembro(sala, quien) {
    const asiento = this.asientoDe(sala, quien);
    return this.mira(sala, quien) || (asiento !== null && !sala.seats[asiento].left);
  }

  admiteMirones(sala) {
    return this.juegos.find((uno) => uno.id === sala.game)?.spectators === true;
  }

  exigirMiembro(sala, quien) {
    if (!this.esMiembro(sala, quien)) throw error(sala.visibility === 'private' ? 'room_not_found' : 'not_member');
    return sala;
  }

  exigirJugar(quien) {
    if (!this.personas.get(quien).play) throw error('forbidden');
  }

  quienEs(asiento) {
    return asiento.maquina ? { name: asiento.maquina.name, guest: false, avatar: null, connected: true } : this.personas.get(asiento.persona);
  }

  nivelDe(game, level) {
    if (!this.juegos.find((uno) => uno.id === game).bots?.levels.includes(level)) throw error('invalid_options', 'level');
    return level;
  }

  nombreLibre(sala) {
    return NOMBRES_MAQUINA.find((name) => !sala.seats.some((asiento) => asiento && mismoNombre(this.quienEs(asiento).name, name))) ?? NOMBRES_MAQUINA[0];
  }

  ultimaMaquina(sala) {
    return sala.seats.reduce((ultima, asiento, i) => (esMaquina(asiento) && (ultima < 0 || asiento.maquina.orden > sala.seats[ultima].maquina.orden) ? i : ultima), -1);
  }

  huecoPara(sala) {
    const libre = sala.seats.indexOf(null);
    return libre < 0 ? this.ultimaMaquina(sala) : libre;
  }

  sentarMaquina(sala, asiento, level, name, ademas = []) {
    this.nivelDe(sala.game, level);
    const otros = [...ademas, ...sala.seats.flatMap((uno, i) => (uno && i !== asiento ? [this.quienEs(uno).name] : []))];
    if (name && otros.some((otro) => mismoNombre(otro, name))) throw error('name_taken');
    const antes = sala.seats[asiento];
    const ultima = this.ultimaMaquina(sala);
    const maquina = antes ? { ...antes.maquina, level, name: name ?? antes.maquina.name } : { level, name: name ?? this.nombreLibre(sala), orden: ultima < 0 ? 1 : sala.seats[ultima].maquina.orden + 1 };
    sala.seats[asiento] = { persona: null, maquina, ready: true, left: false };
  }

  renombrarMaquinas(sala) {
    const personas = sala.seats.filter((asiento) => asiento?.persona).map((asiento) => this.quienEs(asiento).name);
    for (const asiento of sala.seats) if (esMaquina(asiento) && personas.some((name) => mismoNombre(name, asiento.maquina.name))) asiento.maquina.name = this.nombreLibre(sala);
  }

  exigirCupo(sala, quien) {
    if (!conMaquinas(sala)) return;
    const { guest } = this.personas.get(quien);
    const jugando = [...this.salas.values()].filter((una) => una !== sala && una.status === 'playing' && conMaquinas(una));
    const delEnlace = jugando.filter((una) => this.personas.get(una.seats[una.host]?.persona)?.guest);
    const suyas = jugando.filter((una) => this.asientoDe(una, quien) !== null);
    if (jugando.length >= CON_MAQUINAS.app - (guest ? CON_MAQUINAS.reserva : 0) || suyas.length >= CON_MAQUINAS.persona || (guest && delEnlace.length >= CON_MAQUINAS.enlace)) throw error('too_many_bot_games');
  }

  crear(quien, { game, seats, options, turnSeconds, visibility = 'private', bots = [], pace = 'normal', start = false }) {
    this.exigirJugar(quien);
    const juego = this.juegos.find((uno) => uno.id === game);
    if (!juego || !this.reglas[game]) throw error('game_not_found');
    const total = seats ?? juego.players?.[0] ?? juego.minPlayers;
    if (juego.players?.length ? !juego.players.includes(total) : total < juego.minPlayers || total > juego.maxPlayers) throw error('invalid_options', 'seats');
    if (turnSeconds !== undefined && !(juego.turnSeconds ?? [0]).includes(turnSeconds)) throw error('invalid_options', 'turn_seconds');
    this.serie += 1;
    const sala = {
      id: `sala${this.serie}`,
      game,
      code: this.codigoNuevo(),
      status: 'lobby',
      visibility,
      host: 0,
      options: this.normalizar(game, options, total),
      turnSeconds: turnSeconds ?? juego.turnSeconds?.[0] ?? 0,
      pace,
      seats: Array(total).fill(null),
      spectators: new Set(),
      seq: 0,
      rematch: [],
      createdAt: Date.now(),
      startedAt: null,
      finishedAt: null,
      deadline: null,
    };
    for (const { seat, level, name } of bots) {
      if (seat >= total || sala.seats[seat]) throw error('invalid_options', 'seat');
      this.sentarMaquina(sala, seat, level, name, [this.personas.get(quien).name]);
    }
    sala.host = sala.seats.indexOf(null);
    if (sala.host < 0) throw error('invalid_options', 'seat');
    this.sentar(sala, quien, sala.host);
    if (start && sala.seats.includes(null)) throw error('not_enough_players');
    if (start) this.exigirCupo(sala, quien);
    this.salas.set(sala.id, sala);
    if (start) this.empezar(sala);
    else this.difundir(sala);
    return sala;
  }

  codigoNuevo() {
    this.codigos += 1;
    return Array.from({ length: 6 }, (_nada, i) => LETRAS[(this.codigos * 7919 * (i + 3) + i * 31 + 11) % LETRAS.length]).join('');
  }

  normalizar(game, options, seats) {
    return this.reglas[game].options?.(JSON.parse(JSON.stringify(options ?? {})), { seats }) ?? options ?? {};
  }

  asientoDe(sala, quien) {
    const indice = sala.seats.findIndex((asiento) => asiento?.persona === quien);
    return indice < 0 ? null : indice;
  }

  sentar(sala, quien, asiento) {
    const actual = this.asientoDe(sala, quien);
    if (actual === asiento) return;
    if (sala.seats[asiento] && !(actual === null && esMaquina(sala.seats[asiento]) && !sala.seats.includes(null))) throw error('room_full');
    if (actual !== null) sala.seats[actual] = null;
    sala.spectators.delete(quien);
    sala.seats[asiento] = { persona: quien, ready: false, left: false };
    this.renombrarMaquinas(sala);
    if (actual !== null && sala.host === actual) sala.host = asiento;
  }

  rapida(quien, { game, seats }) {
    this.exigirJugar(quien);
    const libre = [...this.salas.values()].find((sala) => sala.game === game && sala.status === 'lobby' && sala.visibility === 'public' && this.huecoPara(sala) >= 0 && (!seats || sala.seats.length === seats));
    if (!libre) return Object.assign(this.crear(quien, { game, seats, visibility: 'public' }), { rapida: true });
    return this.unirse(quien, { id: libre.id });
  }

  unirse(quien, donde, { spectate = false } = {}) {
    const sala = this.buscar(donde, quien);
    if (donde.id && sala.visibility === 'private' && !this.esMiembro(sala, quien)) throw error('room_not_found');
    if (this.asientoDe(sala, quien) !== null || (spectate && this.mira(sala, quien))) return sala;
    if (sala.echadas?.has(quien)) throw error('forbidden');
    if (spectate ? !this.personas.get(quien).watch || !this.admiteMirones(sala) : !this.personas.get(quien).play) throw error('forbidden');
    const hueco = this.huecoPara(sala);
    if (spectate) sala.spectators.add(quien);
    else if (sala.status !== 'lobby' || hueco < 0) throw error('room_full');
    else this.sentar(sala, quien, hueco);
    this.difundir(sala);
    this.arrancarSola(sala);
    return sala;
  }

  arrancarSola(sala) {
    if (sala.rapida && sala.status === 'lobby' && !sala.seats.includes(null) && !conMaquinas(sala)) this.empezar(sala);
  }

  empezar(sala) {
    if (sala.status === 'playing') throw error('already_started');
    if (sala.seats.includes(null)) throw error('not_enough_players');
    this.exigirCupo(sala, sala.seats[sala.host]?.persona);
    for (const asiento of sala.seats) if (esMaquina(asiento)) Object.assign(asiento.maquina, { oidos: [], memoria: null });
    sala.status = 'playing';
    sala.startedAt = Math.max(Date.now(), (sala.startedAt ?? 0) + 1);
    sala.finishedAt = null;
    sala.rematch = [];
    sala.mesa = new Table(this.reglas[sala.game], { seats: sala.seats.length, options: sala.options, now: sala.startedAt, ...(this.semilla ? { seed: this.semilla } : {}) });
    sala.mesa.players = sala.seats.map((asiento, seat) => ({ seat, name: this.quienEs(asiento).name }));
    this.trasJugada(sala);
  }

  oir(sala) {
    for (const [i, asiento] of sala.seats.entries()) if (esMaquina(asiento)) asiento.maquina.oidos = [...(asiento.maquina.oidos ?? []), ...paraAsiento(sala.mesa.events, i)];
  }

  parar(sala) {
    for (const espera of [sala.reloj, sala.bot, ...(sala.reacciones ?? [])]) clearTimeout(espera);
    sala.reacciones = [];
  }

  trasJugada(sala, { turno = null } = {}) {
    this.parar(sala);
    this.oir(sala);
    const fin = sala.mesa.result() ?? sala.forzado ?? null;
    if (fin) {
      Object.assign(sala, { status: 'finished', result: fin, finishedAt: Date.now(), deadline: null });
      this.difundir(sala, sala.mesa.events);
      this.alTerminar(sala, this);
      sala.bot = setTimeout(() => sala.seats.forEach((asiento) => sala.status === 'finished' && this.personas.get(asiento?.persona)?.bot && !asiento.left && this.revancha(sala, asiento.persona)), acotar(this.ritmoBots * 3));
      return;
    }
    const propio = this.reglas[sala.game].timer?.(sala.mesa.state, sala.mesa.context(null));
    const seguido = turno !== null && turno.join() === sala.mesa.turn().join() && sala.deadline !== null;
    const plazo = propio !== undefined ? propio : seguido ? Math.max(0, sala.deadline - Date.now()) : sala.turnSeconds * 1000 || null;
    sala.deadline = plazo === null ? null : Date.now() + plazo;
    this.difundir(sala, sala.mesa.events);
    if (plazo !== null) sala.reloj = setTimeout(() => this.vencer(sala), acotar(plazo + 150));
    const bots = sala.mesa.turn().filter((asiento) => esMaquina(sala.seats[asiento]) || this.personas.get(sala.seats[asiento].persona)?.bot);
    const libres = sala.mesa.outOfTurn().filter((asiento) => !sala.mesa.turn().includes(asiento));
    const escala = this.ritmoBots / REACCION.ritmoReal;
    const minimo = libres.some((asiento) => sala.seats[asiento].persona && !sala.seats[asiento].left) ? REACCION.personas * escala : 0;
    if (bots.length) sala.bot = setTimeout(() => this.jugarBot(sala, bots[0]), acotar(Math.max(minimo, this.ritmoBots * (esMaquina(sala.seats[bots[0]]) ? RITMOS[sala.pace] : 1))));
    this.dejarReaccionar(sala, libres.filter((asiento) => esMaquina(sala.seats[asiento])), escala);
  }

  dejarReaccionar(sala, maquinas, escala) {
    if (!maquinas.length) return;
    this.azar ??= randomFrom(this.semilla ?? this.serie + 1);
    sala.reacciones = this.azar.shuffle(maquinas).slice(0, REACCION.preguntadas).map((asiento) => setTimeout(() => this.reaccionarBot(sala, asiento), acotar((REACCION.desde + this.azar.int(REACCION.hasta - REACCION.desde)) * escala)));
  }

  reaccionarBot(sala, asiento) {
    if (sala.status !== 'playing') return;
    sala.mesa.now = Date.now();
    const accion = this.reaccionar(sala, asiento);
    const turno = sala.mesa.turn();
    if (!accion) return;
    try {
      sala.mesa.act(asiento, accion);
    } catch (fallo) {
      if (!fallo.illegal) throw fallo;
      return;
    }
    this.trasJugada(sala, { turno });
  }

  jugarBot(sala, asiento) {
    if (sala.status !== 'playing' || !sala.mesa.turn().includes(asiento)) return;
    sala.mesa.now = Date.now();
    this.azar ??= randomFrom(this.semilla ?? this.serie + 1);
    const accion = (esMaquina(sala.seats[asiento]) && this.pensar(sala, asiento)) || jugadaLegal(sala.mesa.view(asiento), this.azar);
    try {
      if (accion) sala.mesa.act(asiento, accion);
      else sala.mesa.timeout(asiento);
    } catch (fallo) {
      if (!fallo.illegal) throw fallo;
      sala.mesa.timeout(asiento);
    }
    this.trasJugada(sala);
  }

  vencer(sala) {
    if (sala.status !== 'playing') return;
    sala.mesa.now = Date.now();
    const eventos = [];
    const pendientes = sala.mesa.turn();
    for (const uno of pendientes.length ? pendientes : [null]) {
      if (sala.mesa.result() || (uno !== null && !sala.mesa.turn().includes(uno))) continue;
      sala.mesa.timeout(uno);
      eventos.push(...sala.mesa.events);
    }
    sala.mesa.events = eventos;
    this.trasJugada(sala);
  }

  actuar(sala, quien, accion) {
    const asiento = this.asientoDe(sala, quien);
    if (asiento === null) throw error('not_member');
    if (sala.status !== 'playing') throw error('not_playing');
    sala.mesa.now = Date.now();
    const turno = sala.mesa.turn();
    const enTurno = turno.includes(asiento);
    if (!enTurno && !sala.mesa.outOfTurn().includes(asiento)) throw error('not_your_turn');
    try {
      sala.mesa.act(asiento, accion);
    } catch (fallo) {
      if (fallo.illegal) throw error('illegal_move', fallo.illegal);
      console.error(fallo);
      throw error('rules_error');
    }
    this.trasJugada(sala, { turno: enTurno ? null : turno });
  }

  listo(sala, quien, valor) {
    sala.seats[this.asientoDe(sala, quien)].ready = valor;
    this.difundir(sala);
  }

  configurar(sala, quien, cambios) {
    if (this.asientoDe(sala, quien) !== sala.host) throw error('not_host');
    if (cambios.seats && cambios.seats !== sala.seats.length) {
      if (sala.seats.filter((asiento) => asiento?.persona).length > cambios.seats) throw error('room_full');
      while (sala.seats.filter(Boolean).length > cambios.seats) sala.seats[this.ultimaMaquina(sala)] = null;
      const anfitrion = sala.seats[sala.host];
      const nuevas = Array.from({ length: cambios.seats }, (_nada, i) => sala.seats[i] ?? null);
      for (const asiento of sala.seats.slice(cambios.seats)) if (asiento) nuevas[nuevas.indexOf(null)] = asiento;
      sala.seats = nuevas;
      sala.host = sala.seats.indexOf(anfitrion);
    }
    if (cambios.options) sala.options = this.normalizar(sala.game, cambios.options, sala.seats.length);
    if (cambios.turnSeconds !== undefined) sala.turnSeconds = cambios.turnSeconds;
    if (cambios.visibility) sala.visibility = cambios.visibility;
    if (cambios.pace) sala.pace = cambios.pace;
    const cambiaElJuego = ['options', 'seats', 'turnSeconds'].some((clave) => cambios[clave] !== undefined);
    if (cambiaElJuego) for (const [i, asiento] of sala.seats.entries()) if (asiento?.persona && i !== sala.host) asiento.ready = Boolean(this.personas.get(asiento.persona).bot);
    this.difundir(sala);
  }

  maquina(sala, quien, { seat, level, name }) {
    this.exigirAnfitrion(sala, quien);
    if (sala.status === 'playing') throw error('already_started');
    if (seat >= sala.seats.length) throw error('invalid_options', 'seat');
    const actual = sala.seats[seat];
    if (actual?.persona) throw error('room_full');
    if (sala.status === 'finished' && (!actual || level === null)) throw error('already_started');
    if (level === null && !actual) throw error('empty_seat');
    if (level === null) sala.seats[seat] = null;
    else this.sentarMaquina(sala, seat, level, name);
    this.difundir(sala);
  }

  completar(sala, quien, level) {
    this.exigirAnfitrion(sala, quien);
    if (sala.status !== 'lobby') throw error('already_started');
    this.nivelDe(sala.game, level);
    if (!sala.seats.includes(null)) return;
    while (sala.seats.includes(null)) this.sentarMaquina(sala, sala.seats.indexOf(null), level);
    this.difundir(sala);
  }

  revancha(sala, quien) {
    const asiento = this.asientoDe(sala, quien);
    if (asiento === null) throw error('not_member');
    if (sala.status !== 'finished') throw error('not_finished');
    sala.rematch = [...new Set([...sala.rematch, asiento])];
    if (sala.seats.some((uno, i) => uno.persona && !uno.left && !sala.rematch.includes(i))) return this.difundir(sala);
    sala.forzado = null;
    if (sala.seats.every((uno) => !uno.left)) return this.empezar(sala);
    clearTimeout(sala.bot);
    const anfitrion = sala.seats[sala.host]?.persona;
    sala.seats = sala.seats.map((uno) => (uno.left ? null : { ...uno, ready: esMaquina(uno) || Boolean(this.personas.get(uno.persona).bot) }));
    Object.assign(sala, { status: 'lobby', mesa: null, result: null, rematch: [], deadline: null, startedAt: null, finishedAt: null });
    sala.host = Math.max(this.asientoDe(sala, anfitrion) ?? -1, -1);
    if (sala.host < 0) sala.host = sala.seats.findIndex((uno) => uno?.persona);
    return this.difundir(sala);
  }

  exigirAnfitrion(sala, quien) {
    if (this.asientoDe(sala, quien) === null || this.asientoDe(sala, quien) !== sala.host) throw error('not_host');
  }

  echar(sala, quien, objetivo) {
    this.exigirAnfitrion(sala, quien);
    let echada;
    if (objetivo?.watcher !== undefined) {
      echada = [...sala.spectators].find((uno) => claveMiron(sala, uno) === objetivo.watcher);
      if (!echada) throw error('empty_seat');
      sala.spectators.delete(echada);
    } else {
      if (sala.status !== 'lobby') throw error('already_started');
      if (objetivo === sala.host) throw error('invalid_options', 'seat');
      if (!sala.seats[objetivo]) throw error('empty_seat');
      echada = sala.seats[objetivo].persona;
      sala.seats[objetivo] = null;
      if (!echada) return this.difundir(sala);
    }
    sala.code = this.codigoNuevo();
    sala.echadas = new Set([...(sala.echadas ?? []), echada]);
    this.avisar(echada, { tipo: 'closed', sala: sala.id, motivo: 'kicked' });
    return this.difundir(sala);
  }

  cambiarSillas(sala, quien, a, b) {
    this.exigirAnfitrion(sala, quien);
    if (sala.status !== 'lobby') throw error('already_started');
    if (![a, b].every((i) => Number.isInteger(i) && i >= 0 && i < sala.seats.length)) throw error('invalid_options', 'seat');
    if (a === b || (!sala.seats[a] && !sala.seats[b])) return;
    const anfitrion = sala.seats[sala.host];
    const movida = (asiento) => asiento && Object.assign(asiento, { ready: esMaquina(asiento) });
    [sala.seats[a], sala.seats[b]] = [movida(sala.seats[b]), movida(sala.seats[a])];
    sala.host = sala.seats.indexOf(anfitrion);
    this.difundir(sala);
  }

  salir(sala, quien) {
    sala.spectators.delete(quien);
    const asiento = this.asientoDe(sala, quien);
    if (asiento === null) return this.difundir(sala);
    if (sala.status === 'lobby') {
      sala.seats[asiento] = null;
      const siguiente = sala.seats.findIndex((uno) => uno?.persona);
      if (siguiente < 0) this.salas.delete(sala.id);
      else if (sala.host === asiento) sala.host = siguiente;
      return this.difundir(sala);
    }
    if (conMaquinas(sala) && !sala.seats.some((uno) => uno?.persona && uno.persona !== quien && !uno.left)) return this.clausurar(sala, 'left');
    sala.seats[asiento].left = true;
    if (sala.status !== 'playing') return this.difundir(sala);
    if (!sala.mesa.leave(asiento)) sala.forzado = { winners: sala.seats.flatMap((_uno, i) => (i === asiento ? [] : [i])), draw: false, scores: null, reason: 'left' };
    return this.trasJugada(sala);
  }

  clausurar(sala, motivo = 'closed') {
    this.parar(sala);
    const gente = this.miembros(sala);
    this.salas.delete(sala.id);
    if (motivo === 'closed') this.cerradas.push({ id: sala.id, code: sala.code, gente });
    for (const quien of gente) this.avisar(quien, { tipo: 'closed', sala: sala.id, motivo });
    this.avisar(null, { tipo: 'rooms' });
  }

  miembros(sala) {
    return [...sala.seats.filter((asiento) => asiento?.persona && !asiento.left).map((asiento) => asiento.persona), ...sala.spectators];
  }

  difundir(sala, events = []) {
    sala.seq += 1;
    for (const quien of this.miembros(sala)) {
      const me = this.asientoDe(sala, quien);
      this.avisar(quien, { tipo: 'update', sala: sala.id, foto: this.foto(sala, quien), eventos: paraAsiento(events, me) });
    }
    this.avisar(null, { tipo: 'rooms' });
  }

  mensaje(sala, quien, kind, text) {
    const persona = this.personas.get(quien);
    for (const destino of this.miembros(sala)) this.avisar(destino, { tipo: 'message', sala: sala.id, mensaje: { seat: this.asientoDe(sala, quien), name: persona.name, avatar: persona.avatar, kind, text } });
  }

  asientos(sala) {
    return sala.seats.map((asiento) => {
      if (!asiento) return null;
      const { name, guest, avatar, connected } = this.quienEs(asiento);
      return { name, initials: iniciales(name), guest, avatar, connected, ready: asiento.ready, left: asiento.left, bot: asiento.maquina ? { level: asiento.maquina.level } : null };
    });
  }

  mirones(sala) {
    return [...sala.spectators].map((quien) => {
      const { name, guest, avatar, connected } = this.personas.get(quien);
      return { id: claveMiron(sala, quien), name, initials: iniciales(name), guest, avatar, connected };
    });
  }

  foto(sala, quien) {
    const me = this.asientoDe(sala, quien);
    return JSON.parse(JSON.stringify({ id: sala.id, game: sala.game, code: sala.code, status: sala.status, visibility: sala.visibility, host: sala.host, me, options: sala.options, turnSeconds: sala.turnSeconds, pace: sala.pace, counts: sala.seats.every((asiento) => !asiento || (asiento.persona && !this.personas.get(asiento.persona).guest)), seats: this.asientos(sala), spectators: sala.spectators.size, ...(me !== null && me === sala.host ? { watchers: this.mirones(sala) } : {}), seq: sala.seq, view: sala.mesa?.view(me) ?? null, turn: sala.status === 'playing' ? sala.mesa.turn() : [], deadline: sala.deadline, serverNow: Date.now(), result: sala.status === 'finished' ? sala.result : null, rematch: sala.rematch, createdAt: sala.createdAt, startedAt: sala.startedAt, finishedAt: sala.finishedAt }));
  }

  lista(quien, { game, scope } = {}) {
    return [...this.salas.values()]
      .filter((sala) => !game || sala.game === game)
      .map((sala) => {
        const mine = this.esMiembro(sala, quien);
        const { play, watch } = this.personas.get(quien);
        const libre = !mine && !sala.echadas?.has(quien);
        const canJoin = libre && play && sala.status === 'lobby' && this.huecoPara(sala) >= 0;
        const canWatch = libre && watch && this.admiteMirones(sala) && sala.status !== 'finished' && sala.spectators.size < 50;
        return { id: sala.id, game: sala.game, status: sala.status, visibility: sala.visibility, seats: this.asientos(sala).map((asiento) => asiento && { name: asiento.name, initials: asiento.initials, guest: asiento.guest, avatar: asiento.avatar, bot: asiento.bot }), spectators: sala.spectators.size, options: sala.options, turnSeconds: sala.turnSeconds, createdAt: sala.createdAt, mine, canJoin, canWatch };
      })
      .filter((sala) => {
        if (scope === 'mine') return sala.mine;
        if (scope) return sala.visibility === 'public' && sala.status === (scope === 'playing' ? 'playing' : 'lobby');
        return sala.mine || (sala.visibility === 'public' && sala.status !== 'finished');
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  cerrar() {
    for (const sala of this.salas.values()) this.parar(sala);
    this.salas.clear();
  }
}
