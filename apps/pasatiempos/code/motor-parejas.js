const MotorParejas = (() => {
  const NIVELES = {
    peques: { columnas: 3, filas: 4 },
    facil: { columnas: 4, filas: 4 },
    normal: { columnas: 4, filas: 5 },
    dificil: { columnas: 5, filas: 6 },
    experto: { columnas: 6, filas: 6 },
  };
  const POR_PAREJA = 100;
  const POR_FALLO = 10;
  const POR_PISTA = 30;
  const MINIMO_POR_PAREJA = 10;

  function repartir(semilla, nivel, dibujos) {
    const { columnas, filas } = NIVELES[nivel];
    const azar = Azar.crear(semilla);
    const elegidos = azar.barajar(Array.from({ length: dibujos }, (_nada, i) => i)).slice(0, (columnas * filas) / 2);
    return azar.barajar([...elegidos, ...elegidos]);
  }

  const puntuar = ({ parejas, fallos, pistas, segundos }) => Math.max(parejas * MINIMO_POR_PAREJA, parejas * POR_PAREJA - fallos * POR_FALLO - pistas * POR_PISTA - segundos);

  const escribir = ({ halladas, jugadas, fallos }) => `${halladas.map((hallada) => (hallada ? 1 : 0)).join('')}|${jugadas}|${fallos}`;
  function leer(guardado) {
    const [halladas, jugadas, fallos] = guardado.split('|');
    return { halladas: [...halladas].map((letra) => letra === '1'), jugadas: Number(jugadas), fallos: Number(fallos) };
  }

  return { NIVELES, repartir, puntuar, escribir, leer };
})();
