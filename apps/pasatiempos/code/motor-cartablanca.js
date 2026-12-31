const MotorCartaBlanca = (() => {
  const { valor, palo, alterna, copiar, partir, juntar, indice, subible, subidaSegura } = Solitario;
  const COLUMNAS = [0, 1, 2, 3, 4, 5, 6, 7];
  const CELDAS = [0, 1, 2, 3];
  const MONTONES = ['b0', 'b1', 'b2', 'b3', ...COLUMNAS.map((cual) => `c${cual}`), ...CELDAS.map((cual) => `l${cual}`)];
  const BARAJA = Array.from({ length: 52 }, (_nada, carta) => carta);

  function empezar({ semilla }) {
    const columnas = COLUMNAS.map(() => []);
    Solitario.barajar(BARAJA, semilla).forEach((carta, puesto) => columnas[puesto % 8].push(carta));
    return { juego: 'cartablanca', columnas, celdas: [null, null, null, null], bases: [0, 0, 0, 0] };
  }

  function escalera(columna) {
    let n = Math.min(1, columna.length);
    while (n < columna.length && alterna(columna.at(-n - 1), columna.at(-n))) n += 1;
    return n;
  }

  function cogidas(estado, monton, n = 1) {
    const cual = indice(monton);
    if (monton[0] === 'l') return n === 1 && estado.celdas[cual] !== null ? [estado.celdas[cual]] : [];
    if (monton[0] !== 'c' || n < 1) return [];
    const columna = estado.columnas[cual] ?? [];
    return n <= escalera(columna) ? columna.slice(-n) : [];
  }

  function caben(estado, destino) {
    const libres = estado.celdas.filter((carta) => carta === null).length;
    const vacias = estado.columnas.filter((columna, cual) => !columna.length && `c${cual}` !== destino).length;
    return (libres + 1) * 2 ** vacias;
  }

  function vale(estado, jugada) {
    const { de, a, n } = partir(jugada);
    const cartas = cogidas(estado, de, n);
    if (!cartas.length || de === a) return false;
    const cual = indice(a);
    if (a[0] === 'b') return n === 1 && cual === palo(cartas[0]) && subible(cartas[0], estado.bases);
    if (a[0] === 'l') return n === 1 && estado.celdas[cual] === null;
    const columna = a[0] === 'c' ? estado.columnas[cual] : null;
    if (!columna || n > caben(estado, a)) return false;
    return !columna.length || alterna(columna.at(-1), cartas[0]);
  }

  function mover(anterior, jugada) {
    if (!vale(anterior, jugada)) throw new Error(`illegal_move ${jugada}`);
    const estado = copiar(anterior);
    const { de, a, n } = partir(jugada);
    const cartas = cogidas(estado, de, n);
    if (de[0] === 'l') estado.celdas[indice(de)] = null;
    else estado.columnas[indice(de)].splice(-n);
    if (a[0] === 'b') estado.bases[indice(a)] += 1;
    else if (a[0] === 'l') [estado.celdas[indice(a)]] = cartas;
    else estado.columnas[indice(a)].push(...cartas);
    return estado;
  }

  function destinos(estado, de, n = 1) {
    return MONTONES.filter((a) => vale(estado, juntar(de, a, n)));
  }

  function jugadas(estado) {
    const lista = [];
    for (const de of MONTONES) {
      const largo = de[0] === 'c' ? escalera(estado.columnas[indice(de)]) : 1;
      for (let n = 1; n <= largo; n += 1) for (const a of destinos(estado, de, n)) lista.push(juntar(de, a, n));
    }
    return lista;
  }

  const ganada = (estado) => estado.bases.every((cuantas) => cuantas === 13);
  const ordenada = (columna) => columna.every((carta, puesto) => !puesto || valor(columna[puesto - 1]) >= valor(carta));
  const resuelta = (estado) => !ganada(estado) && estado.columnas.every(ordenada);

  function subida(estado, filtro) {
    for (const de of MONTONES) {
      const [carta] = cogidas(estado, de);
      if (carta !== undefined && filtro(carta, estado.bases)) return juntar(de, `b${palo(carta)}`);
    }
    return null;
  }

  const automatica = (estado) => subida(estado, subidaSegura);
  const rematar = (estado) => subida(estado, subible);

  function alTocar(estado, de, n = 1) {
    const lista = destinos(estado, de, n);
    const entera = de[0] === 'c' && estado.columnas[indice(de)].length === n;
    const gusto = [
      (a) => a[0] === 'b',
      (a) => a[0] === 'c' && estado.columnas[indice(a)].length > 0,
      (a) => a[0] === 'c' && !entera && (n > 1 || de[0] === 'l'),
      (a) => a[0] === 'l' && de[0] === 'c',
      (a) => a[0] === 'c' && !entera,
    ];
    for (const sirve of gusto) {
      const a = lista.find(sirve);
      if (a) return juntar(de, a, n);
    }
    return null;
  }

  return { montones: MONTONES, empezar, cogidas, caben, escalera, vale, mover, destinos, jugadas, ganada, resuelta, automatica, rematar, alTocar };
})();
