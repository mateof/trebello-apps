const CartasUna = (() => {
  const { texto } = Nucleo;
  const { COLORES, TINTA, figura } = PiezasUna;
  const CLAVE = 'una.cartas';
  const ESTILOS = Object.keys(EstilosUna);
  const MUESTRA = ['g4a', 'rva', 'w1', null];
  const CARTA = /^(?:[rygb][0-9svd][a-d]|[wf][1-8])$/;
  const TONOS = Object.fromEntries(Object.entries(COLORES).map(([color, { tono }]) => [color, tono]));
  let estilo = ESTILOS[0];
  let guardado = Promise.resolve();

  const idDe = (carta) => carta?.id ?? carta;
  const leer = (carta) => (CARTA.test(idDe(carta) ?? '') ? { id: idDe(carta), color: Una.colorOf(idDe(carta)), cara: Una.faceOf(idDe(carta)) } : null);
  const nombreColor = (color) => texto(`una.color.${color}`);
  const nombreCara = (carta) => (Una.isNumber(idDe(carta)) ? Una.faceOf(idDe(carta)) : texto(`una.cara.${Una.faceOf(idDe(carta))}`));
  const nombre = (carta) => (Una.isWild(idDe(carta)) ? nombreCara(carta) : texto('una.carta', { valor: nombreCara(carta), color: nombreColor(Una.colorOf(idDe(carta))) }));
  const lamina = (dibujo) => Naipes.lienzo(dibujo, TINTA, TINTA);
  const caraDe = (cual, carta) => lamina(EstilosUna[cual].anverso(leer(carta)));
  const dorsoDe = (cual) => lamina(EstilosUna[cual].reverso());

  const naipes = Naipes.crear({ leer, id: idDe, molde: ({ color, cara }) => `${estilo}-${color ?? ''}${cara}`, nombre, anverso: (carta) => caraDe(estilo, carta), reverso: dorsoDe, tintas: ESTILOS });

  function ponerse(nuevo) {
    estilo = ESTILOS.includes(nuevo) ? nuevo : ESTILOS[0];
    naipes.tintar(estilo);
    naipes.redibujar();
    const dorso = naipes.dorso().firstElementChild.src;
    for (const imagen of document.querySelectorAll('.naipe-dorso > img')) imagen.src = dorso;
  }

  async function recordar() {
    try {
      ponerse(await trebello.prefs.get(CLAVE));
    } catch {
      ponerse(ESTILOS[0]);
    }
  }

  function vestir(nuevo) {
    ponerse(nuevo);
    Sonido.tocar('voltear');
    guardado = guardado.then(() => trebello.prefs.set(CLAVE, estilo)).catch(() => {});
  }

  const muestra = (cual) => MUESTRA.map((carta) => Nucleo.el('img', { alt: '', draggable: 'false', src: `data:image/svg+xml,${encodeURIComponent(Naipes.limpiar(carta ? caraDe(cual, carta) : dorsoDe(cual)))}` }));
  const simbolo = (color, tam) => Nucleo.dibujo(`<svg viewBox="-54 -54 108 108" width="${Number(tam)}" height="${Number(tam)}" aria-hidden="true">${figura(color, 0, 0, 1)}</svg>`);

  return { ...naipes, ESTILOS, TONOS, estilo: () => estilo, vestir, recordar, muestra, simbolo, nombre, nombreColor, nombreCara, pieza: { figura, carta: (carta) => EstilosUna.mezcla.anverso(leer(carta)) } };
})();
