(() => {
  Nucleo.estilo('gd-estilo', `
.gd-estampa{background-position:center;background-size:contain;background-repeat:no-repeat}
.gd-dibujo svg{display:block;width:100%;height:100%;overflow:visible}
.gd-fondo{border-radius:12px;background:linear-gradient(160deg,rgb(38 32 120/.85),rgb(14 12 62/.92))}
.gd-trazo{border-radius:9px;background:rgb(255 255 255/.9);box-shadow:0 0 0 1px rgb(20 10 24/.4),0 0 10px 2px rgb(255 240 180/.6)}
.gd-pano{background:linear-gradient(rgb(0 35 14/.55) 1.5px,transparent 1.5px) 0 0/var(--lado) var(--lado),linear-gradient(90deg,rgb(0 35 14/.55) 1.5px,transparent 1.5px) 0 0/var(--lado) var(--lado),radial-gradient(90% 90% at 45% 25%,#3fae76,#1f7f50 60%,#125c38)}
.gd-cifra{text-align:center;font:800 30px/1 var(--display);color:#fff8e8;text-shadow:0 2px 3px rgb(0 0 0/.6)}
.gd-pista{display:grid;place-items:center;border-radius:50%;border:2px solid #e1ffec;background:rgb(6 60 32/.5);color:#f2fff7;font:800 13px/1 var(--t-font)}
.gd-madera{background:radial-gradient(80% 70% at 35% 20%,rgb(255 246 216/.55),transparent 70%),repeating-linear-gradient(93deg,rgb(120 74 30/.09) 0 3px,transparent 3px 9px,rgb(120 74 30/.06) 9px 11px,transparent 11px 19px),linear-gradient(150deg,#e9c994,#cf9f63 60%,#b98649)}
.gd-mar{background:radial-gradient(circle at 30% 20%,#2a6fa8,#123a69 75%)}
.gd-mar[data-mio]{background:radial-gradient(circle at 30% 20%,#3cb7cf,#1681a8 75%)}
.gd-bala{border-radius:50%;background:radial-gradient(circle at 35% 30%,#8a8fa0,#1d1a2b 65%);box-shadow:0 0 9px 3px rgb(255 190 80/.8)}
.gd-agua{border-radius:12px;background:linear-gradient(160deg,#2a6fa8,#123a69)}
.gd-oca{background:#2f5e22;border-radius:22px;overflow:hidden}
.gd-casilla{display:block;width:calc(100% - 6px);max-width:54px;aspect-ratio:54/44;border-radius:12px;box-shadow:0 0 0 2px #1d1a2b}
.gd-tapete{background:linear-gradient(150deg,#7b4423,#4b2412)}
.gd-tabica{border-radius:3px;box-shadow:inset 0 0 0 1.5px #1d1a2b}
.gd-casa{border-radius:8px;background:rgb(255 214 104/.28);box-shadow:inset 0 0 0 2.5px #ffd668}
`);

  function campo(e, { abajo = 1, lado = 40, columnas = 8, filas = 5, desde = 'a', x = (columnas * lado) / 2, colores, vuelta = 0, talla = 1, clase = (letra) => `ax-pieza ax-f-${letra === letra.toLowerCase() ? 'n' : 'b'}${letra.toLowerCase()}` } = {}) {
    const primera = desde.charCodeAt(0) - 97;
    const arriba = abajo + filas - 1;
    const { nodo, centro } = e.rejilla(x, (filas * lado) / 2, { columnas, filas, lado, impar: (primera + arriba + vuelta) % 2, ...(colores ? { colores } : {}) });
    const en = (casilla) => centro(casilla.charCodeAt(0) - 97 - primera, arriba - Number(casilla.slice(1)));
    const sitio = (casilla) => Object.values(en(casilla));
    return {
      nodo,
      en,
      pieza: (letra, casilla) => e.pon(e.el('span', { class: `gd-estampa ${clase(letra)}`, style: { inset: 'auto', left: 0, top: 0 } }), ...sitio(casilla), { ancho: lado * talla, alto: lado * talla, z: 5 }),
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

  const AZAR = { id: 'starts', inicial: 'random', valores: ['random', 'seat0', 'seat1'] };
  const lineas = (id) => ({ r: (e, clave, valores) => e.texto(`guia.${id}.r.${clave}`, valores), texto: (clave) => Nucleo.texto(`guia.${id}.${clave}`) });
  const enPasos = (escenas, si = {}) => Object.entries(escenas).map(([id, escena]) => ({ id, escena, si: si[id] }));
  const lamina = (escena, alt, ancho, alto = ancho) => () => Guia.lamina(escena, alt, { ancho, alto });
  const estampa = (e, clase, x, y, lado, resto) => e.pon(e.el('span', { class: `gd-estampa ${clase}` }), x, y, { ancho: lado, alto: lado, z: 5, ...resto });
  const dibujo = (e, marcado, x, y, ancho, alto, resto) => e.pon(e.el('span', { class: 'gd-dibujo' }, Nucleo.dibujo(marcado)), x, y, { ancho, alto, z: 5, ...resto });
  const seVa = async (e, ...nodos) => {
    if (!e.fija) await e.quita(...nodos);
  };

  const damas = (() => {
    const { r, texto } = lineas('damas');
    const tablero = (e, opciones) => campo(e, { colores: ['#f3dbad', '#7a3022'], vuelta: 1, clase: (letra) => `da-f-${letra === letra.toLowerCase() ? 'p' : 'd'}${letra.toLowerCase()}`, talla: 0.94, ...opciones });
    const reparte = (t, casillas) => Object.fromEntries(Object.entries(casillas).flatMap(([letra, lista]) => lista.split(' ').map((casilla) => [casilla, t.pieza(letra, casilla)])));

    const captura = async (e, t, ficha, ruta, presas) => {
      const tomadas = [];
      for (const [i, casilla] of ruta.slice(1).entries()) {
        if (e.fija) t.flecha(ruta[i], casilla, { tono: 'oro', curva: 0 });
        await e.mueve(ficha, t.en(casilla), { arco: 14, alzar: 0.22, ms: 520 });
        tomadas.push(presas[i], t.presa(presas[i].casilla));
        if (!e.fija) void e.pasa(presas[i], { alfa: 0.55 }, { ms: 140 }).catch(() => {});
        await e.espera(160);
      }
      await seVa(e, tomadas);
    };
    const con = (fichas, ...casillas) => casillas.map((casilla) => Object.assign(fichas[casilla], { casilla }));

    const meta = async (e) => {
      const t = tablero(e, { abajo: 3 });
      const fichas = reparte(t, { w: 'c4 e4 h3', b: 'f5' });
      await e.espera(700);
      await captura(e, t, fichas.e4, ['e4', 'g6'], con(fichas, 'f5'));
      e.rotulo(r(e, 'gana'), 130, 62, { tono: 'oro' });
      e.confeti(150, 90);
      await e.espera(1600);
    };

    const mueve = async (e) => {
      const t = tablero(e);
      const fichas = reparte(t, { w: 'b1 d1 f1 h1 c2 e2 g2', b: 'b5' });
      await e.espera(400);
      await e.toca(fichas.e2);
      t.luz('e2', 'bien');
      const marcas = t.puntos(['d3', 'f3'], { tono: '#7ee0a3' });
      await e.espera(500);
      await e.toca(...Object.values(t.en('f3')));
      if (!e.fija) void e.quita(marcas).catch(() => {});
      await e.mueve(fichas.e2, t.en('f3'), { flecha: true, alzar: 0.15 });
      await e.sueltaDedo();
      e.rotulo(r(e, 'adelante'), 160, 62, { tono: 'claro' });
      await e.espera(1300);
    };

    const come = async (e) => {
      const t = tablero(e, { abajo: 2 });
      const fichas = reparte(t, { w: 'c4 g4 b3', b: 'd5 g6' });
      await e.espera(300);
      const marca = e.aro(...Object.values(t.en('c4')), { tam: 38, tono: 'oro', z: 4 });
      e.rotulo(r(e, 'obligado'), 112, 178, { tono: 'oro' });
      await e.espera(1000);
      await seVa(e, marca);
      await captura(e, t, fichas.c4, ['c4', 'e6'], con(fichas, 'd5'));
      await e.espera(1400);
    };

    const cadena = async (e) => {
      const t = tablero(e, { filas: 7, lado: 28.5, x: 160 });
      const fichas = reparte(t, { w: 'b1 h1 a2', b: 'c2 e4 e6 h6' });
      await e.espera(600);
      await captura(e, t, fichas.b1, ['b1', 'd3', 'f5', 'd7'], con(fichas, 'c2', 'e4', 'e6'));
      e.rotulo(r(e, 'tres'), e.fija ? 86 : 160, e.fija ? 72 : 100, { tono: 'oro' });
      await e.espera(1500);
    };

    const maximo = async (e) => {
      const t = tablero(e, { abajo: 2 });
      const fichas = reparte(t, { w: 'c2', b: 'b3 d3 f5' });
      await e.espera(300);
      t.flecha('c2', 'a4', { tono: 'claro', curva: 0 });
      e.rotulo('1', 20, 62, { tono: 'claro' });
      await e.espera(700);
      t.flecha('c2', 'e4', { tono: 'oro', curva: 0 });
      t.flecha('e4', 'g6', { tono: 'oro', curva: 0 });
      e.rotulo('2', 296, 22, { tono: 'oro' });
      await e.espera(1000);
      if (e.fija) return;
      await captura(e, t, fichas.c2, ['c2', 'e4', 'g6'], con(fichas, 'd3', 'f5'));
      await e.espera(1300);
    };

    const corona = async (e, t, ficha, casilla) => {
      await e.mueve(ficha, t.en(casilla), { flecha: true });
      await e.voltea(ficha, (nodo) => nodo.classList.replace('da-f-pw', 'da-f-dw'));
      const aro = e.aro(...Object.values(t.en(casilla)), { tam: 42, tono: 'oro', z: 4 });
      e.confeti(...Object.values(t.en(casilla)), 12);
      void e.late(ficha, 2).catch(() => {});
      return aro;
    };

    const dama = async (e) => {
      const t = tablero(e, { abajo: 4 });
      const fichas = reparte(t, { w: 'b7 a4', b: 'g6' });
      await e.espera(400);
      const aro = await corona(e, t, fichas.b7, 'c8');
      const grito = e.rotulo(r(e, 'dama'), 172, 21, { tono: 'oro' });
      await e.espera(800);
      await seVa(e, aro);
      await e.mueve(fichas.g6, t.en('f5'), { ms: 420 });
      await e.espera(250);
      await seVa(e, grito);
      await captura(e, t, fichas.b7, ['c8', 'g4'], con({ f5: fichas.g6 }, 'f5'));
      await e.espera(1300);
    };

    const atras = async (e) => {
      const t = tablero(e, { vuelta: 0 });
      const fichas = reparte(t, { w: 'b2 h2', b: 'c3 e3 h4' });
      await e.espera(500);
      await captura(e, t, fichas.b2, ['b2', 'd4', 'f2'], con(fichas, 'c3', 'e3'));
      e.rotulo(r(e, 'atras'), 160, 22, { tono: 'bien' });
      await e.espera(1400);
    };

    const salida = (e) => {
      const t = tablero(e, { lado: 25, filas: 8 });
      for (const fila of [1, 2, 3, 6, 7, 8]) for (let c = 0; c < 8; c += 1) if ((c + fila) % 2 === 0) t.pieza(fila < 4 ? 'w' : 'b', `${'abcdefgh'[c]}${fila}`);
    };
    const alcance = (letra, casillas) => (e) => {
      const t = tablero(e, { lado: 32, columnas: 5 });
      t.pieza(letra, 'c3');
      t.puntos(casillas.split(' '), { tono: '#7ee0a3' });
    };

    return {
      pasos: enPasos({ meta, mueve, come, cadena, maximo, atras, dama }, { atras: ({ variant }) => variant === 'internacional' }),
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion', piezas: { salida: lamina(salida, texto('preparacion.escena'), 200) } },
        {
          id: 'piezas',
          piezas: {
            movimientos: () => Guia.laminas([['w', 'b4 d4', 'peon'], ['W', 'a1 b2 d4 e5 a5 b4 d2 e1', 'larga'], ['W', 'b2 d4 b4 d2', 'corta']].map(([letra, casillas, clave]) => ({ escena: alcance(letra, casillas), alt: texto(`piezas.${clave}`), pie: texto(`piezas.${clave}`) }))),
          },
        },
        { id: 'comer', icono: 'rayo' },
        {
          id: 'variantes',
          icono: 'ajustes',
          piezas: {
            tabla: () => Guia.tabla({
              columnas: ['', 'espanola', 'inglesa', 'internacional'].map((clave) => (clave ? Nucleo.texto(`damas.${clave}`) : '')),
              filas: ['tablero', 'fichas', 'empieza', 'peon', 'dama', 'comer'].map((fila) => [texto(`tabla.${fila}`), ...['espanola', 'inglesa', 'internacional'].map((clave) => texto(`tabla.${fila}.${clave}`))]),
            }),
          },
        },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [{ id: 'variant', inicial: 'espanola', valores: ['espanola', 'inglesa', 'internacional'] }, AZAR],
    };
  })();

  const cuatro = (() => {
    const { r, texto } = lineas('cuatro');
    function panel(e, { c = 27.4, cx = e.ancho / 2, cy = e.alto - c * 3.17 - 2, jugadas = '' } = {}) {
      const [ancho, alto] = [c * 7.34, c * 6.34];
      e.pon(e.el('span', { class: 'gd-fondo' }), cx + 2, cy - 2, { ancho: ancho - 5, alto: alto - 5, z: 1 });
      e.pon(e.el('span', { class: 'cu-frente' }), cx, cy, { ancho, alto, z: 3 });
      const alturas = Array(7).fill(0);
      let turno = 0;
      const en = (columna, fila) => ({ x: cx + (columna - 3) * c, y: cy + (3.5 - fila) * c });
      const ficha = (columna, fila, lado = turno) => estampa(e, `cu-j${lado}`, ...Object.values(en(columna, fila)), c * 0.98, { z: 2 });
      const cuenta = (columna) => {
        alturas[columna] += 1;
        turno = 1 - turno;
      };
      for (const cifra of jugadas) {
        ficha(Number(cifra), alturas[cifra] + 1);
        cuenta(cifra);
      }
      return {
        en,
        altura: (columna) => alturas[columna] + 1,
        async suelta(columna) {
          const fila = alturas[columna] + 1;
          const nodo = ficha(columna, fila);
          cuenta(columna);
          if (!e.fija) {
            e.pon(nodo, en(columna, fila).x, cy - alto / 2 - c * 0.45);
            await e.surge(nodo);
            await e.mueve(nodo, en(columna, fila), { ms: 260 + (7 - fila) * 45 });
            await e.mueve(nodo, en(columna, fila), { ms: 170, arco: 5 });
          }
          return nodo;
        },
        linea(huecos) {
          const nodos = huecos.map(([columna, fila]) => e.aro(...Object.values(en(columna, fila)), { tam: c * 0.8, tono: 'claro', z: 5 }));
          const [a, b] = [huecos[0], huecos.at(-1)].map(([columna, fila]) => Object.values(en(columna, fila)));
          const trazo = e.pon(e.el('span', { class: 'gd-trazo' }), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { ancho: Math.hypot(b[0] - a[0], b[1] - a[1]) + 8, alto: 4, giro: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, z: 6 });
          void e.surge(trazo);
          return [...nodos, trazo];
        },
        hueco: (columna, fila, tono = 'claro') => e.aro(...Object.values(en(columna, fila)), { tam: c * 0.72, tono, z: 4 }),
      };
    }
    const DIAGONAL = ['1223433404', 4, [[1, 1], [2, 2], [3, 3], [4, 4]]];
    const EJEMPLOS = { horizontal: ['332244', 5, [[2, 1], [3, 1], [4, 1], [5, 1]]], vertical: ['121213', 1, [[1, 1], [1, 2], [1, 3], [1, 4]]], diagonal: DIAGONAL };

    const meta = async (e) => {
      const t = panel(e, { jugadas: DIAGONAL[0] });
      await e.espera(700);
      await t.suelta(DIAGONAL[1]);
      t.linea(DIAGONAL[2]);
      e.rotulo(r(e, 'cuatro'), 160, 22, { tono: 'oro' });
      e.confeti(160, 90);
      await e.espera(1700);
    };

    const suelta = async (e) => {
      const t = panel(e, { jugadas: '3324' });
      await e.espera(350);
      const donde = t.en(4, t.altura(4));
      await e.toca(donde.x, 60);
      const hueco = t.hueco(4, 2);
      await e.espera(550);
      await e.toca(donde.x, 60);
      await t.suelta(4);
      await seVa(e, hueco);
      await e.sueltaDedo();
      await e.espera(300);
      await t.suelta(1);
      await e.espera(1200);
    };

    const formas = async (e) => {
      for (const clave of e.fija ? ['diagonal'] : ['horizontal', 'vertical', 'diagonal']) {
        const [jugadas, columna, huecos] = EJEMPLOS[clave];
        const t = panel(e, { jugadas });
        await e.espera(250);
        await t.suelta(columna);
        t.linea(huecos);
        const letrero = e.rotulo(texto(`objetivo.${clave}`), 160, 22, { tono: 'oro' });
        await e.espera(clave === 'diagonal' ? 1400 : 950);
        if (clave !== 'diagonal') await e.quita(letrero, [...letrero.parentNode.children].filter((nodo) => nodo !== letrero));
      }
    };

    const bloquea = async (e) => {
      const t = panel(e, { jugadas: '246434' });
      await e.espera(300);
      const peligro = t.hueco(4, 4, 'mal');
      e.rotulo(r(e, 'ojo'), 160, 22, { tono: 'mal' });
      await e.espera(1100);
      await seVa(e, peligro);
      await t.suelta(4);
      e.aro(...Object.values(t.en(4, 4)), { tam: 24, tono: 'bien', z: 5 });
      await e.espera(1500);
    };

    const trampa = async (e) => {
      const t = panel(e, { jugadas: '3322' });
      await e.espera(300);
      await t.suelta(4);
      const dos = [t.hueco(1, 1, 'oro'), t.hueco(5, 1, 'oro')];
      const letrero = e.rotulo(r(e, 'doble'), 160, 22, { tono: 'oro' });
      await e.espera(1100);
      if (e.fija) return;
      await t.suelta(5);
      await e.espera(200);
      await e.quita(dos);
      await t.suelta(1);
      t.linea([[1, 1], [2, 1], [3, 1], [4, 1]]);
      await e.quita(letrero);
      await e.espera(1300);
    };

    const ejemplo = (clave) => (e) => {
      const [jugadas, columna, huecos] = EJEMPLOS[clave];
      const t = panel(e, { c: 21, cx: 80, cy: 80, jugadas: `${jugadas}${columna}` });
      t.linea(huecos);
    };

    return {
      pasos: enPasos({ meta, suelta, formas, bloquea, trampa }),
      secciones: [
        { id: 'objetivo', piezas: { lineas: () => Guia.laminas(['horizontal', 'vertical', 'diagonal'].map((clave) => ({ escena: ejemplo(clave), alt: texto(`objetivo.${clave}`), pie: texto(`objetivo.${clave}`) }))) } },
        { id: 'preparacion' },
        { id: 'turno' },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [AZAR],
    };
  })();

  const reversi = (() => {
    const { r, texto } = lineas('reversi');
    const RUMBOS = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
    function pano(e, dibujada, { lado = 40, x = e.ancho / 2 } = {}) {
      const filas = dibujada.map((fila) => [...fila]);
      const { nodo, centro } = e.rejilla(x, e.alto / 2, { columnas: filas[0].length, filas: filas.length, lado, colores: ['transparent'], clase: 'gd-pano' });
      nodo.style.setProperty('--lado', `${lado}px`);
      const discos = new Map();
      const pinta = (c, f, color) => discos.set(`${c},${f}`, estampa(e, color === 'N' ? 're-negra' : 're-blanca', ...Object.values(centro(c, f)), lado * 0.88));
      filas.forEach((fila, f) => fila.forEach((color, c) => color !== '.' && pinta(c, f, color)));
      const encierra = (c, f, color) => (filas[f]?.[c] !== '.' ? [] : RUMBOS.flatMap(([dx, dy]) => {
        const presas = [];
        let [a, b] = [c + dx, f + dy];
        while (![undefined, '.', color].includes(filas[b]?.[a])) {
          presas.push([a, b]);
          a += dx;
          b += dy;
        }
        return presas.length && filas[b]?.[a] === color ? [{ presas, fin: [a, b] }] : [];
      }));
      return {
        filas,
        disco: (c, f) => discos.get(`${c},${f}`),
        en: (c, f) => Object.values(centro(c, f)),
        cuenta: (color) => filas.flat().filter((otro) => otro === color).length,
        legales: (color) => filas.flatMap((fila, f) => fila.map((_nada, c) => ({ c, f, n: encierra(c, f, color).reduce((total, { presas }) => total + presas.length, 0) }))).filter(({ n }) => n),
        async juega(c, f, color, { trazos = true, pausa = 420 } = {}) {
          const grupos = encierra(c, f, color);
          pinta(c, f, color);
          filas[f][c] = color;
          await e.surge(discos.get(`${c},${f}`));
          const marcas = [];
          if (trazos) {
            for (const { fin } of grupos) {
              e.flecha(Object.values(centro(c, f)), Object.values(centro(...fin)), { curva: 0 });
              if (e.fija) marcas.push(e.aro(...Object.values(centro(...fin)), { tam: lado * 0.9, tono: 'claro', z: 4 }));
            }
            await e.espera(pausa);
          }
          for (const [a, b] of grupos.flatMap(({ presas }) => presas)) {
            filas[b][a] = color;
            void e.voltea(discos.get(`${a},${b}`), (disco) => disco.classList.replace(...(color === 'N' ? ['re-blanca', 're-negra'] : ['re-negra', 're-blanca']))).catch(() => {});
            await e.espera(90);
          }
          await e.espera(350);
          return grupos.reduce((total, { presas }) => total + presas.length, 0);
        },
      };
    }
    const FINAL = ['NNNNNNNB', 'BBNNNNNB', '.BBBNBBB', 'BBBBNNNB', 'BBBBNBNB', 'BBNBNBNB', 'BBBBBBBB', 'NNNNNBBB'];
    const APERTURA = ['........', '...BN...', '...NB...', '........', '........'];

    const meta = async (e) => {
      const t = pano(e, FINAL, { lado: 25 });
      const cifras = [['N', 're-negra', 30], ['B', 're-blanca', 290]].map(([color, clase, x]) => {
        estampa(e, clase, x, 76, 34);
        const caja = e.pon(e.el('span', { class: 'gd-cifra' }, String(t.cuenta(color))), x, 116, { ancho: 50, z: 6 });
        return () => (caja.textContent = String(t.cuenta(color)));
      });
      await e.espera(700);
      await t.juega(0, 2, 'N', { trazos: false });
      cifras.forEach((cambia) => cambia());
      e.aro(30, 76, { tam: 38, tono: 'oro', z: 4 });
      e.confeti(30, 90);
      e.rotulo(r(e, 'ganan'), 160, 100, { tono: 'oro' });
      await e.espera(1700);
    };

    const encierra = async (e) => {
      const t = pano(e, APERTURA);
      await e.espera(600);
      await t.juega(2, 1, 'N', { pausa: 800 });
      e.rotulo(r(e, 'tuya'), 140, 22, { tono: 'oro' });
      await e.espera(1500);
    };

    const varias = async (e) => {
      const t = pano(e, ['.N..N...', '.B.B....', '.BBB....', '..BBN...', '...N....']);
      await e.espera(500);
      const cuantas = await t.juega(1, 3, 'N', { pausa: 900 });
      e.rotulo(r(e, 'vuelven', { n: cuantas }), 262, 60, { tono: 'oro' });
      await e.espera(1500);
    };

    const marcas = async (e) => {
      const t = pano(e, ['..BNB...', '..NNNB..', '...NNNB.', '........', '........']);
      const sitios = t.legales('B').map(({ c, f, n }) => e.pon(e.el('span', { class: 'gd-pista' }, String(n)), ...t.en(c, f), { ancho: 22, alto: 22, z: 6 }));
      await e.espera(900);
      await e.toca(...t.en(2, 2));
      if (!e.fija) {
        await e.quita(sitios);
        await t.juega(2, 2, 'B', { trazos: false });
      }
      await e.sueltaDedo();
      await e.espera(1200);
    };

    const esquina = async (e) => {
      const t = pano(e, ['.BBBN...', 'BBNN....', 'BNBNB...', 'N.......', '........']);
      await e.espera(500);
      await t.juega(0, 0, 'N', { pausa: 600 });
      e.aro(...t.en(0, 0), { tam: 40, tono: 'oro', z: 6 });
      e.rotulo(r(e, 'segura'), 160, 178, { tono: 'oro' });
      await e.espera(1600);
    };

    const inicio = (e) => pano(e, ['........', '........', '........', '...BN...', '...NB...', '........', '........', '........'], { lado: 25, x: 100 });

    return {
      pasos: enPasos({ meta, encierra, varias, marcas, esquina }),
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion', piezas: { salida: lamina(inicio, texto('preparacion.escena'), 200) } },
        { id: 'turno' },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [AZAR],
    };
  })();

  const molino = (() => {
    const { r, texto } = lineas('molino');
    function tabla(e, { t = 320, x = 160, y = t / 2, claras = [], oscuras = [], pieza = t === 320 ? 42 : t * 0.13 } = {}) {
      const { PUNTOS, SURCOS } = Duelo.dibujos.molino;
      const trazo = (clase) => `<path class="${clase}" d="${SURCOS}"/>`;
      e.pon(e.el('span', { class: 'gd-madera' }, Nucleo.dibujo(`<svg class="mo-surcos" viewBox="0 0 100 100" aria-hidden="true">${['mo-luz', 'mo-hondo', 'mo-fondo'].map(trazo).join('')}${PUNTOS.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.3" fill="#5a3413"/>`).join('')}</svg>`)), x, y, { ancho: t, alto: t, z: 1 });
      const en = (i) => ({ x: x + ((PUNTOS[i][0] - 50) * t) / 100, y: y + ((PUNTOS[i][1] - 50) * t) / 100 });
      const pon = (lado) => (i, otra = {}) => estampa(e, `mo-j${lado}`, ...Object.values({ ...en(i), ...otra }), pieza);
      const [clara, oscura] = [pon(0), pon(1)];
      const fichas = new Map([...claras.map((i) => [i, clara(i)]), ...oscuras.map((i) => [i, oscura(i)])]);
      return {
        en,
        sitio: (i) => Object.values(en(i)),
        ficha: (i) => fichas.get(i),
        async mueve(de, a, opciones) {
          const nodo = fichas.get(de);
          fichas.delete(de);
          fichas.set(a, nodo);
          await e.mueve(nodo, en(a), { flecha: true, ...opciones });
        },
        async coloca(i, lado) {
          const nodo = (lado ? oscura : clara)(i, e.fija ? {} : { y: e.alto + 30 });
          fichas.set(i, nodo);
          if (!e.fija) await e.mueve(nodo, en(i), { arco: 20, alzar: 0.2, ms: 480 });
        },
        linea(...puntos) {
          const [a, b] = [puntos[0], puntos.at(-1)].map((i) => PUNTOS[i]);
          const nodo = e.pon(e.el('span', { class: 'gd-linea' }, Nucleo.dibujo(`<svg class="mo-surcos" viewBox="0 0 100 100" aria-hidden="true"><path class="mo-molino" d="M${a.join(' ')}L${b.join(' ')}"/></svg>`)), x, y, { ancho: t, alto: t, z: 2 });
          for (const i of puntos) if (fichas.has(i)) void e.late(fichas.get(i), 1).catch(() => {});
          return nodo;
        },
        async captura(i) {
          const cerco = e.aro(...Object.values(en(i)), { tam: pieza + 2, tono: 'mal', z: 6 });
          await e.espera(600);
          if (e.fija) return void e.pasa(fichas.get(i), { alfa: 0.5 }).catch(() => {});
          void e.quita(cerco).catch(() => {});
          await e.mueve(fichas.get(i), en(i).x, e.alto + 40, { ms: 420, giro: 120 });
        },
        libres: (...puntos) => puntos.map((i) => e.punto(...Object.values(en(i)), { tam: 18, tono: '#8ff0b5', z: 4 })),
      };
    }

    const meta = async (e) => {
      const t = tabla(e, { claras: [0, 1, 3, 11], oscuras: [8, 17, 15] });
      await e.espera(500);
      await t.mueve(3, 2);
      t.linea(0, 1, 2);
      await t.captura(15);
      e.rotulo(r(e, 'dos'), 160, 172, { tono: 'oro' });
      e.confeti(160, 110);
      await e.espera(1700);
    };

    const coloca = async (e) => {
      const t = tabla(e, { claras: [1], oscuras: [15] });
      await e.espera(300);
      await e.toca(...t.sitio(9));
      await t.coloca(9, 0);
      await e.sueltaDedo();
      await t.coloca(17, 1);
      await t.coloca(11, 0);
      e.rotulo(r(e, 'nueve'), 160, 172, { tono: 'claro' });
      await e.espera(1400);
    };

    const forma = async (e) => {
      const t = tabla(e, { claras: [8, 9], oscuras: [1, 17, 15] });
      await e.espera(400);
      await t.coloca(10, 0);
      t.linea(8, 9, 10);
      e.rotulo(r(e, 'molino'), 160, 172, { tono: 'oro' });
      await e.espera(500);
      await t.captura(1);
      await e.espera(1400);
    };

    const mueve = async (e) => {
      const t = tabla(e, { claras: [9, 2, 15], oscuras: [0, 11, 16] });
      await e.espera(300);
      await e.toca(t.ficha(9));
      const marcas = t.libres(8, 10, 1, 17);
      await e.espera(800);
      await e.toca(...t.sitio(10));
      if (!e.fija) void e.quita(marcas).catch(() => {});
      await t.mueve(9, 10);
      await e.sueltaDedo();
      await e.espera(1300);
    };

    const abre = async (e) => {
      const t = tabla(e, { claras: [8, 9, 10, 7], oscuras: [0, 3, 17, 23] });
      await e.espera(300);
      await t.mueve(10, 11, { flecha: false });
      const abierto = e.rotulo(r(e, 'abres'), 160, 172, { tono: 'claro' });
      await e.espera(600);
      await t.mueve(3, 2, { flecha: false });
      await e.espera(300);
      if (e.fija) abierto.remove();
      else await e.quita(abierto);
      await t.mueve(11, 10);
      t.linea(8, 9, 10);
      e.rotulo(r(e, 'cierras'), 160, 172, { tono: 'oro' });
      await t.captura(17);
      await e.espera(1300);
    };

    const vuela = async (e) => {
      const t = tabla(e, { claras: [16, 17, 7], oscuras: [0, 9, 11, 3, 15] });
      await e.espera(300);
      e.rotulo(r(e, 'tres'), 160, 172, { tono: 'claro' });
      await e.toca(t.ficha(7));
      await e.espera(400);
      await e.sueltaDedo();
      await t.mueve(7, 18, { arco: 60, alzar: 0.5, ms: 900 });
      t.linea(16, 17, 18);
      await t.captura(9);
      await e.espera(1300);
    };

    const nombres = (e) => {
      const t = tabla(e, { t: 200, x: 100, claras: [8, 9, 10], oscuras: [3, 11, 19] });
      t.linea(8, 9, 10);
      t.linea(3, 11, 19);
    };

    return {
      pasos: enPasos({ meta, coloca, forma, mueve, abre, vuela }, { vuela: ({ fly }) => fly }),
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion' },
        { id: 'molino', icono: 'rayo', piezas: { ejemplo: lamina(nombres, texto('molino.escena'), 200) } },
        { id: 'fases', icono: 'repetir' },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [{ id: 'fly', inicial: true, valores: [true, false] }, AZAR],
    };
  })();

  const flota = (() => {
    const { r, texto } = lineas('flota');
    const casco = (n, opciones) => `<svg viewBox="0 0 ${n * 40} 40" aria-hidden="true">${Duelo.dibujos.flota.barco(n, opciones)}</svg>`;
    const senal = (marca) => `<svg viewBox="0 0 40 40" aria-hidden="true">${Duelo.dibujos.flota.marcar(marca, new Set())}</svg>`;
    function mar(e, propio = false) {
      e.pon(e.el('span', { class: 'gd-dibujo gd-mar', data: propio ? { mio: '' } : {} }, Nucleo.dibujo(Duelo.dibujos.flota.olas())), 200, 200, { ancho: 400, alto: 400, z: 1 });
      const en = (c, f) => [c * 40 + 20, f * 40 + 20];
      const barco = (n, c, f, { de = 'h', ...opciones } = {}) => {
        const largo = (n - 1) / 2;
        return dibujo(e, casco(n, opciones), ...(de === 'h' ? en(c + largo, f) : en(c, f + largo)), n * 40, 40, { giro: de === 'h' ? 0 : 90, z: 3 });
      };
      const marca = (tipo, c, f) => dibujo(e, senal(tipo), ...en(c, f), 40, 40, { z: 6 });
      return {
        en,
        barco,
        marca,
        async dispara(c, f, tipo) {
          const [x, y] = en(c, f);
          if (!e.fija) {
            const bala = e.pon(e.el('span', { class: 'gd-bala' }), x - 90, 230, { ancho: 17, alto: 17, z: 15 });
            await e.mueve(bala, x, y, { ms: 460, arco: 60, alzar: 0.6, escala: 0.7 });
            bala.remove();
            const onda = e.aro(x, y, { tam: 20, tono: tipo === 'o' ? '#dff4ff' : '#ff9d3d', z: 7 });
            void e.pasa(onda, { escala: 2.4, alfa: 0 }, { ms: 420 }).then(() => onda.remove(), () => {});
          }
          const nodo = marca(tipo, c, f);
          await e.surge(nodo);
          return nodo;
        },
      };
    }

    const meta = async (e) => {
      const t = mar(e);
      t.barco(2, 5, 3, { hundido: true });
      for (const [tipo, c, f] of [['#', 5, 3], ['#', 6, 3], ['o', 0, 0], ['o', 6, 0], ['o', 1, 4], ['o', 4, 2]]) t.marca(tipo, c, f);
      const fuegos = [t.marca('x', 1, 1), t.marca('x', 2, 1)];
      await e.espera(600);
      const ultimo = await t.dispara(3, 1, 'x');
      await e.espera(300);
      if (e.fija) for (const nodo of [...fuegos, ultimo]) nodo.remove();
      else await e.quita(fuegos, ultimo);
      void e.surge(t.barco(3, 1, 1, { hundido: true })).catch(() => {});
      for (const c of [1, 2, 3]) t.marca('#', c, 1);
      e.rotulo(r(e, 'gana'), 160, 100, { tono: 'oro' });
      e.confeti(100, 60);
      await e.espera(1700);
    };

    const coloca = async (e) => {
      const t = mar(e, true);
      t.barco(3, 5, 4);
      const largo = t.barco(4, 0, 4);
      const corto = t.barco(3, 5, 1);
      await e.espera(300);
      await e.arrastra(largo, ...t.en(2.5, 1));
      await e.espera(250);
      await e.toca(corto);
      await e.pasa(corto, { giro: 90 }, { ms: 320 });
      if (e.fija) e.rotulo(r(e, 'gira'), 250, 122, { tono: 'claro' });
      await e.sueltaDedo();
      await e.espera(1300);
    };

    const dispara = async (e) => {
      const t = mar(e);
      t.marca('o', 1, 1);
      t.marca('o', 6, 3);
      await e.espera(300);
      await e.toca(...t.en(4, 2));
      const mira = e.aro(...t.en(4, 2), { tam: 34, tono: 'oro', z: 7 });
      await e.espera(500);
      await e.sueltaDedo();
      await t.dispara(4, 2, 'o');
      await seVa(e, mira);
      e.rotulo(r(e, 'agua'), 180, 58, { tono: 'claro' });
      await e.espera(1500);
    };

    const tocado = async (e) => {
      const t = mar(e);
      t.marca('o', 5, 3);
      const fuegos = [];
      const cartel = [];
      for (const [i, c] of [3, 4, 2].entries()) {
        fuegos.push(await t.dispara(c, 2, 'x'));
        if (i === 0 && !e.fija) cartel.push(e.rotulo(r(e, 'tocado'), 140, 58, { tono: 'mal' }));
        await e.espera(i === 0 ? 600 : 250);
      }
      if (e.fija) fuegos.forEach((nodo) => nodo.remove());
      else await e.quita(fuegos, cartel);
      void e.surge(t.barco(3, 2, 2, { hundido: true })).catch(() => {});
      for (const c of [2, 3, 4]) t.marca('#', c, 2);
      e.rotulo(r(e, 'hundido'), 140, 58, { tono: 'oro' });
      await e.espera(1500);
    };

    const repite = async (e) => {
      const t = mar(e);
      t.marca('o', 6, 0);
      await e.espera(250);
      await t.dispara(2, 1, 'x');
      const otra = e.rotulo(r(e, 'otra'), 100, 20, { tono: 'oro' });
      await e.espera(700);
      await t.dispara(2, 2, 'x');
      await e.espera(500);
      await t.dispara(2, 3, 'o');
      await seVa(e, otra);
      e.rotulo(r(e, 'fin'), 200, 140, { tono: 'claro' });
      await e.espera(1400);
    };

    const salva = async (e) => {
      const t = mar(e);
      const tiros = [[1, 3, 'o'], [4, 2, 'x'], [6, 3, 'o']];
      [5, 3, 2].reduce((x, n) => {
        dibujo(e, casco(n), x + n * 9, 22, n * 18, 18, { z: 9 });
        return x + n * 18 + 12;
      }, 12);
      e.rotulo(r(e, 'tres'), 276, 22, { tono: 'oro' });
      await e.espera(500);
      const miras = [];
      for (const [c, f] of tiros) {
        miras.push(e.aro(...t.en(c, f), { tam: 34, tono: 'oro', z: 7 }));
        await e.espera(280);
      }
      await Promise.all(tiros.map((tiro) => t.dispara(...tiro)));
      await seVa(e, miras);
      await e.espera(1600);
    };

    const silueta = (n) => Nucleo.el('span', { class: 'gd-dibujo', style: { display: 'block', width: `${n * 13}px`, height: '13px' } }, Nucleo.dibujo(casco(n)));
    const cifra = (marca) => Nucleo.el('span', { class: 'gd-dibujo gd-agua', style: { display: 'block', width: '46px', height: '46px' } }, Nucleo.dibujo(senal(marca)));

    return {
      pasos: enPasos({ meta, coloca, dispara, tocado, repite, salva }, { repite: ({ again, salvo }) => again && !salvo, salva: ({ salvo }) => salvo }),
      secciones: [
        { id: 'objetivo' },
        {
          id: 'preparacion',
          piezas: {
            clasica: () => Guia.cartas([[5, 1], [4, 1], [3, 2], [2, 1]].map(([n, cuantos]) => ({ dibujo: silueta(n), valor: `× ${cuantos}`, pie: Nucleo.texto('guia.flota.casillas', { n }) }))),
            espanola: () => Guia.cartas([[4, 1], [3, 2], [2, 3], [1, 4]].map(([n, cuantos]) => ({ dibujo: silueta(n), valor: `× ${cuantos}`, pie: n === 1 ? texto('casilla') : Nucleo.texto('guia.flota.casillas', { n }) }))),
          },
        },
        { id: 'turno', piezas: { marcas: () => Guia.cartas([['o', 'agua'], ['x', 'tocado'], ['#', 'hundido']].map(([marca, clave]) => ({ dibujo: cifra(marca), pie: texto(`turno.${clave}`) }))) } },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [
        { id: 'fleet', inicial: 'clasica', valores: ['clasica', 'espanola'] },
        { id: 'again', inicial: true, valores: [true, false] },
        { id: 'salvo', inicial: false, valores: [true, false] },
        { id: 'touch', inicial: false, valores: [true, false] },
        AZAR,
      ],
    };
  })();

  const parchis = (() => {
    const { r, texto } = lineas('parchis');
    const BRAZOS = { yellow: 0, blue: 1, red: 2, green: 3 };
    const hasta = (de, n) => Array.from({ length: n }, (_nada, i) => de + i + 1);
    function tabla(e, { k = 0.625, cx = 500, cy = 500, x: medio = e.ancho / 2 } = {}) {
      const { tablero, sitio, girar, ficha } = Duelo.dibujos.parchis;
      const [ox, oy] = [medio + (500 - cx) * k, e.alto / 2 + (500 - cy) * k];
      dibujo(e, tablero(0, new Set(Object.keys(BRAZOS))), ox, oy, 1024 * k, 1024 * k, { z: 1 });
      const en = (color, codigo, hueco = 0, total = 1) => {
        const { brazo, x, y } = sitio(codigo, BRAZOS[color], hueco, total);
        const [a, b] = girar(x, y, brazo);
        return { x: ox + a * k, y: oy + (b - 6) * k };
      };
      return {
        en,
        ficha: (color, codigo, hueco, total) => dibujo(e, ficha(color), ...Object.values(en(color, codigo, hueco, total)), 61 * k * (codigo ? 1.12 : 1.5), 71 * k * (codigo ? 1.12 : 1.5)),
        async anda(nodo, color, camino, { ms = 130, hueco, total } = {}) {
          for (const [i, codigo] of camino.entries()) await e.mueve(nodo, i === camino.length - 1 ? en(color, codigo, hueco, total) : en(color, codigo), { ms, arco: ms > 80 ? 9 : 3 });
        },
        casa: (nodo, color, hueco) => e.mueve(nodo, en(color, 0, hueco), { ms: 620, arco: 50, giro: 360 }),
      };
    }
    const lanza = async (e, valor, x, y) => {
      const dado = e.dado(1, x, y, { tam: 38, z: 14 });
      await dado.tira(valor);
      return dado;
    };

    const meta = async (e) => {
      const t = tabla(e, { k: 0.193 });
      for (const hueco of [1, 2, 3]) t.ficha('yellow', 76, hueco, 4);
      const mia = t.ficha('yellow', 0, 0);
      e.pon(mia, t.en('yellow', 0).x, t.en('yellow', 0).y, { ancho: 21, alto: 24, z: 8 });
      e.rotulo(r(e, 'salida'), 294, 160, { tono: 'claro' });
      await e.espera(500);
      if (e.fija) for (const [a, b] of [[7, 19], [23, 36], [40, 53], [57, 67]]) e.flecha(Object.values(t.en('yellow', a)), Object.values(t.en('yellow', b)), { curva: -0.22 });
      await t.anda(mia, 'yellow', [5, ...hasta(5, 63)], { ms: 44 });
      await t.anda(mia, 'yellow', [...hasta(68, 7), 76], { ms: 90 });
      e.rotulo(r(e, 'meta'), 160, 24, { tono: 'oro' });
      e.confeti(160, 100);
      await e.espera(1500);
    };

    const sale = async (e) => {
      const t = tabla(e, { cx: 745, cy: 800 });
      for (const hueco of [1, 2, 3]) t.ficha('yellow', 0, hueco);
      const mia = t.ficha('yellow', 0, 0);
      await e.espera(300);
      await lanza(e, 5, 290, 34);
      await e.espera(350);
      await e.mueve(mia, t.en('yellow', 5), { arco: 44, ms: 640, flecha: true });
      e.aro(...Object.values(t.en('yellow', 5)), { tam: 48, tono: 'oro', z: 4 });
      e.rotulo(r(e, 'fuera'), 96, 40, { tono: 'oro' });
      await e.espera(1500);
    };

    const mueve = async (e) => {
      const t = tabla(e, { k: 0.5, cx: 745, cy: 650 });
      for (const hueco of [0, 1, 2]) t.ficha('yellow', 0, hueco);
      const mia = t.ficha('yellow', 6);
      if (e.fija) e.flecha(Object.values(t.en('yellow', 6)), Object.values(t.en('yellow', 12)), { curva: -0.35 });
      await e.espera(300);
      const seis = await lanza(e, 6, 290, 34);
      await t.anda(mia, 'yellow', hasta(6, 6));
      e.rotulo(r(e, 'repites'), 140, 24, { tono: 'oro' });
      await e.espera(600);
      if (e.fija) return;
      await seis.tira(3);
      await t.anda(mia, 'yellow', hasta(12, 3));
      await e.espera(1300);
    };

    const come = async (e) => {
      const t = tabla(e, { k: 0.36, cx: 690, cy: 455 });
      const presa = t.ficha('blue', 8);
      for (const hueco of [1, 3]) t.ficha('blue', 0, hueco);
      const mia = t.ficha('yellow', 7);
      if (e.fija) e.aro(...Object.values(t.en('yellow', 8)), { tam: 32, tono: 'mal', z: 4 });
      await e.espera(300);
      const dado = await lanza(e, 1, 30, 34);
      await t.anda(mia, 'yellow', [8]);
      await t.casa(presa, 'blue', 2);
      const mas = e.rotulo(r(e, 'veinte'), 60, 80, { tono: 'oro' });
      await e.espera(500);
      if (e.fija) {
        e.flecha(Object.values(t.en('yellow', 8)), Object.values(t.en('yellow', 28)), { curva: -0.5 });
        dado.remove();
      }
      await t.anda(mia, 'yellow', hasta(8, 20), { ms: 95 });
      void e.late(mas, 1).catch(() => {});
      await e.espera(1300);
    };

    const seguro = async (e) => {
      const t = tabla(e, { cx: 790, cy: 640 });
      const mia = t.ficha('yellow', 12);
      const otra = t.ficha('red', 9);
      const aro = e.aro(...Object.values(t.en('yellow', 12)), { tam: 48, tono: 'oro', z: 4 });
      await e.espera(300);
      await lanza(e, 3, 34, 34);
      void e.mueve(mia, t.en('yellow', 12, 0, 2), { ms: 300 }).catch(() => {});
      await t.anda(otra, 'red', [10, 11, 12], { ms: 210, hueco: 1, total: 2 });
      void e.late(aro, 2).catch(() => {});
      e.rotulo(r(e, 'salvo'), 170, 176, { tono: 'bien' });
      await e.espera(1600);
    };

    const barrera = async (e) => {
      const t = tabla(e, { cx: 790, cy: 640 });
      for (const hueco of [0, 1]) t.ficha('yellow', 13, hueco, 2);
      const otra = t.ficha('red', 10);
      await e.espera(300);
      await lanza(e, 4, 34, 34);
      await t.anda(otra, 'red', [11, 12], { ms: 230 });
      const { x, y } = t.en('red', 13);
      e.luz(x, y, { ancho: 34, alto: 70, tono: 'mal', z: 4 });
      e.rotulo(r(e, 'nadie'), 170, 176, { tono: 'mal' });
      await e.tiembla(otra);
      await t.anda(otra, 'red', [11, 10], { ms: 200 });
      await e.espera(1500);
    };

    const llega = async (e) => {
      const t = tabla(e, { cx: 500, cy: 690 });
      t.ficha('yellow', 76, 1, 4);
      const mia = t.ficha('yellow', 72);
      const otra = t.ficha('yellow', 62);
      if (e.fija) e.flecha(Object.values(t.en('yellow', 72)), Object.values(t.en('yellow', 76)), { curva: 0 });
      await e.espera(300);
      await lanza(e, 4, 34, 34);
      await t.anda(mia, 'yellow', [73, 74, 75, 76], { ms: 210, hueco: 0, total: 4 });
      e.rotulo(r(e, 'diez'), 250, 34, { tono: 'oro' });
      e.confeti(160, 40);
      await e.espera(500);
      if (e.fija) e.flecha(Object.values(t.en('yellow', 62)), Object.values(t.en('yellow', 72)), { tono: 'claro', curva: 0.9 });
      await t.anda(otra, 'yellow', hasta(62, 10), { ms: 110 });
      await e.espera(1400);
    };

    const inicio = (e) => {
      const t = tabla(e, { k: 0.193, x: 100 });
      for (const color of Object.keys(BRAZOS)) for (const hueco of [0, 1, 2, 3]) t.ficha(color, 0, hueco);
    };

    return {
      pasos: enPasos({ meta, sale, mueve, come, seguro, barrera, llega }),
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion', piezas: { tablero: lamina(inicio, texto('preparacion.escena'), 200) } },
        { id: 'turno' },
        { id: 'comer', icono: 'rayo' },
        { id: 'barreras', icono: 'candado' },
        { id: 'dos', icono: 'jugar' },
        { id: 'parejas', icono: 'gente' },
        { id: 'final' },
        { id: 'consejos' },
      ],
      asientos: [2, 3, 4],
      mesa: [
        { id: 'dice', inicial: 1, valores: [1, 2] },
        { id: 'teams', inicial: false, valores: [true, false], si: (_opciones, sillas) => sillas === 4 },
      ],
    };
  })();

  const oca = (() => {
    const { r, texto } = lineas('oca');
    function tabla(e, { f0 = 0, filas = 5, columnas = 7 } = {}) {
      const { RUTA, JARDIN, PRADO_ALTO, casilla, bordear } = Duelo.dibujos.oca;
      const [w, h] = [e.ancho / columnas, e.alto / filas];
      const caja = e.pon(e.el('span', { class: 'gd-oca' }), e.ancho / 2, e.alto / 2, { ancho: e.ancho, alto: e.alto, z: 1 });
      const mide = (nodo, c, f, ancho = 1, alto = 1) => {
        Object.assign(nodo.style, { left: `${c * w}px`, bottom: `${(f - f0) * h}px`, width: `${ancho * w}px`, height: `${alto * h}px` });
        caja.append(nodo);
      };
      RUTA.forEach(([c, f], i) => {
        if (f < f0 || f >= f0 + filas) return;
        const nodo = casilla(i + 1);
        bordear(nodo, i);
        mide(nodo, c, f);
      });
      const prado = Nucleo.dibujo(PRADO_ALTO);
      prado.style.display = 'block';
      mide(e.el('div', { class: 'oc-jardin' }, prado), JARDIN.c, JARDIN.f, JARDIN.ancho, JARDIN.alto);
      const lugar = (c, f) => ({ x: (c + 0.5) * w, y: e.alto - (f - f0 + 0.5) * h });
      const en = (n) => (n >= 63 ? lugar(JARDIN.c + 0.5, JARDIN.f + 0.9) : lugar(...RUTA[n - 1]));
      return {
        en,
        ficha: (n, letra = 'A', tono = '#d5432f', x = 0) => e.pon(e.el('span', { class: 'oc-ficha', style: { '--c': tono } }, e.el('i', {}, letra)), en(n).x + x, en(n).y, { ancho: 25, alto: 25, z: 8 }),
        async anda(nodo, camino, ms = 190) {
          for (const n of camino) await e.mueve(nodo, en(n), { ms, arco: 11, alzar: 0.15 });
        },
        async salta(nodo, n, { ave = false, ms = 900 } = {}) {
          const [de, a] = [e.donde(nodo), en(n)];
          if (e.fija) e.flecha([de.x, de.y], [a.x, a.y], { curva: 0.3 });
          if (!ave || e.fija) return e.mueve(nodo, a, { arco: 34, alzar: 0.5, ms });
          const { VOLANDO } = Duelo.dibujos.oca;
          const pajaro = dibujo(e, VOLANDO, de.x, de.y - 24, 92, 66, { z: 12, giro: -6 });
          await e.surge(pajaro);
          await Promise.all([e.mueve(nodo, a, { arco: 34, ms }), e.mueve(pajaro, a.x, a.y - 24, { arco: 34, ms })]);
          return e.quita(pajaro);
        },
      };
    }
    const lanza = async (e, valor, x = 115, y = 40) => {
      const dado = e.dado(1, x, y, { tam: 34, z: 14 });
      await dado.tira(valor);
      await e.espera(200);
      return dado;
    };

    const meta = async (e) => {
      const t = tabla(e, { f0: 3 });
      const rival = t.ficha(48, 'B', '#2f74c8');
      const mia = t.ficha(57);
      if (e.fija) e.flecha(Object.values(t.en(57)), Object.values(t.en(63)), { curva: -0.7 });
      await e.espera(400);
      const dado = await lanza(e, 6, 290, 100);
      await t.anda(mia, [58, 59, 60, 61, 62, 63]);
      void e.late(dado, 1).catch(() => {});
      e.rotulo(r(e, 'jardin'), 115, 32, { tono: 'oro' });
      e.confeti(115, 100);
      void e.tiembla(rival).catch(() => {});
      await e.espera(1600);
    };

    const tira = async (e) => {
      const t = tabla(e);
      t.ficha(2, 'B', '#2f74c8');
      const mia = t.ficha(3);
      const dado = e.dado(1, 115, 40, { tam: 36, z: 14 });
      await e.espera(300);
      await e.toca(115, 44);
      await e.sueltaDedo();
      await dado.tira(4);
      if (e.fija) e.flecha(Object.values(t.en(3)), Object.values(t.en(7)), { curva: 0.3 });
      await t.anda(mia, [4, 5, 6, 7], 260);
      await e.espera(1300);
    };

    const vuela = async (e) => {
      const t = tabla(e);
      const mia = t.ficha(2);
      await e.espera(300);
      const dado = await lanza(e, 3);
      await t.anda(mia, [3, 4, 5]);
      await t.salta(mia, 9, { ave: true });
      e.rotulo(r(e, 'oca'), 182, 82, { tono: 'oro' });
      await e.espera(500);
      if (!e.fija) {
        await dado.tira(2);
        await t.anda(mia, [10, 11]);
      }
      await e.espera(1300);
    };

    const puente = async (e) => {
      const t = tabla(e, { filas: 6 });
      const mia = t.ficha(4);
      await e.espera(300);
      await lanza(e, 2, 115, 60);
      await t.anda(mia, [5, 6]);
      await t.salta(mia, 12);
      e.rotulo(r(e, 'repites'), 180, 100, { tono: 'oro' });
      await e.espera(1500);
    };

    const espera = async (e) => {
      const t = tabla(e);
      t.ficha(34, 'B', '#2f74c8');
      const mia = t.ficha(28);
      await e.espera(300);
      await lanza(e, 3);
      await t.anda(mia, [29, 30, 31]);
      if (!e.fija) await e.pasa(mia, { escala: 0.72, giro: 360 }, { ms: 420 });
      e.aro(...Object.values(t.en(31)), { tam: 38, tono: 'mal', z: 7 });
      e.rotulo(r(e, 'pozo'), 160, 178, { tono: 'mal' });
      await e.espera(1700);
    };

    const vuelve = async (e) => {
      const t = tabla(e, { filas: 6 });
      const mia = t.ficha(55);
      await e.espera(300);
      await lanza(e, 3, 115, 60);
      await t.anda(mia, [56, 57, 58]);
      e.luz(...Object.values(t.en(58)), { ancho: 45, alto: 33, tono: 'mal', z: 7 });
      await e.espera(350);
      await t.salta(mia, 1);
      e.rotulo(r(e, 'principio'), 92, 150, { tono: 'mal' });
      await e.espera(1500);
    };

    const exacto = async (e) => {
      const t = tabla(e, { f0: 3 });
      const mia = t.ficha(60);
      await e.espera(300);
      await lanza(e, 5, 290, 100);
      await t.anda(mia, [61, 62, 63]);
      await e.espera(150);
      const sobra = e.rotulo(r(e, 'sobran'), 115, 172, { tono: 'mal' });
      await e.tiembla(mia);
      if (e.fija) e.flecha(Object.values(t.en(63)), Object.values(t.en(61)), { tono: 'mal', curva: 0.35 });
      await t.anda(mia, [62, 61], 340);
      void e.late(sobra, 1).catch(() => {});
      await e.espera(1500);
    };

    const estampita = (clase) => () => {
      const { ARTE, FONDOS, lienzo } = Duelo.dibujos.oca;
      return Nucleo.el('span', { class: 'gd-dibujo gd-casilla', style: { background: FONDOS[clase] } }, Nucleo.dibujo(lienzo(ARTE[clase])));
    };
    const casillas = (lista) => () => Guia.cartas(lista.map(([clase, valor]) => ({ dibujo: estampita(clase)(), valor, pie: texto(`especiales.${clase}`) })));

    return {
      pasos: enPasos({ meta, tira, vuela, puente, espera, vuelve, exacto }),
      secciones: [
        { id: 'objetivo' },
        { id: 'turno' },
        {
          id: 'especiales',
          piezas: {
            ayudan: casillas([['oca', ''], ['puente', '6 · 12'], ['dados', '26 · 53']]),
            castigan: casillas([['posada', '19'], ['pozo', '31'], ['laberinto', '42'], ['carcel', '56'], ['muerte', '58']]),
          },
        },
        { id: 'final' },
      ],
      mesa: [
        { id: 'dice', inicial: 1, valores: [1, 2] },
        { id: 'well', inicial: 'turns', valores: ['turns', 'rescue'] },
        { id: 'jail', inicial: 2, valores: [2, 3] },
      ],
    };
  })();

  const domino = (() => {
    const { r, texto } = lineas('domino');
    const cara = (a, b) => Duelo.dibujos.domino.dibujar(a, b);
    const pieza = (e, [a, b], x, y, u, resto) => dibujo(e, cara(a, b), x, y, u, u * 1.96, resto);
    const dorso = (e, x, y, u, resto) => e.pon(e.el('span', { class: 'gd-dibujo dm-dorso' }), x, y, { ancho: u, alto: u * 1.96, z: 5, ...resto });
    const descubre = (e, nodo, [a, b]) => e.voltea(nodo, () => {
      nodo.classList.remove('dm-dorso');
      nodo.append(Nucleo.dibujo(cara(a, b)));
    });
    function linea(e, lista, { x: origen, y, u }) {
      let x = origen;
      const ancho = ([a, b]) => (a === b ? u : u * 1.96);
      const hueco = (ficha) => ({ x: x + ancho(ficha) / 2, y, giro: ficha[0] === ficha[1] ? 0 : -90 });
      const nodos = lista.map((ficha) => {
        const sitio = hueco(ficha);
        x += ancho(ficha) + 0.6;
        return pieza(e, ficha, sitio.x, y, u, { giro: sitio.giro, z: 3 });
      });
      return { nodos, hueco };
    }
    const pon = (e, nodo, sitio, opciones) => e.mueve(nodo, sitio, { giro: sitio.giro, ms: 620, arco: 22, alzar: 0.12, flecha: true, ...opciones });

    const meta = async (e) => {
      const t = linea(e, [[6, 6], [6, 3], [3, 1], [1, 4]], { x: 27, y: 66, u: 30 });
      for (const x of [252, 284]) dorso(e, x, 160, 27);
      e.rotulo(r(e, 'rival'), 268, 118, { tono: 'tinta' });
      const mia = pieza(e, [4, 2], 120, 150, 36);
      await e.espera(600);
      await e.toca(mia);
      await e.sueltaDedo();
      await pon(e, mia, t.hueco([4, 2]), { escala: 30 / 36 });
      e.rotulo(r(e, 'domino'), 120, 150, { tono: 'oro' });
      e.confeti(150, 80);
      await e.espera(1700);
    };

    const abre = async (e) => {
      const mano = [[2, 5], [6, 6], [0, 3], [4, 4], [1, 5]].map((ficha, i) => pieza(e, ficha, 60 + i * 50, 146, 36));
      await e.espera(700);
      await e.mueve(mano[1], 160, 52, { ms: 640, arco: 14, flecha: true });
      e.aro(160, 52, { tam: 88, tono: 'oro', z: 3 });
      e.rotulo(r(e, 'doble'), 250, 52, { tono: 'oro' });
      await e.espera(1700);
    };

    const encaja = async (e) => {
      const t = linea(e, [[5, 2], [2, 2], [2, 6]], { x: 82, y: 58, u: 32 });
      e.luz(97, 58, { tam: 42, tono: 'oro', z: 2 });
      e.luz(224, 58, { tam: 42, tono: 'oro', z: 2 });
      const mano = [[3, 3], [5, 1], [6, 4], [0, 4]].map((ficha, i) => pieza(e, ficha, 76 + i * 56, 152, 34));
      await e.espera(700);
      await Promise.all(mano.map((nodo, i) => (i === 1 || i === 2 ? e.mueve(nodo, e.donde(nodo).x, 143, { ms: 240 }) : e.pasa(nodo, { alfa: 0.45 }, { ms: 240 }))));
      await e.espera(500);
      const sitio = t.hueco([6, 4]);
      await e.arrastra(mano[2], sitio.x, sitio.y, { giro: sitio.giro });
      await e.sueltaDedo();
      await e.espera(1500);
    };

    const roba = async (e) => {
      const t = linea(e, [[5, 5], [5, 0], [0, 4]], { x: 42, y: 56, u: 32 });
      const [una, otra] = [[3, 3], [1, 6]].map((ficha, i) => pieza(e, ficha, 50 + i * 42, 152, 34));
      const monton = [0, 1, 2, 3].map((i) => dorso(e, 262 + i * 3, 156 - i * 3, 32, { z: 5 + i }));
      e.rotulo(r(e, 'monton'), 264, 108, { tono: 'tinta' });
      await e.espera(500);
      void e.tiembla(una).catch(() => {});
      await e.tiembla(otra);
      for (const [i, ficha] of [[1, 2], [4, 6]].entries()) {
        const nodo = monton.pop();
        await e.mueve(nodo, 134 + i * 42, 152, { ms: 420, arco: 20, flecha: true });
        await descubre(e, nodo, ficha);
        await e.espera(300);
        if (i && !e.fija) await pon(e, nodo, t.hueco(ficha));
      }
      await e.espera(1400);
    };

    const pasa = async (e) => {
      linea(e, [[5, 5], [5, 0], [0, 4]], { x: 75, y: 56, u: 32 });
      const mano = [[3, 3], [1, 6], [2, 3]].map((ficha, i) => pieza(e, ficha, 114 + i * 46, 146, 34));
      await e.espera(700);
      await Promise.all(mano.map((nodo) => e.tiembla(nodo)));
      await Promise.all(mano.map((nodo) => e.pasa(nodo, { alfa: 0.45 }, { ms: 240 })));
      e.rotulo(r(e, 'pasas'), 160, 146, { tono: 'mal' });
      await e.espera(1800);
    };

    const cuenta = async (e) => {
      const t = linea(e, [[4, 1], [1, 6], [6, 6], [6, 0]], { x: 40, y: 44, u: 28 });
      const mia = pieza(e, [0, 5], 60, 146, 34);
      const suyas = [[2, 5], [1, 1], [0, 3]];
      const nodos = suyas.map((_nada, i) => dorso(e, 190 + i * 42, 130, 34));
      await e.espera(500);
      await pon(e, mia, t.hueco([0, 5]), { escala: 28 / 34 });
      e.rotulo(r(e, 'domino'), 74, 146, { tono: 'oro' });
      await e.espera(400);
      for (const [i, ficha] of suyas.entries()) {
        await descubre(e, nodos[i], ficha);
        e.rotulo(String(ficha[0] + ficha[1]), 190 + i * 42, 178, { tono: 'claro' });
        await e.espera(200);
      }
      e.rotulo(r(e, 'doce'), 74, 176, { tono: 'oro' });
      await e.espera(1700);
    };

    const cierre = async (e) => {
      linea(e, [[1, 2], [2, 3], [3, 1], [1, 1], [1, 4], [4, 5], [5, 1], [1, 6], [6, 0], [0, 1]], { x: 8, y: 36, u: 16 });
      const manos = [[[0, 0], [0, 2], [2, 2], [0, 3]], 5, 5, 4];
      manos.forEach((mano, i) => {
        if (i) for (let k = 0; k < mano; k += 1) dorso(e, 142 + (i - 1) * 68 + (k - (mano - 1) / 2) * 9, 130, 20, { z: 5 + k });
        else mano.forEach((ficha, k) => pieza(e, ficha, 24 + k * 23, 130, 21));
      });
      await e.espera(600);
      e.luz(16, 36, { tam: 28, tono: 'mal', z: 2 });
      e.luz(304, 36, { tam: 28, tono: 'mal', z: 2 });
      e.rotulo(r(e, 'cerrado'), 160, 72, { tono: 'mal' });
      await e.espera(900);
      for (const [i, total] of [9, 42, 37, 32].entries()) {
        e.rotulo(String(total), i ? 142 + (i - 1) * 68 : 58, 175, { tono: i ? 'claro' : 'oro' });
        await e.espera(220);
      }
      await e.espera(1900);
    };

    const muestra = (ficha) => () => Nucleo.el('span', { class: 'gd-dibujo', style: { display: 'block', width: '26px', height: '51px' } }, Nucleo.dibujo(cara(...ficha)));

    return {
      pasos: enPasos({ meta, abre, encaja, roba, pasa, cuenta, cierre }, { roba: ({ draw }, sillas) => draw && sillas < 4, pasa: ({ draw }, sillas) => !draw || sillas === 4 }),
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion' },
        { id: 'turno' },
        { id: 'puntuacion', piezas: { fichas: () => Guia.cartas([[[0, 0], 0], [[2, 5], 7], [[4, 4], 8], [[6, 6], 12]].map(([ficha, valor]) => ({ dibujo: muestra(ficha)(), valor }))) } },
        { id: 'parejas', icono: 'gente' },
        { id: 'final' },
        { id: 'consejos' },
      ],
      asientos: [2, 3, 4],
      mesa: [
        { id: 'points', inicial: 100, valores: [0, 100, 150, 200] },
        { id: 'draw', inicial: true, valores: [true, false], si: (_opciones, sillas) => sillas < 4 },
        { id: 'teams', inicial: true, valores: [true, false], si: (_opciones, sillas) => sillas === 4 },
      ],
    };
  })();

  const backgammon = (() => {
    const { r, texto } = lineas('backgammon');
    const SALIDA = [{ 24: 2, 13: 5, 8: 3, 6: 5 }, { 1: 2, 12: 5, 17: 3, 19: 5 }];
    function tabla(e, { u = 30, fichas, fuera = [0, 0], barra = [0, 0], ancho = e.ancho, alto = e.alto }) {
      const { ficha, BANDOS } = Duelo.dibujos.backgammon;
      const traves = alto / u;
      const hondura = traves / 2 - 0.2;
      const alPunto = (largo, hondo, abajo) => ({ x: ancho - largo * u, y: abajo ? alto - hondo * u : hondo * u });
      const eje = (n) => {
        const orden = n <= 12 ? n : 25 - n;
        return { abajo: n <= 12, largo: orden + 0.52 + (orden > 6 ? 1.3 : 0) };
      };
      const marco = (largo, y, hondo, resto, a = 6) => `<rect x="${ancho - largo * u}" y="${y}" width="${a * u}" height="${hondo}" ${resto}/>`;
      const pano = [7.02, 14.32].map((largo) => marco(largo, 0, alto, 'fill="#2d5a48"'));
      const picos = Array.from({ length: 24 }, (_nada, i) => {
        const { abajo, largo } = eje(i + 1);
        const { x, y } = alPunto(largo, 0, abajo);
        return `<path d="M${x - 0.47 * u} ${y}h${0.94 * u}l${-0.47 * u} ${(abajo ? -hondura : hondura) * u}z" fill="${i % 2 ? '#e8c787' : '#8f3423'}"/>`;
      });
      const bandeja = [4, alto / 2 + 4].map((y) => marco(0.93, y, alto / 2 - 8, 'rx="6" fill="rgb(20 8 2/.45)"', 0.83));
      const casa = marco(7.02, alto / 2, alto / 2, 'fill="#ffd668" opacity=".16"');
      e.pon(e.el('span', { class: 'gd-dibujo gd-tapete' }, Nucleo.dibujo(`<svg viewBox="0 0 ${ancho} ${alto}">${bandeja.join('')}<g stroke="#1d1a2b" stroke-width="1.3">${[pano, casa, picos].flat().join('')}</g></svg>`)), ancho / 2, alto / 2, { ancho, alto, z: 1 });
      const montones = {};
      const monton = (lado, sitio) => (montones[`${lado}${sitio}`] ??= []);
      const lugar = (lado, sitio, orden, total = orden + 1) => {
        if (sitio === 'bar') return alPunto(7.67, 0.62 + orden * 0.95, lado === 0);
        if (sitio === 'off') return alPunto(0.52, traves * 0.03 + 0.28 + orden * ((traves * 0.44 - 0.5) / 15), lado === 0);
        const { abajo, largo } = eje(Number(sitio));
        return alPunto(largo, 0.56 + orden * Math.min(1, (hondura - 1) / (total - 1)), abajo);
      };
      const tabica = (nodo, lado) => {
        nodo.replaceChildren();
        nodo.classList.add('gd-tabica');
        nodo.style.background = BANDOS[lado].tono;
        e.pon(nodo, e.donde(nodo).x, e.donde(nodo).y, { ancho: u * 0.72, alto: u * 0.24 });
      };
      const nace = (lado, sitio, cuantas) => {
        for (let i = 0; i < cuantas; i += 1) {
          const nodo = dibujo(e, ficha(lado), ...Object.values(lugar(lado, sitio, i, cuantas)), u * 0.96, u * 0.96, { z: 3 + i });
          if (sitio === 'off') tabica(nodo, lado);
          monton(lado, sitio).push(nodo);
        }
      };
      for (const lado of [0, 1]) for (const [sitio, cuantas] of Object.entries({ ...fichas[lado], bar: barra[lado], off: fuera[lado] })) nace(lado, sitio, cuantas);
      return {
        sitio: (n, orden = 0) => Object.values(lugar(0, n, orden)),
        async mueve(lado, de, a, dado, opciones) {
          const nodo = monton(lado, de).pop();
          const destino = lugar(lado, a, monton(lado, a).length);
          monton(lado, a).push(nodo);
          nodo.style.zIndex = 12;
          await e.mueve(nodo, destino, { ms: 620, arco: 20, alzar: 0.25, flecha: true, ...opciones });
          nodo.style.zIndex = 3 + monton(lado, a).length;
          if (a === 'off') tabica(nodo, lado);
          if (dado) await e.pasa(dado, { alfa: 0.4 }, { ms: 260 });
        },
        pico: (n, tono) => {
          const { abajo, largo } = eje(n);
          return e.luz(...Object.values(alPunto(largo, hondura / 2, abajo)), { ancho: u, alto: hondura * u, tono, z: 2 });
        },
        async dados(a, b) {
          const { x } = alPunto(7.67, 0, true);
          const pareja = [17, -13].map((sube) => e.dado(1, x, alto / 2 - sube, { tam: 23, z: 14 }));
          await Promise.all([pareja[0].tira(a), pareja[1].tira(b)]);
          return pareja;
        },
      };
    }
    const escena = (fichas, cuerpo, resto) => async (e) => {
      const t = tabla(e, { fichas, ...resto });
      await e.espera(300);
      await cuerpo(e, t);
      await e.espera(1600);
    };

    const meta = escena([{ 1: 1, 2: 1 }, { 19: 2, 22: 2, 24: 1 }], async (e, t) => {
      const [dos, uno] = await t.dados(2, 1);
      await t.mueve(0, 2, 'off', dos);
      await t.mueve(0, 1, 'off', uno);
      e.rotulo(r(e, 'gana'), 200, 100, { tono: 'oro' });
      e.confeti(190, 110);
    }, { fuera: [13, 10] });

    const camino = escena([{ 24: 1, 6: 2 }, { 12: 2, 19: 2 }], async (e, t) => {
      for (const [de, a] of [[[286, 62], [34, 62]], [[22, 74], [22, 130]], [[34, 140], [176, 140]]]) {
        e.flecha(de, a, { curva: 0 });
        await e.espera(200);
      }
      for (const [de, a] of [[24, 18], [18, 13], [13, 9], [9, 3]]) await t.mueve(0, de, a, null, { ms: 480, flecha: false });
      void e.surge(e.pon(e.el('span', { class: 'gd-casa' }), 230, 150, { ancho: 134, alto: 97, z: 2 }));
      e.rotulo(r(e, 'casa'), 230, 116, { tono: 'oro' });
    }, { u: 22.3 });

    const dados = escena(SALIDA, async (e, t) => {
      const [tres, uno] = await t.dados(3, 1);
      await t.mueve(0, 8, 5, tres);
      await t.mueve(0, 6, 5, uno);
      e.aro(...t.sitio(5, 0.5), { ancho: 32, alto: 54, tono: 'oro', z: 2 });
    }, { u: 22.3 });

    const come = escena([{ 8: 1, 6: 2 }, { 5: 2, 4: 1, 19: 2 }], async (e, t) => {
      const [cuatro, tres] = await t.dados(4, 3);
      const aviso = [t.pico(5, 'mal'), e.rotulo(r(e, 'cerrado'), 214, 112, { tono: 'mal' })];
      await e.espera(1100);
      if (e.fija) aviso.forEach((nodo) => nodo.remove());
      else await e.quita(...aviso);
      await t.mueve(0, 8, 4, cuatro);
      await t.mueve(1, 4, 'bar', null, { arco: 30 });
      e.rotulo(r(e, 'barra'), 212, 84, { tono: 'oro' });
      if (!e.fija) await t.mueve(0, 6, 3, tres);
    });

    const barra = escena([{ 8: 2, 6: 2 }, { 21: 2, 19: 2 }], async (e, t) => {
      const [cuatro, dos] = await t.dados(4, 2);
      const picos = [t.pico(21, 'mal'), t.pico(23, 'bien')];
      e.rotulo(r(e, 'entra'), 220, 128, { tono: 'claro' });
      await e.espera(1100);
      await t.mueve(0, 'bar', 23, dos, { arco: 30 });
      await seVa(e, ...picos);
      if (!e.fija) await t.mueve(0, 8, 4, cuatro);
    }, { barra: [1, 0] });

    const saca = escena([{ 5: 1, 4: 2, 2: 2 }, { 19: 2, 21: 2, 24: 2 }], async (e, t) => {
      const [seis, cuatro] = await t.dados(6, 4);
      await t.mueve(0, 4, 'off', cuatro, { arco: 30 });
      await t.mueve(0, 5, 'off', seis, { arco: 30 });
      e.rotulo(r(e, 'fuera'), 200, 100, { tono: 'oro' });
    }, { fuera: [10, 9] });

    const cubo = escena([{ 6: 2, 5: 2, 4: 2 }, { 19: 2, 1: 1 }], async (e) => {
      const nodo = e.pon(e.el('span', { class: 'bg-cubo', style: { '--u': '56px' } }, '1'), 90, 100, { z: 14 });
      await e.voltea(nodo, () => (nodo.textContent = '2'));
      await e.mueve(nodo, 90, 46, { ms: 560, flecha: true });
      for (const [clave, y, tono] of [['doble', 48, 'claro'], ['acepta', 88, 'bien'], ['rechaza', 122, 'mal']]) {
        e.rotulo(r(e, clave), 206, y, { tono });
        await e.espera(500);
      }
    }, { fuera: [9, 0] });

    const remate = (valor) => (e) => {
      const t = tabla(e, { ancho: 160, alto: 160, fichas: [{}, { 24: 2, 22: 2, 3: Number(valor === 3) }], fuera: [15, valor === 1 ? 7 : 0] });
      if (valor === 3) e.aro(...t.sitio(3), { tam: 36, tono: 'mal', z: 7 });
      e.rotulo(String(valor), 62, 80, { tono: 'oro' });
    };

    return {
      pasos: enPasos({ meta, camino, dados, come, barra, saca, cubo }, { cubo: (opciones) => opciones.cube }),
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion', piezas: { salida: lamina((e) => void tabla(e, { u: 22.3, fichas: SALIDA }), texto('preparacion.escena'), 320, 200) } },
        { id: 'turno' },
        { id: 'barra', icono: 'rayo' },
        { id: 'sacar', icono: 'salir' },
        { id: 'puntuacion', piezas: { valores: () => Guia.laminas([1, 2, 3].map((valor) => ({ escena: remate(valor), alt: texto(`puntuacion.${valor}`), pie: texto(`puntuacion.${valor}`) }))) } },
        { id: 'cubo', icono: 'mas' },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [
        { id: 'points', inicial: 1, valores: [1, 3, 5, 7] },
        { id: 'cube', inicial: false, valores: [true, false] },
      ],
    };
  })();

  for (const [id, guia] of Object.entries({ ajedrez, damas, flota, cuatro, reversi, parchis, oca, domino, backgammon, molino })) Guia.registrar(id, guia);
})();
