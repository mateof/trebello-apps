const valor = (carta) => (carta % 13) + 1;
const palo = (carta) => Math.floor(carta / 13);
const roja = (carta) => palo(carta) === 1 || palo(carta) === 2;
const encaja = (abajo, encima) => valor(abajo) === valor(encima) + 1 && roja(abajo) !== roja(encima);

function clave(nodo, robar) {
  const columnas = nodo.columnas.map((columna, cual) => String.fromCharCode(200 + nodo.tapadas[cual], ...columna)).sort().join('~');
  return `${columnas}|${String.fromCharCode(...nodo.talon)}|${robar === 1 ? '' : nodo.visto}`;
}

function alcanzables(nodo, robar) {
  const { talon, visto } = nodo;
  const lista = [];
  const puestos = new Set();
  const apuntar = (puesto, robos) => {
    if (puesto > 0 && !puestos.has(puesto)) {
      puestos.add(puesto);
      lista.push({ puesto, robos });
    }
  };
  let robos = [];
  let puesto = visto;
  apuntar(puesto, robos);
  while (puesto < talon.length) {
    puesto = Math.min(talon.length, puesto + robar);
    robos = [...robos, 'mzds1'];
    apuntar(puesto, robos);
  }
  if (!talon.length) return lista;
  robos = [...robos, 'dsmz1'];
  puesto = 0;
  while (puesto < talon.length) {
    puesto = Math.min(talon.length, puesto + robar);
    robos = [...robos, 'mzds1'];
    apuntar(puesto, robos);
  }
  return lista;
}

function segura(carta, bases) {
  if (bases[palo(carta)] !== valor(carta) - 1) return false;
  return valor(carta) <= 2 || (roja(carta) ? [0, 3] : [1, 2]).every((otro) => bases[otro] >= valor(carta) - 1);
}

function hijo(nodo) {
  return { columnas: nodo.columnas.map((columna) => [...columna]), tapadas: [...nodo.tapadas], bases: [...nodo.bases], talon: [...nodo.talon], visto: nodo.visto };
}

function quitar(nodo, cual, n) {
  const cartas = nodo.columnas[cual].splice(-n);
  if (nodo.columnas[cual].length && nodo.columnas[cual].length === nodo.tapadas[cual]) nodo.tapadas[cual] -= 1;
  return cartas;
}

