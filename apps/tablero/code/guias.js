(() => {
  function campo(e, { abajo = 1, lado = 40, columnas = 8, filas = 5, desde = 'a' } = {}) {
    const primera = desde.charCodeAt(0) - 97;
    const arriba = abajo + filas - 1;
    const { nodo, centro } = e.rejilla((columnas * lado) / 2, (filas * lado) / 2, { columnas, filas, lado, impar: (primera + arriba) % 2 });
    const en = (casilla) => centro(casilla.charCodeAt(0) - 97 - primera, arriba - Number(casilla.slice(1)));
    const sitio = (casilla) => Object.values(en(casilla));
    return {
      nodo,
      en,
      pieza: (letra, casilla) => e.pon(e.el('span', { class: `ax-pieza ax-f-${letra === letra.toLowerCase() ? 'n' : 'b'}${letra.toLowerCase()}`, style: { inset: 'auto', left: 0, top: 0 } }), ...sitio(casilla), { ancho: lado, alto: lado, z: 5 }),
      puntos: (lista, opciones) => lista.map((casilla) => e.punto(...sitio(casilla), { tam: lado * 0.34, tono: '#1c6b4c', ...opciones })),
      luz: (casilla, tono) => e.luz(...sitio(casilla), { tam: lado, tono }),
      presa: (casilla) => e.aro(...sitio(casilla), { tam: lado * 0.82, tono: '#d2391d', z: 4 }),
      flecha: (a, b, opciones) => e.flecha(sitio(a), sitio(b), opciones),
    };
  }

  const recorre = (casilla, rumbos, tope = 8) => rumbos.flatMap(([dx, dy]) => Array.from({ length: tope }, (_nada, i) => [casilla.charCodeAt(0) - 97 + dx * (i + 1), Number(casilla.slice(1)) + dy * (i + 1)]))
    .filter(([x, y]) => x >= 0 && x < 8 && y >= 1 && y <= 8)
    .map(([x, y]) => `${String.fromCharCode(97 + x)}${y}`);
  const RECTAS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const DIAGONALES = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  const EN_L = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const ALCANCE = { R: [RECTAS], B: [DIAGONALES], Q: [[...RECTAS, ...DIAGONALES]], K: [[...RECTAS, ...DIAGONALES], 1], N: [EN_L, 1] };

  const ajedrez = (() => {
    const r = (e, clave) => e.texto(`guia.ajedrez.r.${clave}`);

    const meta = async (e) => {
      const t = campo(e, { abajo: 4 });
      for (const [letra, casilla] of [['k', 'g8'], ['p', 'f7'], ['p', 'g7'], ['p', 'h7'], ['K', 'c5']]) t.pieza(letra, casilla);
      const torre = t.pieza('R', 'a4');
      await e.espera(500);
      await e.mueve(torre, t.en('a8'), { flecha: true, ms: 700 });
      t.flecha('a8', 'g8', { tono: 'mal', curva: 0 });
      t.luz('g8', 'mal');
      await e.espera(250);
      e.rotulo(r(e, 'mate'), 160, 100, { tono: 'oro' });
      e.confeti(160, 100);
      await e.espera(1500);
    };

    const toca = async (e) => {
      const t = campo(e);
      for (const [letra, casilla] of [['R', 'h1'], ['K', 'e1'], ['B', 'f1'], ['P', 'e4'], ['P', 'f2'], ['P', 'g2'], ['P', 'h2'], ['p', 'e5']]) t.pieza(letra, casilla);
      const caballo = t.pieza('N', 'g1');
      await e.espera(400);
      await e.toca(caballo);
      t.luz('g1', 'bien');
      const marcas = t.puntos(['e2', 'f3', 'h3']);
      await e.espera(500);
      await e.toca(...Object.values(t.en('f3')));
      const salto = e.mueve(caballo, t.en('f3'), { arco: 26, alzar: 0.2, flecha: true });
      if (!e.fija) void e.quita(marcas).catch(() => {});
      await salto;
      await e.sueltaDedo();
      await e.espera(900);
    };

    const piezas = async (e) => {
      const t = campo(e, { abajo: 2 });
      const orden = e.fija ? ['N'] : ['R', 'B', 'Q', 'K', 'N'];
      for (const letra of orden) {
        const pieza = t.pieza(letra, 'd4');
        const marcas = t.puntos(recorre('d4', ...ALCANCE[letra]).filter((casilla) => Number(casilla.slice(1)) >= 2 && Number(casilla.slice(1)) <= 6));
        await Promise.all([e.surge(pieza), e.espera(1350)]);
        if (letra !== orden.at(-1)) await e.quita(pieza, ...marcas);
      }
      await e.espera(700);
    };

    const peon = async (e) => {
      const t = campo(e, { abajo: 2 });
      const presa = t.pieza('p', 'f5');
      const mio = t.pieza('P', 'e2');
      const marcas = t.puntos(['e3', 'e4']);
      await e.espera(500);
      await e.mueve(mio, t.en('e4'), { flecha: true });
      const dos = e.rotulo(r(e, 'dos'), 84, 100, { tono: 'claro' });
      await e.espera(900);
      if (!e.fija) await e.quita(dos, ...marcas);
      const cerco = t.presa('f5');
      await e.espera(500);
      const captura = e.mueve(mio, t.en('f5'), { flecha: true, alzar: 0.15 });
      await e.espera(330);
      if (!e.fija) await e.quita(presa, cerco);
      await captura;
      if (e.fija) presa.remove();
      e.rotulo(r(e, 'diagonal'), e.fija ? 214 : 160, 22, { tono: 'bien' });
      await e.espera(1300);
    };

    const jaque = async (e) => {
      const t = campo(e);
      t.pieza('K', 'e1');
      t.pieza('r', 'e5');
      const alfil = t.pieza('B', 'c1');
      await e.espera(300);
      const peligro = t.luz('e1', 'mal');
      const ataque = t.flecha('e5', e.fija ? 'e4' : 'e1', { tono: 'mal', curva: 0 });
      const grito = e.rotulo(r(e, 'jaque'), 246, 180, { tono: 'mal' });
      await e.espera(1300);
      if (e.fija) for (const nodo of [grito, peligro]) nodo.remove();
      else await e.quita(grito, ataque, peligro);
      await e.mueve(alfil, t.en('e3'), { flecha: true });
      e.rotulo(r(e, 'salvo'), 246, 100, { tono: 'bien' });
      await e.espera(1400);
    };

    const enroque = async (e) => {
      const t = campo(e);
      for (const casilla of ['f2', 'g2', 'h2']) t.pieza('P', casilla);
      const rey = t.pieza('K', 'e1');
      const torre = t.pieza('R', 'h1');
      await e.espera(500);
      if (e.fija) {
        t.flecha('e1', 'g1', { curva: 0.3 });
        t.flecha('h1', 'f1', { tono: 'claro', curva: -0.8 });
      }
      await e.mueve(rey, t.en('g1'), { ms: 700 });
      await e.espera(200);
      await e.mueve(torre, t.en('f1'), { arco: 46, ms: 700 });
      e.rotulo(r(e, 'seguro'), 160, 60, { tono: 'bien' });
      await e.espera(1400);
    };

    const corona = async (e) => {
      const t = campo(e, { abajo: 4 });
      t.pieza('k', 'g7');
      const mio = t.pieza('P', 'c7');
      await e.espera(500);
      await e.mueve(mio, t.en('c8'), { flecha: true });
      await e.voltea(mio, (nodo) => nodo.classList.replace('ax-f-bp', 'ax-f-bq'));
      e.aro(...Object.values(t.en('c8')), { tam: 46, tono: 'oro' });
      e.confeti(100, 24);
      e.rotulo(r(e, 'dama'), 160, 100, { tono: 'oro' });
      void e.late(mio, 2).catch(() => {});
      await e.espera(1500);
    };

    const salida = (e) => {
      const t = campo(e, { lado: 25, columnas: 8, filas: 8 });
      'rnbqkbnr'.split('').forEach((letra, i) => {
        const columna = String.fromCharCode(97 + i);
        t.pieza(letra, `${columna}8`);
        t.pieza('p', `${columna}7`);
        t.pieza('P', `${columna}2`);
        t.pieza(letra.toUpperCase(), `${columna}1`);
      });
    };

    const alcance = (letra) => (e) => {
      const t = campo(e, { lado: 32, columnas: 5, filas: 5 });
      if (letra === 'P') {
        t.pieza('P', 'c2');
        t.pieza('p', 'd3');
        t.presa('d3');
        t.puntos(['c3', 'c4']);
        return;
      }
      t.pieza(letra, 'c3');
      t.puntos(recorre('c3', ...ALCANCE[letra]).filter((casilla) => casilla[0] <= 'e' && Number(casilla[1]) <= 5));
    };

    const enrocado = (e) => {
      const t = campo(e, { lado: 40, columnas: 4, filas: 2, desde: 'e' });
      for (const casilla of ['f2', 'g2', 'h2']) t.pieza('P', casilla);
      t.luz('g1', 'oro');
      t.luz('f1', 'claro');
      t.pieza('K', 'g1');
      t.pieza('R', 'f1');
      t.flecha('e1', 'g1', { curva: 0.3 });
      t.flecha('h1', 'f1', { tono: 'claro', curva: -0.7 });
    };

    const alPaso = (e) => {
      const t = campo(e, { lado: 40, columnas: 4, filas: 3, abajo: 5, desde: 'c' });
      t.luz('d7', 'claro');
      t.pieza('P', 'e5');
      t.pieza('p', 'd5');
      t.presa('d5');
      t.flecha('d7', 'd5', { tono: 'claro', curva: 0 });
      t.flecha('e5', 'd6', { tono: 'oro', curva: 0 });
    };

    const texto = (clave) => Nucleo.texto(`guia.ajedrez.${clave}`);
    const retrato = (letra) => Nucleo.el('span', { class: `ax-f-b${letra}`, 'aria-hidden': 'true', style: { display: 'block', width: '44px', height: '44px', 'background-size': '100%' } });

    return {
      pasos: [
        { id: 'meta', escena: meta },
        { id: 'toca', escena: toca },
        { id: 'piezas', escena: piezas },
        { id: 'peon', escena: peon },
        { id: 'jaque', escena: jaque },
        { id: 'enroque', escena: enroque },
        { id: 'corona', escena: corona },
      ],
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion', piezas: { salida: () => Guia.lamina(salida, texto('preparacion.escena'), { ancho: 200, alto: 200 }) } },
        { id: 'piezas', piezas: { movimientos: () => Guia.laminas(['k', 'q', 'r', 'b', 'n', 'p'].map((letra) => ({ escena: alcance(letra.toUpperCase()), alt: Nucleo.texto(`ajedrez.pieza.${letra}`), pie: texto(`piezas.${letra}`) }))) } },
        {
          id: 'especiales',
          piezas: {
            enroque: () => Guia.lamina(enrocado, texto('especiales.enroque'), { ancho: 160, alto: 80 }),
            alpaso: () => Guia.lamina(alPaso, texto('especiales.alpaso'), { ancho: 160, alto: 120 }),
          },
        },
        { id: 'puntuacion', piezas: { valores: () => Guia.cartas([['p', 1], ['n', 3], ['b', 3], ['r', 5], ['q', 9]].map(([letra, valor]) => ({ dibujo: retrato(letra), valor, pie: Nucleo.texto(`ajedrez.pieza.${letra}`) }))) } },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [
        { id: 'clock', inicial: 'none', valores: ['none', '3+2', '5+0', '10+5', '15+10', '1d'] },
        { id: 'starts', inicial: 'random', valores: ['random', 'seat0', 'seat1'] },
      ],
      tiempo: (opciones) => opciones.clock === 'none',
    };
  })();

  Guia.registrar('ajedrez', ajedrez);
})();
