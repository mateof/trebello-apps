{
  const t = (clave) => Nucleo.texto(`guia.continental.${clave}`);
  const r = (e, clave) => e.texto(`guia.continental.r.${clave}`);
  const fila = (e, ids, { x = 160, y = 100, ancho = 46, paso = 30, z = 5 } = {}) => ids.map((id, i) => e.carta(id, x + (i - (ids.length - 1) / 2) * paso, y, { ancho, z: z + i }));
  const mazo = (e, x, y) => [0, 1, 2].forEach((i) => e.carta(null, x - i * 2, y - i * 2, { ancho: 46, tapada: true, z: 2 + i }));

  async function contrato(e) {
    const trio = fila(e, ['h7', 'p7', 'd7'], { x: 78, y: 84, ancho: 52, paso: 34 });
    const escalera = fila(e, ['t9', 't10', 't11', 't12'], { x: 226, y: 84, ancho: 52, paso: 34 });
    await e.espera(400);
    for (const carta of trio) await e.late(carta, 1, 1.08);
    e.rotulo(r(e, 'trio'), 78, 156, { tono: 'oro' });
    await e.espera(300);
    for (const carta of escalera) await e.late(carta, 1, 1.08);
    e.rotulo(r(e, 'escalera'), 226, 156, { tono: 'oro' });
    await e.espera(1600);
  }

  async function turno(e) {
    mazo(e, 116, 54);
    e.carta('t13', 186, 54, { z: 2 });
    const cogida = e.carta('d7', 186, 54, { z: 8 });
    const mias = ['h7', 'p7', 't9', 't10', 't11', 'h2'].map((id, i) => e.carta(id, 38 + (i + (i > 1 ? 1 : 0)) * 40, 154, { ancho: 48, z: 5 + i * 2 }));
    await e.espera(600);
    if (e.fija) e.flecha([174, 86], [124, 118]);
    else {
      await e.toca(cogida);
      await e.sueltaDedo();
      await e.mueve(cogida, 118, 154, { ms: 560, arco: 12 });
    }
    await e.espera(500);
    await e.arrastra(mias[5], e.fija ? 226 : 186, e.fija ? 66 : 54);
    await e.sueltaDedo();
    await e.espera(1400);
  }

  async function compra(e) {
    mazo(e, 128, 58);
    const carta = e.carta('h9', 192, 58, { z: 3 });
    const castigo = e.carta(null, 128, 58, { tapada: true, z: 9 });
    e.rotulo(r(e, 'tu'), 160, 178, { tono: 'claro' });
    await e.espera(700);
    e.rotulo(r(e, 'compro'), 260, 128, { tono: 'oro', escala: 1.15 });
    await e.mueve(carta, 184, 134, { ms: 600, flecha: true });
    await e.mueve(castigo, 136, 134, { ms: 600, flecha: true });
    e.rotulo(r(e, 'castigo'), 62, 134, { tono: 'mal' });
    await e.espera(1700);
  }

  async function baja(e) {
    const cartas = [...fila(e, ['h7', 'p7', 'd7'], { x: 70, y: 148, paso: 28 }), ...fila(e, ['t9', 't10', 't11', 'j1'], { x: 190, y: 148, paso: 28, z: 9 })];
    e.carta('d12', 284, 148, { ancho: 46, z: 14 });
    e.rotulo(r(e, 'mesa'), 160, 18, { tono: 'tinta' });
    await e.espera(700);
    await Promise.all(cartas.map((carta, i) => e.mueve(carta, { x: (i < 3 ? 42 : 134) + (i < 3 ? i : i - 3) * 28, y: 68 }, { ms: 700, arco: 18 })));
    e.rotulo(r(e, 'bajo'), 276, 68, { tono: 'oro', escala: 1.15 });
    await e.espera(1700);
  }

  async function coloca(e) {
    fila(e, ['h12', 'p12', 't12'], { x: 74, y: 62, paso: 32 });
    fila(e, ['h3', 'h4', 'h5', 'h6'], { x: 206, y: 62, paso: 32 });
    const reina = e.carta('d12', 112, 152, { ancho: 48, z: 14 });
    const siete = e.carta('h7', 200, 152, { ancho: 48, z: 15 });
    await e.espera(700);
    await e.arrastra(reina, 138, 62);
    await e.espera(250);
    await e.arrastra(siete, 286, 62);
    await e.sueltaDedo();
    e.rotulo(r(e, 'dentro'), 160, 118, { tono: 'bien' });
    await e.espera(1700);
  }

  async function rescate(e) {
    const [, , comodin] = fila(e, ['p5', 'p6', 'j2', 'p8'], { x: 160, y: 62, ancho: 52, paso: 46 });
    const siete = e.carta('p7', 120, 152, { ancho: 52, z: 14 });
    await e.espera(800);
    await e.late(comodin, 1);
    await e.mueve(comodin, 232, 152, { ms: 560, arco: 14, flecha: true });
    await e.arrastra(siete, 183, 62);
    await e.sueltaDedo();
    e.rotulo(r(e, 'tuyo'), 232, 104, { tono: 'oro' });
    await e.espera(1700);
  }

  async function final(e) {
    const filas = [['tu', '\u221210', 'bien'], ['rival', '+35', 'mal'], ['otra', '+72', 'mal']];
    const cartas = [[], ['h5', 'p13', 'd1'], ['j1', 't12', 'h9', 't3']];
    filas.forEach(([quien], i) => {
      e.rotulo(r(e, quien), 44, 42 + i * 58, { tono: i ? 'tinta' : 'oro' });
      if (cartas[i].length) fila(e, cartas[i], { x: 160, y: 42 + i * 58, ancho: 32, paso: 34 });
    });
    for (const [i, [, puntos, tono]] of filas.entries()) {
      await e.late(e.rotulo(puntos, 276, 42 + i * 58, { tono, escala: 1.35 }), 1);
      await e.espera(300);
    }
    await e.espera(1700);
  }

  const ejemplos = () => Guia.laminas([['h7', 'p7', 'p7b'], ['p12', 'p13', 'p1', 'j1'], ['h5', 'j1', 'j2', 'h8'], ['p13', 'p1', 'p2', 'p3']].map((ids, i) => ({
    escena: (e) => {
      fila(e, ids, { x: 80, y: 64, ancho: 54, paso: ids.length > 3 ? 30 : 38 });
      e.rotulo(r(e, i < 2 ? 'vale' : 'novale'), 80, 132, { tono: i < 2 ? 'bien' : 'mal' });
    },
    alt: t(`liga.${i}.escena`),
    pie: t(`liga.${i}`),
  })));
  const contratos = () => Guia.tabla({ titulo: t('contratos.titulo'), columnas: t('contratos.cols').split('|'), filas: [1, 2, 3, 4, 5, 6, 7].map((i) => t(`contratos.${i}`).split('|')) });
  const valores = () => Guia.cartas([{ carta: 'h7', valor: t('valor.numero'), pie: t('valor.numero.pie') }, { carta: 'd12', valor: 10, pie: t('valor.figura') }, { carta: 'p1', valor: 20, pie: t('valor.as') }, { carta: 'j1', valor: 50, pie: t('valor.comodin') }]);

  Guia.registrar('continental', {
    pasos: [
      { id: 'contrato', escena: contrato },
      { id: 'turno', escena: turno },
      { id: 'compra', escena: compra, si: (opciones) => opciones.buy !== 'none' },
      { id: 'baja', escena: baja },
      { id: 'coloca', escena: coloca },
      { id: 'rescate', escena: rescate, si: (opciones) => opciones.rescue },
      { id: 'final', escena: final },
    ],
    secciones: [{ id: 'objetivo' }, { id: 'preparacion', piezas: { contratos } }, { id: 'turno' }, { id: 'piezas', icono: 'mazo', piezas: { ejemplos } }, { id: 'especiales' }, { id: 'puntuacion', piezas: { valores } }, { id: 'final' }, { id: 'consejos' }],
    mesa: [
      { id: 'hands', inicial: 7, valores: [3, 5, 7] },
      { id: 'buy', inicial: 'penalty', valores: ['penalty', 'free', 'none'] },
      { id: 'rescue', inicial: true, valores: [true, false] },
    ],
  });
}
