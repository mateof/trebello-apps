const Escenas52 = (() => {
  const t = (clave) => Nucleo.texto(`guia.${clave}`);

  function fila(e, ids, { x = 160, y = 100, ancho = 50, paso = ancho + 6, giro = 0, z = 5, ...resto } = {}) {
    return ids.map((id, i) => {
      const lugar = i - (ids.length - 1) / 2;
      return e.carta(id, x + lugar * paso, y + Math.abs(lugar) * giro * 0.7, { ancho, giro: lugar * giro, z: z + i, ...resto });
    });
  }

  const mano = (e, ids, opciones) => fila(e, ids, { y: 164, ancho: 54, paso: 46, giro: 6, ...opciones });

  function apaga(cartas) {
    for (const carta of cartas) carta.style.filter = 'brightness(.5) saturate(.7)';
  }

  const obliga = (sale, cartas, buenas, elegida, rotulo) => async (e) => {
    e.carta(sale, 116, 60, { giro: -4 });
    const mias = mano(e, cartas);
    await e.espera(800);
    apaga(mias.filter((_carta, i) => !buenas.includes(cartas[i])));
    e.rotulo(e.texto(rotulo), 250, 50, { tono: 'oro' });
    await e.espera(1100);
    await e.arrastra(mias[cartas.indexOf(elegida)], 178, 62, { giro: 5 });
    await e.sueltaDedo();
    await e.espera(1300);
  };

  const tabla = (juego, id, filas) => () => Guia.tabla({ columnas: t(`${juego}.${id}.cols`).split('|'), filas: filas.map((fila2) => t(`${juego}.${id}.${fila2}`).split('|')) });

  return { t, fila, mano, apaga, obliga, tabla };
})();

{
  const { fila, mano, obliga, apaga, tabla } = Escenas52;
  const r = (e, clave) => e.texto(`guia.corazones.r.${clave}`);

  async function evita(e) {
    const cartas = fila(e, ['h2', 'h9', 'h13'], { x: 84, y: 92, ancho: 54, paso: 40, giro: 7 });
    e.rotulo(r(e, 'uno'), 84, 164, { tono: 'claro' });
    for (const carta of cartas) await e.late(carta);
    const dama = e.carta('p12', 236, 86, { ancho: 72, giro: 4, z: 9 });
    if (!e.fija) await e.surge(dama);
    e.rotulo(r(e, 'trece'), 236, 164, { tono: 'mal' });
    await e.tiembla(dama);
    await e.espera(1500);
  }

  async function pasa(e) {
    const mias = mano(e, ['p12', 'p1', 'h13', 't4', 'd6']);
    e.rotulo(r(e, 'rival'), 56, 34, { tono: 'claro' });
    await e.espera(700);
    for (const [i, carta] of mias.slice(0, 3).entries()) await e.mueve(carta, 40 + i * 24, 86, { giro: i * 8 - 8, arco: 20, flecha: i === 1, ms: 420 });
    await e.espera(500);
    const nuevas = ['d2', 't7', 'h4'].map((id, i) => e.carta(id, e.fija ? 200 + i * 44 : 330, 74, { ancho: 48 }));
    for (const [i, carta] of nuevas.entries()) await e.mueve(carta, 200 + i * 44, 74, { ms: 360 });
    e.rotulo(r(e, 'nuevas'), 244, 22, { tono: 'bien' });
    await e.espera(1400);
  }

  async function lleva(e) {
    const sitios = [['t10', 74], ['t13', 132], ['h5', 190], ['t3', 248]];
    const puestas = [];
    for (const [id, x] of sitios) {
      const carta = e.carta(id, x, 88, { ancho: 52 });
      puestas.push(carta);
      if (!e.fija) await e.surge(carta);
      await e.espera(300);
    }
    e.aro(132, 88, { tam: 96 });
    e.rotulo(r(e, 'alta'), 132, 156, { tono: 'oro' });
    e.rotulo(r(e, 'mas1'), 190, 26, { tono: 'mal' });
    await e.late(puestas[1], 2);
    await e.espera(1500);
  }

  async function pleno(e) {
    const cartas = fila(e, ['h1', 'h13', 'h12', 'h11', 'h10', 'p12'], { y: 78, ancho: 50, paso: 40, giro: 5 });
    for (const carta of cartas) await e.late(carta);
    e.rotulo(r(e, 'pleno'), 160, 146, { tono: 'oro' });
    e.confeti(160, 80, 18);
    await e.espera(500);
    e.rotulo(r(e, 'reparto'), 160, 180, { tono: 'claro' });
    await e.espera(1500);
  }

  const vale = () => Guia.cartas([{ carta: 'h7', valor: 1, pie: Escenas52.t('corazones.r.cada') }, { carta: 'p12', valor: 13, pie: Nucleo.texto('b.f12') }, { carta: 'd11', valor: '\u221210', pie: Escenas52.t('corazones.r.opcion') }]);

  Guia.registrar('corazones', {
    pasos: [
      { id: 'evita', escena: evita },
      { id: 'pasa', escena: pasa },
      { id: 'sigue', escena: obliga('t9', ['t4', 't12', 'h3', 'd8', 'p10'], ['t4', 't12'], 't4', 'guia.corazones.r.sigue') },
      { id: 'lleva', escena: lleva },
      { id: 'rompe', escena: async (e) => {
        const mias = mano(e, ['h2', 'h8', 'd5', 't6', 'p3']);
        apaga(mias.slice(0, 2));
        e.rotulo(r(e, 'cerrados'), 160, 40, { tono: 'mal' });
        await e.tiembla(mias[0]);
        await e.espera(1300);
        if (e.fija) return;
        const roto = e.carta('h11', 160, 84, { ancho: 50 });
        await e.surge(roto);
        for (const carta of mias) carta.style.filter = '';
        e.rotulo(r(e, 'rotos'), 252, 84, { tono: 'bien' });
        await e.espera(1500);
      } },
      { id: 'pleno', escena: pleno },
    ],
    secciones: [
      { id: 'objetivo' },
      { id: 'preparacion', piezas: { pases: tabla('corazones', 'pases', [1, 2, 3, 4]) } },
      { id: 'turno' },
      { id: 'puntuacion', piezas: { vale } },
      { id: 'final' },
      { id: 'consejos' },
    ],
    mesa: [{ id: 'target', inicial: 50, valores: [50, 100] }, { id: 'jack', inicial: false, valores: [false, true] }],
  });
}
