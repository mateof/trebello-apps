{
  const [ROJO, AZUL, VERDE] = [0, 1, 2];
  const U = 38;
  const r = (e, clave) => e.texto(`guia.chinas.r.${clave}`);
  const bola = (e, i, [x, y], { u = 34, ...resto } = {}) => e.pon(e.el('span', { style: { display: 'block' } }, Estrella.dibujar(i)), x, y, { ancho: u, alto: u, z: 6, ...resto });

  function campo(e, columnas, filas) {
    const ancho = (columnas + 0.5) * U + 8;
    const alto = filas * U * 0.866 + 14;
    e.pon(e.el('span', { style: { display: 'block', 'border-radius': '20px', background: '#efd2a0', 'box-shadow': 'inset 0 0 0 2.5px #c08c50,0 5px 0 #5b3417' } }), 160, 100, { ancho, alto, z: 1 });
    const sitio = (c, f) => [160 + (c - (columnas - 1) / 2 + (f % 2 ? 0.25 : -0.25)) * U, 100 + (f - (filas - 1) / 2) * U * 0.866];
    for (let f = 0; f < filas; f += 1) for (let c = 0; c < columnas; c += 1) hoyo(e, sitio(c, f));
    return sitio;
  }

  const hoyo = (e, [x, y], color = 'radial-gradient(circle at 42% 30%,#3d2210,#8a5a30)', tam = 15) => e.pon(e.el('span', { style: { display: 'block', 'border-radius': '50%', background: color, 'box-shadow': '0 1px 0 #fffae2' } }), x, y, { ancho: tam, alto: tam, z: 2 });

  function senala(e, [x1, y1], [x2, y2]) {
    const largo = Math.hypot(x2 - x1, y2 - y1);
    const corta = Math.min(16, largo * 0.4) / largo;
    e.flecha([x1, y1], [x2 - (x2 - x1) * corta, y2 - (y2 - y1) * corta], { curva: 0.3, tono: 'oro' });
  }

  async function brinca(e, nodo, sitios) {
    let desde = e.donde(nodo);
    for (const [x, y] of sitios) {
      if (e.fija) senala(e, [desde.x, desde.y], [x, y]);
      await e.mueve(nodo, x, y, { ms: 380, arco: 20 });
      desde = { x, y };
      await e.espera(90);
    }
  }

  const cruza = async (e) => {
    const paso = 12.4;
    const punto = ([q, s]) => [160 + (q + s / 2) * paso, 100 + s * 0.866 * paso];
    const [mia, meta] = [Estrella.zone(0, 10), Estrella.zone(3, 10)];
    const contrarias = new Set([...mia, ...meta]);
    Estrella.CELLS.forEach((celda, i) => hoyo(e, punto(celda), contrarias.has(i) ? Estrella.tintes[ROJO] : '#8a5a30', 5.5));
    const fichas = mia.map((i) => bola(e, ROJO, punto(Estrella.CELLS[i]), { u: 12.5 }));
    e.rotulo(r(e, 'sales'), 236, 176, { tono: 'claro' });
    e.rotulo(r(e, 'meta'), 236, 24, { tono: 'oro' });
    await e.espera(700);
    await Promise.all(fichas.map((nodo, k) => e.espera(k * 90).then(() => e.mueve(nodo, ...punto(Estrella.CELLS[meta[k]]), { ms: 900, arco: 14 }))));
    e.confeti(160, 30);
    await e.espera(1600);
  };

  const camina = async (e) => {
    const sitio = campo(e, 5, 4);
    const mia = bola(e, ROJO, sitio(2, 2));
    for (const [c, f] of [[1, 2], [3, 2], [1, 1], [2, 1], [1, 3], [2, 3]]) e.punto(...sitio(c, f));
    await e.espera(900);
    await brinca(e, mia, [sitio(2, 1)]);
    await e.espera(1500);
  };

  const salta = async (e) => {
    const sitio = campo(e, 5, 4);
    bola(e, AZUL, sitio(2, 2));
    const mia = bola(e, ROJO, sitio(1, 3));
    e.aro(...sitio(2, 2));
    await e.espera(900);
    await brinca(e, mia, [sitio(2, 1)]);
    e.rotulo(r(e, 'sigue'), 160, 22, { tono: 'claro' });
    await e.espera(1700);
  };

  const encadena = async (e) => {
    const sitio = campo(e, 7, 5);
    bola(e, ROJO, sitio(1, 3));
    bola(e, AZUL, sitio(3, 2));
    bola(e, VERDE, sitio(4, 1));
    const mia = bola(e, ROJO, sitio(1, 4));
    await e.espera(700);
    await brinca(e, mia, [sitio(2, 2), sitio(4, 2), sitio(5, 0)]);
    e.rotulo(r(e, 'tres'), 92, 24, { tono: 'oro' });
    await e.espera(1600);
  };

  const respeta = async (e) => {
    const sitio = campo(e, 7, 4);
    for (const [c, f] of [[4, 0], [5, 0], [6, 0], [4, 1], [5, 1], [5, 2]]) e.luz(...sitio(c, f), { tam: 34, tono: 'mal', z: 2 });
    bola(e, VERDE, sitio(4, 1));
    bola(e, AZUL, sitio(3, 2));
    const mia = bola(e, ROJO, sitio(2, 3));
    e.rotulo(r(e, 'ajena'), 232, 16, { tono: 'mal' });
    await e.espera(800);
    await brinca(e, mia, [sitio(3, 1)]);
    e.rotulo(r(e, 'para'), 84, 182, { tono: 'bien' });
    await e.espera(1700);
  };

  const cambia = async (e) => {
    const sitio = campo(e, 5, 4);
    for (const [c, f] of [[2, 0], [1, 1], [2, 1]]) e.luz(...sitio(c, f), { tam: 34, tono: 'oro', z: 2 });
    bola(e, ROJO, sitio(2, 0));
    bola(e, ROJO, sitio(2, 1));
    const ajena = bola(e, AZUL, sitio(1, 1));
    const mia = bola(e, ROJO, sitio(1, 2));
    e.rotulo(r(e, 'meta'), 250, 22, { tono: 'oro' });
    await e.espera(900);
    const [a, b] = [sitio(1, 1), sitio(1, 2)];
    if (e.fija) senala(e, b, a);
    await Promise.all([e.mueve(mia, ...a, { ms: 620, arco: 22 }), e.mueve(ajena, ...b, { ms: 620, arco: -22 })]);
    e.rotulo(r(e, 'cambio'), 160, 182, { tono: 'bien' });
    await e.espera(1700);
  };

  const llega = async (e) => {
    [AZUL, ROJO, VERDE].forEach((i, puesto) => {
      const [x, alto] = [[160, 78], [82, 54], [238, 38]][puesto];
      e.pon(e.el('span', { style: { display: 'grid', 'place-items': 'center', 'border-radius': '10px 10px 4px 4px', background: puesto ? '#efd2a0' : '#ffd668', color: '#3b2110', font: '800 24px/1 var(--display)' } }, String(puesto + 1)), x, 184 - alto / 2, { ancho: 68, alto, z: 2 });
      bola(e, i, [x, 158 - alto], { u: 46 });
    });
    e.rotulo(r(e, 'orden'), 160, 18, { tono: 'claro' });
    await e.espera(600);
    e.confeti(160, 60);
    await e.espera(2600);
  };

  Guia.registrar('chinas', {
    pasos: [{ id: 'cruza', escena: cruza }, { id: 'camina', escena: camina }, { id: 'salta', escena: salta }, { id: 'encadena', escena: encadena }, { id: 'respeta', escena: respeta }, { id: 'cambia', escena: cambia }, { id: 'llega', escena: llega, si: (opciones, sillas) => sillas > 2 && opciones.race !== 'first' }],
    secciones: [{ id: 'objetivo' }, { id: 'preparacion' }, { id: 'turno' }, { id: 'especiales' }, { id: 'final' }, { id: 'consejos' }],
    mesa: [
      { id: 'pieces', inicial: 10, valores: [10, 15], si: (_opciones, sillas) => sillas === 2 },
      { id: 'race', inicial: 'all', valores: ['all', 'first'], si: (_opciones, sillas) => sillas > 2 },
      { id: 'starts', inicial: 'random', valores: ['random', 'seat0', 'seat1'], si: (_opciones, sillas) => sillas === 2 },
    ],
    asientos: [2, 3, 4, 6],
  });
}
