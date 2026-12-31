(() => {
  const LADO = 40;
  const lineas = (clave, datos) => Nucleo.texto(`guia.cruzadas.${clave}`, datos);
  const palabra = (clave) => lineas(`r.${clave}`).toLowerCase();
  const suma = (letras) => [...letras].reduce((total, letra) => total + Cruzadas.valueOf(letra), 0);

  function mesa(e, { columnas = 8, filas = 5, x = 0, y = 0, premios = {} } = {}) {
    const sitio = (columna, fila) => [x + columna * LADO + LADO / 2, y + fila * LADO + LADO / 2];
    for (let fila = 0; fila < filas; fila += 1) for (let columna = 0; columna < columnas; columna += 1) {
      const nodo = Cruzadas.dibujos.casilla(premios[`${columna}-${fila}`]);
      nodo.style.setProperty('--c', `${LADO}px`);
      e.pon(nodo, ...sitio(columna, fila), { ancho: LADO, alto: LADO, z: 1 });
    }
    return sitio;
  }

  function ficha(e, letra, [x, y], { comodin = false, lado = 37, z = 6 } = {}) {
    const nodo = Cruzadas.dibujos.ficha(letra, comodin);
    nodo.style.fontSize = `${lado * 0.6}px`;
    return e.pon(nodo, x, y, { ancho: lado, alto: lado, z });
  }

  async function posar(e, fichas, destinos, paso = 170) {
    for (const [i, nodo] of fichas.entries()) {
      void e.mueve(nodo, ...destinos[i], { ms: 420, arco: 0.2, alzar: 0.2 });
      await e.espera(paso);
    }
    await e.espera(420);
  }

  async function cruza(e) {
    const sitio = mesa(e);
    const [base, otra] = [palabra('base'), palabra('otra')];
    [...base].forEach((letra, i) => ficha(e, letra, sitio(1 + i, 1)));
    const fichas = [...otra].slice(1).map((letra, i) => ficha(e, letra, [262, 60 + i * 44]));
    await e.espera(700);
    await posar(e, fichas, fichas.map((_nada, i) => sitio(3, 2 + i)));
    e.rotulo(`+${suma(otra)}`, 215, 125, { tono: 'bien' });
    await e.espera(1900);
  }

  async function coloca(e) {
    const sitio = mesa(e, { filas: 3 });
    const otra = palabra('base');
    const flecha = e.pon(Cruzadas.dibujos.flecha(), ...sitio(2, 1), { ancho: 30, alto: 30, z: 5, alfa: 0 });
    const fichas = [...otra].map((letra, i) => ficha(e, letra, [88 + i * 48, 166], { lado: 42 }));
    await e.espera(400);
    await e.toca(...sitio(2, 1));
    await e.pasa(flecha, { alfa: 1 }, { ms: 150 });
    await e.espera(350);
    for (const [i, nodo] of fichas.entries()) {
      await e.toca(88 + i * 48, 166);
      void e.mueve(flecha, ...sitio(3 + i, 1), { ms: 260 });
      await e.mueve(nodo, ...sitio(2 + i, 1), { ms: 300, escala: 0.88 });
    }
    e.sueltaDedo();
    await e.espera(1700);
  }

  async function premia(e) {
    const sitio = mesa(e, { columnas: 8, filas: 3, premios: { '1-1': 'L', '4-1': 'w', '6-0': 'l', '7-2': 'W' } });
    const base = palabra('base');
    const fichas = [...base].map((letra, i) => ficha(e, letra, [100 + i * 42, 162]));
    await e.espera(700);
    await posar(e, fichas, fichas.map((_nada, i) => sitio(1 + i, 1)));
    const primera = Cruzadas.valueOf(base[0]);
    e.rotulo(lineas('r.letra', { n: primera }), 72, 24, { tono: 'oro' });
    await e.espera(700);
    e.rotulo(lineas('r.palabra', { n: suma(base) + primera * 2 }), 205, 148, { tono: 'bien' });
    await e.espera(1900);
  }

  async function comodin(e) {
    const sitio = mesa(e, { filas: 3 });
    const base = palabra('base');
    [...base].slice(1).forEach((letra, i) => ficha(e, letra, sitio(3 + i, 1)));
    const blanca = ficha(e, '*', [160, 164], { lado: 46 });
    await e.espera(700);
    await e.arrastra(blanca, ...sitio(2, 1));
    e.sueltaDedo();
    const escrita = ficha(e, base[0], sitio(2, 1), { comodin: true });
    void e.quita(blanca);
    await e.surge(escrita);
    e.rotulo(lineas('r.cero'), 100, 22, { tono: 'oro' });
    await e.espera(1800);
  }

  async function propone(e) {
    const rara = palabra('rara');
    const lado = Math.min(36, 300 / rara.length - 3);
    const x = 160 - ((rara.length - 1) * (lado + 3)) / 2;
    [...rara].forEach((letra, i) => ficha(e, letra, [x + i * (lado + 3), 62], { lado }));
    e.rotulo(lineas('r.falta'), 160, 20, { tono: 'mal' });
    await e.espera(900);
    e.rotulo(lineas('r.si'), 84, 124, { tono: 'bien' });
    await e.espera(450);
    e.rotulo(lineas('r.si'), 160, 124, { tono: 'bien' });
    await e.espera(450);
    e.rotulo(lineas('r.no'), 236, 124, { tono: 'mal' });
    await e.espera(600);
    e.rotulo(lineas('r.vale'), 160, 172, { tono: 'oro', escala: 1.15 });
    await e.espera(1800);
  }

  const valores = () => {
    const grupos = new Map();
    for (const letra of Cruzadas.letters) grupos.set(Cruzadas.valueOf(letra), [...(grupos.get(Cruzadas.valueOf(letra)) ?? []), letra.toUpperCase()]);
    return Guia.tabla({ titulo: lineas('valores'), columnas: [lineas('valores.puntos'), lineas('valores.letras')], filas: [...grupos].sort(([a], [b]) => a - b).map(([puntos, letras]) => [String(puntos), letras.join(' ')]) });
  };

  const muestra = (tipo) => {
    const nodo = Cruzadas.dibujos.casilla(tipo);
    nodo.style.cssText = '--c:44px;width:44px;height:44px';
    return nodo;
  };

  const aviso = () => Nucleo.el('div', {}, Nucleo.el('p', {}, LexicoAviso), LexicoAvisoResto === LexicoAviso ? null : Nucleo.el('p', { style: { 'white-space': 'pre-line', 'font-size': '.8rem', 'overflow-wrap': 'anywhere' } }, LexicoAvisoResto));

  Guia.registrar('cruzadas', {
    pasos: [
      { id: 'cruza', escena: cruza },
      { id: 'coloca', escena: coloca },
      { id: 'premia', escena: premia },
      { id: 'comodin', escena: comodin },
      { id: 'propone', escena: propone, si: (opciones) => opciones.vote !== false },
    ],
    secciones: [
      { id: 'objetivo' },
      { id: 'preparacion', piezas: { valores } },
      { id: 'turno' },
      { id: 'puntuacion', piezas: { premios: () => Guia.cartas(['l', 'L', 'w', 'W'].map((tipo) => ({ dibujo: muestra(tipo), pie: lineas(`premio.${{ l: 'l2', L: 'l3', w: 'p2', W: 'p3' }[tipo]}`) }))) } },
      { id: 'diccionario', icono: 'reglas' },
      { id: 'final' },
      { id: 'consejos' },
      { id: 'creditos', icono: 'gente', piezas: { aviso } },
    ],
    mesa: [
      { id: 'length', inicial: 'full', valores: ['full', 'short'] },
      { id: 'vote', inicial: true, valores: [true, false] },
    ],
  });
})();
