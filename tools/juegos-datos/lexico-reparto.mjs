import { comprimir, medir } from './lexico-formato.mjs';

const RONDAS = 6;
const RONDAS_CON_RAMAS = 4;
const VECES_MINIMAS = 3;
const COSTE_DE_RAIZ = 5;
const COSTE_SUELTA = 6;

const claveDe = (finales) => [...finales].sort().join(' ');
const finalesDe = (clave) => clave.split(' ');
const sumar = (lista, total) => lista.reduce((suma, { coste }) => suma + coste, total);

function ramasRepetidas(familias) {
  const veces = new Map();
  for (const palabras of familias) {
    const ramas = new Map();
    for (const palabra of palabras) for (let corte = 1; corte <= palabra.length; corte += 1) {
      const raiz = palabra.slice(0, corte);
      ramas.set(raiz, [...(ramas.get(raiz) ?? []), palabra.slice(corte)]);
    }
    for (const finales of ramas.values()) if (finales.length > 1) veces.set(claveDe(finales), (veces.get(claveDe(finales)) ?? 0) + 1);
  }
  return [...veces].filter(([, cuantas]) => cuantas >= VECES_MINIMAS);
}

function costes(reparto) {
  const raices = new Map();
  for (const { raiz, clave } of reparto.flat()) raices.set(clave, (raices.get(clave) ?? new Set()).add(raiz));
  return new Map([...raices].map(([clave, suyas]) => [clave, { veces: suyas.size, coste: (medir(comprimir(suyas)) + medir(comprimir(finalesDe(clave))) + 2) / suyas.size }]));
}

function conRamas(grupos, ramas, ronda) {
  const todos = new Map(grupos);
  for (const [clave, cuantas] of ramas) if ((grupos.get(clave)?.veces ?? 0) < cuantas / 4) todos.set(clave, { veces: cuantas, coste: COSTE_DE_RAIZ + medir(comprimir(finalesDe(clave))) / Math.max(2, cuantas / (ronda + 1)) });
  return todos;
}

function porPrimerFinal(grupos) {
  const indice = new Map();
  for (const [clave, { veces, coste }] of grupos) if (veces > 1) {
    const finales = finalesDe(clave);
    indice.set(finales[0], [...(indice.get(finales[0]) ?? []), { clave, finales, coste }]);
  }
  return indice;
}

function piezasDe(palabras, indice) {
  const propias = new Set(palabras);
  const piezas = [];
  for (const palabra of palabras) for (let corte = 1; corte <= palabra.length; corte += 1) {
    const raiz = palabra.slice(0, corte);
    for (const { clave, finales, coste } of indice.get(palabra.slice(corte)) ?? []) {
      if (finales.length <= palabras.length && finales.every((final) => propias.has(raiz + final))) piezas.push({ raiz, clave, coste, palabras: finales.map((final) => raiz + final) });
    }
  }
  const porPalabra = ({ coste, palabras: suyas }) => coste / suyas.length;
  const nombre = ({ raiz, clave }) => `${raiz} ${clave}`;
  return piezas.sort((a, b) => porPalabra(a) - porPalabra(b) || b.palabras.length - a.palabras.length || (nombre(a) < nombre(b) ? -1 : 1));
}

function cubrir(palabras, indice) {
  const faltan = new Set(palabras);
  const elegidas = [];
  for (const pieza of piezasDe(palabras, indice)) if (pieza.palabras.every((palabra) => faltan.has(palabra))) {
    elegidas.push(pieza);
    for (const palabra of pieza.palabras) faltan.delete(palabra);
  }
  return [...elegidas, ...[...faltan].map((raiz) => ({ raiz, clave: '', coste: COSTE_SUELTA }))];
}

export function repartir(familias) {
  const porFamilia = familias.map(({ raiz, finales }) => finales.map((final) => raiz + final).sort());
  const ramas = ramasRepetidas(porFamilia);
  const tamano = (reparto) => sumar([...costes(reparto).values()].map(({ veces, coste }) => ({ coste: veces * coste })), 0);
  let reparto = familias.map(({ raiz, finales }) => [{ raiz, clave: claveDe(finales) }]);
  let mejor = reparto;
  for (let ronda = 0; ronda < RONDAS; ronda += 1) {
    const grupos = costes(reparto);
    const indice = porPrimerFinal(ronda < RONDAS_CON_RAMAS ? conRamas(grupos, ramas, ronda) : grupos);
    reparto = reparto.map((piezas, i) => {
      const nuevas = cubrir(porFamilia[i], indice);
      return sumar(nuevas, 0) < sumar(piezas.map(({ clave }) => grupos.get(clave)), 0) ? nuevas : piezas;
    });
    if (tamano(reparto) < tamano(mejor)) mejor = reparto;
  }
  return mejor.flat().map(({ raiz, clave }) => ({ raiz, finales: finalesDe(clave) }));
}
