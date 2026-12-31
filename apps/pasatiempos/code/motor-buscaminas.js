const MotorBuscaminas = (() => {
  const NIVELES = {
    facil: { columnas: 7, filas: 9, minas: 9, exige: 0 },
    normal: { columnas: 8, filas: 11, minas: 16, exige: 2 },
    dificil: { columnas: 10, filas: 14, minas: 30, exige: 5 },
  };
  const INTENTOS_POR_MINA = 150;
  const TAPADA = -1;
  const PISTA_GLOBAL_HASTA = 14;

  const formas = new Map();
  function forma(columnas, filas) {
    const clave = `${columnas}x${filas}`;
    if (!formas.has(clave)) {
      const total = columnas * filas;
      const cerca = Array.from({ length: total }, (_nada, celda) => {
        const salen = [];
        for (let df = -1; df <= 1; df += 1)
          for (let dc = -1; dc <= 1; dc += 1) {
            const fila = Math.floor(celda / columnas) + df;
            const columna = (celda % columnas) + dc;
            if ((df || dc) && fila >= 0 && fila < filas && columna >= 0 && columna < columnas) salen.push(fila * columnas + columna);
          }
        return salen;
      });
      const enTorno = cerca.map((unas, celda) => [...new Set(unas.flatMap((una) => cerca[una]))].filter((una) => una !== celda));
      formas.set(clave, { columnas, filas, total, cerca, enTorno });
    }
    return formas.get(clave);
  }

  const contar = (minas, { cerca, total }) => {
    const hay = new Set(minas);
    return Array.from({ length: total }, (_nada, celda) => (hay.has(celda) ? null : cerca[celda].filter((una) => hay.has(una)).length));
  };

  function destapar(visible, numeros, celda, { cerca }) {
    const nuevas = [];
    let borde = [celda];
    for (let paso = 0; borde.length; paso += 1) {
      const siguiente = [];
      for (const una of borde) {
        if (visible[una] !== TAPADA) continue;
        visible[una] = numeros[una];
        nuevas.push({ celda: una, paso });
        if (numeros[una] === 0) siguiente.push(...cerca[una]);
      }
      borde = siguiente;
    }
    return nuevas;
  }

  function siguientePaso(visible, sabidas, tablero, total) {
    const reglas = new Map();
    for (let celda = 0; celda < tablero.total; celda += 1) {
      if (visible[celda] <= 0) continue;
      let faltan = visible[celda];
      const libres = [];
      for (const una of tablero.cerca[celda]) {
        if (sabidas.has(una)) faltan -= 1;
        else if (visible[una] === TAPADA) libres.push(una);
      }
      if (!libres.length) continue;
      if (faltan === 0) return { regla: 'cumplido', claves: [celda], celdas: libres, mina: false, n: visible[celda] };
      if (faltan === libres.length) return { regla: 'justas', claves: [celda], celdas: libres, mina: true, n: visible[celda] };
      reglas.set(celda, { libres, faltan });
    }
    for (const [celda, a] of reglas) {
      for (const otra of tablero.enTorno[celda]) {
        const b = reglas.get(otra);
        if (!b) continue;
        const soloB = b.libres.filter((una) => !a.libres.includes(una));
        const comunes = b.libres.length - soloB.length;
        if (!soloB.length || !comunes) continue;
        const minimo = Math.max(0, a.faltan - (a.libres.length - comunes));
        const maximo = Math.min(comunes, a.faltan);
        if (b.faltan === minimo) return { regla: 'pareja', claves: [celda, otra], celdas: soloB, mina: false };
        if (b.faltan - maximo === soloB.length) return { regla: 'pareja', claves: [celda, otra], celdas: soloB, mina: true };
      }
    }
    const tapadas = visible.flatMap((valor, celda) => (valor === TAPADA && !sabidas.has(celda) ? [celda] : []));
    if (!tapadas.length || tapadas.length > PISTA_GLOBAL_HASTA) return null;
    return porRecuento(tapadas, total - sabidas.size, reglas);
  }

  function porRecuento(tapadas, faltan, reglas) {
    const lugar = new Map(tapadas.map((celda, i) => [celda, i]));
    const condiciones = [...reglas.values()].map((regla) => ({ mascara: regla.libres.reduce((suma, celda) => suma | (1 << lugar.get(celda)), 0), faltan: regla.faltan }));
    const bits = (numero) => {
      let cuantos = 0;
      for (let resto = numero; resto; resto &= resto - 1) cuantos += 1;
      return cuantos;
    };
    let siempre = -1;
    let alguna = 0;
    for (let mascara = 0; mascara < 1 << tapadas.length; mascara += 1) {
      if (bits(mascara) !== faltan || !condiciones.every((una) => bits(mascara & una.mascara) === una.faltan)) continue;
      siempre &= mascara;
      alguna |= mascara;
    }
    const seguras = tapadas.filter((_celda, i) => !(alguna & (1 << i)));
    if (seguras.length) return { regla: 'recuento', claves: [], celdas: seguras, mina: false, n: faltan };
    const minas = tapadas.filter((_celda, i) => siempre & (1 << i));
    return minas.length ? { regla: 'recuento', claves: [], celdas: minas, mina: true, n: faltan } : null;
  }

  function razonar(minas, inicio, tablero) {
    const numeros = contar(minas, tablero);
    const visible = Array(tablero.total).fill(TAPADA);
    const sabidas = new Set();
    let parejas = 0;
    let quedan = tablero.total - minas.length - destapar(visible, numeros, inicio, tablero).length;
    while (quedan > 0) {
      const paso = siguientePaso(visible, sabidas, tablero, minas.length);
      if (!paso) return { resuelto: false, quedan, parejas };
      if (paso.regla !== 'cumplido' && paso.regla !== 'justas') parejas += 1;
      for (const celda of paso.celdas) {
        if (paso.mina) sabidas.add(celda);
        else quedan -= destapar(visible, numeros, celda, tablero).length;
      }
    }
    return { resuelto: true, quedan: 0, parejas };
  }

  const inicioDelReto = (azar, { columnas, filas }) => azar.entre(2, filas - 3) * columnas + azar.entre(2, columnas - 3);

  function* crear(semilla, nivel, tocada = null) {
    const { columnas, filas, minas: pedidas, exige } = NIVELES[nivel];
    const tablero = forma(columnas, filas);
    const azar = Azar.crear(tocada === null ? semilla : `${semilla}:${tocada}`);
    const inicio = tocada ?? inicioDelReto(azar, tablero);
    const libres = Array.from({ length: tablero.total }, (_nada, celda) => celda).filter((celda) => celda !== inicio && !tablero.cerca[inicio].includes(celda));
    let facil = null;
    for (let cuantas = pedidas; ; cuantas -= 1) {
      for (let intento = 0; intento < INTENTOS_POR_MINA; intento += 1) {
        const minas = azar.barajar(libres).slice(0, cuantas).sort((a, b) => a - b);
        const { resuelto, parejas } = razonar(minas, inicio, tablero);
        yield;
        if (!resuelto) continue;
        if (parejas >= exige) return { minas, inicio, parejas };
        facil ??= { minas, inicio, parejas };
      }
      if (facil) return facil;
    }
  }

  return { NIVELES, TAPADA, forma, contar, destapar, siguientePaso, razonar, crear };
})();
