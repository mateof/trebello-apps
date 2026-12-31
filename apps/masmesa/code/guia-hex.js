(() => {
  const r = (e, clave) => e.texto(`guia.hex.r.${clave}`);
  const ANCHA = 40;
  const ALTA = ANCHA * 0.866;
  const RADIO = ANCHA / Math.sqrt(3);
  const LADO = 5;

  function pano(e, fichas = '') {
    const en = (casilla) => ({ x: 40 + Number(casilla[1]) * ANCHA + (Number(casilla[0]) * ANCHA) / 2, y: 31 + Number(casilla[0]) * ALTA });
    const punta = (casilla, i, holgura = 1) => `${(en(casilla).x + Math.sin((i * Math.PI) / 3) * RADIO * holgura).toFixed(1)} ${(en(casilla).y - Math.cos((i * Math.PI) / 3) * RADIO * holgura).toFixed(1)}`;
    const orilla = (hacer, puntas) => `M${Array.from({ length: LADO }, (_nada, i) => puntas.map((p) => punta(hacer(i), p, 1.22)).join('L')).join('L')}`;
    const bordes = [['#e33d2c', (i) => `0${i}`, [5, 0, 1]], ['#e33d2c', (i) => `4${i}`, [4, 3, 2]], ['#2c74d6', (i) => `${i}0`, [5, 4]], ['#2c74d6', (i) => `${i}4`, [1, 2]]];
    const celdas = Array.from({ length: LADO * LADO }, (_nada, i) => `M${[0, 1, 2, 3, 4, 5].map((p) => punta(`${Math.floor(i / LADO)}${i % LADO}`, p)).join('L')}Z`).join('');
    const trazo = (d, stroke, grosor, fill = 'none') => e.svg('path', { d, stroke, fill, 'stroke-width': grosor, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
    e.pon(e.svg('svg', { width: 320, height: 200, viewBox: '0 0 320 200' }, bordes.map(([tono, hacer, puntas]) => trazo(orilla(hacer, puntas), tono, 9)), trazo(celdas, '#7b6446', 2, '#fff4dc')), 160, 100, { ancho: 320, alto: 200, z: 1 });
    const poner = (color, casilla) => e.pon(e.el('span', { class: `hx-${color}`, style: { 'background-size': 'contain' } }), en(casilla).x, en(casilla).y, { ancho: 43, alto: 43, z: 5 });
    for (const [color, ...casilla] of fichas.split(' ').filter(Boolean)) poner(color, casilla);
    return {
      en,
      sitio: (casilla) => Object.values(en(casilla)),
      pon: (color, casilla) => e.surge(poner(color, casilla)),
      une: (lista) => lista.slice(1).forEach((casilla, i) => e.pon(e.el('span', { style: { 'border-radius': '9px', background: '#fff6cf', 'box-shadow': '0 0 0 1.5px #1d1a2b' } }), (en(casilla).x + en(lista[i]).x) / 2, (en(casilla).y + en(lista[i]).y) / 2, { ancho: ANCHA, alto: 5, z: 6, giro: (Math.atan2(en(casilla).y - en(lista[i]).y, en(casilla).x - en(lista[i]).x) * 180) / Math.PI })),
      aro: (casilla, tono) => e.aro(en(casilla).x, en(casilla).y, { tam: 26, tono, z: 7 }),
    };
  }

  const une = async (e) => {
    const t = pano(e, 'r03 r12 r31 r40 b11 b21 b13 b33');
    await e.espera(700);
    await t.pon('r', '22');
    t.une(['03', '12', '22', '31', '40']);
    e.rotulo(r(e, 'unidos'), 258, 30, { tono: 'oro' });
    e.confeti(180, 100);
    await e.espera(1700);
  };

  const pone = async (e) => {
    const t = pano(e, 'r22');
    await e.espera(300);
    await e.toca(...t.sitio('21'));
    const hueco = t.aro('21', 'oro');
    await e.espera(400);
    await e.toca(...t.sitio('21'));
    await t.pon('b', '21');
    if (!e.fija) await e.quita(hueco);
    await e.sueltaDedo();
    await e.espera(300);
    await t.pon('r', '12');
    await e.espera(1300);
  };

  const puente = async (e) => {
    const t = pano(e, 'r13 r32');
    if (e.fija) await t.pon('r', '22');
    await e.espera(300);
    const huecos = [t.aro('22', 'oro'), t.aro('23', 'oro')];
    e.rotulo(r(e, 'puente'), 258, 30, { tono: 'oro' });
    await e.espera(1300);
    if (e.fija) return;
    await e.quita(huecos);
    await t.pon('b', '23');
    await e.espera(300);
    await t.pon('r', '22');
    t.une(['13', '22', '32']);
    await e.espera(1500);
  };

  const corta = async (e) => {
    const t = pano(e, 'b10 b11 b12 r02 r23 r21');
    await e.espera(500);
    await t.pon('r', '13');
    t.une(['23', '13']);
    e.rotulo(r(e, 'corte'), 258, 30, { tono: 'bien' });
    await e.espera(1600);
  };

  const cambio = async (e) => {
    const t = pano(e);
    await e.espera(300);
    await t.pon('r', '22');
    await e.espera(400);
    const letrero = e.rotulo(r(e, 'cambiar'), 258, 30, { tono: 'oro' });
    await e.toca(letrero);
    await e.sueltaDedo();
    t.aro('22', 'oro');
    e.rotulo(r(e, 'mia'), 180, 146, { tono: 'claro' });
    await e.espera(1600);
  };

  Guia.registrar('hex', {
    pasos: [{ id: 'une', escena: une }, { id: 'pone', escena: pone }, { id: 'puente', escena: puente }, { id: 'corta', escena: corta }, { id: 'cambio', escena: cambio, si: ({ swap }) => swap }],
    secciones: [{ id: 'objetivo' }, { id: 'preparacion' }, { id: 'turno' }, { id: 'especiales' }, { id: 'final' }, { id: 'consejos' }],
    mesa: [{ id: 'starts', inicial: 'random', valores: ['random', 'seat0', 'seat1'] }, { id: 'size', inicial: 11, valores: [7, 9, 11] }, { id: 'swap', inicial: true, valores: [true, false] }],
  });
})();
