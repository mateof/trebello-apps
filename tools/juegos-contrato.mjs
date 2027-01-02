import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const LIMITES = {
  aggregate: { groupBy: 2, metrics: 6, limit: 200, porDefecto: 100 },
  list: { limit: 500, order: 200, search: 200, cursor: 500, fields: 50 },
  where: { condiciones: 12, ramas: 20, niveles: 3, lista: 100 },
  salas: { asientos: 12, segundos: 7 * 24 * 60 * 60, opciones: 8 * 1024, accion: 8 * 1024, nombre: 40, mensaje: 200, mirones: 50, personajes: 50 },
};

const AGRUPABLES = ['string', 'enum', 'boolean', 'integer', 'number', 'relation', 'datetime'];
const FECHAS = ['day', 'week', 'month', 'year'];
const METRICAS = ['count', 'sum', 'avg', 'min', 'max'];
const REACCIONES = ['like', 'clap', 'laugh', 'wow', 'sad', 'angry', 'heart', 'fire'];
const VISIBILIDADES = ['public', 'private'];
const NIVELES = ['easy', 'normal', 'hard', 'expert'];
const RITMOS = ['calm', 'normal', 'fast'];
const DE_SISTEMA = ['id', 'createdAt', 'updatedAt', 'createdBy'];

const bytes = (valor) => (valor === undefined ? 0 : Buffer.byteLength(JSON.stringify(valor)));
const esObjeto = (valor) => typeof valor === 'object' && valor !== null && !Array.isArray(valor);
const definidos = (valor) => Object.fromEntries(Object.entries(valor).filter(([, dato]) => dato !== undefined));

const cadena = (max, min = 0) => (valor) => typeof valor === 'string' && valor.length >= min && valor.length <= max;
const recortada = (max) => (valor) => typeof valor === 'string' && cadena(max, 1)(valor.trim());
const patron = (expresion) => (valor) => typeof valor === 'string' && expresion.test(valor);
const entero = (min, max) => (valor) => Number.isInteger(valor) && valor >= min && valor <= max;
const uno = (...valores) => (valor) => valores.includes(valor);
const booleano = (valor) => typeof valor === 'boolean';
const nulo = (valor) => valor === null;
const alguna = (...reglas) => (valor) => reglas.some((regla) => regla(valor));
const lista = (regla, max, min = 0) => (valor) => Array.isArray(valor) && valor.length >= min && valor.length <= max && valor.every(regla);
const opcional = (regla) => Object.assign((valor) => valor === undefined || regla(valor), { opcional: true });
const objeto = (campos, ademas = () => true) => (valor) =>
  esObjeto(valor) && Object.keys(valor).every((clave) => Object.hasOwn(campos, clave)) && Object.entries(campos).every(([clave, regla]) => regla(valor[clave])) && ademas(valor);

const escalar = alguna(cadena(500), Number.isFinite, booleano, nulo);
const operadores = objeto({ $eq: opcional(escalar), $ne: opcional(escalar), $gt: opcional(escalar), $gte: opcional(escalar), $lt: opcional(escalar), $lte: opcional(escalar), $in: opcional(lista(escalar, LIMITES.where.lista)), $contains: opcional(cadena(200)), $startsWith: opcional(cadena(200)) });
const niveles = (filtro) => (Array.isArray(filtro?.$or) ? 1 + Math.max(0, ...filtro.$or.map(niveles)) : 0);
const filtro = (valor) =>
  esObjeto(valor) &&
  Object.keys(valor).length <= LIMITES.where.condiciones &&
  niveles(valor) <= LIMITES.where.niveles &&
  Object.entries(valor).every(([clave, dato]) => clave.length <= 64 && (clave === '$or' ? lista((rama) => filtro(rama) && Object.keys(rama).length > 0, LIMITES.where.ramas, 1)(dato) : escalar(dato) || operadores(dato)));

const juego = patron(/^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/);
const sala = patron(/^[A-Za-z0-9_-]{1,64}$/);
const asientos = entero(1, LIMITES.salas.asientos);
const asiento = entero(0, LIMITES.salas.asientos - 1);
const segundos = entero(0, LIMITES.salas.segundos);
const nombre = recortada(LIMITES.salas.nombre);
const opciones = (valor) => esObjeto(valor) && Object.keys(valor).every((clave) => clave.length <= 64) && bytes(valor) <= LIMITES.salas.opciones;
const codigo = (valor) => cadena(20)(valor) && /^[A-HJ-NP-Z2-9]{6}$/.test(valor.toUpperCase().replace(/[\s-]/g, ''));
const mando = (accion, campos = {}, ademas) => objeto({ do: uno(accion), ...campos }, ademas);
const soloUno = (a, b) => (valor) => (valor[a] === undefined) !== (valor[b] === undefined);