function opciones(nodo, robar) {
  const { columnas, tapadas, bases } = nodo;
  const lista = [];
  const vacia = columnas.findIndex((columna) => !columna.length);
  for (let de = 0; de < 7; de += 1) {
    const columna = columnas[de];
    const carta = columna.at(-1);
    if (carta === undefined) continue;
    if (bases[palo(carta)] === valor(carta) - 1) {
      const jugar = () => {
        const siguiente = hijo(nodo);
        quitar(siguiente, de, 1);
        siguiente.bases[palo(carta)] += 1;
        return siguiente;
      };
      const paso = { nota: tapadas[de] === columna.length - 1 ? 95 : 60, jugar, pasos: [`c${de}b${palo(carta)}1`] };
      if (segura(carta, bases)) return [paso];
      lista.push(paso);
    }
  }
  const robos = alcanzables(nodo, robar);
  if (robar === 1) {
    const facil = robos.find(({ puesto }) => segura(nodo.talon[puesto - 1], bases));
    if (facil) {
      const carta = nodo.talon[facil.puesto - 1];
      const jugar = () => {
        const siguiente = hijo(nodo);
        siguiente.talon.splice(facil.puesto - 1, 1);
        siguiente.visto = facil.puesto - 1;
        siguiente.bases[palo(carta)] += 1;
        return siguiente;
      };
      return [{ nota: 100, jugar, pasos: [...facil.robos, `dsb${palo(carta)}1`] }];
    }
  }
  for (let de = 0; de < 7; de += 1) {
    const columna = columnas[de];
    for (let n = 1; n <= columna.length - tapadas[de]; n += 1) {
      const carta = columna.at(-n);
      const entera = n === columna.length - tapadas[de];
      for (let a = 0; a < 7; a += 1) {
        if (a === de) continue;
        const sirve = columnas[a].length ? encaja(columnas[a].at(-1), carta) : a === vacia && valor(carta) === 13 && tapadas[de] > 0 && entera;
        if (!sirve) continue;
        const jugar = () => {
          const siguiente = hijo(nodo);
          siguiente.columnas[a].push(...quitar(siguiente, de, n));
          return siguiente;
        };
        const debajo = columna.at(-n - 1);
        const abreBase = !entera && bases[palo(debajo)] === valor(debajo) - 1;
        lista.push({ nota: entera ? 80 + tapadas[de] : abreBase ? 45 : 5, jugar, pasos: [`c${de}c${a}${n.toString(36)}`] });
      }
    }
  }
  for (const { puesto, robos: previos } of robos) {
    const carta = nodo.talon[puesto - 1];
    const jugar = (destino) => () => {
      const siguiente = hijo(nodo);
      siguiente.talon.splice(puesto - 1, 1);
      siguiente.visto = puesto - 1;
      if (destino === null) siguiente.bases[palo(carta)] += 1;
      else siguiente.columnas[destino].push(carta);
      return siguiente;
    };
    const lejos = previos.length / 30;
    if (bases[palo(carta)] === valor(carta) - 1) lista.push({ nota: 65 - lejos, jugar: jugar(null), pasos: [...previos, `dsb${palo(carta)}1`] });
    for (let a = 0; a < 7; a += 1) {
      const sirve = columnas[a].length ? encaja(columnas[a].at(-1), carta) : a === vacia && valor(carta) === 13;
      if (sirve) lista.push({ nota: 40 + valor(carta) - lejos, jugar: jugar(a), pasos: [...previos, `dsc${a}1`] });
    }
  }
  for (let cual = 0; cual < 4; cual += 1) {
    if (bases[cual] < 3) continue;
    const carta = cual * 13 + bases[cual] - 1;
    for (let a = 0; a < 7; a += 1) {
      if (!columnas[a].length || !encaja(columnas[a].at(-1), carta)) continue;
      const jugar = () => {
        const siguiente = hijo(nodo);
        siguiente.bases[cual] -= 1;
        siguiente.columnas[a].push(carta);
        return siguiente;
      };
      lista.push({ nota: 1, jugar, pasos: [`b${cual}c${a}1`] });
    }
  }
  return lista.sort((uno, otro) => otro.nota - uno.nota);
}

export function resolverKlondike(estado, { nodos: limite = 40000 } = {}) {
  const { robar } = estado;
  const inicio = {
    columnas: estado.columnas.map((columna) => [...columna]),
    tapadas: [...estado.tapadas],
    bases: [...estado.bases],
    talon: [...estado.descarte, ...[...estado.mazo].reverse()],
    visto: estado.descarte.length,
  };
  const vistos = new Set([clave(inicio, robar)]);
  const camino = [{ lista: opciones(inicio, robar), cual: 0 }];
  let nodos = 0;
  while (camino.length) {
    const alto = camino.at(-1);
    const opcion = alto.lista[alto.cual];
    if (!opcion) {
      camino.pop();
      continue;
    }
    alto.cual += 1;
    const siguiente = opcion.jugar();
    const nombre = clave(siguiente, robar);
    if (vistos.has(nombre)) continue;
    vistos.add(nombre);
    nodos += 1;
    if (siguiente.bases.every((cuantas) => cuantas === 13)) return { gana: true, nodos, pasos: camino.flatMap(({ lista, cual }) => lista[cual - 1].pasos) };
    if (nodos >= limite) return { gana: null, nodos };
    camino.push({ lista: opciones(siguiente, robar), cual: 0 });
  }
  return { gana: false, nodos };
}
