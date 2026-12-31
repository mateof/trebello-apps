import { runInContext } from 'node:vm';
import { loadModules } from '../../../tests/harness/modules.mjs';
import { resolverKlondike } from '../../../tools/juegos-datos/resolver-klondike.mjs';

const FICHEROS = ['azar', 'cartas', 'repartos', 'motor-klondike', 'motor-spider', 'resolver-spider', 'motor-cartablanca', 'resolver-cartablanca'];
const contexto = loadModules('pasatiempos', FICHEROS.map((nombre) => `code/${nombre}.js`), { globals: { performance, setTimeout } });

export const { Azar, Solitario, Repartos, MotorKlondike, MotorSpider, ResolverSpider, MotorCartaBlanca, ResolverCartaBlanca } = runInContext(
  '({ Azar, Solitario, Repartos, MotorKlondike, MotorSpider, ResolverSpider, MotorCartaBlanca, ResolverCartaBlanca })',
  contexto,
);

export const JUEGOS = {
  klondike1: { id: 'klondike', nivel: 'facil', motor: MotorKlondike, opciones: { robar: 1 }, resolver: (estado) => resolverKlondike(estado, { nodos: 3000 }) },
  klondike3: { id: 'klondike', nivel: 'dificil', motor: MotorKlondike, opciones: { robar: 3 }, resolver: (estado) => resolverKlondike(estado, { nodos: 3000 }) },
  spider1: { id: 'spider', nivel: 'facil', motor: MotorSpider, opciones: { palos: 1 }, resolver: (estado) => Azar.deUnTiron(ResolverSpider.buscar(estado, { haz: 12 })) },
  spider2: { id: 'spider', nivel: 'normal', motor: MotorSpider, opciones: { palos: 2 }, resolver: (estado) => Azar.deUnTiron(ResolverSpider.buscar(estado, { haz: 60 })) },
  cartablancaFacil: { id: 'cartablanca', nivel: 'facil', motor: MotorCartaBlanca, opciones: {}, resolver: (estado) => ResolverCartaBlanca.resolver(estado, { nodos: 6000 }) },
  cartablancaNormal: { id: 'cartablanca', nivel: 'normal', motor: MotorCartaBlanca, opciones: {}, resolver: (estado) => ResolverCartaBlanca.resolver(estado, { nodos: 6000 }) },
  cartablancaDificil: { id: 'cartablanca', nivel: 'dificil', motor: MotorCartaBlanca, opciones: {}, resolver: (estado) => ResolverCartaBlanca.resolver(estado, { nodos: 6000 }) },
};

export function cartasDe({ mazo = [], descarte = [], columnas, celdas = [], completas = [], bases = [] }) {
  return [...mazo, ...descarte, ...columnas.flat(), ...celdas.filter((carta) => carta !== null), ...completas.flat(), ...bases.flatMap((cuantas, cual) => Array.from({ length: cuantas }, (_nada, i) => cual * 13 + i))].sort((una, otra) => una - otra);
}
