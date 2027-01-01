{
  const r = (e, clave) => e.texto(`guia.una.r.${clave}`);

  function naipe(e, id, x, y, { ancho = 50, giro = 0, z = 3 } = {}) {
    return e.pon(id ? CartasUna.carta(id, { clave: false }) : CartasUna.dorso(), x, y, { ancho, alto: ancho * 1.54, giro, z });
  }

  const fila = (e, ids, y, { x = 160, paso = 48, ancho = 46 } = {}) => ids.map((id, i) => naipe(e, id, x + (i - (ids.length - 1) / 2) * paso, y, { ancho, z: 4 + i }));
  const apagar = (nodos) => nodos.forEach((nodo) => (nodo.style.filter = 'brightness(.62) saturate(.7)'));

  async function casa(e) {
    naipe(e, 'r7a', 160, 52, { ancho: 54, giro: -4 });
    const mias = fila(e, ['r2a', 'rsa', 'y4a', 'g9a', 'b7a'], 150);
    await e.espera(700);
    apagar([mias[2], mias[3]]);
    await e.espera(900);
    await e.arrastra(mias[4], 172, 54, { giro: 6 });
    await e.sueltaDedo();
    e.rotulo(r(e, 'casa'), 252, 54, { tono: 'bien' });
    await e.espera(1500);
  }

  async function especiales(e) {
    for (const [i, [id, clave]] of [['rsa', 'salta'], ['gva', 'cambio'], ['yda', 'masdos'], ['w1', 'comodin']].entries()) {
      const x = 46 + i * 76;
      const carta = naipe(e, id, x, 82, { ancho: 60 });
      if (!e.fija) await e.surge(carta);
      e.rotulo(r(e, clave), x, 158, { tono: i === 2 ? 'mal' : 'claro' });
      await e.espera(500);
    }
    await e.espera(1400);
  }

  async function roba(e) {
    naipe(e, 'r7a', 208, 60, { ancho: 52, giro: 4 });
    for (let i = 0; i < 3; i += 1) naipe(e, null, 110 - i * 2, 60 - i * 2, { ancho: 52 });
    apagar(fila(e, ['y4a', 'g9a', 'bsa'], 152, { x: 124, ancho: 48 }));
    await e.espera(800);
    const nueva = naipe(e, 'r3a', e.fija ? 236 : 110, e.fija ? 152 : 60, { ancho: 48, z: 12 });
    if (!e.fija) await e.mueve(nueva, 236, 152, { ms: 520, arco: 20 });
    e.rotulo(r(e, 'sirve'), 276, 104, { tono: 'bien' });
    await e.espera(1600);
  }

  async function acumula(e) {
    naipe(e, 'rda', 132, 92, { ancho: 72, giro: -7 });
    await e.espera(700);
    const otra = naipe(e, 'yda', e.fija ? 176 : 250, e.fija ? 94 : 190, { ancho: 72, giro: 7, z: 8 });
    if (!e.fija) await e.mueve(otra, 176, 94, { ms: 440 });
    await e.surge(e.rotulo(r(e, 'cuenta'), 250, 52, { tono: 'mal', escala: 1.5 }));
    await e.espera(1600);
  }

  async function desafio(e) {
    naipe(e, 'b5a', 86, 84, { ancho: 62, giro: -6 });
    naipe(e, 'f1', 118, 86, { ancho: 62, giro: 6, z: 6 });
    await e.espera(900);
    await e.surge(e.rotulo(r(e, 'desafio'), 224, 46, { tono: 'oro' }));
    for (let i = 0; i < 4; i += 1) {
      const robada = naipe(e, null, e.fija ? 194 + i * 24 : 118, e.fija ? 120 : 86, { ancho: 46, z: 8 + i });
      if (!e.fija) await e.mueve(robada, 194 + i * 24, 120, { ms: 260, arco: 14 });
    }
    await e.espera(1500);
  }

  async function una(e) {
    naipe(e, 'g6a', 160, 48, { ancho: 46 });
    const mias = fila(e, ['g2a', 'b8a'], 146, { ancho: 54, paso: 62 });
    await e.espera(600);
    await e.surge(e.rotulo(r(e, 'una'), 266, 106, { tono: 'oro', escala: 1.25 }));
    await e.toca(266, 106);
    await e.sueltaDedo();
    await e.arrastra(mias[0], 168, 52, { giro: 5 });
    await e.sueltaDedo();
    await e.espera(1300);
  }

  async function manos(e) {
    naipe(e, 'r7a', 160, 92, { ancho: 56 });
    const mias = fila(e, ['y1a', 'g4a', 'bva', 'r9a'], 168, { paso: 24, ancho: 40 });
    const suyas = fila(e, [null, null], 24, { paso: 24, ancho: 40 });
    await e.espera(900);
    await Promise.all([...mias.map((carta, i) => e.mueve(carta, 124 + i * 24, e.fija ? 168 : 24, { ms: 620 })), ...suyas.map((carta, i) => e.mueve(carta, 148 + i * 24, e.fija ? 24 : 168, { ms: 620 }))]);
    if (e.fija) for (const x of [66, 254]) e.flecha([x, x < 160 ? 160 : 34], [x, x < 160 ? 34 : 160], { tono: 'oro' });
    await e.espera(1600);
  }

  const valores = () => Guia.cartas([['w1', 50], ['f1', 50], ['rsa', 20], ['gva', 20], ['yda', 20], ['b7a', 7]].map(([id, valor]) => ({ dibujo: CartasUna.carta(id, { clave: false }), valor })));
  const sinActualizar = () => Boolean(globalThis.trebello) && !globalThis.trebello.sdk?.has?.('rooms.outOfTurn');
  const aviso = () => (sinActualizar() ? Nucleo.el('p', { class: 'mz-aviso' }, Nucleo.icono('ojo', { tam: 16 }), Nucleo.texto('una.call.sin')) : null);
  const siNo = (id, inicial) => ({ id, inicial, valores: [true, false] });

  Guia.registrar('una', {
    pasos: [
      { id: 'casa', escena: casa },
      { id: 'especiales', escena: especiales },
      { id: 'roba', escena: roba },
      { id: 'acumula', escena: acumula, si: ({ stack }) => stack },
      { id: 'desafio', escena: desafio, si: ({ wild }) => wild },
      { id: 'una', escena: una, si: ({ call }) => call !== 'off' },
      { id: 'manos', escena: manos, si: ({ hands }) => hands },
    ],
    secciones: [{ id: 'objetivo' }, { id: 'preparacion' }, { id: 'turno' }, { id: 'especiales' }, { id: 'carreras', piezas: { aviso } }, { id: 'puntuacion', piezas: { valores } }, { id: 'final' }, { id: 'consejos' }, { id: 'cartas', icono: 'mazo', piezas: { selector: () => CartasUna.selector() } }],
    mesa: [
      { id: 'mode', inicial: 'classic', valores: ['classic', 'house', 'custom'] },
      { id: 'draw', inicial: 'one', valores: ['one', 'until'] },
      siNo('stack', false),
      siNo('wild', true),
      { id: 'call', inicial: 'auto', valores: sinActualizar() ? ['auto', 'off'] : ['auto', 'catch', 'off'] },
      { ...siNo('jump', false), si: () => !sinActualizar() },
      siNo('hands', false),
      siNo('same', false),
      siNo('end', true),
      { id: 'cards', inicial: 7, valores: [5, 7, 10] },
      { id: 'final', inicial: 'one', valores: ['one', 200, 500, 'last'] },
    ],
  });
}
