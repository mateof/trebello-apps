(() => {
  const r = (e, clave) => e.texto(`guia.gomoku.r.${clave}`);

  function pano(e, piedras = '') {
    const lado = 34;
    const en = (casilla) => ({ x: 24 + casilla[0] * lado, y: 15 + casilla[1] * lado });
    e.pon(e.el('span', { style: { background: 'linear-gradient(150deg,#f3c97e,#d99f50)' } }), 160, 100, { ancho: 320, alto: 200, z: 0 });
    const d = [...Array.from({ length: 9 }, (_nada, i) => `M${24 + i * lado} 0V200`), ...Array.from({ length: 6 }, (_nada, i) => `M0 ${15 + i * lado}H320`)].join('');
    e.pon(e.svg('svg', { width: 320, height: 200, viewBox: '0 0 320 200' }, e.svg('path', { d, stroke: '#5a3410', 'stroke-width': 1.8, fill: 'none' })), 160, 100, { ancho: 320, alto: 200, z: 1 });
    const pon = (color, casilla) => e.pon(e.el('span', { class: `gk-${color}`, style: { 'background-size': 'contain' } }), en(casilla).x, en(casilla).y, { ancho: 31, alto: 31, z: 5 });
    for (const [color, ...casilla] of piedras.split(' ').filter(Boolean)) pon(color, casilla);
    return {
      en,
      sitio: (casilla) => Object.values(en(casilla)),
      pon: (color, casilla) => e.surge(pon(color, casilla)),
      aros: (lista, tono) => lista.map((casilla) => e.aro(en(casilla).x, en(casilla).y, { tam: 24, tono, z: 6 })),
    };
  }

  const cinco = async (e) => {
    const t = pano(e, 'b14 b23 b32 b50 w22 w33 w44 w53');
    await e.espera(700);
    await t.pon('b', '41');
    t.aros(['14', '23', '32', '41', '50'], 'oro');
    e.rotulo(r(e, 'cinco'), 84, 32, { tono: 'oro' });
    e.confeti(160, 90);
    await e.espera(1700);
  };

  const pone = async (e) => {
    const t = pano(e, 'b42 w43');
    await e.espera(300);
    await e.toca(...t.sitio('52'));
    const [hueco] = t.aros(['52'], 'claro');
    await e.espera(400);
    await e.toca(...t.sitio('52'));
    await t.pon('b', '52');
    if (!e.fija) await e.quita(hueco);
    await e.sueltaDedo();
    await e.espera(300);
    await t.pon('w', '62');
    await e.espera(1300);
  };

  const tapa = async (e) => {
    const t = pano(e, 'w32 w42 w52 b43 b24');
    await e.espera(400);
    const puntas = t.aros(['22', '62'], 'mal');
    e.rotulo(r(e, 'abierto'), 160, 32, { tono: 'mal' });
    await e.espera(1200);
    if (!e.fija) await e.quita(puntas);
    await t.pon('b', '62');
    await e.espera(1500);
  };

  const doble = async (e) => {
    const t = pano(e, 'b22 b32 b43 b44 w23 w33 w51');
    await e.espera(600);
    await t.pon('b', '42');
    e.flecha(t.sitio('22'), t.sitio('52'), { curva: 0 });
    e.flecha(t.sitio('44'), t.sitio('41'), { curva: 0 });
    e.rotulo(r(e, 'doble'), 226, 168, { tono: 'oro' });
    await e.espera(1900);
  };

  const cambio = async (e) => {
    const t = pano(e);
    await e.espera(300);
    await t.pon('b', '42');
    e.rotulo(r(e, 'elige'), 160, 32);
    await e.espera(700);
    const botones = [['b', 110], ['w', 210]].map(([color, x]) => {
      e.pon(e.el('span', { style: { 'border-radius': '18px', background: 'rgb(24 15 28/.9)' } }), x, 150, { ancho: 64, alto: 58, z: 7 });
      return e.pon(e.el('span', { class: `gk-${color}`, style: { 'background-size': 'contain' } }), x, 150, { ancho: 40, alto: 40, z: 8 });
    });
    await e.toca(botones[0]);
    await e.late(botones[0], 1);
    await e.espera(1300);
  };

  Guia.registrar('gomoku', {
    pasos: [{ id: 'cinco', escena: cinco }, { id: 'pone', escena: pone }, { id: 'tapa', escena: tapa }, { id: 'doble', escena: doble }, { id: 'cambio', escena: cambio, si: ({ opening }) => opening !== 'free' }],
    secciones: [{ id: 'objetivo' }, { id: 'preparacion' }, { id: 'turno' }, { id: 'especiales' }, { id: 'final' }, { id: 'consejos' }],
    mesa: [{ id: 'starts', inicial: 'random', valores: ['random', 'seat0', 'seat1'] }, { id: 'size', inicial: 15, valores: [13, 15, 19] }, { id: 'opening', inicial: 'swap', valores: ['free', 'swap', 'swap2'] }, { id: 'exact', inicial: false, valores: [false, true] }],
  });
})();
