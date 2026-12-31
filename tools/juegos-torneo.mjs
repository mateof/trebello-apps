import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { BotLab } from '../tests/harness/bots.mjs';
import { readJson } from './source.mjs';

const TOPE_PROCESOS = 4;
const CONFIANZA = 1.96;
const SUERTE = 0x5bd1e995;
const NIVELES = ['easy', 'normal', 'hard', 'expert'];

export function repartos(asientos) {
  const alternos = Array.from({ length: asientos }, (_, asiento) => asiento % 2 === 0);
  const giros = alternos.map((_, giro) => alternos.map((_fuerte, asiento) => alternos[(asiento + asientos - giro) % asientos]));
  const todos = giros.flatMap((giro) => [giro, giro.map((fuerte) => !fuerte)]);
  return [...new Map(todos.map((reparto) => [reparto.join(), reparto])).values()];
}

export const parte = ({ winners, draw }, fuertes) => (draw || !winners.length ? 0.5 : winners.filter((asiento) => fuertes[asiento]).length / winners.length);

function jugar({ app, juego, opciones, asientos, flojo, fuerte, semilla, desde, hasta, paso }) {
  const sillas = repartos(asientos);
  const banco = new BotLab(app, juego);
  const partidas = [];
  for (let numero = desde; numero < hasta; numero += paso) {
    const mano = Math.floor(numero / sillas.length);
    banco.reseed(semilla * 100003 + numero, (semilla * 100003 + mano) ^ SUERTE);
    const partida = banco.start({ ...opciones, starts: 'seat0' }, asientos);
    const fuertes = sillas[numero % sillas.length];
    const trabajo = { nodos: 0, hondura: 0, veces: 0 };
    const final = partida.play((asiento) => (fuertes[asiento] ? fuerte : flojo), ({ level, answer }) => {
      if (level !== fuerte || !answer.nodes) return;
      trabajo.nodos += answer.nodes;
      trabajo.hondura += answer.depth ?? 0;
      trabajo.veces += 1;
    });
    partidas.push({ numero, mano: banco.lucky || asientos > 2 ? mano : numero, puntos: parte(final, fuertes), reason: final.reason, jugadas: partida.steps, ...trabajo });
  }
  return partidas;
}

function repartir(encargo, procesos) {
  return Promise.all(Array.from({ length: procesos }, (_, turno) => new Promise((resolve, reject) => {
    const hijo = fork(fileURLToPath(import.meta.url), ['--hijo']);
    let partidas = null;
    hijo.on('message', (mensaje) => {
      partidas = mensaje;
      hijo.disconnect();
    });
    hijo.on('error', reject);
    hijo.on('exit', (codigo) => (partidas ? resolve(partidas) : reject(new Error(`Un proceso del torneo ha fallado (${codigo})`))));
    hijo.send({ ...encargo, desde: turno, paso: procesos });
  })));
}

export function resumir(partidas) {
  const total = partidas.length;
  const suma = (campo) => partidas.reduce((acumulado, partida) => acumulado + partida[campo], 0);
  const media = suma('puntos') / total;
  const manos = new Map();
  partidas.forEach(({ mano, puntos }, orden) => {
    const clave = mano ?? orden;
    manos.set(clave, [...(manos.get(clave) ?? []), puntos]);
  });
  const medias = [...manos.values()].map((lista) => lista.reduce((acumulado, puntos) => acumulado + puntos, 0) / lista.length);
  const varianza = medias.reduce((acumulado, puntos) => acumulado + (puntos - media) ** 2, 0) / Math.max(1, medias.length - 1);
  const cuenta = (puntos) => partidas.filter((partida) => partida.puntos === puntos).length;
  const motivos = {};
  for (const { reason } of partidas) motivos[reason] = (motivos[reason] ?? 0) + 1;
  return {
    partidas: total,
    puntuacion: media,
    margen: CONFIANZA * Math.sqrt(Math.max(varianza, 1 / (4 * medias.length)) / medias.length),
    ganadas: cuenta(1),
    tablas: total - cuenta(1) - cuenta(0),
    perdidas: cuenta(0),
    jugadas: suma('jugadas') / total,
    nodos: suma('nodos') / Math.max(1, suma('veces')),
    hondura: suma('hondura') / Math.max(1, suma('veces')),
    motivos,
  };
}

