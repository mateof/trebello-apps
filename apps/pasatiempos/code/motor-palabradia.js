const MotorPalabraDia = (() => {
  const INTENTOS = 6;
  const PRIMER_DIA = '2026-01-01';
  const FUERZA = { no: 1, cerca: 2, bien: 3 };
  const CUADROS = { bien: '🟩', cerca: '🟡', no: '⬜' };
  const leidas = {};

  const normalizar = (texto) => texto.toLowerCase().replaceAll('ñ', '\u0001').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('\u0001', 'ñ');
  const soluciones = (largo) => (leidas[largo] ??= Palabras.soluciones[largo].trim().split(/\s+/));

  function aceptadas(largo) {
    const clave = `todas${largo}`;
    if (leidas[clave] || !Palabras.aceptadas) return leidas[clave] ?? null;
    const lista = new Set();
    for (const grupo of Palabras.aceptadas[largo].trim().split(/\s+/)) {
      const [cabeza, colas] = grupo.split(':');
      const paso = largo - cabeza.length;
      for (let i = 0; i < colas.length; i += paso) lista.add(cabeza + colas.slice(i, i + paso));
    }
    leidas[clave] = lista;
    return lista;
  }

  function vale(palabra, largo) {
    if (palabra.length !== largo) return false;
    const lista = aceptadas(largo);
    return !lista || lista.has(palabra);
  }

  function numeroDe(dia) {
    return Math.round((Azar.leerDia(dia) - Azar.leerDia(PRIMER_DIA)) / 86400000);
  }

  function deHoy(dia, largo) {
    const orden = Azar.crear(`palabra:${largo}`).barajar(soluciones(largo));
    const numero = numeroDe(dia);
    return orden[((numero % orden.length) + orden.length) % orden.length];
  }

  const alAzar = (azar, largo) => azar.elegir(soluciones(largo));

  function evaluar(intento, solucion) {
    const buena = [...normalizar(solucion)];
    const letras = [...intento];
    const marcas = letras.map((letra, i) => (letra === buena[i] ? 'bien' : 'no'));
    const sueltas = {};
    buena.forEach((letra, i) => {
      if (marcas[i] !== 'bien') sueltas[letra] = (sueltas[letra] ?? 0) + 1;
    });
    letras.forEach((letra, i) => {
      if (marcas[i] === 'bien' || !sueltas[letra]) return;
      sueltas[letra] -= 1;
      marcas[i] = 'cerca';
    });
    return marcas;
  }

  function teclado(intentos, solucion) {
    const teclas = {};
    for (const intento of intentos) {
      evaluar(intento, solucion).forEach((marca, i) => {
        if ((FUERZA[teclas[intento[i]]] ?? 0) < FUERZA[marca]) teclas[intento[i]] = marca;
      });
    }
    return teclas;
  }

  const acertada = (intentos, solucion) => intentos.at(-1) === normalizar(solucion);
  const acabada = (intentos, solucion) => acertada(intentos, solucion) || intentos.length >= INTENTOS;

  function ayudar(intentos, solucion, azar) {
    const buena = normalizar(solucion);
    const sabidas = new Set(intentos.flatMap((intento) => evaluar(intento, solucion).flatMap((marca, i) => (marca === 'bien' ? [i] : []))));
    const faltan = [...buena].map((_letra, i) => i).filter((i) => !sabidas.has(i));
    return faltan.length > 1 ? azar.elegir(faltan) : null;
  }

  function resumen(titulo, intentos, solucion) {
    const cuenta = acertada(intentos, solucion) ? intentos.length : 'X';
    return [`${titulo} ${cuenta}/${INTENTOS}`, '', ...intentos.map((intento) => evaluar(intento, solucion).map((marca) => CUADROS[marca]).join(''))].join('\n');
  }

  return { INTENTOS, normalizar, soluciones, aceptadas, vale, deHoy, alAzar, evaluar, teclado, acertada, acabada, ayudar, resumen };
})();
