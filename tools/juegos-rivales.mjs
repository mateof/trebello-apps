import { existsSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { randomFrom } from '../tests/harness/rules.mjs';

const PRESUPUESTO = 1e9;
const COPIA = new URL('./bots.mjs', import.meta.url);
const copiar = (valor) => (valor === undefined ? undefined : JSON.parse(JSON.stringify(valor)));

export const bibliotecaDeRivales = async () => (existsSync(COPIA) ? (await import(COPIA.href)).botsLibrary() : null);

export class Rival {
  constructor({ juego, biblioteca, reglas, modulos, semilla = 1 }) {
    this.juego = juego;
    this.dicho = {};
    const juegos = {};
    const contexto = createContext({
      defineGame: (id, spec) => {
        juegos[id] = spec;
      },
      illegal: (code) => Object.assign(new Error(code), { illegal: code }),
    });
    runInContext('Math.random = () => { throw new Error("Math.random is not available"); }; Date = undefined;', contexto);
    this.pensar = runInContext(`(${biblioteca})`, contexto)({ games: juegos, random: randomFrom(semilla), spent: () => 0, keep: (que, texto) => (this.dicho[que] = JSON.parse(texto)) });
    for (const codigo of [...reglas, ...modulos]) runInContext(codigo, contexto);
  }

  jugar(sala, asiento) {
    const { maquina } = sala.seats[asiento];
    this.dicho = {};
    const contexto = { ...sala.mesa.context(asiento), level: maquina.level, memory: copiar(maquina.memoria ?? null), events: copiar(maquina.oidos ?? []), missed: false };
    this.pensar({ call: 'decide', game: this.juego, view: sala.mesa.view(asiento), seat: asiento, budget: PRESUPUESTO, ctx: contexto });
    Object.assign(maquina, { oidos: [], memoria: this.dicho.memory ?? maquina.memoria });
    return this.dicho.decided ?? null;
  }
}
