(() => {
  const r = (e, clave) => e.texto(`guia.mancala.r.${clave}`);

  function pano(e, cuantas) {
    const caja = (x, ancho, y, alto, tono) => e.pon(e.el('span', { style: { 'border-radius': '99px', background: tono, 'box-shadow': 'inset 0 5px 9px rgb(20 6 0/.7),0 1.5px 0 rgb(255 226 176/.6)' } }), x, y, { ancho, alto, z: 2 });
    e.pon(e.el('span', { style: { 'border-radius': '34px', background: 'linear-gradient(140deg,#d68d4d,#9d5a28)', 'box-shadow': '0 0 0 3px #6f3814,0 9px 12px rgb(0 0 0/.5)' } }), 160, 112, { ancho: 308, alto: 146, z: 1 });
    const sitio = (at) => (at === 6 ? { x: 290, y: 112 } : at === 13 ? { x: 30, y: 112 } : at < 6 ? { x: 71 + at * 35.6, y: 146 } : { x: 71 + (12 - at) * 35.6, y: 78 });
    const montones = cuantas.map((n, at) => {
      const { x, y } = sitio(at);
      caja(x, at % 7 === 6 ? 38 : 32, y, at % 7 === 6 ? 124 : 56, '#5b2a0f');
      return [];
    });
    let turno = 0;
    const lugar = (at, i) => {
      const { x, y } = sitio(at);
      const angulo = i * 2.4 + at;
      const lejos = Math.sqrt(i + 0.3) * 4.6;
      return { x: x + Math.cos(angulo) * lejos, y: y + Math.sin(angulo) * lejos * 1.35 };
    };
    cuantas.forEach((n, at) => {
      for (let i = 0; i < n; i += 1) {
        const { x, y } = lugar(at, i);
        montones[at].push(e.pon(e.el('span', { class: `mc-t${turno % 5}`, style: { 'background-size': 'contain' } }), x, y, { ancho: 14, alto: 14, z: 5 }));
        turno += 1;
      }
    });
    const pasa = (nodo, at, opciones) => {
      montones[at].push(nodo);
      return e.mueve(nodo, lugar(at, montones[at].length - 1), { ms: 300, arco: 16, ...opciones });
    };
    return {
      sitio,
      luz: (at, tono) => e.luz(sitio(at).x, sitio(at).y, { ancho: at % 7 === 6 ? 40 : 34, alto: at % 7 === 6 ? 126 : 58, tono }),
      toca: (at) => e.toca(sitio(at).x, sitio(at).y),
      async siembra(desde, camino) {
        const mano = montones[desde].splice(0);
        for (const [i, at] of camino.entries()) await pasa(mano[i], at, { flecha: true });
      },
      recoge: (origenes, at) => Promise.all(origenes.flatMap((origen) => montones[origen].splice(0)).map((nodo, i) => pasa(nodo, at, { ms: 420, retraso: i * 50 }))),
    };
  }

  const siembra = async (e) => {
    const t = pano(e, Array.from({ length: 14 }, (_nada, at) => (at % 7 === 6 ? 0 : 4)));
    await e.espera(300);
    await t.toca(0);
    await e.sueltaDedo();
    await t.siembra(0, [1, 2, 3, 4]);
    e.rotulo(r(e, 'una'), 160, 22);
    await e.espera(1400);
  };

  const granero = async (e) => {
    const t = pano(e, [2, 1, 0, 0, 5, 1, 3, 2, 3, 1, 0, 2, 1, 4]);
    await e.espera(400);
    await t.siembra(4, [5, 6, 7, 8, 9]);
    t.luz(6);
    e.rotulo(r(e, 'tuya'), 250, 22, { tono: 'oro' });
    await e.espera(1500);
  };

  const repite = async (e) => {
    const t = pano(e, [1, 0, 4, 2, 0, 1, 5, 2, 0, 3, 1, 2, 4, 6]);
    await e.espera(400);
    await t.siembra(2, [3, 4, 5, 6]);
    t.luz(6, 'bien');
    e.rotulo(r(e, 'otra'), 232, 22, { tono: 'bien' });
    await e.espera(700);
    if (!e.fija) await t.siembra(5, [6, 7]);
    await e.espera(1100);
  };

  const captura = async (e) => {
    const t = pano(e, [2, 1, 0, 3, 1, 0, 6, 2, 1, 1, 5, 3, 1, 4]);
    await e.espera(400);
    await t.siembra(0, [1, 2]);
    await e.espera(200);
    const luces = [t.luz(2), t.luz(10, 'mal')];
    e.rotulo(r(e, 'captura'), 160, 22, { tono: 'oro' });
    await e.espera(700);
    if (e.fija) return;
    await t.recoge([10, 2], 6);
    await e.quita(luces);
    await e.espera(1300);
  };

  const acaba = async (e) => {
    const t = pano(e, [0, 0, 0, 0, 0, 1, 9, 0, 2, 0, 1, 0, 0, 8]);
    await e.espera(400);
    await t.siembra(5, [6]);
    e.rotulo(r(e, 'vacio'), 160, 22);
    await e.espera(700);
    await t.recoge([8, 10], 13);
    await e.espera(1500);
  };

  Guia.registrar('mancala', {
    pasos: [{ id: 'siembra', escena: siembra }, { id: 'granero', escena: granero }, { id: 'repite', escena: repite }, { id: 'captura', escena: captura, si: ({ capture }) => capture }, { id: 'acaba', escena: acaba }],
    secciones: [{ id: 'objetivo' }, { id: 'preparacion' }, { id: 'turno' }, { id: 'especiales' }, { id: 'final' }, { id: 'consejos' }],
    mesa: [{ id: 'starts', inicial: 'random', valores: ['random', 'seat0', 'seat1'] }, { id: 'seeds', inicial: 4, valores: [3, 4, 5, 6] }, { id: 'capture', inicial: true, valores: [true, false] }, { id: 'rest', inicial: 'owner', valores: ['owner', 'finisher'] }],
  });
})();
