const MotorSudoku = (() => {
  const TECNICAS = ['ocultaCaja', 'ocultaLinea', 'unica', 'apuntada', 'parDesnudo', 'parOculto', 'trioDesnudo', 'trioOculto', 'xwing', 'xywing'];
  const nivelDeTecnica = (nombre) => TECNICAS.indexOf(nombre);
  const NIVELES = {
    peques: { n: 6, tope: 'unica', pide: 'ocultaCaja', pistas: 14, intentos: 1 },
    facil: { n: 9, tope: 'ocultaLinea', pide: 'ocultaCaja', pistas: 38, intentos: 1 },
    normal: { n: 9, tope: 'unica', pide: 'unica', pistas: 30, intentos: 30 },
    dificil: { n: 9, tope: 'parOculto', pide: 'apuntada', pistas: 22, intentos: 30 },
    experto: { n: 9, tope: 'xywing', pide: 'trioDesnudo', pistas: 20, intentos: 40, suelta: true },
  };
  const formas = new Map();

  function forma(n) {
    if (formas.has(n)) return formas.get(n);
    const alto = n === 6 ? 2 : 3;
    const ancho = n / alto;
    const rango = Array.from({ length: n }, (_nada, i) => i);
    const filas = rango.map((f) => rango.map((c) => f * n + c));
    const columnas = rango.map((c) => rango.map((f) => f * n + c));
    const cajas = rango.map((k) => rango.map((i) => (Math.floor(k / alto) * alto + Math.floor(i / ancho)) * n + (k % alto) * ancho + (i % ancho)));
    const unidades = [...cajas, ...filas, ...columnas];
    const cajaDe = Array(n * n);
    cajas.forEach((celdas, k) => celdas.forEach((celda) => (cajaDe[celda] = k)));
    const vecinas = Array.from({ length: n * n }, (_nada, celda) => [...new Set(unidades.filter((unidad) => unidad.includes(celda)).flat())].filter((otra) => otra !== celda));
    const hecha = { n, alto, ancho, filas, columnas, cajas, unidades, cajaDe, vecinas, todas: (1 << n) - 1, celdas: n * n };
    formas.set(n, hecha);
    return hecha;
  }

  const cuantas = (mascara) => {
    let total = 0;
    for (let resto = mascara; resto; resto &= resto - 1) total += 1;
    return total;
  };
  const cifraDe = (bit) => 32 - Math.clz32(bit);
  const cifras = (mascara) => {
    const lista = [];
    for (let resto = mascara; resto; resto &= resto - 1) lista.push(cifraDe(resto & -resto));
    return lista;
  };

  function candidatas(valores, { celdas, vecinas, todas }) {
    const posibles = new Uint16Array(celdas);
    for (let celda = 0; celda < celdas; celda += 1) {
      if (valores[celda]) continue;
      let usadas = 0;
      for (const otra of vecinas[celda]) if (valores[otra]) usadas |= 1 << (valores[otra] - 1);
      posibles[celda] = todas & ~usadas;
    }
    return posibles;
  }

  const tipoDeUnidad = (indice, n) => (indice < n ? 'caja' : indice < n * 2 ? 'fila' : 'columna');

  function buscarOculta(posibles, { unidades, n }, desde, hasta, tecnica) {
    for (let u = desde; u < hasta; u += 1) {
      let una = 0;
      let mas = 0;
      for (const celda of unidades[u]) {
        mas |= una & posibles[celda];
        una |= posibles[celda];
      }
      const solas = una & ~mas;
      if (!solas) continue;
      const bit = solas & -solas;
      return { tecnica, celda: unidades[u].find((celda) => posibles[celda] & bit), valor: cifraDe(bit), donde: tipoDeUnidad(u, n), unidad: unidades[u] };
    }
    return null;
  }

  function buscarUnica(posibles, { celdas, vecinas }) {
    for (let celda = 0; celda < celdas; celda += 1) {
      const mascara = posibles[celda];
      if (mascara && !(mascara & (mascara - 1))) return { tecnica: 'unica', celda, valor: cifraDe(mascara), unidad: vecinas[celda] };
    }
    return null;
  }

  const poda = (tecnica, posibles, celdas, mascara, datos) => {
    const quitar = celdas.filter((celda) => posibles[celda] & mascara);
    return quitar.length ? { tecnica, quitar, mascara, cifras: cifras(mascara), ...datos } : null;
  };

  function buscarApuntada(posibles, { unidades, cajas, cajaDe, n }) {
    for (let u = 0; u < unidades.length; u += 1) {
      for (let cifra = 0; cifra < n; cifra += 1) {
        const bit = 1 << cifra;
        const donde = unidades[u].filter((celda) => posibles[celda] & bit);
        if (donde.length < 2) continue;
        const cruces =
          u < n
            ? [
                { mismas: donde.every((celda) => Math.floor(celda / n) === Math.floor(donde[0] / n)), otra: n + Math.floor(donde[0] / n), hacia: 'fila' },
                { mismas: donde.every((celda) => celda % n === donde[0] % n), otra: n * 2 + (donde[0] % n), hacia: 'columna' },
              ]
            : [{ mismas: donde.every((celda) => cajaDe[celda] === cajaDe[donde[0]]), otra: cajaDe[donde[0]], hacia: 'caja' }];
        for (const { mismas, otra, hacia } of cruces) {
          if (!mismas) continue;
          const paso = poda('apuntada', posibles, (u < n ? unidades[otra] : cajas[otra]).filter((celda) => !donde.includes(celda)), bit, { donde: tipoDeUnidad(u, n), hacia, claves: donde });
          if (paso) return paso;
        }
      }
    }
    return null;
  }

  function* grupos(lista, k, desde = 0, elegidas = []) {
    if (elegidas.length === k) {
      yield elegidas;
      return;
    }
    for (let i = desde; i <= lista.length - (k - elegidas.length); i += 1) yield* grupos(lista, k, i + 1, [...elegidas, lista[i]]);
  }

  function buscarDesnudas(posibles, { unidades, n }, k, tecnica) {
    for (let u = 0; u < unidades.length; u += 1) {
      const libres = unidades[u].filter((celda) => posibles[celda]);
      if (libres.length <= k) continue;
      const aptas = libres.filter((celda) => cuantas(posibles[celda]) <= k);
      for (const grupo of grupos(aptas, k)) {
        const mascara = grupo.reduce((suma, celda) => suma | posibles[celda], 0);
        if (cuantas(mascara) !== k) continue;
        const paso = poda(tecnica, posibles, libres.filter((celda) => !grupo.includes(celda)), mascara, { donde: tipoDeUnidad(u, n), claves: grupo });
        if (paso) return paso;
      }
    }
    return null;
  }

  function buscarOcultas(posibles, { unidades, n, todas }, k, tecnica) {
    for (let u = 0; u < unidades.length; u += 1) {
      const libres = unidades[u].filter((celda) => posibles[celda]);
      if (libres.length <= k) continue;
      const sitios = [];
      for (let cifra = 0; cifra < n; cifra += 1) {
        const donde = libres.reduce((suma, celda, i) => suma | (posibles[celda] & (1 << cifra) ? 1 << i : 0), 0);
        if (donde && cuantas(donde) <= k) sitios.push({ cifra, donde });
      }
      for (const grupo of grupos(sitios, k)) {
        const donde = grupo.reduce((suma, sitio) => suma | sitio.donde, 0);
        if (cuantas(donde) !== k) continue;
        const suyas = grupo.reduce((suma, sitio) => suma | (1 << sitio.cifra), 0);
        const celdas = libres.filter((_celda, i) => donde & (1 << i));
        const paso = poda(tecnica, posibles, celdas, todas & ~suyas, { donde: tipoDeUnidad(u, n), claves: celdas });
        if (paso) return { ...paso, cifras: cifras(suyas) };
      }
    }
    return null;
  }

  function buscarXwing(posibles, { filas, columnas, n }) {
    for (const [lineas, cruzadas, donde] of [[filas, columnas, 'fila'], [columnas, filas, 'columna']]) {
      for (let cifra = 0; cifra < n; cifra += 1) {
        const bit = 1 << cifra;
        const dobles = [];
        lineas.forEach((linea, i) => {
          const sitios = linea.reduce((suma, celda, j) => suma | (posibles[celda] & bit ? 1 << j : 0), 0);
          if (cuantas(sitios) === 2) dobles.push({ i, sitios });
        });
        for (const [a, b] of grupos(dobles, 2)) {
          if (a.sitios !== b.sitios) continue;
          const cruces = cifras(a.sitios).map((sitio) => sitio - 1);
          const claves = cruces.flatMap((j) => [lineas[a.i][j], lineas[b.i][j]]);
          const paso = poda('xwing', posibles, cruces.flatMap((j) => cruzadas[j]).filter((celda) => !claves.includes(celda)), bit, { donde, claves });
          if (paso) return paso;
        }
      }
    }
    return null;
  }

  function buscarXywing(posibles, { vecinas, celdas }) {
    for (let eje = 0; eje < celdas; eje += 1) {
      if (cuantas(posibles[eje]) !== 2) continue;
      const alas = vecinas[eje].filter((celda) => cuantas(posibles[celda]) === 2 && cuantas(posibles[celda] & posibles[eje]) === 1);
      for (const [a, b] of grupos(alas, 2)) {
        const comun = posibles[a] & posibles[b];
        if (cuantas(comun) !== 1 || comun & posibles[eje] || (posibles[a] | posibles[b] | posibles[eje]) !== (posibles[eje] | comun) || (posibles[a] & posibles[eje]) === (posibles[b] & posibles[eje])) continue;
        const paso = poda('xywing', posibles, vecinas[a].filter((celda) => celda !== eje && vecinas[b].includes(celda)), comun, { claves: [eje, a, b] });
        if (paso) return paso;
      }
    }
    return null;
  }

  const BUSQUEDAS = [
    (posibles, tabla) => buscarOculta(posibles, tabla, 0, tabla.n, 'ocultaCaja'),
    (posibles, tabla) => buscarOculta(posibles, tabla, tabla.n, tabla.n * 3, 'ocultaLinea'),
    (posibles, tabla) => buscarUnica(posibles, tabla),
    (posibles, tabla) => buscarApuntada(posibles, tabla),
    (posibles, tabla) => buscarDesnudas(posibles, tabla, 2, 'parDesnudo'),
    (posibles, tabla) => buscarOcultas(posibles, tabla, 2, 'parOculto'),
    (posibles, tabla) => buscarDesnudas(posibles, tabla, 3, 'trioDesnudo'),
    (posibles, tabla) => buscarOcultas(posibles, tabla, 3, 'trioOculto'),
    (posibles, tabla) => buscarXwing(posibles, tabla),
    (posibles, tabla) => buscarXywing(posibles, tabla),
  ];

  function siguientePaso(posibles, tabla, tope = BUSQUEDAS.length - 1) {
    for (let t = 0; t <= tope; t += 1) {
      const paso = BUSQUEDAS[t](posibles, tabla);
      if (paso) return paso;
    }
    return null;
  }

  function aplicar(paso, valores, posibles, { vecinas }) {
    if (paso.quitar) {
      for (const celda of paso.quitar) posibles[celda] &= ~paso.mascara;
      return;
    }
    valores[paso.celda] = paso.valor;
    posibles[paso.celda] = 0;
    for (const otra of vecinas[paso.celda]) posibles[otra] &= ~(1 << (paso.valor - 1));
  }

  function razonar(inicio, tope = BUSQUEDAS.length - 1) {
    const tabla = forma(Math.sqrt(inicio.length));
    const valores = [...inicio];
    const posibles = candidatas(valores, tabla);
    let faltan = valores.filter((valor) => !valor).length;
    let maxima = -1;
    while (faltan) {
      const paso = siguientePaso(posibles, tabla, tope);
      if (!paso) return { resuelto: false, valores, maxima };
      maxima = Math.max(maxima, nivelDeTecnica(paso.tecnica));
      aplicar(paso, valores, posibles, tabla);
      if (!paso.quitar) faltan -= 1;
    }
    return { resuelto: true, valores, maxima };
  }

  function soluciones(inicio, limite = 2, azar = null) {
    const tabla = forma(Math.sqrt(inicio.length));
    const valores = [...inicio];
    const halladas = [];
    const probar = (posibles) => {
      let mejor = -1;
      let menos = 99;
      for (let celda = 0; celda < tabla.celdas; celda += 1) {
        if (valores[celda]) continue;
        const opciones = cuantas(posibles[celda]);
        if (opciones < menos) {
          menos = opciones;
          mejor = celda;
          if (opciones < 2) break;
        }
      }
      if (mejor < 0) {
        halladas.push([...valores]);
        return;
      }
      if (!menos) return;
      const opciones = cifras(posibles[mejor]);
      for (const valor of azar ? azar.barajar(opciones) : opciones) {
        const copia = posibles.slice();
        aplicar({ celda: mejor, valor }, valores, copia, tabla);
        probar(copia);
        valores[mejor] = 0;
        if (halladas.length >= limite) return;
      }
    };
    probar(candidatas(valores, tabla));
    return halladas;
  }

  function* crear(semilla, nivel) {
    const { n, tope, pide, pistas, intentos, suelta = false } = NIVELES[nivel];
    const azar = Azar.crear(semilla);
    const limite = nivelDeTecnica(tope);
    const minima = nivelDeTecnica(pide);
    let mejor = null;
    for (let intento = 0; intento < intentos; intento += 1) {
      const solucion = soluciones(Array(n * n).fill(0), 1, azar)[0];
      const tablero = [...solucion];
      let quedan = n * n;
      yield;
      for (const celda of azar.barajar(solucion.map((_valor, i) => i))) {
        const pareja = suelta ? celda : n * n - 1 - celda;
        if (!tablero[celda] || quedan <= pistas) continue;
        const antes = [tablero[celda], tablero[pareja]];
        tablero[celda] = 0;
        tablero[pareja] = 0;
        if (razonar(tablero, limite).resuelto) quedan -= celda === pareja ? 1 : 2;
        else [tablero[celda], tablero[pareja]] = antes;
        yield;
      }
      const { maxima } = razonar(tablero, limite);
      if (!mejor || maxima > mejor.maxima) mejor = { n, tablero, solucion, maxima };
      if (maxima >= minima) break;
    }
    return mejor;
  }

  return { NIVELES, TECNICAS, forma, candidatas, siguientePaso, aplicar, razonar, soluciones, crear, cifras, cuantas };
})();
