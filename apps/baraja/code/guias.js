(() => {
  function mazo(e, x, y, { ancho = 46, cuantas = 4 } = {}) {
    return Array.from({ length: cuantas }, (_nada, i) => e.carta(null, x - i * 1.5, y - i * 1.5, { ancho, tapada: true, z: 3 + i }));
  }

  function mano(e, ids, { x = 160, y = 166, ancho = 54, paso = 44, giro = 7 } = {}) {
    return ids.map((id, i) => {
      const lugar = i - (ids.length - 1) / 2;
      return e.carta(id, x + lugar * paso, y + Math.abs(lugar) * 5, { ancho, giro: lugar * giro, z: 8 + i });
    });
  }

  const ORDEN = [1, 3, 12, 11, 10, 7, 6, 5, 4, 2];
  const VALEN = [[1, 11], [3, 10], [12, 4], [11, 3], [10, 2]];
  const MENOS = '\u2212';
  const t = (clave) => Nucleo.texto(`guia.${clave}`);
  const comun = (e, clave) => e.texto(`guia.comun.${clave}`);
  const rotulos = (juego) => (e, clave) => e.texto(`guia.${juego}.r.${clave}`);

  function fila(e, ids, { x = 160, y = 100, ancho = 46, paso = ancho + 5, z = 5, ...resto } = {}) {
    return ids.map((id, i) => e.carta(id, x + (i - (ids.length - 1) / 2) * paso, y, { ancho, z: z + i, ...resto }));
  }

  function apaga(...cartas) {
    for (const carta of cartas.flat()) carta.style.filter = 'brightness(.5) saturate(.7)';
  }

  async function surgen(e, nodos, ms = 120) {
    for (const nodo of nodos) {
      await e.surge(nodo);
      await e.espera(ms);
    }
  }

  async function reparte(e, cartas, x, y, ms = 240) {
    const sitios = cartas.map(e.donde);
    if (!e.fija) cartas.forEach((carta) => e.pon(carta, x, y, { giro: 0, alfa: 0 }));
    await e.espera(350);
    for (const [i, carta] of cartas.entries()) await e.pasa(carta, { ...sitios[i], alfa: 1 }, { ms, arco: 14 });
  }

  const disco = (e, x, y, { tam = 28, fondo, ...resto }) => e.pon(e.el('span', { style: { 'border-radius': '50%', background: fondo, 'box-shadow': '0 3px 5px rgb(0 0 0/.5),inset 0 0 0 1px rgb(0 0 0/.4)' } }), x, y, { ancho: tam, alto: tam, z: 6, ...resto });
  const ficha = (e, x, y, opciones) => disco(e, x, y, { fondo: 'radial-gradient(circle,#fff8e8 0 25%,#d63d2a 28% 47%,#fff8e8 50% 56%,#d63d2a 59%)', ...opciones });
  const piedra = (e, x, y, opciones) => disco(e, x, y, { tam: 22, fondo: 'radial-gradient(circle at 35% 28%,#fff,#c9ccd6 45%,#7d8296)', ...opciones });

  function renglon(e, y, nombre, valor, { tono = 'claro', x = 160, ancho = 284, alto = 32 } = {}) {
    const barra = e.pon(e.el('span', { style: { display: 'flex', 'align-items': 'center', 'padding-left': '14px', 'border-radius': '99px', background: 'rgb(16 8 20/.5)', 'font-weight': 700, 'font-size': '14px', 'white-space': 'nowrap' } }, nombre), x, y, { ancho, alto, z: 4 });
    return [barra, e.rotulo(valor, x + ancho / 2 - 30, y, { tono })];
  }

  function carrera(e, meta, filas) {
    const alto = 144 / filas.length;
    e.rotulo(String(meta), 246, 22, { tono: 'oro' });
    e.pon(e.el('span', { style: { background: 'repeating-linear-gradient(#ffd668 0 6px,transparent 6px 11px)' } }), 246, 112, { ancho: 3, alto: 152, z: 7 });
    return filas.map(([nombre, de, tono], i) => {
      const y = 44 + alto * (i + 0.5);
      const relleno = e.el('span', { style: { display: 'block', height: '100%', 'border-radius': '99px', background: tono === 'oro' ? 'linear-gradient(180deg,#ffe48f,#f3b233)' : 'linear-gradient(180deg,#fffaf0,#cfc3b4)' } });
      e.pon(e.el('span', { style: { overflow: 'hidden', 'border-radius': '99px', background: 'rgb(16 8 20/.5)' } }, relleno), 156, y, { ancho: 180, alto: 22, z: 4 });
      e.rotulo(nombre, 38, y - 22, { tono: tono === 'oro' ? 'oro' : 'tinta' });
      const cifra = e.rotulo(String(de), 284, y, { tono: 'claro', escala: 1.25 });
      const pinta = (valor) => {
        relleno.style.width = `${Math.min(1, valor / meta) * 100}%`;
        cifra.textContent = String(Math.round(valor));
      };
      let ahora = de;
      pinta(de);
      return {
        y,
        cifra,
        async hasta(valor) {
          const pasos = e.fija ? 1 : 14;
          const sale = ahora;
          for (let i = 1; i <= pasos; i += 1) {
            await e.espera(55);
            pinta(sale + ((valor - sale) * i) / pasos);
          }
          ahora = valor;
        },
      };
    });
  }

  const valen = (lista, pie) => async (e) => {
    const paso = 295 / lista.length;
    for (const [i, [id, valor, tono]] of lista.entries()) {
      const x = 160 + (i - (lista.length - 1) / 2) * paso;
      await e.surge(e.carta(id, x, pie ? 104 : 122, { ancho: Math.min(54, paso - 5) }));
      e.rotulo(String(valor), x, pie ? 38 : 52, { tono: tono ?? (i < 2 ? 'oro' : 'claro') });
      await e.espera(i < 2 ? 380 : 160);
    }
    if (pie) e.rotulo(e.texto(`guia.${pie}`), 160, 178, { tono: 'oro' });
    await e.espera(1500);
  };

  const ganaBaza = (primera, segunda) => async (e) => {
    const alto = e.fija ? 62 : 88;
    const pone = (id, enFija, enViva, giro) => e.carta(id, e.fija ? enFija : enViva, alto, { ancho: 60, giro, z: giro > 0 ? 6 : 5 });
    const floja = pone(primera[0], 58, 118, -5);
    const fuerte = pone(primera[1], 112, 202, 5);
    if (!e.fija) await e.surge(floja);
    await e.surge(fuerte);
    const alta = e.rotulo(comun(e, 'alta'), e.fija ? 85 : 160, 170, { tono: 'claro' });
    await e.late(fuerte, 2);
    await e.espera(900);
    if (!e.fija) await e.quita(floja, fuerte, alta);
    await e.surge(pone(segunda[0], 208, 118, -5));
    const triunfo = pone(segunda[1], 262, 202, 5);
    await e.surge(triunfo);
    e.rotulo(comun(e, 'manda'), e.fija ? 235 : 160, e.fija ? 140 : 170, { tono: 'oro' });
    if (!e.fija) e.confeti(202, 80, 12);
    await e.late(triunfo, 2);
    await e.espera(1300);
  };

  const obliga = (sale, cartas, buenas, clave) => async (e) => {
    e.carta(sale, 116, 60, { giro: -4 });
    const mias = mano(e, cartas, { paso: 48 });
    await e.espera(800);
    apaga(mias.filter((carta, i) => !buenas.includes(cartas[i])));
    e.rotulo(comun(e, clave), 262, e.fija ? 112 : 46, { tono: 'oro' });
    await e.espera(1200);
    await e.arrastra(mias[cartas.indexOf(buenas[0])], 178, 62, { giro: 5 });
    await e.sueltaDedo();
    await e.espera(1300);
  };

  const canta = (muestra) => async (e) => {
    e.carta(muestra, 40, 54, { ancho: 40 });
    e.rotulo(comun(e, 'triunfo'), 44, 100, { tono: 'claro' });
    const baza = [e.carta('c4', 150, 56, { giro: -6 }), e.carta('c3', 180, 60, { giro: 6, z: 6 })];
    const mias = mano(e, ['o12', 'o11', 'b5', 'c12', 'c11'], { y: 172, paso: 46, giro: 4 });
    const sitios = mias.map(e.donde);
    await e.espera(700);
    if (e.fija) await e.quita(baza);
    else await Promise.all(baza.map((carta, i) => e.pasa(carta, { x: 292, y: 40 + i * 5, escala: 0.7, giro: 80 }, { ms: 560 })));
    const alza = async (i, x, valor, tono) => {
      await Promise.all([0, 1].map((j) => e.pasa(mias[i + j], { x: x + j * 44, y: 86, giro: j * 8 - 4 }, { ms: 420 })));
      const letrero = e.rotulo(valor, x + 22, 21, { tono, escala: 1.2 });
      await e.late(letrero, 2);
      await e.espera(1000);
      return letrero;
    };
    if (!e.fija) e.confeti(160, 70, 12);
    const cuarenta = await alza(0, e.fija ? 112 : 138, '40', 'oro');
    if (!e.fija) {
      await e.quita(cuarenta);
      await Promise.all([0, 1].map((i) => e.pasa(mias[i], sitios[i], { ms: 360 })));
    }
    await alza(3, e.fija ? 222 : 138, '20', 'claro');
    await e.espera(500);
  };

  const pareja = (cartas, apagadas, sale) => (e) => {
    for (const [i, id] of sale.entries()) e.carta(id, 80 + (i - (sale.length - 1) / 2) * 34, 42, { ancho: 42, giro: i * 8 - 4 });
    apaga(fila(e, cartas, { x: 80, y: 122, ancho: 44, paso: 46 }).filter((carta, i) => apagadas.includes(i)));
  };

  const obligaciones = () => Guia.laminas([
    [['c5', 'c3', 'b1'], [0, 2], ['c11']],
    [['c7', 'c2', 'o5'], [2], ['c3']],
    [['o4', 'b1', 'e10'], [1, 2], ['c12']],
    [['o2', 'b5', 'e10'], [], ['c12', 'o7']],
  ].map((datos, i) => ({ escena: pareja(...datos), alt: t(`comun.obliga.${i}.escena`), pie: t(`comun.obliga.${i}`) })));

  const ordenConValor = () => Guia.cartas(ORDEN.map((numero) => ({ carta: `o${numero}`, valor: Object.fromEntries(VALEN)[numero] ?? 0 })));

  const trueque = () => Guia.lamina((e) => {
    mazo(e, 214, 74, { ancho: 60 });
    e.carta('e12', 164, 74, { giro: 90, z: 2, ancho: 60 });
    e.carta('e7', 60, 92, { ancho: 60, giro: -6 });
    e.flecha([92, 48], [136, 40], { curva: -0.2 });
    e.flecha([150, 114], [96, 136], { tono: 'claro', curva: -0.2 });
  }, t('comun.cambio.escena'), { ancho: 280, alto: 160 });

  const enfrente = () => Guia.lamina((e) => {
    e.pon(e.el('span', { style: { 'border-radius': '50%', background: 'rgb(255 255 255/.12)', 'box-shadow': 'inset 0 0 0 3px rgb(255 214 104/.8)' } }), 160, 100, { ancho: 128, alto: 84, z: 1 });
    e.flecha([160, 128], [160, 72], { curva: 0 });
    e.flecha([160, 72], [160, 128], { curva: 0 });
    e.rotulo(comun(e, 'tu'), 160, 172, { tono: 'oro' });
    e.rotulo(comun(e, 'pareja'), 160, 28, { tono: 'oro' });
    e.rotulo(comun(e, 'rival'), 50, 100, { tono: 'tinta' });
    e.rotulo(comun(e, 'rival'), 270, 100, { tono: 'tinta' });
  }, t('comun.asientos.escena'));

  const tabla = (juego, clave, filas) => () => Guia.tabla({ columnas: t(`${juego}.${clave}.cols`).split('|'), filas: filas.map((nombre) => t(`${juego}.${clave}.${nombre}`).split('|')) });

  const brisca = (() => {
    const r = (e, clave) => e.texto(`guia.brisca.r.${clave}`);

    const reparto = async (e) => {
      mazo(e, 212, 58);
      const muestra = e.carta(e.fija ? 'e6' : null, e.fija ? 176 : 208, 58, { tapada: !e.fija, giro: e.fija ? 90 : 0, z: 2 });
      const mias = mano(e, ['o1', 'c5', 'b12']);
      const sitios = mias.map(e.donde);
      if (!e.fija) mias.forEach((carta) => e.pon(carta, 208, 54, { giro: 0, alfa: 0 }));
      await e.espera(350);
      for (const [i, carta] of mias.entries()) await e.pasa(carta, { ...sitios[i], alfa: 1 }, { ms: 420, arco: 14 });
      if (!e.fija) {
        await e.mueve(muestra, 140, 58, { ms: 380 });
        await e.descubre(muestra, 'e6');
        await e.pasa(muestra, { x: 176, giro: 90 }, { ms: 420 });
      }
      e.rotulo(comun(e, 'triunfo'), 88, 58, { tono: 'oro' });
      await e.espera(1500);
    };

    const juega = async (e) => {
      e.carta('b10', 128, 58, { giro: -4 });
      const mias = mano(e, ['c5', 'e4', 'b7']);
      await e.espera(500);
      for (const carta of mias) void e.late(carta, 1).catch(() => {});
      const letrero = e.rotulo(r(e, 'cualquiera'), 262, e.fija ? 104 : 58, { tono: 'claro' });
      await e.espera(1000);
      if (!e.fija) await e.quita(letrero);
      await e.arrastra(mias[0], 188, 60, { giro: 5 });
      await e.sueltaDedo();
      await e.espera(1200);
    };

    const gana = ganaBaza(['c12', 'c3'], ['c1', 'e2']);

    const roba = async (e) => {
      const [, , tapa, primera] = mazo(e, 160, 86);
      e.carta('e6', 126, 86, { giro: 90, z: 2 });
      mano(e, ['e4', 'b7'], { x: 146, paso: 44 });
      for (const x of [128, 162]) e.carta(null, x, 8, { tapada: true, z: 4 });
      const baza = [e.carta('c1', 236, 80, { giro: -6 }), e.carta('e2', 258, 86, { giro: 6, z: 7 })];
      await e.espera(700);
      await Promise.all(baza.map((carta, i) => e.pasa(carta, { x: 276 + i * 3, y: 164 + i * 2, escala: 0.8, giro: 80 + i * 8 }, { ms: 620 })));
      e.rotulo(r(e, 'primero'), 64, 146, { tono: 'oro' });
      await e.mueve(primera, 214, 168, { ms: 620, giro: 7, z: 12, flecha: true });
      if (!e.fija) await e.descubre(primera, 'o11');
      await e.espera(400);
      e.rotulo(r(e, 'despues'), 62, 36, { tono: 'claro' });
      await e.mueve(tapa, 196, 8, { ms: 620, flecha: true });
      await e.espera(1300);
    };

    const puntos = valen(VALEN.map(([numero, valor]) => [`o${numero}`, valor]));

    const cambio = async (e) => {
      mazo(e, 176, 58);
      const rey = e.carta('e12', 140, 58, { giro: 90, z: 2 });
      const mias = mano(e, ['b5', 'e7', 'c2']);
      const siete = mias[1];
      const hueco = e.donde(siete);
      await e.espera(500);
      await e.toca(siete);
      await e.sueltaDedo();
      if (e.fija) {
        e.flecha([146, 118], [120, 92], { curva: -0.2 });
        e.flecha([152, 88], [174, 114], { tono: 'claro', curva: -0.2 });
      } else {
        await e.mueve(rey, 74, 78, { giro: 0, ms: 480 });
        await e.mueve(siete, 140, 58, { giro: 90, ms: 560 });
        siete.style.zIndex = 2;
        rey.style.zIndex = 9;
        await e.pasa(rey, hueco, { ms: 560, arco: 16 });
        await e.late(rey, 1);
      }
      await e.espera(1500);
    };

    const meta = async (e) => {
      const monton = (x, cuantas) => Array.from({ length: cuantas }, (_nada, i) => e.carta(null, x + ((i * 7) % 5) - 2, 112 - i * 2.2, { ancho: 58, tapada: true, giro: ((i * 37) % 13) - 6, z: 3 + i }));
      monton(92, 9);
      monton(228, 8);
      e.rotulo(comun(e, 'tu'), 92, 172, { tono: 'claro' });
      e.rotulo(comun(e, 'rival'), 228, 172, { tono: 'tinta' });
      const cifra = (x, tono) => e.rotulo('0', x, 98, { tono, escala: 1.7 });
      const [mia, suya] = [cifra(92, 'oro'), cifra(228, 'claro')];
      const pasos = e.fija ? [1] : Array.from({ length: 14 }, (_nada, i) => (i + 1) / 14);
      for (const parte of pasos) {
        await e.espera(70);
        mia.textContent = String(Math.round(61 * parte));
        suya.textContent = String(Math.round(59 * parte));
      }
      await e.espera(250);
      e.rotulo(r(e, 'ganas'), 160, 26, { tono: 'bien' });
      e.confeti(92, 90);
      await e.late(mia, 2);
      await e.espera(1300);
    };

    return {
      pasos: [
        { id: 'reparto', escena: reparto },
        { id: 'juega', escena: juega },
        { id: 'gana', escena: gana },
        { id: 'roba', escena: roba },
        { id: 'puntos', escena: puntos },
        { id: 'cambio', escena: cambio, si: (opciones) => opciones.swap !== 'none' },
        { id: 'meta', escena: meta },
      ],
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion' },
        { id: 'turno', piezas: { orden: () => Guia.cartas(ORDEN.map((numero) => ({ carta: `c${numero}` }))) } },
        { id: 'puntuacion', piezas: { valores: () => Guia.cartas(VALEN.map(([numero, valor]) => ({ carta: `o${numero}`, valor, pie: t(`comun.${numero}`) }))) } },
        { id: 'especiales', piezas: { cambio: trueque } },
        { id: 'parejas', icono: 'gente', piezas: { asientos: enfrente } },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [
        { id: 'wins', inicial: 1, valores: [1, 2, 3] },
        { id: 'swap', inicial: 'seven_two', valores: ['none', 'seven', 'seven_two'] },
      ],
      asientos: [2, 3, 4],
    };
  })();

  const tute = (() => {
    const r = rotulos('tute');

    const reparto = async (e) => {
      mazo(e, 236, 54);
      const muestra = e.carta('c7', 200, 54, { giro: 90, z: 2 });
      const mias = mano(e, ['o1', 'o4', 'c12', 'c5', 'e11', 'e3', 'b10', 'b6'], { ancho: 50, paso: 33, giro: 4, y: 158 });
      if (!e.fija) e.pon(muestra, 236, 54, { giro: 90 });
      await reparte(e, mias, 230, 50, 200);
      await e.mueve(muestra, 200, 54, { ms: 420 });
      e.rotulo(comun(e, 'triunfo'), 104, 54, { tono: 'oro' });
      await e.espera(1500);
    };

    const reyes = async (e) => {
      const cartas = mano(e, ['o12', 'c12', 'e12', 'b12'], { y: 112, ancho: 72, paso: 56, giro: 8 });
      await surgen(e, cartas, 160);
      const voz = e.rotulo(r(e, 'tute'), 160, 26, { tono: 'oro', escala: 1.35 });
      e.confeti(160, 80, 22);
      await e.late(voz, 3);
      await e.espera(1500);
    };

    const meta = async (e) => {
      const [mia, suya] = carrera(e, 101, [[comun(e, 'tu'), 48, 'oro'], [comun(e, 'rival'), 60]]);
      await e.espera(500);
      await suya.hasta(74);
      await mia.hasta(61);
      await e.espera(300);
      e.rotulo('+40', 150, mia.y, { tono: 'bien' });
      await mia.hasta(101);
      e.confeti(246, mia.y);
      e.rotulo(r(e, 'ganas'), 130, 22, { tono: 'bien' });
      await e.espera(1500);
    };

    return {
      pasos: [
        { id: 'reparto', escena: reparto },
        { id: 'gana', escena: ganaBaza(['e12', 'e3'], ['e1', 'o4']) },
        { id: 'sigue', escena: obliga('c11', ['c5', 'c1', 'o6', 'b10'], ['c1'], 'supera') },
        { id: 'puntos', escena: valen(VALEN.map(([numero, valor]) => [`b${numero}`, valor]), 'tute.r.ultima') },
        { id: 'canta', escena: canta('o6') },
        { id: 'tute', escena: reyes, si: (opciones) => opciones.tute !== 'off' },
        { id: 'meta', escena: meta },
      ],
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion' },
        { id: 'turno', piezas: { obliga: obligaciones } },
        { id: 'puntuacion', piezas: { valores: ordenConValor } },
        { id: 'especiales' },
        { id: 'cambio', icono: 'repetir', piezas: { cambio: trueque } },
        { id: 'parejas', icono: 'gente', piezas: { asientos: enfrente } },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [
        { id: 'mode', inicial: 'points', valores: ['points', 'hands'] },
        { id: 'wins', inicial: 1, valores: [1, 2, 3] },
        { id: 'tute', inicial: 'match', valores: ['match', 'game', 'off'] },
        { id: 'swap', inicial: 'seven_two', valores: ['none', 'seven', 'seven_two'], si: (opciones, sillas) => sillas === 2 },
      ],
      asientos: [2, 4],
    };
  })();

  const subastado = (() => {
    const r = rotulos('subastado');
    const solo = (opciones, sillas) => sillas === 3 || !opciones.pairs;

    const reparto = async (e) => {
      const mias = mano(e, ['o3', 'c1', 'c7', 'e12', 'e4', 'b1', 'b3', 'b12', 'b10', 'b6'], { ancho: 56, paso: 25, giro: 3.5, y: 140 });
      await reparte(e, mias, 160, 20, 170);
      e.rotulo(r(e, 'sinmuestra'), 160, 28, { tono: 'claro' });
      await e.espera(1700);
    };

    const puja = async (e) => {
      const base = 158;
      for (const [i, [quien, cuanto, tono]] of [['tu', 60, 'oro'], ['rival', 70, 'claro'], ['tu', 80, 'oro'], ['rival', null, 'mal']].entries()) {
        const x = 46 + i * 76;
        const alto = cuanto ? (cuanto - 50) * 2.6 + 14 : 26;
        const peldano = e.pon(e.el('span', { style: { 'border-radius': '10px 10px 0 0', background: cuanto ? 'linear-gradient(180deg,rgb(255 226 140/.75),rgb(255 214 104/.12))' : 'rgb(16 8 20/.45)' } }), x, base - alto / 2, { ancho: 68, alto, z: 2 });
        e.rotulo(comun(e, quien), x, 178, { tono: quien === 'tu' ? 'oro' : 'tinta' });
        await e.surge(peldano);
        e.rotulo(cuanto ? String(cuanto) : r(e, 'paso'), x, base - alto - 12, { tono, escala: cuanto ? 1.2 : 1 });
        await e.espera(620);
      }
      e.confeti(198, 50);
      e.rotulo(r(e, 'tuya'), 84, 24, { tono: 'bien' });
      await e.espera(1500);
    };

    const triunfo = async (e) => {
      const palos = ['oros', 'copas', 'espadas', 'bastos'].map((palo, i) => {
        const boton = e.el('span', { style: { display: 'grid', 'place-items': 'center', 'border-radius': '16px', background: '#fdf6e4', 'box-shadow': '0 4px 8px -2px rgb(0 0 0/.6)' } });
        boton.append(Baraja.simbolo(palo, 38));
        return e.pon(boton, 58 + i * 68, 56, { ancho: 56, alto: 56, z: 4 });
      });
      const mias = mano(e, ['c7', 'e12', 'b1', 'b3', 'b12', 'b6'], { paso: 40, y: 164 });
      await e.espera(700);
      await Promise.all(mias.slice(2).map((carta) => e.pasa(carta, { y: e.donde(carta).y - 12 }, { ms: 300 })));
      await e.toca(palos[3]);
      await e.sueltaDedo();
      if (e.fija) e.flecha([222, 104], [252, 90], { curva: 0 });
      palos[3].style.boxShadow = '0 0 0 4px #ffd668,0 6px 14px rgb(0 0 0/.6)';
      e.rotulo(comun(e, 'triunfo'), 262, 18, { tono: 'oro' });
      await e.late(palos[3], 2);
      await e.espera(1300);
    };

    const cuentas = (filas) => async (e) => {
      for (const [i, [clave, valor, tono]] of filas.entries()) {
        const y = 28 + i * 46 + (i > 1 ? 6 : 0);
        for (const nodo of renglon(e, y, r(e, clave), valor, { tono, alto: 38 })) void e.surge(nodo);
        await e.espera(i % 2 ? 1300 : 750);
      }
      await e.espera(1200);
    };

    return {
      pasos: [
        { id: 'reparto', escena: reparto },
        { id: 'puja', escena: puja },
        { id: 'triunfo', escena: triunfo },
        { id: 'sigue', escena: obliga('e10', ['e6', 'e3', 'b4', 'o12'], ['e3'], 'supera') },
        { id: 'canta', escena: canta('o1') },
        { id: 'parejas', escena: cuentas([['bien', '+95', 'bien'], ['ellos1', '+35', 'claro'], ['mal', `${MENOS}80`, 'mal'], ['ellos2', '+55', 'claro']]), si: (opciones, sillas) => !solo(opciones, sillas) },
        { id: 'solo', escena: cuentas([['solobien', '+85', 'bien'], ['cada', '0', 'claro'], ['solomal', `${MENOS}80`, 'mal'], ['cada', '+80', 'claro']]), si: solo },
      ],
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion', piezas: { modos: tabla('subastado', 'modos', [1, 2, 3]) } },
        { id: 'subasta', icono: 'chat' },
        { id: 'turno', piezas: { obliga: obligaciones } },
        { id: 'puntuacion', piezas: { valores: ordenConValor } },
        { id: 'cuentas', icono: 'visto', piezas: { tanteo: tabla('subastado', 'tanteo', [1, 2, 3, 4]) } },
        { id: 'parejas', icono: 'gente', piezas: { asientos: enfrente } },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [
        { id: 'pairs', inicial: true, valores: [true, false], si: (opciones, sillas) => sillas === 4 },
        { id: 'target', inicial: 500, valores: [300, 500, 1000] },
        { id: 'minimum', inicial: 60, valores: [50, 60, 70, 80] },
        { id: 'step', inicial: 10, valores: [5, 10] },
        { id: 'allPass', inicial: 'redeal', valores: ['redeal', 'last'] },
        { id: 'lead', inicial: 'mano', valores: ['mano', 'bidder'] },
      ],
      asientos: [3, 4],
    };
  })();

  const mus = (() => {
    const r = rotulos('mus');

    const descarte = async (e) => {
      mazo(e, 282, 50, { ancho: 42 });
      const mias = fila(e, ['o12', 'b5', 'c12', 'e6'], { x: 132, y: 142, ancho: 56 });
      const [, floja, , otra] = mias;
      await e.espera(500);
      const voces = [e.rotulo(comun(e, 'rival'), 48, 30, { tono: 'tinta' }), e.rotulo(r(e, 'mus'), 112, 30)];
      await e.espera(650);
      voces.push(e.rotulo(comun(e, 'tu'), 48, 66, { tono: 'oro' }), e.rotulo(r(e, 'mus'), 112, 66));
      await e.espera(700);
      await Promise.all([floja, otra].map((carta) => e.pasa(carta, { y: 128 }, { ms: 240 })));
      if (e.fija) {
        apaga(floja, otra);
        e.flecha([232, 112], [262, 84], { tono: 'claro', curva: 0 });
      } else {
        await e.espera(300);
        await Promise.all([floja, otra].map((carta, i) => e.pasa(carta, { x: 210 + i * 8, y: -60, giro: 40 }, { ms: 460 })));
        for (const [i, id] of ['b12', 'e1'].entries()) {
          const nueva = e.carta(null, 282, 46, { ancho: 56, tapada: true, z: 12 });
          await e.mueve(nueva, 132 + (i ? 91.5 : -30.5), 142, { ms: 380 });
          await e.descubre(nueva, id);
        }
        await e.quita(voces);
        const corta = e.rotulo(r(e, 'nohay'), 118, 48, { tono: 'mal', escala: 1.2 });
        await e.late(corta, 2);
      }
      await e.espera(1200);
    };

    const treses = async (e) => {
      for (const [i, [id, igual, vale]] of [['c3', 'c12', 'rey'], ['c2', 'c1', 'as']].entries()) {
        const x = 82 + i * 156;
        await e.surge(e.carta(id, x - 36, 82, { ancho: 62, giro: -3 }));
        await e.espera(350);
        const otra = e.carta(e.fija ? igual : null, x + 36, 82, { ancho: 62, giro: 3, tapada: !e.fija });
        await e.surge(otra);
        if (!e.fija) await e.descubre(otra, igual);
        e.rotulo('=', x, 82, { tono: 'oro', escala: 1.3 });
        e.rotulo(r(e, vale), x, 168);
        await e.espera(700);
      }
      await e.espera(1300);
    };

    const altasBajas = async (e) => {
      const suyas = fila(e, ['e12', 'o11', 'c10', 'b1'], { x: 156, y: 50, ancho: 44, paso: 47 });
      const mias = fila(e, ['o12', 'c12', 'b7', 'e4'], { x: 156, y: 150, ancho: 44, paso: 47 });
      e.rotulo(comun(e, 'rival'), 34, 50, { tono: 'tinta' });
      e.rotulo(comun(e, 'tu'), 30, 150, { tono: 'oro' });
      await e.espera(700);
      const lance = async (clave, y, cartas) => {
        e.rotulo(r(e, clave), 288, y, { tono: 'bien', escala: 0.92 });
        for (const carta of cartas) void e.late(carta, 2).catch(() => {});
        await e.espera(1500);
      };
      await lance('grande', 150, mias.slice(0, 2));
      await lance('chica', 50, [suyas[3]]);
      await e.espera(500);
    };

    const pares = async (e) => {
      for (const [i, [ids, sueltas, clave]] of [[['o12', 'c12', 'b7', 'e4'], [2, 3], 'pares'], [['o6', 'c6', 'e6', 'b11'], [3], 'medias'], [['o11', 'e11', 'c5', 'b5'], [], 'duples']].entries()) {
        const y = 36 + i * 64;
        const cartas = fila(e, ids, { x: 96, y, ancho: 37, paso: 42 });
        apaga(cartas.filter((carta, j) => sueltas.includes(j)));
        for (const carta of cartas) void e.surge(carta);
        await e.espera(420);
        e.rotulo(r(e, clave), 246, y, { tono: i === 2 ? 'oro' : 'claro' });
        await e.espera(720);
      }
      await e.espera(1100);
    };

    const juego = async (e) => {
      const suma = e.rotulo('0', 284, 62, { escala: 1.6 });
      let total = 0;
      for (const [i, [id, vale]] of [['o12', 10], ['c11', 10], ['b10', 10], ['e1', 1]].entries()) {
        const x = 42 + i * 60;
        await e.surge(e.carta(id, x, 58, { ancho: 54 }));
        e.rotulo(String(vale), x, 108);
        total += vale;
        suma.textContent = String(total);
        await e.espera(330);
      }
      suma.dataset.tono = 'oro';
      e.confeti(284, 62, 12);
      await e.late(suma, 2);
      for (const [i, valor] of [31, 32, 40, 37, 36, 35, 34, 33].entries()) e.rotulo(String(valor), 24 + i * 39, 170, { tono: i ? 'claro' : 'oro', escala: 0.88 });
      e.rotulo(r(e, 'mejor'), 60, 140, { tono: 'tinta', escala: 0.88 });
      e.rotulo(r(e, 'peor'), 270, 140, { tono: 'tinta', escala: 0.88 });
      await e.espera(1900);
    };

    const envites = async (e) => {
      e.rotulo(comun(e, 'rival'), 48, 32, { tono: 'tinta' });
      e.rotulo(comun(e, 'tu'), 48, 168, { tono: 'oro' });
      const lanza = (y, sitios) => Promise.all(sitios.map(([x, abajo], i) => e.mueve(piedra(e, 90 + i * 24, y), x, abajo, { ms: 460, arco: 14, retraso: i * 90 })));
      await e.espera(500);
      e.rotulo(r(e, 'envido'), 150, 168);
      await lanza(168, [[136, 92], [160, 88]]);
      await e.espera(700);
      e.rotulo(r(e, 'subo'), 150, 32);
      await lanza(32, [[146, 110], [172, 106]]);
      await e.espera(900);
      e.rotulo(r(e, 'quiero'), 250, 168, { tono: 'bien' });
      await e.late(e.rotulo('4', 218, 98, { tono: 'oro', escala: 1.7 }), 2);
      await e.espera(1500);
    };

    const cuenta = async (e) => {
      for (const [i, id] of ['o12', 'c12', 'b12', 'e1'].entries()) e.carta(id, 34 + (i % 2) * 50, 52 + Math.floor(i / 2) * 80, { ancho: 46 });
      const total = e.rotulo('30', 212, 172, { escala: 1.25 });
      let van = 30;
      for (const [i, [clave, suma]] of [['grande', 4], ['chica', 1], ['pares1', 2], ['juego1', 3]].entries()) {
        for (const nodo of renglon(e, 24 + i * 35, r(e, clave), `+${suma}`, { x: 212, ancho: 190, alto: 30 })) void e.surge(nodo);
        van += suma;
        await e.espera(420);
        total.textContent = String(van);
        await e.espera(330);
      }
      total.dataset.tono = 'oro';
      e.confeti(212, 170);
      await e.late(total, 2);
      await e.espera(1500);
    };

    const ejemplo = (ids, sueltas) => (e) => apaga(fila(e, ids, { x: 80, y: 80, ancho: 60, paso: 26 }).filter((carta, i) => sueltas.includes(i)));
    const juntos = () => Guia.laminas([[['b7', 'e4', 'o12', 'c12'], [0, 1]], [['b11', 'o6', 'c6', 'e6'], [0]], [['o11', 'e11', 'c5', 'b5'], []], [['o1', 'c1', 'e1', 'b1'], []]].map(([ids, sueltas], i) => ({ escena: ejemplo(ids, sueltas), alto: 150, alt: t(`mus.juntos.${i}.escena`), pie: t(`mus.juntos.${i}`) })));

    return {
      pasos: [
        { id: 'mus', escena: descarte },
        { id: 'treses', escena: treses, si: (opciones) => opciones.kings === 8 },
        { id: 'grande', escena: altasBajas },
        { id: 'pares', escena: pares },
        { id: 'juego', escena: juego },
        { id: 'envites', escena: envites },
        { id: 'cuenta', escena: cuenta },
      ],
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion', piezas: { valores: () => Guia.cartas([[12, 10], [11, 10], [10, 10], [7, 7], [6, 6], [5, 5], [4, 4], [3, 10], [2, 1], [1, 1]].map(([numero, valor]) => ({ carta: `e${numero}`, valor }))) } },
        { id: 'turno' },
        { id: 'lances', icono: 'corona', piezas: { juntos } },
        { id: 'especiales' },
        { id: 'puntuacion', piezas: { tanteo: tabla('mus', 'tanteo', [1, 2, 3, 4, 5, 6]) } },
        { id: 'parejas', icono: 'gente', piezas: { asientos: enfrente } },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [
        { id: 'kings', inicial: 8, valores: [8, 4] },
        { id: 'stones', inicial: 40, valores: [30, 40] },
        { id: 'wins', inicial: 1, valores: [1, 2, 3] },
      ],
      asientos: [2, 4],
    };
  })();

  const escoba = (() => {
    const r = rotulos('escoba');
    const FIGURAS = [['e1', 1, 'claro'], ['e4', 4, 'claro'], ['e7', 7, 'claro'], ['e10', 8, 'oro'], ['e11', 9, 'oro'], ['e12', 10, 'oro']];

    const captura = async (e, mesa, propia, letrero, sitio) => {
      if (!e.fija) await e.toca(propia);
      await e.arrastra(propia, sitio, 60, { giro: 0 });
      await e.sueltaDedo();
      for (const carta of [...mesa, propia]) e.luz(e.donde(carta).x, e.donde(carta).y, carta === propia ? { ancho: 63, alto: 93 } : { ancho: 56, alto: 82 });
      const cifra = e.rotulo(letrero, 160, 116, { tono: 'oro', escala: 1.15 });
      await e.late(cifra, 2);
      await e.espera(900);
    };

    const quince = async (e) => {
      const mesa = fila(e, ['c2', 'b6', 'e12', 'o4'], { x: 188, y: 60, paso: 58 });
      const [siete] = mano(e, ['b7', 'c5', 'o3'], { x: 124, y: 172 });
      await e.espera(700);
      const luces = e.fija ? [] : null;
      await captura(e, mesa.slice(0, 2), siete, '7 + 2 + 6 = 15', 43);
      if (luces) return;
      await Promise.all([siete, mesa[0], mesa[1]].map((carta, i) => e.pasa(carta, { x: 290, y: 150 + i * 2, escala: 0.75, giro: 80 + i * 7 }, { ms: 560 })));
      await e.espera(1100);
    };

    const deja = async (e) => {
      fila(e, ['e12', 'o4'], { x: 130, y: 60, paso: 58 });
      const [propia] = mano(e, ['c6', 'b10'], { y: 172 });
      e.luz(217, 60, { ancho: 50, alto: 74 });
      await e.espera(700);
      await e.arrastra(propia, 217, 60, { giro: 0 });
      await e.sueltaDedo();
      e.rotulo(r(e, 'queda'), 217, e.fija ? 116 : 122, { tono: 'claro' });
      await e.espera(1500);
    };

    const barre = async (e) => {
      const mesa = fila(e, ['c3', 'e5'], { x: 189, y: 60, paso: 58 });
      const [siete] = mano(e, ['o7', 'c12', 'b1'], { y: 172 });
      await e.espera(600);
      await captura(e, mesa, siete, '7 + 3 + 5 = 15', 102);
      if (e.fija) return;
      await Promise.all([siete, ...mesa].map((carta, i) => e.pasa(carta, { x: 360, y: 60 + i * 4, giro: 60 }, { ms: 480, retraso: i * 60 })));
      const voz = e.rotulo(r(e, 'escoba'), 160, 58, { tono: 'oro', escala: 1.6 });
      e.confeti(160, 60, 22);
      await e.late(voz, 2);
      await e.espera(1300);
    };

    const roba = async (e) => {
      mazo(e, 262, 96);
      const suyas = fila(e, [null, null, null], { x: 130, y: 10, paso: 40, tapada: true });
      const mias = mano(e, ['o11', 'c4', 'e2'], { x: 130, y: 168 });
      fila(e, ['b5', 'c1'], { x: 130, y: 86, ancho: 42 });
      await reparte(e, [...mias, ...suyas], 258, 92, 300);
      e.rotulo(r(e, 'tres'), 262, 160, { tono: 'claro' });
      await e.espera(1500);
    };

    const puntos = async (e) => {
      const grupos = [
        ['cartas', (x) => [0, 1, 2, 3].map((i) => e.carta(null, x + (i % 2) * 3, 100 - i * 4, { tapada: true, giro: i * 4 - 6, z: 5 + i }))],
        ['oros', (x) => fila(e, ['o3', 'o6', 'o11'], { x, y: 96, ancho: 42, paso: 12 })],
        ['sietes', (x) => fila(e, ['c7', 'e7', 'b7'], { x, y: 96, ancho: 42, paso: 12 })],
        ['guindis', (x) => fila(e, ['o7'], { x, y: 96, ancho: 50 })],
      ];
      for (const [i, [clave, pinta]] of grupos.entries()) {
        const x = 42 + i * 79;
        for (const carta of pinta(x)) void e.surge(carta);
        e.rotulo(r(e, clave), x, 160, { tono: 'tinta', escala: 0.84 });
        await e.espera(300);
        e.rotulo('+1', x, 34, { tono: 'oro' });
        await e.espera(520);
      }
      await e.espera(1300);
    };

    const meta = async (e) => {
      const [mia, suya] = carrera(e, 15, [[comun(e, 'tu'), 10, 'oro'], [comun(e, 'rival'), 12]]);
      await e.espera(500);
      await suya.hasta(13);
      await e.espera(300);
      e.rotulo('+5', 150, mia.y, { tono: 'bien' });
      await mia.hasta(15);
      e.confeti(246, mia.y);
      e.rotulo(r(e, 'ganas'), 130, 22, { tono: 'bien' });
      await e.espera(1500);
    };

    const deMano = () => Guia.lamina((e) => {
      fila(e, ['c1', 'b4', 'e2', 'o10'], { y: 66, ancho: 54 });
      e.rotulo('1 + 4 + 2 + 8 = 15', 160, 134, { tono: 'oro' });
    }, t('escoba.especiales.escena'), { alto: 160 });

    return {
      pasos: [
        { id: 'valores', escena: valen(FIGURAS) },
        { id: 'quince', escena: quince },
        { id: 'deja', escena: deja },
        { id: 'barre', escena: barre },
        { id: 'roba', escena: roba },
        { id: 'puntos', escena: puntos },
        { id: 'meta', escena: meta },
      ],
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion', piezas: { valores: () => Guia.cartas([1, 2, 3, 4, 5, 6, 7, 10, 11, 12].map((numero) => ({ carta: `c${numero}`, valor: numero > 7 ? numero - 2 : numero }))) } },
        { id: 'turno' },
        { id: 'especiales', piezas: { mano: deMano } },
        { id: 'puntuacion', piezas: { tanteo: tabla('escoba', 'tanteo', [1, 2, 3, 4, 5]) } },
        { id: 'setenta', icono: 'mazo', piezas: { valores: () => Guia.cartas([[7, 21], [6, 18], [1, 16], [5, 15], [4, 14], [3, 13], [2, 12], [10, 10], [11, 10], [12, 10]].map(([numero, valor]) => ({ carta: `b${numero}`, valor }))) } },
        { id: 'parejas', icono: 'gente', piezas: { asientos: enfrente } },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [
        { id: 'target', inicial: 15, valores: [15, 21] },
        { id: 'pairs', inicial: true, valores: [true, false], si: (opciones, sillas) => sillas === 4 },
        { id: 'seventy', inicial: 'sevens', valores: ['sevens', 'primiera'] },
        { id: 'handSweep', inicial: true, valores: [true, false] },
        { id: 'forced', inicial: false, valores: [false, true] },
      ],
      asientos: [2, 3, 4],
    };
  })();

  const chinchon = (() => {
    const r = rotulos('chinchon');
    const juegos = (e, y, x = 184) => [...fila(e, ['o4', 'c4', 'b4'], { x: 62, y, ancho: 48, paso: 32 }), ...fila(e, ['e5', 'e6', 'e7'], { x, y, ancho: 48, paso: 32 })];

    const liga = async (e) => {
      const [o4, c4, b4, e5, e6, e7] = juegos(e, 92);
      const suelta = e.carta('c11', 288, 92, { ancho: 48 });
      const revueltas = [e6, o4, suelta, e5, b4, e7, c4];
      const sitios = revueltas.map(e.donde);
      if (!e.fija) revueltas.forEach((carta, i) => e.pon(carta, 31 + i * 43, 92, { z: 5 + i }));
      await e.espera(1100);
      [o4, c4, b4, e5, e6, e7].forEach((carta, i) => { carta.style.zIndex = 5 + i; });
      await Promise.all(revueltas.map((carta, i) => e.pasa(carta, sitios[i], { ms: 800, arco: i % 2 ? 26 : -20 })));
      e.rotulo(r(e, 'trio'), 62, 156, { tono: 'oro' });
      await e.espera(350);
      e.rotulo(r(e, 'escalera'), 184, 156, { tono: 'oro' });
      await e.espera(350);
      e.rotulo(r(e, 'suelta'), 288, 156, { tono: 'mal' });
      await e.espera(1500);
    };

    const turno = async (e) => {
      mazo(e, 124, 52);
      e.carta('b12', 188, 52, { z: 2 });
      const cogida = e.carta('b4', 188, 52, { z: 3 });
      const mias = ['o4', 'c4', 'e5', 'e6', 'e7', 'b2', 'c11'].map((id, i) => e.carta(id, 34 + (i + (i > 1 ? 1 : 0)) * 36, 156, { ancho: 50, z: 4 + i + (i > 1 ? 1 : 0) }));
      await e.espera(500);
      if (e.fija) e.flecha([172, 84], [116, 112], { tono: 'claro', curva: -0.1 });
      else {
        await e.toca(cogida);
        await e.sueltaDedo();
        cogida.style.zIndex = 6;
        cogida.style.setProperty('--naipe', '50px');
        await e.mueve(cogida, 106, 156, { ms: 560, arco: 10 });
      }
      await e.espera(600);
      await e.arrastra(mias[6], e.fija ? 214 : 188, e.fija ? 66 : 52);
      await e.sueltaDedo();
      await e.espera(1300);
    };

    const cierra = async (e) => {
      juegos(e, 58);
      e.carta('b2', 288, 58, { ancho: 48 });
      const ultima = e.carta('c11', 92, 156, { ancho: 48 });
      e.pon(e.el('span', { style: { border: '2.5px dashed rgb(255 214 104/.8)', 'border-radius': '9px' } }), 176, 156, { ancho: 52, alto: 78, z: 2 });
      await e.espera(700);
      await e.arrastra(ultima, 176, 156);
      await e.sueltaDedo();
      e.rotulo(r(e, 'cierro'), e.fija ? 236 : 92, 156, { tono: 'bien', escala: 1.15 });
      await e.espera(600);
      await e.late(e.rotulo('+2', 288, 112, { tono: 'oro', escala: 1.25 }), 2);
      await e.espera(1500);
    };

    const coloca = async (e) => {
      juegos(e, 60, 220);
      const [cuatro, rey] = fila(e, ['e4', 'o12'], { x: 112, y: 154, paso: 60, ancho: 48, z: 12 });
      e.rotulo(comun(e, 'rival'), 220, 116, { tono: 'tinta' });
      await e.espera(700);
      await e.arrastra(cuatro, 126, 60);
      await e.sueltaDedo();
      await e.espera(500);
      void e.late(rey, 1).catch(() => {});
      e.rotulo('+10', 206, 154, { tono: 'mal', escala: 1.25 });
      await e.espera(1600);
    };

    const comodin = async (e) => {
      const [, comodina] = fila(e, ['b5', 'j1', 'b7'], { y: 86, ancho: 66, paso: 78 });
      await e.espera(600);
      await e.late(comodina, 2);
      e.rotulo(r(e, 'seis'), 160, 166, { tono: 'oro' });
      await e.espera(1700);
    };

    const siete = async (e) => {
      const cartas = fila(e, ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'], { y: 112, ancho: 52, paso: 42 });
      await surgen(e, cartas, 60);
      const voz = e.rotulo(r(e, 'chinchon'), 160, 32, { tono: 'oro', escala: 1.5 });
      e.confeti(160, 80, 24);
      await e.late(voz, 3);
      await e.espera(1500);
    };

    const meta = async (e) => {
      const [mia, una, otra] = carrera(e, 100, [[comun(e, 'tu'), 34, 'oro'], [comun(e, 'rival'), 86], [comun(e, 'rival'), 57]]);
      await e.espera(500);
      await mia.hasta(36);
      await otra.hasta(66);
      await una.hasta(103);
      e.rotulo(r(e, 'fuera'), 156, una.y, { tono: 'mal', escala: 1.1 });
      await e.late(una.cifra, 2);
      await e.espera(1700);
    };

    const ejemplos = () => Guia.laminas([['o5', 'c5', 'b5'], ['e6', 'e7', 'e10', 'e11'], ['b5', 'j1', 'b7'], ['c3', 'o4', 'c5']].map((ids, i) => ({
      escena: (e) => {
        fila(e, ids, { x: 80, y: 64, ancho: 58, paso: ids.length > 3 ? 27 : 38 });
        e.rotulo(i < 3 ? r(e, 'vale') : r(e, 'novale'), 80, 132, { tono: i < 3 ? 'bien' : 'mal' });
      },
      alt: t(`chinchon.liga.${i}.escena`),
      pie: t(`chinchon.liga.${i}`),
    })));

    return {
      pasos: [
        { id: 'liga', escena: liga },
        { id: 'turno', escena: turno },
        { id: 'cierra', escena: cierra },
        { id: 'coloca', escena: coloca, si: (opciones) => opciones.layOff },
        { id: 'comodin', escena: comodin, si: (opciones) => opciones.jokers > 0 },
        { id: 'chinchon', escena: siete },
        { id: 'meta', escena: meta },
      ],
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion' },
        { id: 'turno' },
        { id: 'piezas', piezas: { ejemplos } },
        { id: 'especiales' },
        { id: 'puntuacion', piezas: { tanteo: tabla('chinchon', 'tanteo', [1, 2, 3, 4, 5]) } },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [
        { id: 'deck', inicial: 40, valores: [40, 48], si: (opciones, sillas) => sillas < 5 },
        { id: 'jokers', inicial: 0, valores: [0, 1, 2] },
        { id: 'closeAt', inicial: 5, valores: [0, 3, 5] },
        { id: 'limit', inicial: 100, valores: [50, 100] },
        { id: 'reentry', inicial: true, valores: [true, false] },
        { id: 'layOff', inicial: true, valores: [true, false] },
        { id: 'chinchon', inicial: 'win', valores: ['win', 'minus25', 'minus50'] },
      ],
    };
  })();

  const cinquillo = (() => {
    const r = rotulos('cinquillo');
    const hueco = (e, x, y, ancho = 44) => e.luz(x, y, { ancho: ancho + 4, alto: ancho * 1.54 + 4 });
    const oros = (e, y, ids, x = 48) => fila(e, ids, { x: x + ((ids.length - 1) * 48) / 2, y, ancho: 44, paso: 48 });

    const reparto = async (e) => {
      const [, , , tapa] = mazo(e, 160, 66);
      const mias = mano(e, ['o5', 'o7', 'c4', 'c12', 'e6', 'e3', 'b10', 'b5'], { ancho: 50, paso: 33, giro: 4, y: 162 });
      const suyas = [[30, 50], [290, 50]].flatMap(([x, y]) => [-1, 0, 1].map((i) => e.carta(null, x, y + i * 18, { tapada: true, giro: 90, ancho: 42, z: 4 })));
      await reparte(e, mias.flatMap((carta, i) => (suyas[i] ? [carta, suyas[i]] : [carta])), 158, 62, 150);
      await e.quita(tapa);
      await e.espera(1500);
    };

    const abre = async (e) => {
      const mias = mano(e, ['c3', 'o5', 'e7', 'b10']);
      hueco(e, 160, 56, 48);
      await e.espera(700);
      await e.arrastra(mias[1], 160, 56);
      await e.sueltaDedo();
      e.rotulo(r(e, 'abre'), 256, 56, { tono: 'oro' });
      e.confeti(160, 56, 10);
      await e.espera(1500);
    };

    const sigue = async (e) => {
      oros(e, 60, ['o5'], 112);
      const luces = [hueco(e, 64, 60), hueco(e, 160, 60)];
      const [, seis] = mano(e, ['c2', 'o6', 'b12']);
      const vienen = [['o4', 64], ['o7', 208], ['o10', 256]].map(([id, x]) => [e.carta(id, x, e.fija ? 60 : -60, { ancho: 44 }), x]);
      await e.espera(700);
      seis.style.setProperty('--naipe', '44px');
      await e.arrastra(seis, 160, 60);
      await e.sueltaDedo();
      await e.quita(luces);
      for (const [carta, x] of vienen) await e.mueve(carta, x, 60, { ms: 420 });
      const sota = e.rotulo(r(e, 'sota'), 240, 114, { tono: 'claro' });
      await e.late(sota, 1);
      await e.espera(1500);
    };

    const cincos = async (e) => {
      oros(e, 40, ['o4', 'o5', 'o6'], 112);
      hueco(e, 160, 112);
      const [, cinco] = mano(e, ['b1', 'c5', 'e11'], { y: 180 });
      await e.espera(700);
      cinco.style.setProperty('--naipe', '44px');
      await e.arrastra(cinco, 160, 112);
      await e.sueltaDedo();
      if (!e.fija) for (const x of [112, 208]) hueco(e, x, 112);
      e.rotulo(r(e, 'palo'), 262, 112, { tono: 'oro' });
      await e.espera(1700);
    };

    const pasa = async (e) => {
      oros(e, 52, ['o4', 'o5', 'o6', 'o7'], 88);
      const luces = [hueco(e, 40, 52), hueco(e, 280, 52)];
      const mias = mano(e, ['o2', 'c3', 'e1', 'b12']);
      await e.espera(900);
      apaga(mias);
      if (!e.fija) for (const luz of luces) void e.tiembla(luz).catch(() => {});
      const voz = e.rotulo(r(e, 'paso'), 160, 118, { tono: 'mal', escala: 1.35 });
      await e.late(voz, 2);
      await e.espera(1600);
    };

    const meta = async (e) => {
      for (const [i, [quien, cuantas]] of [['tu', 0], ['rival', 2], ['rival', 4]].entries()) {
        const y = 38 + i * 62;
        e.rotulo(comun(e, quien), 44, y, { tono: i ? 'tinta' : 'oro' });
        for (const carta of fila(e, Array(cuantas).fill(null), { x: 100 + (cuantas - 1) * 13, y, ancho: 36, paso: 26, tapada: true })) void e.surge(carta);
        if (!i) e.rotulo(r(e, 'sin'), 160, y, { tono: 'bien' });
        await e.espera(420);
        e.rotulo(i ? `+${cuantas}` : '0', 278, y, { tono: i ? 'claro' : 'oro', escala: 1.3 });
        if (!i) e.confeti(160, y, 12);
        await e.espera(600);
      }
      await e.espera(1500);
    };

    const escaleras = () => Guia.lamina((e) => {
      for (const [i, ids] of [['o3', 'o4', 'o5', 'o6'], ['c5'], ['e4', 'e5', 'e6', 'e7', 'e10']].entries()) fila(e, ids, { x: 137 + { 0: -17, 1: 0, 2: 34 }[i], y: 38 + i * 62, ancho: 36, paso: 34 });
      for (const [x, y] of [[35, 38], [205, 38], [103, 100], [171, 100], [69, 162], [273, 162]]) e.luz(x, y, { ancho: 30, alto: 52 });
    }, t('cinquillo.turno.escena'), { alto: 200 });

    return {
      pasos: [
        { id: 'reparto', escena: reparto },
        { id: 'abre', escena: abre },
        { id: 'sigue', escena: sigue },
        { id: 'cincos', escena: cincos },
        { id: 'pasa', escena: pasa },
        { id: 'meta', escena: meta },
      ],
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion', piezas: { reparto: tabla('cinquillo', 'tocan', [2, 3, 4, 5, 6]) } },
        { id: 'turno', piezas: { mesa: escaleras } },
        { id: 'puntuacion', piezas: { ejemplo: tabla('cinquillo', 'suma', [1, 2, 3]) } },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [
        { id: 'hands', inicial: 3, valores: [1, 3, 5] },
        { id: 'scoring', inicial: 'cards', valores: ['cards', 'points'] },
      ],
    };
  })();

  const sieteymedia = (() => {
    const r = rotulos('sieteymedia');

    const apuesta = async (e) => {
      e.rotulo(r(e, 'banca'), 214, 40, { tono: 'tinta' });
      e.carta(null, 274, 44, { ancho: 44, tapada: true });
      const mia = e.carta(e.fija ? 'b6' : null, 84, 104, { ancho: 78, tapada: !e.fija });
      const mias = Array.from({ length: 4 }, (_nada, i) => ficha(e, 176 + i * 34, 178));
      await e.espera(600);
      if (!e.fija) await e.descubre(mia, 'b6');
      e.rotulo(r(e, 'secreta'), 84, 182, { tono: 'claro' });
      await e.espera(900);
      if (!e.fija) await e.toca(mias[0]);
      await Promise.all(mias.slice(0, 3).map((nodo, i) => e.mueve(nodo, 184 + i * 5, 112 - i * 6, { ms: 420, retraso: i * 110, arco: 12 })));
      await e.sueltaDedo();
      e.rotulo(r(e, 'apuesta'), 268, 106, { tono: 'oro' });
      await e.espera(1500);
    };

    const suma = (cartas, cierre, tono, despues) => async (e) => {
      const paso = 74;
      const cuenta = e.rotulo('0', 160, 140, { tono: 'claro', escala: 1.5 });
      for (const [i, [id, total]] of cartas.entries()) {
        const x = 160 + (i - (cartas.length - 1) / 2) * paso;
        const carta = e.carta(e.fija ? id : null, e.fija ? x : 330, e.fija ? 66 : -40, { ancho: 62, tapada: !e.fija, z: 5 + i });
        await e.mueve(carta, x, 66, { ms: 420 });
        if (!e.fija) await e.descubre(carta, id);
        cuenta.textContent = total;
        await e.espera(620);
      }
      cuenta.dataset.tono = tono;
      const voz = e.rotulo(r(e, cierre), 160, 178, { tono });
      await e.late(voz, 2);
      if (despues) await despues(e, cuenta);
      await e.espera(1300);
    };

    const pierde = async (e, cuenta) => {
      await e.tiembla(cuenta);
      e.rotulo(r(e, 'banca'), 282, 140, { tono: 'tinta' });
      await e.mueve(ficha(e, 56, 158), 282, 112, { ms: 620, arco: 20 });
    };

    const cobra = async (e) => {
      e.confeti(160, 100, 22);
      ficha(e, 52, 152);
      await e.espera(300);
      await Promise.all([0, 1].map((i) => e.mueve(ficha(e, 330, 40), 268 + i * 16, 152 - i * 5, { ms: 560, retraso: i * 160, arco: 16 })));
      e.rotulo('×2', 276, 116, { tono: 'oro', escala: 1.2 });
    };

    const banca = async (e) => {
      e.rotulo(r(e, 'banca'), 104, 46, { tono: 'tinta' });
      const suya = e.carta(e.fija ? 'e6' : null, 166, 48, { ancho: 48, tapada: !e.fija });
      const otra = e.carta('c6', 58, 126, { ancho: 48 });
      const [mia] = fila(e, ['o6', 'b11'], { x: 246, y: 126, ancho: 48, paso: 32 });
      e.rotulo(comun(e, 'rival'), 118, 110, { tono: 'tinta' });
      e.rotulo('6', 118, 142);
      e.rotulo(comun(e, 'tu'), 180, 110, { tono: 'oro' });
      e.rotulo('6½', 180, 142);
      await e.espera(700);
      if (!e.fija) await e.descubre(suya, 'e6');
      e.rotulo('6', 214, 46);
      await e.espera(900);
      void e.late(otra, 1).catch(() => {});
      e.rotulo(r(e, 'empate'), 72, 180, { tono: 'mal' });
      await e.espera(1100);
      void e.late(mia, 1).catch(() => {});
      e.rotulo(r(e, 'cobras'), 246, 180, { tono: 'bien' });
      await e.espera(1500);
    };

    const meta = async (e) => {
      const montones = [['tu', 132, 13], ['rival', 95, 9], ['rival', 73, 7]].map(([quien, cuantas, alto], i) => {
        const x = 64 + i * 96;
        e.rotulo(comun(e, quien), x, 180, { tono: i ? 'tinta' : 'oro' });
        return { x, cuantas, i, fichas: Array.from({ length: alto }, (_nada, j) => ficha(e, x + ((j * 7) % 5) - 2, 146 - j * 7, { z: 5 + j, tam: 34 })) };
      });
      for (const { x, cuantas, i, fichas } of montones) {
        for (const nodo of fichas) void e.surge(nodo, { ms: 160, retraso: fichas.indexOf(nodo) * 45 }).catch(() => {});
        await e.espera(fichas.length * 45 + 200);
        e.rotulo(String(cuantas), x, 120 - fichas.length * 7, { tono: i ? 'claro' : 'oro', escala: 1.2 });
      }
      e.confeti(64, 40);
      await e.espera(1600);
    };

    return {
      pasos: [
        { id: 'valores', escena: valen([['c1', 1, 'claro'], ['c4', 4, 'claro'], ['c7', 7, 'claro'], ['c10', '½', 'oro'], ['c11', '½', 'oro'], ['c12', '½', 'oro']]) },
        { id: 'apuesta', escena: apuesta },
        { id: 'pide', escena: suma([['c4', '4'], ['o10', '4½'], ['b2', '6½']], 'planto', 'bien') },
        { id: 'pasa', escena: suma([['e5', '5'], ['o11', '5½'], ['b6', '11½']], 'pasas', 'mal', pierde) },
        { id: 'siete', escena: suma([['b7', '7'], ['c12', '7½']], 'siete', 'oro', cobra) },
        { id: 'banca', escena: banca },
        { id: 'meta', escena: meta },
      ],
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion', piezas: { valores: () => Guia.cartas([1, 2, 3, 4, 5, 6, 7, 10, 11, 12].map((numero) => ({ carta: `o${numero}`, valor: numero > 7 ? '½' : numero }))) } },
        { id: 'turno' },
        { id: 'banca', icono: 'corona' },
        { id: 'puntuacion', piezas: { tanteo: tabla('sieteymedia', 'tanteo', [1, 2, 3, 4, 5, 6]) } },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [
        { id: 'chips', inicial: 100, valores: [50, 100, 200] },
        { id: 'maxBet', inicial: 10, valores: [5, 10, 20] },
        { id: 'laps', inicial: 2, valores: [1, 2, 3] },
        { id: 'bank', inicial: 'rotate', valores: ['rotate', 'seven'] },
      ],
    };
  })();

  const pocha = (() => {
    const r = rotulos('pocha');

    const rondas = async (e) => {
      for (const [i, cuantas] of [1, 2, 3, 4, 5, 4, 3, 2, 1].entries()) {
        const x = 28 + i * 33;
        for (let j = 0; j < cuantas; j += 1) void e.surge(e.carta(null, x, 130 - j * 15, { ancho: 27, tapada: true, z: 5 + j })).catch(() => {});
        e.rotulo(String(cuantas), x, 176, { tono: cuantas === 5 ? 'oro' : 'claro' });
        await e.espera(330);
      }
      await e.espera(1500);
    };

    const pide = async (e) => {
      mazo(e, 276, 50, { ancho: 40 });
      e.carta('o6', 246, 50, { giro: 90, z: 2, ancho: 40 });
      e.rotulo(comun(e, 'triunfo'), 172, 42, { tono: 'oro' });
      mano(e, ['o1', 'c10', 'b4'], { x: 160, y: 170 });
      const cifras = [0, 1, 2, 3].map((valor) => e.rotulo(String(valor), 100 + valor * 40, 100, { escala: 1.15 }));
      const voz = e.rotulo(r(e, 'cuantas'), 66, 42, { tono: 'claro' });
      await e.espera(1000);
      await e.toca(120 + 20, 100);
      cifras[1].dataset.tono = 'oro';
      await e.sueltaDedo();
      if (!e.fija) {
        await e.quita(voz);
        e.rotulo(r(e, 'una'), 66, 42, { tono: 'bien' });
      }
      await e.espera(1600);
    };

    const prohibida = async (e) => {
      e.rotulo(r(e, 'hay'), 160, 24, { tono: 'tinta' });
      for (const [i, quien] of ['rival', 'rival', 'tu'].entries()) {
        const x = 62 + i * 98;
        e.rotulo(comun(e, quien), x, 62, { tono: i < 2 ? 'tinta' : 'oro' });
        e.rotulo(i < 2 ? '1' : '?', x, 94, { escala: 1.2 });
        await e.espera(450);
      }
      const cifras = [0, 1, 2, 3].map((valor) => e.rotulo(String(valor), 100 + valor * 40, 142, { escala: 1.15 }));
      await e.espera(700);
      cifras[1].dataset.tono = 'mal';
      e.rotulo('✕', 157, 126, { escala: 0.62, z: 24 });
      e.rotulo('1 + 1 + 1 = 3', 160, 180, { tono: 'mal' });
      await e.tiembla(cifras[1]);
      await e.espera(1800);
    };

    const cuenta = async (e) => {
      for (const [i, [clave, valor, tono]] of [['r22', '+20', 'bien'], ['r00', '+10', 'bien'], ['r21', `${MENOS}5`, 'mal'], ['r13', `${MENOS}10`, 'mal']].entries()) {
        for (const nodo of renglon(e, 30 + i * 47, r(e, clave), valor, { tono, alto: 38 })) void e.surge(nodo);
        await e.espera(850);
      }
      await e.espera(1300);
    };

    return {
      pasos: [
        { id: 'rondas', escena: rondas },
        { id: 'pide', escena: pide },
        { id: 'prohibida', escena: prohibida, si: (opciones) => opciones.hook },
        { id: 'gana', escena: ganaBaza(['b10', 'b1'], ['b3', 'c5']) },
        { id: 'sigue', escena: obliga('e11', ['e5', 'e1', 'o6', 'b10'], ['e1'], 'supera'), si: (opciones) => opciones.strict },
        { id: 'libre', escena: obliga('e11', ['e5', 'e1', 'o6', 'b10'], ['e5', 'e1'], 'palo'), si: (opciones) => !opciones.strict },
        { id: 'cuenta', escena: cuenta },
      ],
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion', piezas: { tope: tabla('pocha', 'tope', [3, 4, 5, 6]) } },
        { id: 'pedir', icono: 'chat' },
        { id: 'turno', piezas: { obliga: obligaciones, orden: () => Guia.cartas(ORDEN.map((numero) => ({ carta: `e${numero}` }))) } },
        { id: 'puntuacion', piezas: { tanteo: tabla('pocha', 'tanteo', [1, 2, 3, 4, 5]) } },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [
        { id: 'top', inicial: 5, valores: [5, 8, 'max'] },
        { id: 'down', inicial: true, valores: [true, false] },
        { id: 'hook', inicial: true, valores: [true, false] },
        { id: 'strict', inicial: true, valores: [true, false] },
      ],
    };
  })();

  const guias = { brisca, tute, subastado, mus, escoba, chinchon, cinquillo, sieteymedia, pocha };
  for (const [id, guia] of Object.entries(guias)) Guia.registrar(id, guia);
})();
