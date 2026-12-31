const MotorSpider = (() => {
  const { valor, palo, copiar, partir, juntar, indice } = Solitario;
  const COLUMNAS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const PALOS = { 1: [0], 2: [0, 1], 4: [0, 1, 3, 2] };
  const PUNTOS_INICIALES = 500;
  const HAZ = 16;
  const HONDURA = 14;

  function baraja(palos) {
    const cartas = [];
    for (let copia = 0; copia < 8 / palos.length; copia += 1) for (const cual of palos) for (let numero = 0; numero < 13; numero += 1) cartas.push(copia * 52 + cual * 13 + numero);
    return cartas;
  }

  function empezar({ semilla, palos = 1 }) {
    const cuantos = PALOS[palos] ? Number(palos) : 1;
    const mazo = Solitario.barajar(baraja(PALOS[cuantos]), semilla);
    const columnas = COLUMNAS.map((cual) => mazo.splice(-(cual < 4 ? 6 : 5)));
    return { juego: 'spider', palos: cuantos, mazo, columnas, tapadas: columnas.map((columna) => columna.length - 1), completas: [], puntos: PUNTOS_INICIALES };
  }

  const sigue = (abajo, encima) => valor(abajo) === valor(encima) + 1;
  const ligada = (abajo, encima) => sigue(abajo, encima) && palo(abajo) === palo(encima);

  function escalera(columna, tapadas = 0) {
    let n = Math.min(1, columna.length - tapadas);
    while (n < columna.length - tapadas && ligada(columna.at(-n - 1), columna.at(-n))) n += 1;
    return n;
  }

  function cogidas(estado, monton, n = 1) {
    const cual = indice(monton);
    const columna = monton[0] === 'c' ? estado.columnas[cual] : null;
    return columna && n >= 1 && n <= escalera(columna, estado.tapadas[cual]) ? columna.slice(-n) : [];
  }

  function reparte(estado) {
    if (!estado.mazo.length) return false;
    const enMesa = estado.columnas.reduce((total, columna) => total + columna.length, 0);
    return enMesa < COLUMNAS.length || estado.columnas.every((columna) => columna.length > 0);
  }

  function vale(estado, jugada) {
    const { de, a, n } = partir(jugada);
    if (de === 'mz') return a === 'cc' && reparte(estado);
    const cartas = cogidas(estado, de, n);
    const columna = a[0] === 'c' ? estado.columnas[indice(a)] : null;
    if (!cartas.length || !columna || de === a) return false;
    return !columna.length || sigue(columna.at(-1), cartas[0]);
  }

  function asentar(estado, cual) {
    const columna = estado.columnas[cual];
    if (escalera(columna, estado.tapadas[cual]) >= 13 && valor(columna.at(-13)) === 13) {
      estado.completas.push(columna.splice(-13).reverse());
      estado.puntos += 100;
    }
    if (columna.length && columna.length === estado.tapadas[cual]) estado.tapadas[cual] -= 1;
  }

  function mover(anterior, jugada) {
    if (!vale(anterior, jugada)) throw new Error(`illegal_move ${jugada}`);
    const estado = copiar(anterior);
    const { de, a, n } = partir(jugada);
    if (de === 'mz') {
      for (const cual of COLUMNAS) {
        if (estado.mazo.length) estado.columnas[cual].push(estado.mazo.pop());
        asentar(estado, cual);
      }
      return estado;
    }
    estado.puntos = Math.max(0, estado.puntos - 1);
    estado.columnas[indice(a)].push(...estado.columnas[indice(de)].splice(-n));
    asentar(estado, indice(a));
    asentar(estado, indice(de));
    return estado;
  }

  function destinos(estado, de, n = 1) {
    return COLUMNAS.map((cual) => `c${cual}`).filter((a) => vale(estado, juntar(de, a, n)));
  }

  function jugadas(estado) {
    const lista = [];
    for (const cual of COLUMNAS) {
      const largo = escalera(estado.columnas[cual], estado.tapadas[cual]);
      for (let n = 1; n <= largo; n += 1) for (const a of destinos(estado, `c${cual}`, n)) lista.push(juntar(`c${cual}`, a, n));
    }
    if (reparte(estado)) lista.push('mzcc1');
    return lista;
  }

  const ganada = (estado) => estado.completas.length === 8;
  const resuelta = () => false;
  const automatica = () => null;
  const rematar = () => null;

  const PESOS = { completa: 200, vacia: 20, tapada: 12, oculta: 9, ligada: 4, tramo: 0.5, suelta: -3, rota: -6, rey: 4 };

  function notaDeColumna(columna, ocultas) {
    if (!columna.length) return PESOS.vacia;
    let total = ocultas ? -PESOS.tapada - ocultas * PESOS.oculta : 0;
    let tramo = 1;
    for (let puesto = ocultas + 1; puesto < columna.length; puesto += 1) {
      const abajo = columna[puesto - 1];
      const encima = columna[puesto];
      if (ligada(abajo, encima)) {
        tramo += 1;
        total += PESOS.ligada + tramo * PESOS.tramo;
      } else {
        total += sigue(abajo, encima) ? PESOS.suelta : PESOS.rota;
        tramo = 1;
      }
    }
    return !ocultas && valor(columna[0]) === 13 ? total + PESOS.rey : total;
  }

  function nodoDe({ columnas, tapadas, completas }) {
    const notas = columnas.map((columna, cual) => notaDeColumna(columna, tapadas[cual]));
    return { columnas, tapadas, notas, largos: columnas.map((columna, cual) => escalera(columna, tapadas[cual])), completas: completas.length, nota: notas.reduce((suma, nota) => suma + nota, completas.length * PESOS.completa) };
  }

  function siguienteNodo(nodo, de, a, n) {
    const columnas = [...nodo.columnas];
    const tapadas = [...nodo.tapadas];
    const notas = [...nodo.notas];
    const largos = [...nodo.largos];
    let { completas } = nodo;
    columnas[a] = [...columnas[a], ...columnas[de].slice(-n)];
    columnas[de] = columnas[de].slice(0, -n);
    if (escalera(columnas[a], tapadas[a]) === 13) {
      columnas[a] = columnas[a].slice(0, -13);
      completas += 1;
    }
    let { nota } = nodo;
    nota += (completas - nodo.completas) * PESOS.completa;
    for (const cual of [de, a]) {
      if (columnas[cual].length && columnas[cual].length === tapadas[cual]) tapadas[cual] -= 1;
      notas[cual] = notaDeColumna(columnas[cual], tapadas[cual]);
      largos[cual] = escalera(columnas[cual], tapadas[cual]);
      nota += notas[cual] - nodo.notas[cual];
    }
    return { columnas, tapadas, notas, largos, completas, nota, previo: nodo, jugada: juntar(`c${de}`, `c${a}`, n), destapa: tapadas[de] < nodo.tapadas[de] || tapadas[a] < nodo.tapadas[a] };
  }

  function hijos(nodo) {
    const lista = [];
    const vacia = nodo.columnas.findIndex((columna) => !columna.length);
    for (const de of COLUMNAS) {
      const columna = nodo.columnas[de];
      for (let n = 1; n <= nodo.largos[de]; n += 1) {
        const carta = columna.at(-n);
        for (const a of COLUMNAS) {
          if (a === de) continue;
          const destino = nodo.columnas[a];
          if (destino.length ? sigue(destino.at(-1), carta) : a === vacia && n < columna.length) lista.push(siguienteNodo(nodo, de, a, n));
        }
      }
    }
    return lista;
  }

  const huella = ({ columnas }) => columnas.map((columna) => String.fromCharCode(...columna.map((carta) => (carta % 52) + 40))).sort().join('|');

  function pasosHasta(nodo) {
    const pasos = [];
    for (let actual = nodo; actual.previo; actual = actual.previo) pasos.push(actual.jugada);
    return pasos.reverse();
  }

  function rellenar(inicio) {
    const pasos = [];
    let estado = inicio;
    while (!reparte(estado)) {
      const vacia = `c${estado.columnas.findIndex((columna) => !columna.length)}`;
      let mejor = null;
      for (const jugada of jugadas(estado)) {
        const { de, a, n } = partir(jugada);
        if (a !== vacia || estado.columnas[indice(de)].length === n) continue;
        const siguiente = mover(estado, jugada);
        const { nota } = nodoDe(siguiente);
        if (!mejor || nota > mejor.nota) mejor = { nota, jugada, siguiente };
      }
      pasos.push(mejor.jugada);
      estado = mejor.siguiente;
    }
    return { estado, pasos };
  }

  function plan(estado) {
    const raiz = nodoDe(estado);
    const vistos = new Set([huella(raiz)]);
    let mejor = null;
    let haz = [raiz];
    for (let hondura = 0; hondura < HONDURA && haz.length; hondura += 1) {
      const nuevos = [];
      for (const nodo of haz) {
        for (const hijo of hijos(nodo)) {
          const nombre = huella(hijo);
          if (vistos.has(nombre)) continue;
          vistos.add(nombre);
          const mejora = hijo.nota - hondura;
          if (hijo.nota > raiz.nota && (!mejor || mejora > mejor.mejora)) mejor = { nodo: hijo, mejora };
          if (!hijo.destapa) nuevos.push(hijo);
        }
      }
      haz = nuevos.sort((uno, otro) => otro.nota - uno.nota).slice(0, HAZ);
    }
    if (mejor) return pasosHasta(mejor.nodo);
    if (!estado.mazo.length) return [];
    return [...rellenar(estado).pasos, 'mzcc1'];
  }

  const pista = (estado) => plan(estado)[0] ?? null;

  function alTocar(estado, de, n = 1) {
    const lista = destinos(estado, de, n);
    const [carta] = cogidas(estado, de, n);
    const columna = (a) => estado.columnas[indice(a)];
    const entera = de[0] === 'c' && columna(de).length === n;
    const delPalo = lista.filter((a) => columna(a).length && ligada(columna(a).at(-1), carta));
    const larga = delPalo.sort((una, otra) => escalera(columna(otra), estado.tapadas[indice(otra)]) - escalera(columna(una), estado.tapadas[indice(una)]))[0];
    const a = larga ?? lista.find((otra) => columna(otra).length) ?? (entera ? undefined : lista[0]);
    return a ? juntar(de, a, n) : null;
  }

  return { montones: [...COLUMNAS.map((cual) => `c${cual}`), 'mz', 'cc'], empezar, cogidas, escalera, reparte, vale, mover, destinos, jugadas, ganada, resuelta, automatica, rematar, nodoDe, hijos, huella, pasosHasta, rellenar, plan, PESOS, pista, alTocar };
})();
