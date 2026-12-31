const MotorNonogramas = (() => {
  const NIVELES = {
    peques: { lado: 5, dibujo: true },
    facil: { lado: 10, dibujo: true },
    normal: { lado: 10, vueltas: 3 },
    dificil: { lado: 15, dibujo: true },
    experto: { lado: 15, vueltas: 6 },
  };
  const INTENTOS = 60;
  const CANDIDATOS = 14;
  const BLOQUES_POR_LINEA = 5;
  const PALETAS = 6;
  const VACIA = 0;
  const LLENA = 1;
  const TACHADA = 2;

  const indices = (n) => Array.from({ length: n }, (_nada, i) => i);
  const lineasDe = (lado) => [...indices(lado).map((fila) => indices(lado).map((columna) => fila * lado + columna)), ...indices(lado).map((columna) => indices(lado).map((fila) => fila * lado + columna))];

  function bloques(casillas) {
    const lista = [];
    let largo = 0;
    for (const casilla of [...casillas, VACIA]) {
      if (casilla === LLENA) largo += 1;
      else if (largo) {
        lista.push(largo);
        largo = 0;
      }
    }
    return lista;
  }

  const numeros = (solucion, lado) => lineasDe(lado).map((linea) => bloques(linea.map((celda) => solucion[celda])));

  const guardadas = new Map();
  function colocaciones(lado, lista) {
    const clave = `${lado}:${lista}`;
    if (guardadas.has(clave)) return guardadas.get(clave);
    const salen = [];
    const probar = (i, desde, mascara) => {
      if (i === lista.length) {
        salen.push(mascara);
        return;
      }
      const resto = lista.slice(i + 1).reduce((suma, largo) => suma + largo + 1, 0);
      for (let lugar = desde; lugar + lista[i] + resto <= lado; lugar += 1) probar(i + 1, lugar + lista[i] + 1, mascara | (((1 << lista[i]) - 1) << lugar));
    };
    probar(0, 0, 0);
    guardadas.set(clave, salen);
    return salen;
  }

  function seguras(casillas, lista) {
    let llenas = 0;
    let tachadas = 0;
    casillas.forEach((casilla, i) => {
      if (casilla === LLENA) llenas |= 1 << i;
      if (casilla === TACHADA) tachadas |= 1 << i;
    });
    let siempre = -1;
    let alguna = 0;
    let caben = 0;
    for (const mascara of colocaciones(casillas.length, lista)) {
      if ((mascara & llenas) !== llenas || mascara & tachadas) continue;
      siempre &= mascara;
      alguna |= mascara;
      caben += 1;
    }
    if (!caben) return null;
    return casillas.flatMap((casilla, i) => {
      if (casilla !== VACIA) return [];
      if (siempre & (1 << i)) return [{ i, valor: LLENA }];
      return alguna & (1 << i) ? [] : [{ i, valor: TACHADA }];
    });
  }

  function resolver(pistas, lado) {
    const lineas = lineasDe(lado);
    const casillas = Array(lado * lado).fill(VACIA);
    let vueltas = 0;
    for (let avanza = true; avanza; ) {
      avanza = false;
      for (let l = 0; l < lineas.length; l += 1) {
        const nuevas = seguras(lineas[l].map((celda) => casillas[celda]), pistas[l]);
        if (!nuevas) return { resuelto: false, vueltas, casillas };
        for (const { i, valor } of nuevas) casillas[lineas[l][i]] = valor;
        if (nuevas.length) avanza = true;
      }
      if (avanza) vueltas += 1;
    }
    return { resuelto: !casillas.includes(VACIA), vueltas, casillas };
  }

  function siguientePaso(casillas, pistas, lado) {
    let mejor = null;
    lineasDe(lado).forEach((linea, l) => {
      const nuevas = seguras(linea.map((celda) => casillas[celda]), pistas[l]);
      if (!nuevas?.length) return;
      const llenas = nuevas.filter(({ valor }) => valor === LLENA).length;
      const valor = llenas * 2 + nuevas.length;
      if (!mejor || valor > mejor.valor) mejor = { valor, linea: l, nuevas: nuevas.map((nueva) => ({ celda: linea[nueva.i], valor: nueva.valor })) };
    });
    return mejor;
  }

  function cumplidos(casillas, lista) {
    if (String(bloques(casillas)) === String(lista)) return lista.map(() => true);
    const desdeUnLado = (fila, faltan) => {
      const hechos = [];
      let largo = 0;
      for (const casilla of [...fila, TACHADA]) {
        if (casilla === VACIA) break;
        if (casilla === LLENA) largo += 1;
        else if (largo) {
          if (largo !== faltan[hechos.length]) break;
          hechos.push(true);
          largo = 0;
        }
      }
      return hechos.length;
    };
    const delante = desdeUnLado(casillas, lista);
    const detras = desdeUnLado([...casillas].reverse(), [...lista].reverse());
    return lista.map((_largo, i) => i < delante || i >= lista.length - detras);
  }

  const imposible = (casillas, lista) => !casillas.includes(VACIA) && String(bloques(casillas)) !== String(lista);

  const deDibujo = (filas, espejo) => filas.flatMap((fila) => (espejo ? [...fila].reverse() : [...fila]).map((color) => (color === '.' ? VACIA : LLENA)));

  function mosaico(azar, lado) {
    const medio = Math.ceil(lado / 2);
    const cuatro = azar.probable(0.5);
    const densidad = 0.5 + azar.siguiente() * 0.12;
    const ruido = Array.from({ length: medio * lado }, () => azar.siguiente() < densidad);
    const doblar = (i) => Math.min(i, lado - 1 - i);
    const base = indices(lado * lado).map((celda) => ruido[(cuatro ? doblar(Math.floor(celda / lado)) : Math.floor(celda / lado)) * medio + doblar(celda % lado)]);
    return base.map((llena, celda) => {
      const fila = Math.floor(celda / lado);
      const columna = celda % lado;
      const cerca = [fila && base[celda - lado], fila < lado - 1 && base[celda + lado], columna && base[celda - 1], columna < lado - 1 && base[celda + 1]].filter(Boolean).length;
      return cerca >= 3 || (llena && cerca >= 1) ? LLENA : VACIA;
    });
  }

  function* crear(semilla, nivel, { vistos = [] } = {}) {
    const { lado, dibujo, vueltas: pide } = NIVELES[nivel];
    const azar = Azar.crear(semilla);
    if (dibujo) {
      const todos = DibujosNonogramas.deLado(lado);
      const nuevos = todos.filter(({ id }) => !vistos.includes(id));
      const elegido = azar.elegir(nuevos.length ? nuevos : todos);
      return { lado, id: elegido.id, espejo: azar.probable(0.5) };
    }
    let mejor = null;
    let validos = 0;
    for (let intento = 0; intento < INTENTOS && validos < CANDIDATOS; intento += 1) {
      const solucion = mosaico(azar, lado);
      const pistas = numeros(solucion, lado);
      yield;
      if (pistas.some((lista) => !lista.length || lista.length > BLOQUES_POR_LINEA)) continue;
      const { resuelto, vueltas } = resolver(pistas, lado);
      if (!resuelto) continue;
      validos += 1;
      if (!mejor || Math.abs(vueltas - pide) < Math.abs(mejor.vueltas - pide)) mejor = { vueltas, solucion };
      if (vueltas === pide) break;
    }
    if (mejor) return { lado, solucion: mejor.solucion, paleta: azar.entero(PALETAS), vueltas: mejor.vueltas };
    return { lado, id: azar.elegir(DibujosNonogramas.deLado(lado)).id, espejo: true };
  }

  const escribirFijo = ({ lado, id, espejo, solucion, paleta }) => (id ? `d:${id}:${espejo ? 1 : 0}` : `m:${paleta}:${indices(lado).map((fila) => parseInt(solucion.slice(fila * lado, (fila + 1) * lado).join(''), 2).toString(36)).join(',')}`);
  function leerFijo(fijo) {
    const [tipo, dato, resto] = fijo.split(':');
    if (tipo === 'd') {
      const dibujo = DibujosNonogramas.porId(dato);
      const lado = dibujo.filas.length;
      const filas = resto === '1' ? dibujo.filas.map((fila) => [...fila].reverse().join('')) : dibujo.filas;
      return { lado, id: dato, fondo: dibujo.fondo, solucion: deDibujo(filas), colores: [...filas.join('')].map((letra) => DibujosNonogramas.COLORES[letra] ?? null) };
    }
    const filas = resto.split(',');
    const lado = filas.length;
    return { lado, id: null, paleta: Number(dato), solucion: filas.flatMap((fila) => [...parseInt(fila, 36).toString(2).padStart(lado, '0')].map(Number)) };
  }

  const escribir = (casillas) => {
    let salida = '';
    for (let i = 0; i < casillas.length; i += 3) salida += (casillas[i] + (casillas[i + 1] ?? 0) * 3 + (casillas[i + 2] ?? 0) * 9).toString(36);
    return salida;
  };
  const leer = (guardado, cuantas) => [...guardado].flatMap((letra) => [0, 1, 2].map((i) => Math.floor(parseInt(letra, 36) / 3 ** i) % 3)).slice(0, cuantas);

  return { NIVELES, VACIA, LLENA, TACHADA, lineasDe, bloques, numeros, seguras, resolver, siguientePaso, cumplidos, imposible, deDibujo, crear, escribirFijo, leerFijo, escribir, leer };
})();
