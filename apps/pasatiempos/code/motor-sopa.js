const MotorSopa = (() => {
  const DERECHA = [0, 1];
  const ABAJO = [1, 0];
  const BAJADA = [1, 1];
  const SUBIDA = [-1, 1];
  const TODAS = [DERECHA, ABAJO, BAJADA, SUBIDA, [0, -1], [-1, 0], [-1, -1], [1, -1]];
  const NIVELES = {
    peques: { lado: 6, cuantas: 5, direcciones: [DERECHA, ABAJO] },
    facil: { lado: 8, cuantas: 7, direcciones: [DERECHA, ABAJO] },
    normal: { lado: 10, cuantas: 9, direcciones: [DERECHA, ABAJO, BAJADA, SUBIDA] },
    dificil: { lado: 12, cuantas: 12, direcciones: TODAS },
  };
  const COLOCACIONES = 160;
  const RELLENOS = 60;

  const normalizar = (texto) => texto.toLowerCase().replaceAll('ñ', '\u0001').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('\u0001', 'ñ');
  const celdasDe = ({ fila, columna, paso }, largo, lado) => Array.from({ length: largo }, (_nada, i) => (fila + paso[0] * i) * lado + columna + paso[1] * i);

  function dentro({ fila, columna, paso }, largo, lado) {
    const ultimaFila = fila + paso[0] * (largo - 1);
    const ultimaColumna = columna + paso[1] * (largo - 1);
    return ultimaFila >= 0 && ultimaFila < lado && ultimaColumna >= 0 && ultimaColumna < lado;
  }

  function apariciones(rejilla, lado, palabra) {
    const vistas = new Map();
    for (let celda = 0; celda < rejilla.length; celda += 1) {
      if (rejilla[celda] !== palabra[0]) continue;
      const inicio = { fila: Math.floor(celda / lado), columna: celda % lado };
      for (const paso of TODAS) {
        const sitio = { ...inicio, paso };
        if (!dentro(sitio, palabra.length, lado)) continue;
        const celdas = celdasDe(sitio, palabra.length, lado);
        if (celdas.every((una, i) => rejilla[una] === palabra[i])) vistas.set([...celdas].sort((a, b) => a - b).join(), celdas);
      }
    }
    return [...vistas.values()];
  }

  function elegirPalabras(azar, palabras, { lado, cuantas }) {
    const elegidas = [];
    for (const palabra of azar.barajar(palabras)) {
      const limpia = normalizar(palabra);
      if (limpia.length > lado || limpia.length < 3) continue;
      const alReves = [...limpia].reverse().join('');
      if (elegidas.some(({ limpia: otra }) => otra.includes(limpia) || otra.includes(alReves) || limpia.includes(otra) || alReves.includes(otra))) continue;
      elegidas.push({ palabra, limpia });
      if (elegidas.length === cuantas) break;
    }
    return elegidas;
  }

  function colocar(azar, elegidas, { lado, direcciones }) {
    const rejilla = Array(lado * lado).fill(null);
    const puestas = [];
    for (const una of [...elegidas].sort((a, b) => b.limpia.length - a.limpia.length)) {
      const sitios = [];
      for (const paso of direcciones) {
        for (let celda = 0; celda < rejilla.length; celda += 1) {
          const sitio = { fila: Math.floor(celda / lado), columna: celda % lado, paso };
          if (!dentro(sitio, una.limpia.length, lado)) continue;
          const celdas = celdasDe(sitio, una.limpia.length, lado);
          if (!celdas.every((otra, i) => rejilla[otra] === null || rejilla[otra] === una.limpia[i])) continue;
          const cruces = celdas.filter((otra) => rejilla[otra] !== null).length;
          if (cruces < una.limpia.length) sitios.push({ celdas, paso, nota: azar.siguiente() + cruces * 0.22 });
        }
      }
      if (!sitios.length) return null;
      const usadas = (paso) => puestas.filter((otra) => otra.paso === paso).length;
      const { celdas, paso } = sitios.reduce((mejor, sitio) => (sitio.nota - usadas(sitio.paso) * 0.3 > mejor.nota - usadas(mejor.paso) * 0.3 ? sitio : mejor));
      celdas.forEach((celda, i) => (rejilla[celda] = una.limpia[i]));
      puestas.push({ ...una, celdas, paso });
    }
    return { rejilla, puestas };
  }

  function sobrantes(rejilla, lado, puestas, vetadas) {
    const malas = [];
    for (const { limpia, celdas } of puestas) {
      const suyas = [...celdas].sort((a, b) => a - b).join();
      for (const otras of apariciones(rejilla, lado, limpia)) if ([...otras].sort((a, b) => a - b).join() !== suyas) malas.push(otras);
    }
    for (const vetada of vetadas) for (const celdas of apariciones(rejilla, lado, vetada)) if (!puestas.some((una) => celdas.every((celda) => una.celdas.includes(celda)))) malas.push(celdas);
    return malas;
  }

  function rellenar(azar, { rejilla, puestas }, { lado, letras, vetadas }) {
    const libres = new Set(rejilla.flatMap((letra, celda) => (letra === null ? [celda] : [])));
    const llena = rejilla.map((letra) => letra ?? azar.elegir(letras));
    for (let vuelta = 0; vuelta < RELLENOS; vuelta += 1) {
      const malas = sobrantes(llena, lado, puestas, vetadas);
      if (!malas.length) return llena;
      for (const celdas of malas) {
        const cambiables = celdas.filter((celda) => libres.has(celda));
        if (!cambiables.length) return null;
        llena[azar.elegir(cambiables)] = azar.elegir(letras);
      }
    }
    return null;
  }

  function* crear(azar, nivel, { lista, vetadas }) {
    const forma = NIVELES[nivel];
    const tema = azar.elegir(lista);
    const prohibidas = vetadas.split(' ');
    for (let intento = 0; intento < COLOCACIONES; intento += 1) {
      yield;
      const elegidas = elegirPalabras(azar, tema.palabras.split(' '), forma);
      const colocadas = elegidas.length === forma.cuantas ? colocar(azar, elegidas, forma) : null;
      if (!colocadas) continue;
      const letras = [...tema.palabras.split(' ').map(normalizar).join('')];
      const rejilla = rellenar(azar, colocadas, { lado: forma.lado, letras, vetadas: prohibidas });
      if (!rejilla) continue;
      const palabras = colocadas.puestas.map(({ palabra, limpia, celdas }) => ({ palabra, limpia, celdas })).sort((a, b) => a.limpia.localeCompare(b.limpia, 'es'));
      return { tema: tema.nombre, lado: forma.lado, rejilla, palabras };
    }
    throw new Error(`word_search_not_built ${tema.id} ${nivel}`);
  }

  function tramo(desde, hasta, lado) {
    const fila = Math.floor(desde / lado);
    const columna = desde % lado;
    const abajo = Math.floor(hasta / lado) - fila;
    const derecha = (hasta % lado) - columna;
    if (!abajo && !derecha) return [desde];
    const octavo = Math.round(Math.atan2(abajo, derecha) / (Math.PI / 4));
    const paso = { 0: [0, 1], 1: [1, 1], 2: [1, 0], 3: [1, -1], 4: [0, -1], '-4': [0, -1], '-3': [-1, -1], '-2': [-1, 0], '-1': [-1, 1] }[octavo];
    let largo = Math.max(Math.abs(abajo), Math.abs(derecha)) + 1;
    while (!dentro({ fila, columna, paso }, largo, lado)) largo -= 1;
    return celdasDe({ fila, columna, paso }, largo, lado);
  }

  function hallada(celdas, palabras) {
    const clave = celdas.join();
    const alReves = [...celdas].reverse().join();
    return palabras.findIndex((una) => una.celdas.join() === clave || una.celdas.join() === alReves);
  }

  const escribirFijo = ({ lado, tema, rejilla, palabras }) => [lado, tema, rejilla.join(''), palabras.map(({ palabra, celdas }) => `${palabra}:${celdas[0]}:${celdas.at(-1)}`).join()].join('|');

  function leerFijo(texto) {
    const [ancho, tema, letras, lista] = texto.split('|');
    const lado = Number(ancho);
    const rejilla = [...letras];
    const palabras = lista.split(',').map((escrita) => {
      const [palabra, desde, hasta] = escrita.split(':');
      return { palabra, limpia: normalizar(palabra), celdas: tramo(Number(desde), Number(hasta), lado) };
    });
    if (rejilla.length !== lado * lado || palabras.some(({ limpia, celdas }) => celdas.map((celda) => rejilla[celda]).join('') !== limpia)) throw new Error('word_search_damaged');
    return { lado, tema, rejilla, palabras };
  }

  return { NIVELES, normalizar, apariciones, crear, escribirFijo, leerFijo, tramo, hallada };
})();
