const MotorDosmil = (() => {
  const NIVELES = {
    peques: { lado: 5, meta: 8, deshacer: 10 },
    facil: { lado: 4, meta: 9, deshacer: 5 },
    normal: { lado: 4, meta: 10, deshacer: 3 },
    dificil: { lado: 4, meta: 11, deshacer: 3 },
    experto: { lado: 3, meta: 8, deshacer: 2 },
  };
  const RUMBOS = ['izquierda', 'arriba', 'derecha', 'abajo'];
  const PARTE_DE_CUATROS = 0.1;

  const indices = (n) => Array.from({ length: n }, (_nada, i) => i);
  const carriles = new Map();
  function carrilesDe(lado, rumbo) {
    const clave = `${lado}:${rumbo}`;
    if (!carriles.has(clave)) {
      const lista = indices(lado).map((a) => indices(lado).map((b) => (rumbo === 'izquierda' || rumbo === 'derecha' ? a * lado + b : b * lado + a)));
      carriles.set(clave, rumbo === 'derecha' || rumbo === 'abajo' ? lista.map((carril) => carril.reverse()) : lista);
    }
    return carriles.get(clave);
  }

  function mover(tablero, lado, rumbo) {
    const nuevo = tablero.map(() => 0);
    const pasos = [];
    let puntos = 0;
    let cambia = false;
    for (const carril of carrilesDe(lado, rumbo)) {
      let libre = 0;
      let ultima = null;
      for (const de of carril) {
        const valor = tablero[de];
        if (!valor) continue;
        if (ultima !== null && nuevo[ultima] === valor) {
          nuevo[ultima] = valor + 1;
          puntos += 2 ** (valor + 1);
          pasos.push({ de, a: ultima, funde: true });
          ultima = null;
          cambia = true;
          continue;
        }
        const a = carril[libre];
        libre += 1;
        nuevo[a] = valor;
        ultima = a;
        pasos.push({ de, a, funde: false });
        if (de !== a) cambia = true;
      }
    }
    return { tablero: nuevo, pasos, puntos, cambia };
  }

  function brotar(tablero, semilla, turno) {
    const libres = tablero.flatMap((valor, celda) => (valor ? [] : [celda]));
    const azar = Azar.crear(`${semilla}:${turno}`);
    const valor = azar.probable(PARTE_DE_CUATROS) ? 2 : 1;
    const celda = azar.elegir(libres);
    return { celda, valor, tablero: tablero.with(celda, valor) };
  }

  function empezar(semilla, lado) {
    const primera = brotar(Array(lado * lado).fill(0), semilla, 0);
    return { tablero: brotar(primera.tablero, semilla, 1).tablero, puntos: 0, turno: 2, deshechos: 0, lograda: false };
  }

  const puedeMover = (tablero, lado) => RUMBOS.some((rumbo) => mover(tablero, lado, rumbo).cambia);

  const recorridos = new Map();
  function recorridoDe(lado) {
    if (!recorridos.has(lado)) recorridos.set(lado, indices(lado).flatMap((fila) => (fila % 2 ? indices(lado).reverse() : indices(lado)).map((columna) => fila * lado + columna)));
    return recorridos.get(lado);
  }

  function valorar(tablero, lado) {
    const huecos = tablero.filter((valor) => !valor).length;
    let vecinos = 0;
    tablero.forEach((valor, celda) => {
      if (!valor) return;
      if (celda % lado < lado - 1 && tablero[celda + 1]) vecinos -= Math.abs(valor - tablero[celda + 1]);
      if (celda + lado < tablero.length && tablero[celda + lado]) vecinos -= Math.abs(valor - tablero[celda + lado]);
    });
    let serpiente = 0;
    recorridoDe(lado).forEach((celda, i) => (serpiente += (tablero[celda] ? 2 ** tablero[celda] : 0) * 0.5 ** i));
    return huecos * 14 + vecinos * 4 + serpiente * 1.2;
  }

  function esperar(tablero, lado, hondo) {
    const libres = tablero.flatMap((valor, celda) => (valor ? [] : [celda]));
    const mirar = libres.length > 6 ? libres.filter((_celda, i) => i % Math.ceil(libres.length / 6) === 0) : libres;
    return mirar.reduce((suma, celda) => suma + mejorJugada(tablero.with(celda, 1), lado, hondo).valor, 0) / mirar.length;
  }

  function mejorJugada(tablero, lado, hondo) {
    let mejor = { rumbo: null, valor: -1000 };
    for (const rumbo of RUMBOS) {
      const salida = mover(tablero, lado, rumbo);
      if (!salida.cambia) continue;
      const valor = (hondo > 1 ? esperar(salida.tablero, lado, hondo - 1) : valorar(salida.tablero, lado)) + salida.puntos * 0.2;
      if (valor > mejor.valor || !mejor.rumbo) mejor = { rumbo, valor };
    }
    return mejor;
  }

  const consejo = (tablero, lado) => mejorJugada(tablero, lado, 2).rumbo;

  const escribir = ({ tablero, puntos, turno, deshechos, lograda, cerrada }) => [tablero.map((valor) => valor.toString(36)).join(''), puntos.toString(36), turno.toString(36), deshechos, lograda ? 1 : 0, cerrada ? 1 : 0].join('|');
  function leer(guardado) {
    const [tablero, puntos, turno, deshechos, lograda, cerrada] = guardado.split('|');
    return { tablero: [...tablero].map((letra) => parseInt(letra, 36)), puntos: parseInt(puntos, 36), turno: parseInt(turno, 36), deshechos: Number(deshechos), lograda: lograda === '1', ...(cerrada === '1' ? { cerrada: true } : {}) };
  }

  return { NIVELES, RUMBOS, mover, brotar, empezar, puedeMover, consejo, escribir, leer };
})();
