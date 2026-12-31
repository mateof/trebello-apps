{
  const t = (clave) => Nucleo.texto(`guia.gin.${clave}`);
  const r = (e, clave) => e.texto(`guia.gin.r.${clave}`);
  const fila = (e, ids, { x = 160, y = 100, ancho = 46, paso = 30, z = 5 } = {}) => ids.map((id, i) => e.carta(id, x + (i - (ids.length - 1) / 2) * paso, y, { ancho, z: z + i }));

  async function liga(e) {
    const ids = ['h8', 'd8', 't8', 'p4', 'p5', 'p6', 'p7', 'h2', 'd1', 't3'];
    const sitios = [26, 52, 78, 118, 144, 170, 196, 236, 262, 288];
    const orden = [3, 7, 0, 5, 9, 1, 6, 8, 2, 4];
    const cartas = ids.map((id, i) => e.carta(id, sitios[i], 92, { ancho: 46, z: 5 + i }));
    if (!e.fija) orden.forEach((cual, i) => e.pon(cartas[cual], 26 + i * 29, 92, { z: 5 + i }));
    await e.espera(1000);
    cartas.forEach((carta, i) => (carta.style.zIndex = 5 + i));
    await Promise.all(cartas.map((carta, i) => e.pasa(carta, { x: sitios[i], y: 92 }, { ms: 750, arco: i % 2 ? 24 : -20 })));
    e.rotulo(r(e, 'trio'), 52, 152, { tono: 'oro' });
    await e.espera(300);
    e.rotulo(r(e, 'escalera'), 157, 152, { tono: 'oro' });
    await e.espera(300);
    e.rotulo(r(e, 'seis'), 262, 152, { tono: 'mal' });
    await e.espera(1600);
  }

  async function turno(e) {
    [0, 1, 2].forEach((i) => e.carta(null, 116 - i * 2, 54 - i * 2, { ancho: 48, tapada: true, z: 2 + i }));
    e.carta('t12', 186, 54, { ancho: 48, z: 2 });
    const cogida = e.carta('d8', 186, 54, { ancho: 48, z: 3 });
    const mias = ['h8', 't8', 'p4', 'p5', 'p6', 'h13'].map((id, i) => e.carta(id, 38 + (i + (i > 1 ? 1 : 0)) * 40, 154, { ancho: 48, z: 5 + i * 2 }));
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

  async function cierra(e) {
    fila(e, ['h8', 'd8', 't8'], { x: 56, y: 56, paso: 28 });
    fila(e, ['p4', 'p5', 'p6', 'p7'], { x: 166, y: 56, paso: 26 });
    fila(e, ['h2', 'd1', 't3'], { x: 272, y: 56, paso: 24 });
    const ultima = e.carta('h13', 84, 154, { ancho: 48 });
    e.pon(e.el('span', { style: { border: '2.5px dashed rgb(255 214 104/.8)', 'border-radius': '9px' } }), 170, 154, { ancho: 52, alto: 78, z: 2 });
    await e.espera(700);
    await e.arrastra(ultima, 170, 154);
    await e.sueltaDedo();
    e.quita(ultima);
    e.carta(null, 170, 154, { ancho: 48, tapada: true, z: 6 });
    await e.late(e.rotulo(r(e, 'seis'), 272, 112, { tono: 'bien' }), 2);
    e.rotulo(r(e, 'cierro'), 252, 154, { tono: 'oro', escala: 1.2 });
    await e.espera(1600);
  }

  async function coloca(e) {
    fila(e, ['h8', 'd8', 't8'], { x: 70, y: 56, paso: 32 });
    fila(e, ['p4', 'p5', 'p6', 'p7'], { x: 220, y: 56, paso: 32 });
    const [ocho, tres, rey] = [['p8', 90], ['p3', 150], ['d13', 210]].map(([id, x]) => e.carta(id, x, 152, { ancho: 48, z: 14 }));
    e.rotulo(r(e, 'suyos'), 160, 106, { tono: 'tinta' });
    await e.espera(700);
    await e.arrastra(ocho, 298, 56);
    await e.espera(250);
    await e.arrastra(tres, 142, 56);
    await e.sueltaDedo();
    void e.late(rey, 1).catch(() => {});
    e.rotulo('10', 264, 152, { tono: 'mal', escala: 1.3 });
    await e.espera(1700);
  }

  async function gin(e) {
    const cartas = [...fila(e, ['h8', 'd8', 't8'], { x: 56, y: 116, paso: 28 }), ...fila(e, ['p4', 'p5', 'p6', 'p7'], { x: 160, y: 116, paso: 26 }), ...fila(e, ['d11', 'd12', 'd13'], { x: 264, y: 116, paso: 28 })];
    for (const carta of cartas) {
      await e.surge(carta);
      await e.espera(50);
    }
    e.confeti(160, 80, 22);
    await e.late(e.rotulo(r(e, 'gin'), 160, 38, { tono: 'oro', escala: 1.6 }), 3);
    await e.espera(1600);
  }

  async function fallido(e) {
    const lado = (x, quien, puntos, tono) => {
      e.rotulo(r(e, quien), x, 34, { tono: 'tinta' });
      return e.rotulo(String(puntos), x, 128, { tono, escala: 1.7 });
    };
    fila(e, ['h2', 'd1', 't3'], { x: 82, y: 82, paso: 30 });
    e.carta('p4', 238, 82, { ancho: 46 });
    const suma = lado(82, 'cierra', 6, 'mal');
    const menos = lado(238, 'rival', 4, 'bien');
    await e.late(suma, 1);
    await e.late(menos, 2);
    e.rotulo(r(e, 'premio'), 238, 172, { tono: 'oro' });
    await e.espera(1800);
  }

  const ejemplos = () => Guia.laminas([['h8', 'd8', 't8'], ['p4', 'p5', 'p6'], ['d12', 'd13', 'd1'], ['h3', 'd4', 'h5']].map((ids, i) => ({
    escena: (e) => {
      fila(e, ids, { x: 80, y: 64, ancho: 58, paso: 38 });
      e.rotulo(r(e, i < 2 ? 'vale' : 'novale'), 80, 132, { tono: i < 2 ? 'bien' : 'mal' });
    },
    alt: t(`liga.${i}.escena`),
    pie: t(`liga.${i}`),
  })));
  const tanteo = () => Guia.tabla({ columnas: t('tanteo.cols').split('|'), filas: [1, 2, 3, 4, 5].map((i) => t(`tanteo.${i}`).split('|')) });

  Guia.registrar('gin', {
    pasos: [{ id: 'liga', escena: liga }, { id: 'turno', escena: turno }, { id: 'cierra', escena: cierra }, { id: 'coloca', escena: coloca }, { id: 'gin', escena: gin }, { id: 'fallido', escena: fallido }],
    secciones: [{ id: 'objetivo' }, { id: 'preparacion' }, { id: 'turno' }, { id: 'piezas', icono: 'mazo', piezas: { ejemplos } }, { id: 'especiales' }, { id: 'puntuacion', piezas: { tanteo } }, { id: 'final' }, { id: 'consejos' }],
    mesa: [
      { id: 'target', inicial: 100, valores: [50, 100, 200] },
      { id: 'oklahoma', inicial: 'none', valores: ['none', 'card', 'spades'] },
      { id: 'bonus', inicial: 'modern', valores: ['modern', 'classic'] },
    ],
  });
}
