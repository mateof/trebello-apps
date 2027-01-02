import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadRules } from '../tests/harness/rules.mjs';
import { botsLibrary } from './bots.mjs';
import { agregar, esquemasReales, listar, revisar } from './juegos-contrato.mjs';
import { Rival } from './juegos-rivales.mjs';
import { PERSONAJES, Salas } from './juegos-salas.mjs';
import { appIds, loadApp, modulePath, moduleSource, translate } from './source.mjs';

const AQUI = join(dirname(fileURLToPath(import.meta.url)), 'juegos-banco');
const NOMBRES = ['Sabela Rey', 'Lola Ferreiro', 'Xurxo', 'Ana Belén', 'Iago Souto', 'Carmen', 'Uxía Vidal', 'Breixo', 'Marta Lois', 'Antón', 'Noa Pardo', 'Brais'];
const NIVELES = ['easy', 'normal', 'hard', 'expert'];
const MAQUINAS = { id: 'maquinas', name: 'maquinas', file: 'shared:juegos/maquinas.js' };
const MIRONES = ['Noa Prieto', 'Antía', 'Roi Lema', 'Sira'];
const DEMO = 'demo';
const RESULTADOS = 'resultados';
const ORDENES = new Set(['act', 'ready', 'sit', 'configure', 'bot', 'fill', 'start', 'kick', 'swap', 'rematch', 'react', 'say']);

export function conJuegos() {
  return [DEMO, ...appIds().filter((id) => loadApp(id).definition.rooms?.games)];
}

function conRivalesDePrueba(definicion, niveles) {
  const antesDeMesa = (modulos = []) => (modulos.includes(MAQUINAS.id) || !modulos.includes('mesa') ? modulos : modulos.toSpliced(modulos.indexOf('mesa'), 0, MAQUINAS.id));
  return {
    ...definicion,
    code: definicion.code.some((modulo) => modulo.id === MAQUINAS.id) ? definicion.code : [...definicion.code, MAQUINAS],
    views: definicion.views.map((vista) => ({ ...vista, include: antesDeMesa(vista.include) })),
    rooms: { ...definicion.rooms, games: definicion.rooms.games.map((juego) => ({ ...juego, bots: juego.bots ?? { levels: niveles } })) },
  };
}

const nivelesDePrueba = (maquinas) => (maquinas === '1' ? NIVELES : NIVELES.filter((nivel) => maquinas?.split(',').includes(nivel)));

export function cargar(id, idioma = 'es', niveles = []) {
  const entrada = id === DEMO ? loadApp(DEMO, 'shared/juegos') : loadApp(id);
  const traducida = translate(entrada.definition, entrada.i18n[idioma].t ?? {}, id);
  const definicion = niveles.length ? conRivalesDePrueba(traducida, niveles) : traducida;
  const modulos = new Map(definicion.code.map((modulo) => [modulo.id, modulo]));
  const reglas = {};
  for (const juego of definicion.rooms.games) {
    const rutas = [...(juego.include ?? []), juego.module].map((modulo) => modulePath(entrada, modulos.get(modulo).file, idioma));
    if (rutas.every(existsSync)) Object.assign(reglas, loadRules(rutas));
  }
  const fuentes = (ids) => ids.map((modulo) => moduleSource(entrada, modulos.get(modulo), idioma));
  const conRival = definicion.rooms.games.filter((juego) => juego.bots?.module);
  const rivales = Object.fromEntries(conRival.map((juego) => [juego.id, { reglas: fuentes([...(juego.include ?? []), juego.module]), modulos: fuentes([...(juego.bots.include ?? []), juego.bots.module]) }]));
  const codigoDe = (vista) => [...(vista.include ?? []), vista.module].map((modulo) => moduleSource(entrada, modulos.get(modulo), idioma)).join('\n;\n');
  return { definicion, reglas, rivales, codigoDe, nombre: entrada.i18n[idioma].name, vistas: definicion.views.filter((vista) => vista.type === 'custom') };
}

const CARA_SENCILLA = [['circle', { cx: '32', cy: '34', r: '20', fill: '#f4a259' }], ['path', { d: 'M24 32v3M40 32v3M25 43Q32 48 39 43' }]];

async function personajesReales(carpeta = process.env.TREBELLO_DIR) {
  const fichero = carpeta && join(carpeta, 'web', 'src', 'apps', 'avatars', 'shapes.ts');
  return fichero && existsSync(fichero) ? (await import(pathToFileURL(fichero).href)).avatarShape : () => CARA_SENCILLA;
}