const ESQUEMAS = {
  'records.list': objeto({ where: opcional(filtro), order: opcional(cadena(LIMITES.list.order)), search: opcional(cadena(LIMITES.list.search)), limit: opcional(entero(1, LIMITES.list.limit)), cursor: opcional(alguna(cadena(LIMITES.list.cursor), nulo)), fields: opcional(lista(cadena(64), LIMITES.list.fields, 1)) }),
  'records.aggregate': objeto({ where: opcional(filtro), groupBy: opcional(lista(alguna(cadena(64), objeto({ field: cadena(64), by: uno(...FECHAS) })), LIMITES.aggregate.groupBy)), metrics: opcional(lista(cadena(80), LIMITES.aggregate.metrics)), order: opcional(uno('key', '-key', 'count', '-count')), limit: opcional(entero(1, LIMITES.aggregate.limit)) }),
  'rooms.list': objeto({ game: opcional(juego), scope: opcional(uno('open', 'playing', 'mine')) }),
  'rooms.create': objeto({ game: juego, seats: asientos, options: opcional(opciones), turnSeconds: opcional(segundos), visibility: uno(...VISIBILIDADES), name: opcional(nombre), bots: opcional(lista(objeto({ seat: asiento, level: uno(...NIVELES), name: opcional(nombre) }), LIMITES.salas.asientos - 1)), pace: opcional(uno(...RITMOS)), start: opcional(booleano) }),
  'rooms.quick': objeto({ game: juego, seats: opcional(asientos), name: opcional(nombre) }),
  'rooms.join': objeto({ id: opcional(sala), code: opcional(codigo), spectate: opcional(booleano), name: opcional(nombre) }, soloUno('id', 'code')),
  'rooms.invite': codigo,
  'rooms.avatars': lista(patron(/^[A-Za-z0-9][A-Za-z0-9_\-:.@]{0,79}$/), LIMITES.salas.personajes, 1),
  'rooms.command': alguna(
    (valor) => esObjeto(valor) && valor.do === 'act' && Object.hasOwn(valor, 'action') && Object.keys(valor).every((clave) => clave === 'do' || clave === 'action') && bytes(valor.action) <= LIMITES.salas.accion,
    mando('ready', { ready: booleano }),
    mando('sit', { seat: asiento }),
    mando('configure', { options: opcional(opciones), turnSeconds: opcional(segundos), seats: opcional(asientos), visibility: opcional(uno(...VISIBILIDADES)), pace: opcional(uno(...RITMOS)) }),
    mando('bot', { seat: asiento, level: alguna(uno(...NIVELES), nulo), name: opcional(nombre) }),
    mando('fill', { level: uno(...NIVELES) }),
    mando('start'),
    mando('kick', { seat: opcional(asiento), watcher: opcional(patron(/^[A-Za-z0-9_-]{10}$/)) }, soloUno('seat', 'watcher')),
    mando('swap', { a: asiento, b: asiento }),
    mando('rematch'),
    mando('react', { key: uno(...REACCIONES) }),
    mando('say', { text: recortada(LIMITES.salas.mensaje) }),
    mando('leave'),
  ),
};

const REALES = { 'records.list': 'recordQueryInputSchema', 'records.aggregate': 'aggregateInputSchema', 'rooms.list': 'roomListQuerySchema', 'rooms.create': 'roomCreateInputSchema', 'rooms.quick': 'roomQuickInputSchema', 'rooms.join': 'roomJoinInputSchema', 'rooms.invite': 'roomCodeSchema', 'rooms.avatars': 'roomPeopleSchema', 'rooms.command': 'roomCommandSchema' };

export async function esquemasReales(carpeta = process.env.TREBELLO_DIR) {
  if (!carpeta) return null;
  const entrada = join(carpeta, 'shared', 'dist', 'index.js');
  if (!existsSync(entrada)) throw new Error(`Compila antes el paquete shared de Trebello: falta ${entrada}`);
  return import(pathToFileURL(entrada).href);
}

export const cumple = (tipo, peticion) => ESQUEMAS[tipo](peticion);
export const cumpleReal = (reales, tipo, peticion) => reales[REALES[tipo]].safeParse(peticion).success;