export async function torneo({ app, juego, opciones = {}, asientos = 2, flojo, fuerte, partidas, semilla = 1, procesos = 1 }) {
  const tanda = repartos(asientos).length;
  const encargo = { app, juego, opciones, asientos, flojo, fuerte, semilla, desde: 0, hasta: Math.ceil(partidas / tanda) * tanda, paso: 1 };
  const jugadas = procesos === 1 ? jugar(encargo) : (await repartir(encargo, Math.min(TOPE_PROCESOS, procesos))).flat();
  return resumir(jugadas.sort((una, otra) => una.numero - otra.numero));
}

const porciento = (valor) => `${(100 * valor).toFixed(1)} %`;
export const separados = ({ puntuacion, margen }, minimo) => puntuacion >= minimo && puntuacion - margen > 0.5;

async function enfrentar({ app, juego, opciones, asientos = 2, niveles, minimo, ...resto }) {
  const { levels } = new BotLab(app, juego);
  const elegidos = niveles ?? NIVELES.filter((nivel) => levels.includes(nivel));
  for (const nivel of elegidos) if (!levels.includes(nivel)) throw new Error(`${juego} no tiene el nivel ${nivel}`);
  for (let i = 1; i < elegidos.length; i += 1) {
    const [flojo, fuerte] = [elegidos[i - 1], elegidos[i]];
    const datos = await torneo({ app, juego, opciones, asientos, flojo, fuerte, ...resto });
    const bien = separados(datos, minimo);
    if (!bien) process.exitCode = 1;
    console.log(`${bien ? 'bien' : 'MAL '} ${juego} ${asientos > 2 ? `de ${asientos} ` : ''}${JSON.stringify(opciones ?? {})} ${fuerte} contra ${flojo}: ${porciento(datos.puntuacion)} ± ${porciento(datos.margen)} en ${datos.partidas} partidas (${datos.ganadas} ganadas, ${datos.tablas} tablas, ${datos.perdidas} perdidas), ${datos.jugadas.toFixed(0)} jugadas, ${datos.nodos.toFixed(0)} nodos, profundidad ${datos.hondura.toFixed(1)}, ${JSON.stringify(datos.motivos)}`);
  }
}

async function mandar() {
  const { values } = parseArgs({
    options: {
      app: { type: 'string', default: 'tablero' },
      juego: { type: 'string' },
      niveles: { type: 'string' },
      partidas: { type: 'string', default: '100' },
      semilla: { type: 'string', default: '1' },
      procesos: { type: 'string', default: String(TOPE_PROCESOS) },
      opciones: { type: 'string', default: '{}' },
      asientos: { type: 'string', default: '2' },
      minimo: { type: 'string', default: '0.65' },
      corto: { type: 'boolean', default: false },
    },
  });
  if (!values.juego && !values.corto) throw new Error('Falta --juego, o --corto para la serie de la app');
  const comun = { app: values.app, semilla: Number(values.semilla), procesos: Number(values.procesos) };
  const serie = values.corto
    ? readJson(`apps/${values.app}/tests/torneos.json`)
    : [{ juego: values.juego, opciones: JSON.parse(values.opciones), asientos: Number(values.asientos), niveles: values.niveles?.split(','), partidas: Number(values.partidas) }];
  for (const encuentro of serie) await enfrentar({ ...comun, minimo: Number(values.minimo), ...encuentro });
}

if (process.argv.includes('--hijo')) process.once('message', (encargo) => process.send(jugar(encargo)));
else if (process.argv[1] === fileURLToPath(import.meta.url)) await mandar();