const clavePersona = (nombre) => (nombre === NOMBRES[0] ? 'owner' : `participant:${NOMBRES.indexOf(nombre)}`);

function historial(juegos) {
  const filas = [];
  const pesos = [5, 4, 3, 2];
  for (let i = 0; i < 26; i += 1) {
    const juego = juegos[(i * 5) % juegos.length].id;
    const cuantos = 2 + (i % 3 === 0 ? 2 : 0);
    const gente = NOMBRES.slice(0, 5).map((nombre, j) => ({ nombre, orden: ((i * 7 + j * 11) % 13) / (pesos[j] ?? 1) })).sort((a, b) => a.orden - b.orden).slice(0, cuantos);
    gente.forEach(({ nombre }, puesto) => filas.push({ juego, persona: clavePersona(nombre), nombre, ganada: puesto === 0, empate: false, puntos: 100 - puesto * 23, jugadores: cuantos, fecha: Date.now() - (i * 7 + 1) * 3600000, sala: `h${i}` }));
  }
  return filas;
}

export class Banco {
  constructor(opciones = {}) {
    this.opciones = { app: DEMO, idioma: 'es', ritmo: 900, fase: 'salon', ...opciones };
    this.canales = new Set();
    this.esperas = new Set();
    this.rechazos = [];
    this.reales = null;
    this.registros = {};
    this.preparar();
  }

  preparar() {
    this.olvidar();
    this.averia = this.opciones.fallo ?? null;
    this.salas?.cerrar();
    const { app, idioma, vista, semilla, ritmo, invitado, vacio, maquinas } = this.opciones;
    this.app = cargar(app, idioma, nivelesDePrueba(maquinas));
    this.rivales = new Map();
    this.vista = this.app.vistas.find((una) => una.id === vista) ?? this.app.vistas[0];
    this.juegos = this.app.definicion.rooms.games.filter((juego) => this.app.reglas[juego.id]);
    this.catalogo = [...this.juegos];
    const laminas = /portadas-(baraja|tablero)/.exec((this.vista.include ?? []).join(' '))?.[1];
    if (app === DEMO && laminas) {
      const ids = laminas === 'baraja' ? ['brisca', 'tute', 'mus', 'escoba', 'chinchon', 'cinquillo', 'sieteymedia', 'pocha', 'subastado'] : ['ajedrez', 'damas', 'flota', 'cuatro', 'reversi', 'parchis', 'oca', 'domino', 'backgammon', 'molino'];
      const nombres = { ajedrez: 'Ajedrez', flota: 'Hundir la flota', cuatro: 'Cuatro en raya', parchis: 'Parchís', chinchon: 'Chinchón', sieteymedia: 'Siete y media', domino: 'Dominó' };
      const propio = laminas === 'baraja' ? 'cartaalta' : 'saltarana';
      this.catalogo = [...this.juegos.filter((juego) => juego.id === propio), ...ids.map((id) => ({ id, name: nombres[id] ?? id[0].toUpperCase() + id.slice(1), description: 'Solo portada: sus reglas llegan con la app.', minPlayers: 2, maxPlayers: laminas === 'baraja' ? 4 : 2, turnSeconds: [0, 30, 60], spectators: true }))];
    }
    this.resultados = vacio ? [] : historial(this.catalogo);
    this.salas = new Salas({ juegos: this.juegos, reglas: this.app.reglas, semilla: semilla ? Number(semilla) : undefined, ritmoBots: Number(ritmo), pensar: (sala, asiento) => this.pensar(sala, asiento), reaccionar: (sala, asiento) => this.reaccionar(sala, asiento), avisar: (quien, aviso) => this.avisar(quien, aviso), alTerminar: (sala) => this.guardar(sala) });
    NOMBRES.forEach((name, i) => this.salas.persona(`p${i + 1}`, { name, guest: Boolean(invitado) && (i > 0 || invitado === 'todos'), bot: false }));
    const mirar = this.opciones.mirar === '1' ? 'p1' : this.opciones.mirar;
    if (mirar) this.salas.persona(mirar, { play: false });
    this.codigo = null;
    if (this.opciones.fase !== 'salon') this.abrirMesa();
    else if (!vacio) this.poblar();
  }

  rivalDe(sala) {
    const codigo = this.app.rivales[sala.game];
    if (!codigo || !this.biblioteca) return null;
    if (!this.rivales.has(sala.game)) this.rivales.set(sala.game, new Rival({ juego: sala.game, biblioteca: this.biblioteca, semilla: Number(this.opciones.semilla) || 1, ...codigo }));
    return this.rivales.get(sala.game);
  }

