{
  const PASO = 34;
  const r = (e, clave) => e.texto(`guia.go.r.${clave}`);

  function mesa(e, columnas, filas, { esquina = false } = {}) {
    const x0 = 160 - ((columnas - 1) * PASO) / 2;
    const y0 = 100 - ((filas - 1) * PASO) / 2;
    const ancho = columnas * PASO + 6;
    const alto = filas * PASO + 6;
    e.pon(e.el('span', { style: { display: 'block', 'border-radius': '12px', background: 'linear-gradient(155deg,#f0cf8f,#d3a058)', 'box-shadow': '0 4px 0 #8a5a22,inset 0 0 0 1px rgb(90 50 10/.4)' } }), 160, 100, { ancho, alto, z: 1 });
    const linea = (x, y, largo, grueso) => e.pon(e.el('span', { style: { display: 'block', background: '#53310e' } }), x, y, { ancho: largo, alto: grueso, z: 2 });
    const sangra = esquina ? 0 : 1;
    for (let f = 0; f < filas; f += 1) linea(160 + (esquina ? PASO / 4 : 0), y0 + f * PASO, (columnas - 1 + sangra) * PASO + (esquina ? PASO / 2 : 0), esquina && !f ? 3 : 1.4);
    for (let c = 0; c < columnas; c += 1) linea(x0 + c * PASO, 100 + (esquina ? PASO / 4 : 0), esquina && !c ? 3 : 1.4, (filas - 1 + sangra) * PASO + (esquina ? PASO / 2 : 0));
    return (c, f) => [x0 + c * PASO, y0 + f * PASO];
  }

  const piedra = (e, negra, [x, y], resto = {}) => e.pon(e.el('span', { style: { display: 'block' } }, Goban.dibujar(negra)), x, y, { ancho: 33, alto: 33, z: 6, ...resto });
  const varias = (e, negra, sitio, lista) => lista.map(([c, f]) => piedra(e, negra, sitio(c, f)));
  const zona = (e, negra, [x, y]) => e.pon(e.el('span', { style: { display: 'block', 'border-radius': '3px', background: negra ? '#17131f' : '#fffdf6', 'box-shadow': '0 0 0 1.5px rgb(60 30 0/.6)' } }), x, y, { ancho: 12, alto: 12, z: 4 });

  async function cae(e, negra, [x, y]) {
    if (e.fija) return piedra(e, negra, [x, y]);
    const nodo = piedra(e, negra, [x, y - 46], { alfa: 0.4 });
    await e.mueve(nodo, x, y, { ms: 260, alfa: 1 });
    return nodo;
  }

  const rodea = async (e) => {
    const sitio = mesa(e, 7, 5, { esquina: true });
    varias(e, true, sitio, [[3, 0], [3, 1], [2, 2], [1, 3]]);
    varias(e, false, sitio, [[4, 0], [4, 1], [3, 2], [2, 3], [5, 3]]);
    await e.espera(600);
    await cae(e, true, sitio(0, 3));
    for (const [c, f] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2]]) {
      zona(e, true, sitio(c, f));
      await e.espera(90);
    }
    e.rotulo(r(e, 'ocho'), 232, 178, { tono: 'oro' });
    await e.espera(1700);
  };

  const pone = async (e) => {
    const sitio = mesa(e, 7, 5);
    for (const [i, [c, f]] of [[2, 1], [4, 3], [4, 1], [2, 3]].entries()) {
      await cae(e, i % 2 === 0, sitio(c, f));
      await e.espera(480);
    }
    e.rotulo(r(e, 'cruce'), 160, 16, { tono: 'claro' });
    await e.espera(1500);
  };

  const captura = async (e) => {
    const sitio = mesa(e, 7, 5);
    varias(e, true, sitio, [[3, 1], [2, 2], [3, 3]]);
    const presa = piedra(e, false, sitio(3, 2));
    e.aro(...sitio(3, 2), { tono: 'mal' });
    e.punto(...sitio(4, 2));
    e.rotulo(r(e, 'ultima'), 254, 52, { tono: 'mal' });
    await e.espera(1100);
    await cae(e, true, sitio(4, 2));
    if (e.fija) return;
    await e.tiembla(presa);
    await e.mueve(presa, 290, 180, { ms: 520, arco: 30 });
    await e.espera(1600);
  };

  const cadena = async (e) => {
    const sitio = mesa(e, 7, 5);
    varias(e, true, sitio, [[2, 2], [3, 2]]);
    varias(e, false, sitio, [[1, 2], [2, 1]]);
    await e.espera(700);
    await cae(e, true, sitio(4, 2));
    for (const [c, f] of [[3, 1], [4, 1], [5, 2], [4, 3], [3, 3], [2, 3]]) {
      e.punto(...sitio(c, f));
      await e.espera(160);
    }
    e.rotulo(r(e, 'seis'), 160, 178, { tono: 'bien' });
    await e.espera(1600);
  };

  const ojos = async (e) => {
    const sitio = mesa(e, 7, 5, { esquina: true });
    varias(e, true, sitio, [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 0]]);
    varias(e, false, sitio, [[4, 0], [4, 1], [0, 2], [1, 2], [2, 2], [3, 2]]);
    await e.espera(700);
    for (const [c, f] of [[0, 0], [2, 0]]) {
      e.aro(...sitio(c, f), { tono: 'bien' });
      await e.espera(500);
    }
    e.rotulo(r(e, 'viva'), 214, 176, { tono: 'bien' });
    await e.espera(1900);
  };

  const repite = async (e) => {
    const sitio = mesa(e, 7, 5);
    varias(e, true, sitio, [[2, 1], [1, 2], [2, 3]]);
    varias(e, false, sitio, [[3, 1], [4, 2], [3, 3]]);
    const presa = piedra(e, false, sitio(2, 2), { alfa: e.fija ? 0.3 : 1 });
    await e.espera(800);
    await cae(e, true, sitio(3, 2));
    if (!e.fija) await e.mueve(presa, 30, 184, { ms: 480, arco: 24 });
    e.luz(...sitio(2, 2), { tam: 30, tono: 'mal' });
    e.rotulo(r(e, 'ahora'), 92, 178, { tono: 'mal' });
    await e.espera(2000);
  };

  const cuenta = async (e) => {
    const columnas = [[true, 104, '44', '44'], [false, 216, '37 + 7', '44']];
    if (!e.fija) for (const [negra, x] of columnas) {
      const globo = e.rotulo(r(e, 'paso'), x, 34, { tono: 'claro' });
      await e.espera(520);
      e.quita(globo);
    }
    for (const [negra, x, suma] of columnas) {
      piedra(e, negra, [x, 76], { ancho: 62, alto: 62 });
      e.rotulo(suma, x, 132, { tono: negra ? 'tinta' : 'claro' });
      await e.espera(520);
    }
    e.rotulo(r(e, 'empate'), 160, 174, { tono: 'oro' });
    await e.espera(1800);
  };

  Guia.registrar('go', {
    pasos: [{ id: 'pone', escena: pone }, { id: 'rodea', escena: rodea }, { id: 'captura', escena: captura }, { id: 'cadena', escena: cadena }, { id: 'ojos', escena: ojos }, { id: 'repite', escena: repite }, { id: 'cuenta', escena: cuenta }],
    secciones: [{ id: 'objetivo' }, { id: 'preparacion' }, { id: 'turno' }, { id: 'especiales' }, { id: 'puntuacion' }, { id: 'final' }, { id: 'consejos' }],
    mesa: [
      { id: 'size', inicial: 9, valores: [9, 13] },
      { id: 'handicap', inicial: 0, valores: [0, 2, 3, 4, 5] },
      { id: 'komi', inicial: 7, valores: [0, 5, 6, 7], si: (opciones) => !opciones.handicap },
      { id: 'starts', inicial: 'random', valores: ['random', 'seat0', 'seat1'] },
    ],
  });
}
