const ResolverCartaBlanca = (() => {
  const { valor, palo, alterna, juntar, subible, subidaSegura } = Solitario;
  const CUBOS = 2000;

  function clave({ columnas, celdas }) {
    const letras = (cartas) => String.fromCharCode(...cartas.map((carta) => carta + 40));
    return `${columnas.map(letras).sort().join('!')}#${letras(celdas.filter((carta) => carta !== null).sort((una, otra) => una - otra))}`;
  }

  function distancia({ columnas, celdas, bases }) {
    let total = 0;
    for (const columna of columnas) {
      let menor = 99;
      for (let puesto = 0; puesto < columna.length; puesto += 1) {
        const carta = columna[puesto];
        if (valor(carta) > menor) total += 2;
        else menor = valor(carta);
        if (puesto && !alterna(columna[puesto - 1], carta)) total += 1;
        if (bases[palo(carta)] === valor(carta) - 1) total += (columna.length - 1 - puesto) * 2;
      }
      if (!columna.length) total -= 3;
    }
    for (const carta of celdas) if (carta !== null) total += 3;
    return total + 2 * (52 - bases[0] - bases[1] - bases[2] - bases[3]);
  }

  function aplicar(nodo, de, a, n) {
    const columnas = [...nodo.columnas];
    const celdas = [...nodo.celdas];
    const bases = [...nodo.bases];
    let cartas;
    if (de[0] === 'l') {
      cartas = [celdas[de[1]]];
      celdas[de[1]] = null;
    } else {
      cartas = columnas[de[1]].slice(-n);
      columnas[de[1]] = columnas[de[1]].slice(0, -n);
    }
    if (a[0] === 'b') bases[a[1]] += 1;
    else if (a[0] === 'l') [celdas[a[1]]] = cartas;
    else columnas[a[1]] = [...columnas[a[1]], ...cartas];
    return { columnas, celdas, bases };
  }

  function recoger(nodo, pasos) {
    let actual = nodo;
    for (;;) {
      let jugada = null;
      for (let cual = 0; cual < 12 && !jugada; cual += 1) {
        const carta = cual < 8 ? actual.columnas[cual].at(-1) : actual.celdas[cual - 8];
        if (carta !== undefined && carta !== null && subidaSegura(carta, actual.bases)) jugada = [cual < 8 ? `c${cual}` : `l${cual - 8}`, `b${palo(carta)}`];
      }
      if (!jugada) return actual;
      actual = aplicar(actual, jugada[0], jugada[1], 1);
      pasos.push(juntar(jugada[0], jugada[1]));
    }
  }

  function siguientes(nodo) {
    const { columnas, celdas, bases } = nodo;
    const lista = [];
    const hueco = celdas.indexOf(null);
    const vacia = columnas.findIndex((columna) => !columna.length);
    const libres = celdas.filter((carta) => carta === null).length;
    const vacias = columnas.filter((columna) => !columna.length).length;
    const origen = (de, columna, largo) => {
      const carta = columna.at(-1);
      if (subible(carta, bases)) lista.push([de, `b${palo(carta)}`, 1]);
      for (let a = 0; a < 8; a += 1) {
        const destino = columnas[a];
        if (!destino.length || `c${a}` === de) continue;
        for (let n = 1; n <= largo; n += 1) {
          if (!alterna(destino.at(-1), columna.at(-n))) continue;
          if (n <= (libres + 1) * 2 ** vacias) lista.push([de, `c${a}`, n]);
          break;
        }
      }
      if (vacia >= 0 && largo < columna.length) {
        const tope = Math.min(largo, (libres + 1) * 2 ** (vacias - 1));
        for (let n = tope; n >= 1; n -= 1) lista.push([de, `c${vacia}`, n]);
      }
      if (hueco >= 0 && de[0] === 'c') lista.push([de, `l${hueco}`, 1]);
    };
    columnas.forEach((columna, cual) => {
      if (!columna.length) return;
      let largo = 1;
      while (largo < columna.length && alterna(columna.at(-largo - 1), columna.at(-largo))) largo += 1;
      origen(`c${cual}`, columna, largo);
    });
    celdas.forEach((carta, cual) => {
      if (carta === null) return;
      if (vacia >= 0) lista.push([`l${cual}`, `c${vacia}`, 1]);
      origen(`l${cual}`, [carta], 1);
    });
    return lista;
  }

  function buscar(estado, { nodos: limite = 60000 } = {}) {
    const pasos = [];
    const inicio = { ...recoger({ columnas: estado.columnas, celdas: estado.celdas, bases: estado.bases }, pasos), previo: null, pasos };
    const cubos = Array.from({ length: CUBOS }, () => []);
    const vistos = new Set([clave(inicio)]);
    let menor = Math.max(0, distancia(inicio));
    let nodos = 0;
    let resultado = null;
    cubos[menor].push(inicio);

    const camino = (nodo) => {
      const tramos = [];
      for (let actual = nodo; actual; actual = actual.previo) tramos.push(actual.pasos);
      return tramos.reverse().flat();
    };

    function abrir(nodo) {
      if (nodo.bases.every((cuantas) => cuantas === 13)) {
        resultado = { gana: true, nodos, pasos: camino(nodo) };
        return;
      }
      for (const [de, a, n] of siguientes(nodo)) {
        const suyos = [juntar(de, a, n)];
        const siguiente = recoger(aplicar(nodo, de, a, n), suyos);
        const nombre = clave(siguiente);
        if (vistos.has(nombre)) continue;
        vistos.add(nombre);
        siguiente.previo = nodo;
        siguiente.pasos = suyos;
        const cubo = Math.min(CUBOS - 1, Math.max(0, distancia(siguiente)));
        cubos[cubo].push(siguiente);
        if (cubo < menor) menor = cubo;
      }
    }

    return {
      avanzar(cuantos = 400) {
        for (let paso = 0; paso < cuantos && !resultado; paso += 1) {
          while (menor < CUBOS && !cubos[menor].length) menor += 1;
          if (menor === CUBOS) resultado = { gana: false, nodos };
          else if (nodos >= limite) resultado = { gana: null, nodos };
          else {
            nodos += 1;
            abrir(cubos[menor].pop());
          }
        }
        return resultado;
      },
    };
  }

  function resolver(estado, opciones) {
    const busqueda = buscar(estado, opciones);
    let resultado = null;
    while (!resultado) resultado = busqueda.avanzar(1000);
    return resultado;
  }

  return { buscar, resolver };
})();