  pensar(sala, asiento) {
    return this.rivalDe(sala)?.jugar(sala, asiento) ?? null;
  }

  reaccionar(sala, asiento) {
    return this.rivalDe(sala)?.reaccionar(sala, asiento) ?? null;
  }

  olvidar() {
    for (const espera of this.esperas) clearTimeout(espera);
    this.esperas.clear();
  }

  abrirMesa() {
    const juego = this.juegos.find((uno) => uno.id === this.opciones.juego) ?? this.catalogo.find((uno) => this.app.reglas[uno.id]);
    const asientos = Number(this.opciones.asientos) || juego.players?.[0] || juego.minPlayers;
    const paneles = Number(this.opciones.paneles) || 1;
    const sala = this.salas.crear('p1', { game: juego.id, seats: asientos, visibility: 'public', options: JSON.parse(this.opciones.opciones ?? '{}'), turnSeconds: this.opciones.tiempo === undefined ? undefined : Number(this.opciones.tiempo) });
    this.codigo = sala.code;
    const llegan = this.opciones.fase === 'espera' && !this.opciones.llena ? Math.max(1, asientos - 1) : asientos;
    for (let i = 2; i <= llegan; i += 1) {
      if (i > paneles) this.salas.persona(`p${i}`, { bot: true });
      this.salas.unirse(`p${i}`, { id: sala.id });
      this.salas.listo(sala, `p${i}`, true);
    }
    if (this.opciones.fase === 'partida') this.salas.empezar(sala);
    MIRONES.slice(0, Number(this.opciones.mirones) || 0).forEach((name, i) => {
      this.salas.persona(`m${i + 1}`, { name, guest: i % 2 === 1 });
      this.salas.unirse(`m${i + 1}`, { id: sala.id }, { spectate: true });
    });
  }

  poblar() {
    for (const quien of ['p4', 'p5', 'p6']) this.salas.persona(quien, { bot: true });
    const juego = this.catalogo.find((uno) => this.app.reglas[uno.id]);
    if (juego.maxPlayers < 3) {
      this.salas.crear('p4', { game: juego.id, visibility: 'public' });
      return;
    }
    const abierta = this.salas.crear('p4', { game: juego.id, seats: 4, visibility: 'public' });
    this.salas.unirse('p5', { id: abierta.id });
    this.salas.crear('p6', { game: juego.id, seats: Math.max(2, juego.minPlayers), visibility: 'public' });
  }

  guardar(sala) {
    if (sala.seats.some((asiento) => !asiento.persona || this.salas.personas.get(asiento.persona).guest)) return;
    const nuevas = sala.seats.map((asiento, i) => {
      const persona = this.salas.personas.get(asiento.persona);
      return { juego: sala.game, persona: clavePersona(persona.name), nombre: persona.name, ganada: !sala.result.draw && sala.result.winners.includes(i), empate: sala.result.draw, puntos: sala.result.scores?.[i] ?? 0, jugadores: sala.seats.length, fecha: sala.finishedAt, sala: sala.id };
    });
    this.esperas.add(
      setTimeout(() => {
        this.resultados.push(...nuevas);
        this.avisar(null, { tipo: 'change' });
      }, Number(this.opciones.retraso ?? 3000)),
    );
  }

  filasDe(coleccion) {
    return coleccion === RESULTADOS ? this.resultados : (this.registros[coleccion] ?? []);
  }

  avisar(quien, aviso) {
    if (this.reales) this.comprobarAviso(aviso);
    for (const { persona, canal } of this.canales) if (quien === null || persona === quien) canal.write(`data: ${JSON.stringify(aviso)}\n\n`);
  }

  rechazar(motivo) {
    this.rechazos.push(motivo);
    throw Object.assign(new Error(motivo.detail), motivo);
  }

  comprobar(esquema, valor, que) {
    const visto = this.reales?.[esquema].safeParse(valor);
    if (visto && !visto.success) this.rechazos.push({ code: 'internal', detail: `${que}: ${visto.error.message.slice(0, 300)}` });
  }

  comprobarAviso({ tipo, sala: room, foto: snapshot, eventos: events, mensaje: message, motivo: reason }) {
    if (tipo === 'update') this.comprobar('roomNewsSchema', { kind: 'update', room, snapshot, events }, 'aviso');
    if (tipo === 'message') this.comprobar('roomNewsSchema', { kind: 'message', room, message }, 'aviso');
    if (tipo === 'closed') this.comprobar('roomNewsSchema', { kind: 'closed', room, reason }, 'aviso');
  }