const nombreDe = (valor) => (valor === undefined || valor === null ? '' : String(valor).trim().slice(0, LIMITES.salas.nombre).trim()) || undefined;

const MANDOS = {
  act: (valor) => ({ action: valor ?? null }),
  ready: (valor) => ({ ready: valor !== false }),
  sit: (valor) => ({ seat: Number(valor) }),
  configure: ({ options, turnSeconds, seats, visibility, pace } = {}) => definidos({ options, turnSeconds, seats, visibility, pace }),
  bot: ({ seat, level, name } = {}) => definidos({ seat: Number(seat), level: level === null ? null : String(level), name: nombreDe(name) }),
  fill: (valor) => ({ level: String(valor) }),
  start: () => ({}),
  kick: (valor) => (valor?.watcher === undefined ? { seat: Number(valor) } : { watcher: String(valor.watcher) }),
  swap: ([a, b]) => ({ a: Number(a), b: Number(b) }),
  rematch: () => ({}),
  react: (valor) => ({ key: String(valor) }),
  say: (valor) => ({ text: String(valor ?? '').trim().slice(0, LIMITES.salas.mensaje) }),
  leave: () => ({}),
};

export function peticionDe(op, args = {}) {
  if (op === 'records.list' || op === 'records.aggregate') return { tipo: op, peticion: args.consulta ?? {} };
  if (op === 'list') return { tipo: 'rooms.list', peticion: definidos({ game: args.game ?? undefined, scope: args.scope ?? undefined }) };
  if (op === 'create') return { tipo: 'rooms.create', peticion: definidos({ game: String(args.game), seats: args.seats, options: args.options, turnSeconds: args.turnSeconds, visibility: args.visibility ?? 'private', name: nombreDe(args.name), bots: args.bots, pace: args.pace, start: args.start }) };
  if (op === 'quick') return { tipo: 'rooms.quick', peticion: definidos({ game: String(args.game), seats: args.seats, name: nombreDe(args.name) }) };
  if (op === 'join') {
    const { id, code } = args.donde ?? {};
    const { spectate, name } = args.opciones ?? {};
    return { tipo: 'rooms.join', peticion: definidos({ id: id === undefined ? undefined : String(id), code: code === undefined ? undefined : String(code).slice(0, 20), spectate: spectate === true ? true : undefined, name: nombreDe(name) }) };
  }
  if (op === 'invite') return { tipo: 'rooms.invite', peticion: String(args.code).slice(0, 21) };
  if (op === 'avatars') return { tipo: 'rooms.avatars', peticion: args.personas };
  return MANDOS[op] ? { tipo: 'rooms.command', peticion: { do: op, ...MANDOS[op](args.valor) } } : null;
}

function camposDe(consulta) {
  const enFiltro = (where = {}) => Object.entries(where).flatMap(([clave, valor]) => (clave === '$or' ? valor.flatMap(enFiltro) : [clave]));
  const enOrden = (consulta.order ?? '').split(',').map((parte) => parte.trim().replace(/^-/, '')).filter(Boolean);
  return [...enFiltro(consulta.where), ...enOrden, ...(consulta.fields ?? [])];
}

function motivoDeCampos(tipo, consulta, campos) {
  const { groupBy = [], metrics = [], order: _orden, ...resto } = tipo === 'records.aggregate' ? consulta : { ...consulta, order: undefined };
  const usados = camposDe(tipo === 'records.aggregate' ? resto : consulta);
  const suelto = usados.find((campo) => !campos[campo] && !DE_SISTEMA.includes(campo));
  if (suelto) return `no existe el campo ${suelto}`;
  for (const grupo of groupBy) {
    const [campo, por] = typeof grupo === 'string' ? grupo.split(':') : [grupo.field, grupo.by];
    if (!AGRUPABLES.includes(campos[campo]?.type)) return `no se puede agrupar por ${campo}`;
    if (por && campos[campo].type !== 'datetime') return `${campo} no es una fecha`;
  }
  for (const metrica of metrics) {
    const [operacion, campo] = metrica.split(':');
    if (!METRICAS.includes(operacion) || !campos[campo]) return `la métrica ${metrica} no vale`;
    if (['sum', 'avg'].includes(operacion) && !['integer', 'number'].includes(campos[campo].type)) return `${metrica} necesita un número`;
  }
  return null;
}

