const MotorKlondike = (() => {
  const { valor, palo, alterna, copiar, partir, juntar, indice, subible, subidaSegura } = Solitario;
  const COLUMNAS = [0, 1, 2, 3, 4, 5, 6];
  const MONTONES = ['b0', 'b1', 'b2', 'b3', ...COLUMNAS.map((columna) => `c${columna}`)];
  const BARAJA = Array.from({ length: 52 }, (_nada, carta) => carta);

  function empezar({ semilla, robar = 1 }) {
    const mazo = Solitario.barajar(BARAJA, semilla);
    const columnas = COLUMNAS.map((columna) => mazo.splice(-(columna + 1)));
    return { juego: 'klondike', robar: robar === 3 ? 3 : 1, mazo, descarte: [], bases: [0, 0, 0, 0], columnas, tapadas: [...COLUMNAS], vueltas: 0, puntos: 0 };
  }

  function cogidas(estado, monton, n = 1) {
    if (monton === 'ds') return n === 1 ? estado.descarte.slice(-1) : [];
    const cual = indice(monton);
    if (monton[0] === 'b') return n === 1 && estado.bases[cual] ? [cual * 13 + estado.bases[cual] - 1] : [];
    if (monton[0] !== 'c' || n < 1) return [];
    const columna = estado.columnas[cual] ?? [];
    return n <= columna.length - estado.tapadas[cual] ? columna.slice(-n) : [];
  }

  function admite(estado, monton, cartas) {
    if (!cartas.length) return false;
    if (monton[0] === 'b') return cartas.length === 1 && indice(monton) === palo(cartas[0]) && subible(cartas[0], estado.bases);
    if (monton[0] !== 'c') return false;
    const columna = estado.columnas[indice(monton)];
    if (!columna) return false;
    return columna.length ? alterna(columna.at(-1), cartas[0]) : valor(cartas[0]) === 13;
  }

  function vale(estado, jugada) {
    const { de, a, n } = partir(jugada);
    if (de === 'mz') return a === 'ds' && estado.mazo.length > 0;
    if (de === 'ds' && a === 'mz') return !estado.mazo.length && estado.descarte.length > 0;
    return de !== a && !(de[0] === 'b' && a[0] === 'b') && admite(estado, a, cogidas(estado, de, n));
  }

  function mover(anterior, jugada) {
    if (!vale(anterior, jugada)) throw new Error(`illegal_move ${jugada}`);
    const estado = copiar(anterior);
    const { de, a, n } = partir(jugada);
    const suma = (puntos) => {
      estado.puntos = Math.max(0, estado.puntos + puntos);
    };
    if (de === 'mz') {
      estado.descarte.push(...estado.mazo.splice(-estado.robar).reverse());
      return estado;
    }
    if (a === 'mz') {
      estado.mazo = estado.descarte.reverse();
      estado.descarte = [];
      estado.vueltas += 1;
      if (estado.robar === 1) suma(-100);
      return estado;
    }
    const cartas = cogidas(estado, de, n);
    if (de === 'ds') estado.descarte.pop();
    else if (de[0] === 'b') estado.bases[indice(de)] -= 1;
    else {
      const cual = indice(de);
      estado.columnas[cual].splice(-n);
      if (estado.columnas[cual].length && estado.columnas[cual].length === estado.tapadas[cual]) {
        estado.tapadas[cual] -= 1;
        suma(5);
      }
    }
    if (a[0] === 'b') {
      estado.bases[indice(a)] += 1;
      suma(10);
    } else {
      estado.columnas[indice(a)].push(...cartas);
      if (de === 'ds') suma(5);
      if (de[0] === 'b') suma(-15);
    }
    return estado;
  }

  function destinos(estado, de, n = 1) {
    return MONTONES.filter((a) => vale(estado, juntar(de, a, n)));
  }

  function jugadas(estado) {
    const lista = [];
    const origenes = ['ds', ...MONTONES];
    for (const de of origenes) {
      const largo = de[0] === 'c' ? estado.columnas[indice(de)].length - estado.tapadas[indice(de)] : 1;
      for (let n = 1; n <= largo; n += 1) for (const a of destinos(estado, de, n)) lista.push(juntar(de, a, n));
    }
    if (estado.mazo.length) lista.push('mzds1');
    else if (estado.descarte.length) lista.push('dsmz1');
    return lista;
  }

  const ganada = (estado) => estado.bases.every((cuantas) => cuantas === 13);
  const resuelta = (estado) => !ganada(estado) && estado.tapadas.every((cuantas) => !cuantas) && (estado.robar === 1 || !(estado.mazo.length + estado.descarte.length));

  function subida(estado, filtro) {
    for (const de of ['ds', ...COLUMNAS.map((columna) => `c${columna}`)]) {
      const [carta] = cogidas(estado, de);
      if (carta !== undefined && filtro(carta, estado.bases)) return juntar(de, `b${palo(carta)}`);
    }
    return null;
  }

  const automatica = (estado) => subida(estado, subidaSegura);

  function rematar(estado) {
    return subida(estado, subible) ?? (estado.mazo.length ? 'mzds1' : 'dsmz1');
  }

  function utilidad(estado, jugada) {
    const { de, a, n } = partir(jugada);
    if (de[0] === 'b') return 0;
    const cual = indice(de);
    const [carta] = cogidas(estado, de, n);
    const destapa = de[0] === 'c' && estado.tapadas[cual] > 0 && estado.columnas[cual].length - n === estado.tapadas[cual];
    const vacia = de[0] === 'c' && estado.columnas[cual].length === n;
    if (a[0] === 'b') return subidaSegura(carta, estado.bases) ? 100 : destapa ? 90 : 60;
    if (destapa) return 80 + estado.tapadas[cual];
    if (de === 'ds') return 50 + valor(carta) / 13;
    if (vacia) return valor(carta) !== 13 && reyEsperando(estado, cual) ? 70 : 0;
    const debajo = estado.columnas[cual].at(-n - 1);
    return n < estado.columnas[cual].length && subible(debajo, estado.bases) ? 40 : 0;
  }

  function reyEsperando(estado, salvo) {
    const enColumna = estado.columnas.some((columna, cual) => cual !== salvo && estado.tapadas[cual] > 0 && valor(columna[estado.tapadas[cual]]) === 13);
    return enColumna || (estado.descarte.length > 0 && valor(estado.descarte.at(-1)) === 13);
  }

  function mejorDe(estado, lista) {
    let mejor = null;
    let nota = 0;
    for (const jugada of lista) {
      const suya = utilidad(estado, jugada);
      if (suya > nota) {
        mejor = jugada;
        nota = suya;
      }
    }
    return mejor;
  }

  function pista(estado) {
    const ahora = mejorDe(estado, jugadas(estado).filter((jugada) => jugada !== 'mzds1' && jugada !== 'dsmz1'));
    if (ahora) return ahora;
    let siguiente = estado;
    const limite = 2 * Math.ceil((estado.mazo.length + estado.descarte.length) / estado.robar) + 2;
    for (let paso = 0; paso < limite; paso += 1) {
      const robo = siguiente.mazo.length ? 'mzds1' : 'dsmz1';
      if (!vale(siguiente, robo)) return null;
      siguiente = mover(siguiente, robo);
      if (destinos(siguiente, 'ds').length) return estado.mazo.length ? 'mzds1' : 'dsmz1';
    }
    return null;
  }

  function alTocar(estado, de, n = 1) {
    const lista = destinos(estado, de, n).filter((a) => !(de[0] === 'b' && a[0] === 'b'));
    if (!lista.length) return null;
    const base = lista.find((a) => a[0] === 'b');
    if (base) return juntar(de, base, n);
    const ocupada = lista.find((a) => estado.columnas[indice(a)].length);
    const pasear = de[0] === 'c' && estado.columnas[indice(de)].length === n;
    if (!ocupada && pasear) return null;
    return juntar(de, ocupada ?? lista[0], n);
  }

  return { montones: [...MONTONES, 'ds', 'mz'], empezar, cogidas, vale, mover, destinos, jugadas, ganada, resuelta, automatica, rematar, pista, alTocar };
})();