  comprobarSalida(op, valor) {
    if (['create', 'quick', 'join', 'open'].includes(op)) this.comprobar('roomStateSchema', { snapshot: valor, events: [] }, op);
    if (op === 'list') this.comprobar('roomListSchema', { items: valor }, op);
    if (op === 'can') this.comprobar('roomCanSchema', valor, op);
    if (op === 'avatars') this.comprobar('roomAvatarsSchema', { avatars: valor }, op);
    if (op === 'games') this.comprobar('roomInfoSchema', { games: valor, can: { play: true, watch: true, guest: false, name: null, avatar: null } }, op);
    if (op === 'records.list') this.comprobar('recordPageSchema', valor, op);
    if (op === 'records.aggregate') this.comprobar('aggregateResultSchema', valor, op);
  }

  llamar(quien, op, args) {
    const { salas } = this;
    const deSala = (hacer) => {
      const sala = salas.exigirMiembro(salas.buscar({ id: args.id }, quien), quien);
      hacer(sala);
      return null;
    };
    const persona = salas.personas.get(quien);
    const llamarse = (name) => name && persona.guest && salas.persona(quien, { name });
    const ops = {
      games: () => this.catalogo.map(({ id, name, description = null, icon = null, minPlayers, maxPlayers, players, turnSeconds = [0], spectators = false, bots }) => ({ id, name, description, icon, minPlayers, maxPlayers, players: players ?? Array.from({ length: maxPlayers - minPlayers + 1 }, (_nada, i) => minPlayers + i), turnSeconds, spectators, botLevels: bots?.levels ?? [], botSeats: bots ? (bots.seats ?? (players ?? []).find((n) => n > 1) ?? Math.max(2, minPlayers)) : null })),
      can: () => ({ play: persona.play, watch: persona.watch, guest: persona.guest, name: persona.guest ? null : persona.name, avatar: persona.avatar }),
      list: () => salas.lista(quien, args),
      create: () => (llamarse(args.name), salas.foto(salas.crear(quien, args), quien)),
      quick: () => (llamarse(args.name), salas.foto(salas.rapida(quien, args), quien)),
      join: () => (llamarse(args.opciones?.name), salas.foto(salas.unirse(quien, args.donde, args.opciones), quien)),
      open: () => salas.foto(salas.exigirMiembro(salas.buscar({ id: args.id }, quien), quien), quien),
      invite: () => null,
      avatars: () => Object.fromEntries(args.personas.filter((clave) => !this.opciones.soloyo || clave === clavePersona(persona.name)).map((clave) => [clave, [...salas.personas.values()].find(({ name }) => clavePersona(name) === clave)?.avatar ?? PERSONAJES[0]])),
      chooseAvatar: () => {
        const avatar = args.avatar === undefined ? PERSONAJES[(PERSONAJES.indexOf(persona.avatar) + 1) % PERSONAJES.length] : args.avatar;
        if (avatar) salas.elegirPersonaje(quien, avatar);
        return avatar;
      },
      avatarShape: () => this.personaje(args.avatar),
      act: () => deSala((sala) => salas.actuar(sala, quien, args.valor)),
      ready: () => deSala((sala) => salas.listo(sala, quien, args.valor)),
      sit: () => deSala((sala) => {
        salas.sentar(sala, quien, args.valor);
        salas.difundir(sala);
        salas.arrancarSola(sala);
      }),
      configure: () => deSala((sala) => salas.configurar(sala, quien, args.valor)),
      bot: () => deSala((sala) => salas.maquina(sala, quien, args.valor)),
      fill: () => deSala((sala) => salas.completar(sala, quien, args.valor)),
      start: () => deSala((sala) => {
        if (salas.asientoDe(sala, quien) !== sala.host) throw Object.assign(new Error('not_host'), { code: 'not_host' });
        salas.empezar(sala);
      }),
      kick: () => deSala((sala) => salas.echar(sala, quien, args.valor)),
      swap: () => deSala((sala) => salas.cambiarSillas(sala, quien, ...args.valor)),
      rematch: () => deSala((sala) => salas.revancha(sala, quien)),
      react: () => deSala((sala) => salas.mensaje(sala, quien, 'reaction', args.valor)),
      say: () => deSala((sala) => salas.mensaje(sala, quien, 'text', args.valor)),
      leave: () => deSala((sala) => salas.salir(sala, quien)),
      'records.list': () => ({ items: listar(this.filasDe(args.coleccion), args.consulta).map((data, i) => ({ id: `r${i}`, version: 1, createdAt: data.fecha ?? 0, updatedAt: data.fecha ?? 0, createdBy: null, data })), cursor: null, total: null }),
      'records.aggregate': () => agregar(this.filasDe(args.coleccion), args.consulta),
    };
    if (!ops[op]) throw Object.assign(new Error('invalid_message'), { code: 'invalid_message' });
    const motivo = revisar(op, args, { reales: this.reales, colecciones: this.app.definicion.collections });
    if (motivo) this.rechazar(motivo);
    if (this.averia && ORDENES.has(op)) {
      const code = this.averia;
      this.averia = null;
      throw Object.assign(new Error(code), { code });
    }
    if (this.corte?.has(op)) throw Object.assign(new Error('network_error'), { code: 'network_error' });
    const valor = ops[op]();
    if (this.reales) this.comprobarSalida(op, valor);
    return valor;
  }

