var QuesitosTablero = (() => {
  const ORDEN = 'gdheca';
  const LADOS = ORDEN.length;
  const RADIO = [3, 1, 5, 2];
  const ARCO = [2, 3, null, 4, 5];
  const CENTRO = 0;
  const ANILLO = CENTRO + 1 + LADOS * RADIO.length;
  const VUELTA = LADOS * (ARCO.length + 1);

  const lados = [...ORDEN].map((_letra, lado) => lado);
  const deColor = (tipo, lado) => ({ tipo, categoria: ORDEN[lado % LADOS] });
  const casillas = [
    { tipo: 'centro', categoria: null },
    ...lados.flatMap((lado) => RADIO.map((salto) => deColor('color', lado + salto))),
    ...lados.flatMap((lado) => [deColor('quesito', lado), ...ARCO.map((salto) => (salto === null ? { tipo: 'dado', categoria: null } : deColor('color', lado + salto)))]),
  ];

  const uniones = casillas.map(() => []);
  const unir = (una, otra) => {
    uniones[una].push(otra);
    uniones[otra].push(una);
  };
  for (const lado of lados) {
    const radio = RADIO.map((_salto, puesto) => CENTRO + 1 + lado * RADIO.length + puesto);
    const tramo = [CENTRO, ...radio, ANILLO + lado * (ARCO.length + 1)];
    tramo.slice(1).forEach((casilla, i) => unir(tramo[i], casilla));
  }
  for (let puesto = 0; puesto < VUELTA; puesto += 1) unir(ANILLO + puesto, ANILLO + ((puesto + 1) % VUELTA));

  function recorridos(desde, n) {
    let caminos = [[desde]];
    for (let paso = 0; paso < n; paso += 1) caminos = caminos.flatMap((camino) => uniones[camino.at(-1)].filter((casilla) => casilla !== camino.at(-2)).map((casilla) => [...camino, casilla]));
    return caminos.map((camino) => camino.slice(1));
  }

  return {
    ORDEN,
    CASILLAS: casillas.length,
    tipo: (casilla) => casillas[casilla].tipo,
    categoria: (casilla) => casillas[casilla].categoria,
    vecinos: (casilla) => [...uniones[casilla]],
    destinos: (desde, n) => recorridos(desde, n).map((camino) => camino.at(-1)).sort((a, b) => a - b),
    camino: (desde, hasta, n) => recorridos(desde, n).find((camino) => camino.at(-1) === hasta) ?? null,
  };
})();
