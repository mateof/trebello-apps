import { readFileSync, writeFileSync } from 'node:fs';
import { cargar } from './motores.mjs';
import { resolverKlondike } from './resolver-klondike.mjs';

const { Azar, Solitario, MotorKlondike, MotorSpider, MotorCartaBlanca, ResolverCartaBlanca, ResolverSpider } = cargar(
  ['azar.js', 'cartas.js', 'motor-klondike.js', 'motor-spider.js', 'motor-cartablanca.js', 'resolver-cartablanca.js', 'resolver-spider.js'],
  ['Azar', 'Solitario', 'MotorKlondike', 'MotorSpider', 'MotorCartaBlanca', 'ResolverCartaBlanca', 'ResolverSpider'],
);

const cartaBlanca = (desde, hasta) => (estado) => {
  const salida = ResolverCartaBlanca.resolver(estado, { nodos: hasta });
  return salida.gana && salida.nodos >= desde ? salida : { gana: null };
};

export const LISTAS = {
  klondike1: { motor: MotorKlondike, opciones: { robar: 1 }, cuantos: 1000, resolver: (estado) => resolverKlondike(estado, { nodos: 1500 }) },
  klondike3: { motor: MotorKlondike, opciones: { robar: 3 }, cuantos: 1000, resolver: (estado) => resolverKlondike(estado, { nodos: 1500 }) },
  spider1: { motor: MotorSpider, opciones: { palos: 1 }, cuantos: 600, resolver: (estado) => Azar.deUnTiron(ResolverSpider.buscar(estado, { haz: 12 })) },
  spider2: { motor: MotorSpider, opciones: { palos: 2 }, cuantos: 150, resolver: (estado) => Azar.deUnTiron(ResolverSpider.buscar(estado, { haz: 60 })) },
  cartablancaFacil: { motor: MotorCartaBlanca, opciones: {}, cuantos: 800, resolver: cartaBlanca(0, 120) },
  cartablancaNormal: { motor: MotorCartaBlanca, opciones: {}, cuantos: 800, resolver: cartaBlanca(121, 800) },
  cartablancaDificil: { motor: MotorCartaBlanca, opciones: {}, cuantos: 600, resolver: cartaBlanca(801, 6000) },
};

export function comprobar({ motor, opciones, resolver }, semilla) {
  const salida = resolver(motor.empezar({ semilla, ...opciones }));
  return Boolean(salida.gana) && motor.ganada(Solitario.repetir(motor, { semilla, ...opciones }, salida.pasos));
}

function buscar(lista) {
  let texto = '';
  let anterior = 0;
  for (let semilla = 1; texto.length < lista.cuantos; semilla += 1) {
    const salto = semilla - anterior;
    if (salto > 35) throw new Error(`no winnable deal between ${anterior} and ${semilla}`);
    if (!comprobar(lista, semilla)) continue;
    texto += salto.toString(36);
    anterior = semilla;
  }
  return texto;
}

const destino = new URL('../../apps/pasatiempos/code/repartos.js', import.meta.url);

function escribir(textos) {
  const filas = Object.entries(textos).map(([id, texto]) => `    ${id}: [\n${texto.match(/.{1,100}/g).map((tramo) => `      '${tramo}',`).join('\n')}\n    ],`);
  const codigo = readFileSync(destino, 'utf8');
  writeFileSync(destino, codigo.replace(/const SALTOS = \{[^]*?\n {2}\};/, () => `const SALTOS = {\n${filas.join('\n')}\n  };`));
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const pedidas = process.argv.slice(2);
  const { SALTOS } = cargar(['repartos.js'], ['SALTOS: Repartos.saltos']);
  const textos = Object.fromEntries(Object.entries(SALTOS).map(([id, tramos]) => [id, tramos.join('')]));
  for (const id of pedidas.length ? pedidas : Object.keys(LISTAS)) {
    const inicio = Date.now();
    textos[id] = buscar(LISTAS[id]);
    console.log(`${id}: ${textos[id].length} deals in ${Math.round((Date.now() - inicio) / 1000)} s`);
  }
  escribir(Object.fromEntries(Object.keys(LISTAS).filter((id) => textos[id]).map((id) => [id, textos[id]])));
}