  pagina(idioma) {
    const seguro = (valor) => JSON.stringify(valor).replaceAll('</', '<\\/');
    const codigo = this.app.codigoDe(this.vista).replaceAll('</script', '<\\/script');
    return `<!doctype html><html lang="${idioma}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script>window.BANCO=${seguro({ vista: this.vista.id, idioma, nombre: this.app.nombre })};</script></head><body><div id="app"></div><script>${readFileSync(join(AQUI, 'jugador.js'), 'utf8')}</script><script>(async () => {\n${codigo}\n})();</script></body></html>`;
  }

  atender(peticion, respuesta) {
    const url = new URL(peticion.url, 'http://banco.local');
    const enviar = (cuerpo, tipo = 'application/json', estado = 200) => {
      respuesta.writeHead(estado, { 'Content-Type': `${tipo}; charset=utf-8`, 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' });
      respuesta.end(typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo));
    };
    const quien = url.searchParams.get('persona');
    try {
      if (url.pathname === '/') return enviar(readFileSync(join(AQUI, 'index.html'), 'utf8'), 'text/html');
      if (url.pathname === '/info') {
        this.opciones = { app: DEMO, idioma: 'es', ritmo: 900, fase: 'salon', ...Object.fromEntries([...url.searchParams].filter(([, valor]) => valor !== '')) };
        this.preparar();
        return enviar({ apps: conJuegos(), vistas: this.app.vistas.map((vista) => vista.id), juegos: this.juegos.map((juego) => juego.id), codigo: this.codigo, valores: { app: this.opciones.app, vista: this.vista.id } });
      }
      if (url.pathname === '/preparar') return enviar({ codigo: this.codigo });
      if (url.pathname === '/jugador') return enviar(this.pagina(this.opciones.idioma), 'text/html');
      if (url.pathname === '/eventos') {
        respuesta.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' });
        respuesta.write(':\n\n');
        const abierto = { persona: quien, canal: respuesta };
        this.canales.add(abierto);
        peticion.on('close', () => this.canales.delete(abierto));
        return undefined;
      }
      if (url.pathname === '/api') {
        let cuerpo = '';
        peticion.on('data', (trozo) => (cuerpo += trozo));
        peticion.on('end', () => {
          try {
            const { op, args } = JSON.parse(cuerpo);
            enviar({ valor: this.llamar(quien, op, args) });
          } catch (fallo) {
            if (!fallo.code) console.error(fallo);
            enviar({ code: fallo.code ?? 'internal', detail: fallo.detail }, 'application/json', 400);
          }
        });
        return undefined;
      }
      return enviar({ code: 'not_found' }, 'application/json', 404);
    } catch (fallo) {
      console.error(fallo);
      return enviar(`<pre>${String(fallo.stack).replaceAll('<', '&lt;')}</pre>`, 'text/html', 500);
    }
  }

  async escuchar(puerto = 0) {
    this.reales = await esquemasReales();
    this.biblioteca = botsLibrary();
    this.personaje = await personajesReales();
    this.servidor = createServer((peticion, respuesta) => this.atender(peticion, respuesta));
    return new Promise((listo) => this.servidor.listen(puerto, '127.0.0.1', () => listo(this.servidor.address().port)));
  }

  async cerrar() {
    this.olvidar();
    this.salas.cerrar();
    this.servidor?.closeAllConnections();
    await new Promise((listo) => this.servidor.close(listo));
    if (this.rechazos.length) throw new Error(`Trebello no admite estas llamadas:\n${this.rechazos.map(({ detail }) => detail).join('\n')}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const puerto = Number(args[args.indexOf('--puerto') + 1]) || 4173;
  const app = args.includes('--app') ? args[args.indexOf('--app') + 1] : DEMO;
  const abierto = await new Banco({ app }).escuchar(args.includes('--puerto') ? puerto : 4173);
  console.log(`Banco de juegos en http://localhost:${abierto}/?app=${app}`);
}