export function revisar(op, args, { reales = null, colecciones = {} } = {}) {
  const hecha = peticionDe(op, args);
  if (!hecha) return null;
  const { tipo, peticion } = hecha;
  const falla = (detail) => ({ code: 'invalid_message', detail: `${tipo}: ${detail}` });
  if (!cumple(tipo, peticion)) return falla(JSON.stringify(peticion).slice(0, 200));
  if (reales && !cumpleReal(reales, tipo, peticion)) return falla('no pasa el esquema de Trebello');
  if (!tipo.startsWith('records.')) return null;
  const coleccion = colecciones[args.coleccion];
  if (!coleccion) return falla(`no existe la colección ${args.coleccion}`);
  const motivo = motivoDeCampos(tipo, peticion, coleccion.fields);
  return motivo ? falla(motivo) : null;
}

const rango = (valor) => (valor === null ? 0 : typeof valor === 'number' ? 1 : 2);
const plano = (valor) => (valor === undefined || valor === null ? null : typeof valor === 'boolean' ? Number(valor) : valor);
function comparar(a, b) {
  const [x, y] = [plano(a), plano(b)];
  return rango(x) - rango(y) || (x === y ? 0 : x < y ? -1 : 1);
}

const PRUEBAS = {
  $eq: (dato, valor) => comparar(dato, valor) === 0,
  $ne: (dato, valor) => comparar(dato, valor) !== 0,
  $gt: (dato, valor) => plano(dato) !== null && comparar(dato, valor) > 0,
  $gte: (dato, valor) => plano(dato) !== null && comparar(dato, valor) >= 0,
  $lt: (dato, valor) => plano(dato) !== null && comparar(dato, valor) < 0,
  $lte: (dato, valor) => plano(dato) !== null && comparar(dato, valor) <= 0,
  $in: (dato, valores) => valores.some((valor) => comparar(dato, valor) === 0),
  $contains: (dato, valor) => String(dato ?? '').toLowerCase().includes(valor.toLowerCase()),
  $startsWith: (dato, valor) => String(dato ?? '').toLowerCase().startsWith(valor.toLowerCase()),
};

export function cumpleFiltro(fila, where = {}) {
  return Object.entries(where).every(([campo, valor]) =>
    campo === '$or' ? valor.some((rama) => cumpleFiltro(fila, rama)) : esObjeto(valor) ? Object.entries(valor).every(([operador, dato]) => PRUEBAS[operador](fila[campo], dato)) : PRUEBAS.$eq(fila[campo], valor));
}

export function listar(filas, { where, order = '-fecha', limit = 50 } = {}) {
  const orden = order.split(',').map((parte) => parte.trim()).filter(Boolean);
  const criterio = (a, b) => orden.reduce((va, campo) => va || (campo.startsWith('-') ? comparar(b[campo.slice(1)], a[campo.slice(1)]) : comparar(a[campo], b[campo])), 0);
  return filas.filter((fila) => cumpleFiltro(fila, where)).sort(criterio).slice(0, limit);
}

export function agregar(filas, { where, groupBy = [], metrics = [], order = 'key', limit = LIMITES.aggregate.porDefecto } = {}) {
  const grupos = new Map();
  for (const fila of filas.filter((una) => cumpleFiltro(una, where))) {
    const key = Object.fromEntries(groupBy.map((campo) => [campo, fila[campo] ?? null]));
    const clave = JSON.stringify(key);
    if (!grupos.has(clave)) grupos.set(clave, { key, filas: [] });
    grupos.get(clave).filas.push(fila);
  }
  const medir = (metrica, suyas) => {
    const [operacion, campo] = metrica.split(':');
    const datos = suyas.map((fila) => fila[campo]).filter((dato) => dato !== undefined && dato !== null);
    const numeros = datos.filter((dato) => typeof dato === 'number');
    const suma = numeros.reduce((a, b) => a + b, 0);
    if (operacion === 'count') return datos.length;
    if (!numeros.length) return null;
    return { sum: suma, avg: suma / numeros.length, min: Math.min(...numeros), max: Math.max(...numeros) }[operacion];
  };
  const porClave = (a, b) => groupBy.reduce((va, campo) => va || comparar(a.key[campo], b.key[campo]), 0);
  const criterios = { key: porClave, '-key': (a, b) => porClave(b, a), count: (a, b) => a.count - b.count || porClave(a, b), '-count': (a, b) => b.count - a.count || porClave(a, b) };
  const todos = [...grupos.values()].map(({ key, filas: suyas }) => ({ key, count: suyas.length, metrics: Object.fromEntries(metrics.map((metrica) => [metrica, medir(metrica, suyas)])) })).sort(criterios[order]);
  return { groups: todos.slice(0, limit), truncated: todos.length > limit };
}
