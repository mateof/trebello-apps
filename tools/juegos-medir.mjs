import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const HOLGURA_MS = 500;
const MOMENTOS = [0.1, 0.3, 0.5, 0.7, 0.9];

const { values } = parseArgs({
  options: {
    app: { type: 'string', default: 'tablero' },
    juego: { type: 'string', multiple: true },
    opciones: { type: 'string', default: '{}' },
    asientos: { type: 'string', default: '2' },
    partidas: { type: 'string', default: '3' },
    trebello: { type: 'string', default: process.env.TREBELLO_DIR },
    guardar: { type: 'string' },
    preguntas: { type: 'string' },
  },
});

async function preparar() {
  const { BotLab, gameModules } = await import('../tests/harness/bots.mjs');
  const { loadApp } = await import('./source.mjs');
  const juegos = values.juego ?? loadApp(values.app).definition.rooms.games.filter((juego) => juego.bots).map((juego) => juego.id);
  return juegos.map((juego) => {
    const { levels, rules, include, rival } = gameModules(values.app, juego);
    const banco = new BotLab(values.app, juego);
    const vistas = [];
    for (let semilla = 1; semilla <= Number(values.partidas); semilla += 1) {
      banco.reseed(semilla);
      const partida = banco.start(JSON.parse(values.opciones), Number(values.asientos));
      const vividas = [];
      partida.play(() => (levels.includes('normal') ? 'normal' : levels[0]), ({ answer }) => vividas.push(answer.asked));
      for (const momento of MOMENTOS) vistas.push(vividas[Math.floor(momento * vividas.length)]);
    }
    const espia = '(id, bot) => defineBot(id, { ...bot, decide(...todo) { const dicho = bot.decide(...todo); return { action: dicho.action, memory: { nodes: dicho.nodes, depth: dicho.depth } }; } })';
    const source = `((defineBot) => {${[...include, rival].map((modulo) => modulo.source).join('\n')}\n})(${espia});`;
    return { juego, niveles: levels, vistas, modulos: [...rules, { name: rival.name, source }] };
  });
}

const mayor = (lista) => Math.max(...lista);
const media = (lista) => lista.reduce((suma, valor) => suma + valor, 0) / lista.length;

async function medir(juegos) {
  if (!values.trebello) throw new Error('Indica --trebello con la carpeta de Trebello compilado');
  const { BotThinker, BOT_CPU_MS } = await import(pathToFileURL(join(resolve(values.trebello), 'server', 'dist', 'rooms', 'bots', 'thinker.js')).href);
  const { runner } = new BotThinker();
  try {
    console.log('juego      nivel    tope   CPU media   CPU máx   llegan al tope   nodos   profundidad   nodos/s');
    for (const { juego, niveles, vistas, modulos } of juegos) for (const nivel of niveles) {
      const tope = BOT_CPU_MS[nivel];
      const medidas = [];
      for (const { view, seat, seats = 2, options, memory = null, events = [], missed = false } of vistas) {
        const ctx = { seats, players: Array.from({ length: seats }, (_, silla) => ({ seat: silla, name: `J${silla + 1}` })), options, now: 1, startedAt: 1, level: nivel, memory, events, missed };
        await runner.run('medida', { key: juego, modules: modulos }, { game: juego, view, seat, ctx, budget: tope, call: 'decide' }, {
          cpuMs: tope + HOLGURA_MS,
          report: ({ cpuMs, kept }) => medidas.push({ cpuMs, ...JSON.parse(kept.memory) }),
        });
      }
      const pensadas = medidas.some((medida) => medida.nodes) ? medidas.filter((medida) => medida.nodes) : medidas;
      const cpu = pensadas.map((medida) => medida.cpuMs);
      const nodos = media(pensadas.map((medida) => medida.nodes ?? 0));
      const cortadas = cpu.filter((ms) => ms >= tope * 0.95).length;
      console.log([juego.padEnd(10), nivel.padEnd(8), String(tope).padEnd(6), media(cpu).toFixed(0).padStart(9), mayor(cpu).toFixed(0).padStart(9), `${cortadas} de ${cpu.length}`.padStart(16), nodos.toFixed(0).padStart(7), media(pensadas.map((medida) => medida.depth ?? 0)).toFixed(1).padStart(13), ((1000 * nodos) / media(cpu)).toFixed(0).padStart(9)].join(' '));
    }
  } finally {
    runner.stop();
  }
}

const juegos = values.preguntas ? JSON.parse(readFileSync(values.preguntas, 'utf8')) : await preparar();
if (values.guardar) writeFileSync(values.guardar, JSON.stringify(juegos));
else await medir(juegos);
