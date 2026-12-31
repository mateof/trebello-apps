{
  const { fila, mano, obliga, apaga } = Escenas52;
  const r = (e, clave) => e.texto(`guia.ocholoco.r.${clave}`);

  async function cambia(e) {
    e.carta('t10', 100, 84, { ancho: 60, giro: -5 });
    const ocho = e.carta('d8', e.fija ? 168 : 168, e.fija ? 84 : 190, { ancho: 60, giro: 5, z: 8 });
    if (!e.fija) await e.mueve(ocho, 168, 84, { ms: 420 });
    e.confeti(168, 84, 14);
    for (const [i, palo] of ['picas', 'treboles', 'diamantes', 'corazones'].entries()) {
      const fondo = e.pon(e.el('span', { style: { display: 'grid', 'place-items': 'center', background: '#fff', 'border-radius': '50%' } }, Baraja.simbolo(palo, 24)), 240 + (i % 2) * 44, 62 + Math.floor(i / 2) * 44, { ancho: 38, alto: 38, z: 9 });
      if (i === 3) await e.late(fondo, 3);
    }
    e.rotulo(r(e, 'corazones'), 160, 168, { tono: 'oro' });
    await e.espera(1500);
  }

  async function roba(e) {
    e.carta('h5', 208, 66, { ancho: 56, giro: 4 });
    for (let i = 0; i < 3; i += 1) e.carta(null, 110 - i * 2, 66 - i * 2, { ancho: 56, tapada: true });
    const mias = mano(e, ['p3', 't9', 'd12'], { x: 130, y: 162 });
    apaga(mias);
    await e.espera(800);
    const nueva = e.carta('h9', e.fija ? 236 : 110, e.fija ? 160 : 66, { ancho: 54, z: 12 });
    if (!e.fija) await e.mueve(nueva, 236, 160, { ms: 520, arco: 20 });
    e.rotulo(r(e, 'sirve'), 270, 112, { tono: 'bien' });
    await e.espera(1600);
  }

  async function especiales(e) {
    for (const [i, id] of ['p2', 'h11', 't1'].entries()) {
      const x = 62 + i * 98;
      const carta = e.carta(id, x, 78, { ancho: 60 });
      if (!e.fija) await e.surge(carta);
      e.rotulo(r(e, ['dos', 'jota', 'as'][i]), x, 152, { tono: i ? 'claro' : 'mal' });
      await e.espera(550);
    }
    await e.espera(1300);
  }

  async function ultima(e) {
    const mias = fila(e, ['h7', 't4'], { y: 146, ancho: 58, paso: 66 });
    e.carta('h12', 160, 48, { ancho: 48 });
    await e.espera(600);
    await e.surge(e.rotulo(r(e, 'ultima'), 266, 110, { tono: 'oro', escala: 1.25 }));
    await e.toca(266, 110);
    await e.sueltaDedo();
    await e.arrastra(mias[0], 168, 52, { giro: 5 });
    await e.sueltaDedo();
    await e.espera(1300);
  }

  async function gana(e) {
    const sola = e.carta('d5', 160, e.fija ? 80 : 160, { ancho: 60 });
    e.carta('d13', 150, 74, { ancho: 60, giro: -6, z: 2 });
    await e.espera(500);
    if (!e.fija) await e.mueve(sola, 164, 78, { ms: 460 });
    e.confeti(160, 80, 22);
    e.rotulo(r(e, 'fuera'), 160, 158, { tono: 'oro' });
    await e.espera(1500);
  }

  const valores = () => Guia.cartas([{ carta: 'p8', valor: 50 }, { carta: 'h2', valor: 20 }, { carta: 'd11', valor: 20 }, { carta: 't1', valor: 20 }, { carta: 'p13', valor: 10 }, { carta: 'h7', valor: 7 }]);

  Guia.registrar('ocholoco', {
    pasos: [
      { id: 'casa', escena: obliga('h5', ['h12', 'p5', 't9', 'd3', 'h2'], ['h12', 'p5', 'h2'], 'p5', 'guia.ocholoco.r.casa') },
      { id: 'cambia', escena: cambia },
      { id: 'roba', escena: roba },
      { id: 'especiales', escena: especiales, si: ({ two, jack, ace }) => two && jack && ace },
      { id: 'ultima', escena: ultima, si: ({ call }) => call },
      { id: 'gana', escena: gana },
    ],
    secciones: [{ id: 'objetivo' }, { id: 'preparacion' }, { id: 'turno' }, { id: 'especiales' }, { id: 'puntuacion', piezas: { valores } }, { id: 'final' }, { id: 'consejos' }],
    mesa: [
      { id: 'target', inicial: 0, valores: [0, 100, 200] },
      ...['two', 'jack', 'ace'].map((id) => ({ id, inicial: true, valores: [true, false] })),
      { id: 'draw', inicial: 'one', valores: ['one', 'until'] },
      { id: 'call', inicial: true, valores: [true, false] },
    ],
  });
}
