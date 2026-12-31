{
  const [ROJO, AZUL, VERDE, NEGRO] = [0, 1, 2, 3];
  const COMODIN = 104;
  const id = (numero, color) => (numero ? color * 13 + numero - 1 : COMODIN);
  const r = (e, clave) => e.texto(`guia.numeros.r.${clave}`);
  const ficha = (e, numero, color, x, y, { u = 32, ...resto } = {}) => e.pon(e.el('span', { style: { display: 'block' } }, Fichas.dibujar(id(numero, color), u)), x, y, { ancho: u, alto: Math.round(u * 1.24), z: 5, ...resto });
  const fila = (e, lista, x, y, { u = 32, ...resto } = {}) => lista.map(([numero, color], i) => ficha(e, numero, color, x + i * (u + 2), y, { u, ...resto }));
  const seguidas = (desde, hasta, color) => Array.from({ length: hasta - desde + 1 }, (_nada, i) => [desde + i, color]);
  const bandeja = (e, x, y, ancho, alto = 50) => e.pon(e.el('span', { style: { display: 'block', 'border-radius': '11px', background: 'rgb(18 12 26/.4)', 'box-shadow': 'inset 0 1px 3px rgb(0 0 0/.5)' } }), x, y, { ancho, alto, z: 1 });
  const atril = (e) => e.pon(e.el('span', { style: { display: 'block', 'border-radius': '12px', background: 'linear-gradient(#9a673c,#6b4222)', 'box-shadow': 'inset 0 2px 0 rgb(255 255 255/.25),0 3px 6px rgb(0 0 0/.4)' } }), 160, 158, { ancho: 300, alto: 56, z: 1 });

  const llevar = (e, nodo, x, y, opciones) => {
    const sale = e.donde(nodo);
    if (e.fija) e.flecha([sale.x, sale.y - 24 * Math.sign(sale.y - y)], [x, y + 30 * Math.sign(sale.y - y)], { curva: 0.1 });
    return e.mueve(nodo, x, y, opciones);
  };

  const grupos = async (e) => {
    bandeja(e, 160, 56, 146);
    bandeja(e, 160, 134, 180);
    const iguales = fila(e, [[8, ROJO], [8, AZUL], [8, VERDE], [8, NEGRO]], 109, 56);
    const escalera = fila(e, seguidas(3, 7, AZUL), 92, 134);
    await e.espera(500);
    await Promise.all(iguales.map((nodo) => e.late(nodo, 1)));
    e.rotulo(r(e, 'grupo'), 160, 14, { tono: 'oro' });
    await Promise.all(escalera.map((nodo) => e.late(nodo, 1)));
    e.rotulo(r(e, 'escalera'), 160, 184, { tono: 'oro' });
    await e.espera(1700);
  };

  const abre = async (e) => {
    atril(e);
    bandeja(e, 160, 56, 116);
    fila(e, [[2, NEGRO], [6, VERDE]], 38, 158);
    const mias = fila(e, seguidas(9, 11, ROJO), 126, 158);
    ficha(e, 4, AZUL, 262, 158);
    await e.espera(600);
    for (const [i, nodo] of mias.entries()) await llevar(e, nodo, 126 + i * 34, 56, { ms: 380, arco: 12 });
    e.rotulo(r(e, 'treinta'), 160, 16, { tono: 'bien' });
    await e.espera(1800);
  };

  const anade = async (e) => {
    atril(e);
    bandeja(e, 142, 56, 180);
    fila(e, seguidas(4, 7, VERDE), 73, 56);
    fila(e, [[1, ROJO], [12, AZUL]], 60, 158);
    const mia = ficha(e, 8, VERDE, 200, 158);
    await e.espera(600);
    await (e.fija ? llevar(e, mia, 209, 56) : e.arrastra(mia, 209, 56));
    await e.sueltaDedo();
    e.luz(209, 56, { tam: 48, tono: 'bien', z: 2 });
    await e.espera(1700);
  };

  const reordena = async (e) => {
    atril(e);
    bandeja(e, 100, 48, 146);
    fila(e, seguidas(5, 7, AZUL), 49, 48);
    const presta = ficha(e, 8, AZUL, 151, 48);
    const mias = fila(e, [[8, ROJO], [8, NEGRO]], 126, 158);
    fila(e, [[2, VERDE]], 40, 158);
    await e.espera(700);
    bandeja(e, 236, 104, 112);
    await llevar(e, presta, 202, 104, { ms: 520, arco: 10 });
    await Promise.all(mias.map((nodo, i) => e.mueve(nodo, 236 + i * 34, 104, { ms: 480, arco: 12 })));
    e.rotulo(r(e, 'valen'), 100, 98, { tono: 'bien' });
    await e.espera(1900);
  };

  const comodin = async (e) => {
    atril(e);
    bandeja(e, 98, 48, 112);
    ficha(e, 3, ROJO, 64, 48);
    const libre = ficha(e, 0, 0, 98, 48);
    ficha(e, 5, ROJO, 132, 48);
    const cuatro = ficha(e, 4, ROJO, 90, 158);
    const mias = fila(e, [[11, NEGRO], [12, NEGRO]], 180, 158);
    await e.espera(700);
    bandeja(e, 236, 98, 112);
    await llevar(e, libre, 270, 98, { ms: 560, arco: 16 });
    await llevar(e, cuatro, 98, 48, { ms: 460, arco: 10 });
    await Promise.all(mias.map((nodo, i) => e.mueve(nodo, 202 + i * 34, 98, { ms: 460, arco: 8 })));
    e.rotulo(r(e, 'trece'), 236, 160, { tono: 'oro' });
    await e.espera(1900);
  };

  const roba = async (e) => {
    atril(e);
    fila(e, [[1, ROJO], [5, NEGRO], [9, VERDE], [13, AZUL]], 50, 158);
    const dorso = (x, y, z) => e.pon(e.el('span', { class: 'nu-dorso', style: { display: 'block' } }), x, y, { ancho: 32, alto: 40, z });
    for (let i = 0; i < 4; i += 1) dorso(160 + i * 3, 66 - i * 3, 3 + i);
    const nueva = dorso(172, 54, 9);
    e.rotulo(r(e, 'monton'), 166, 20, { tono: 'tinta' });
    await e.espera(700);
    await llevar(e, nueva, 194, 158, { ms: 560, arco: 18 });
    await e.voltea(nueva, () => {
      nueva.classList.remove('nu-dorso');
      nueva.append(Fichas.dibujar(id(9, ROJO), 32));
    });
    e.rotulo(r(e, 'pasa'), 250, 110, { tono: 'claro' });
    await e.espera(1700);
  };

  const cuenta = async (e) => {
    const manos = [[[6, AZUL], [3, ROJO]], [[0, 0], [10, NEGRO]]];
    e.rotulo(r(e, 'fuera'), 62, 84, { tono: 'oro' });
    manos.forEach((mano, i) => fila(e, mano, 152 + i * 92, 84));
    await e.espera(700);
    for (const [i, resta] of ['\u22129', '\u221240'].entries()) {
      e.rotulo(resta, 169 + i * 92, 136, { tono: 'mal' });
      await e.espera(450);
    }
    e.rotulo('+49', 62, 136, { tono: 'bien' });
    e.confeti(62, 110);
    await e.espera(1900);
  };

  const muestra = (numero, color) => () => Fichas.dibujar(id(numero, color), 30);

  Guia.registrar('numeros', {
    pasos: [{ id: 'grupos', escena: grupos }, { id: 'abre', escena: abre, si: (opciones) => opciones.opening !== 0 }, { id: 'anade', escena: anade }, { id: 'reordena', escena: reordena }, { id: 'comodin', escena: comodin }, { id: 'roba', escena: roba }, { id: 'cuenta', escena: cuenta }],
    secciones: [
      { id: 'objetivo' },
      { id: 'preparacion' },
      { id: 'turno' },
      { id: 'especiales' },
      { id: 'puntuacion', piezas: { fichas: () => Guia.cartas([[7, VERDE, '7'], [13, NEGRO, '13'], [0, 0, '30']].map(([numero, color, valor]) => ({ dibujo: muestra(numero, color)(), valor }))) } },
      { id: 'final' },
      { id: 'consejos' },
    ],
    mesa: [
      { id: 'opening', inicial: 30, valores: [0, 30, 50] },
      { id: 'rounds', inicial: 1, valores: [1, 3, 5] },
    ],
  });
}
