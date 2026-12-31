(() => {
  const r = (e, clave) => e.texto(`guia.generala.r.${clave}`);
  const nombre = (id) => (id[0] === 'n' ? Nucleo.texto('generala.c.numero', { n: id[1] }) : Nucleo.texto(`generala.c.${id}`));
  const fila = (e, valores, y = 62, tam = 40) => valores.map((valor, i) => e.dado(valor, 160 + (i - (valores.length - 1) / 2) * (tam + 14), y, { tam, z: 5 }));

  function casilla(e, id, x, y, valor = '') {
    const cifra = e.el('b', { style: { font: '800 17px/1 var(--display)' } }, valor);
    const nodo = e.pon(e.el('span', { style: { display: 'flex', 'align-items': 'center', 'justify-content': 'space-between', padding: '0 10px', 'border-radius': '9px', background: '#fff8e8', color: '#241a2e', font: '700 13px/1 var(--t-font)', 'box-shadow': '0 3px 0 rgb(0 0 0/.35)' } }, nombre(id), cifra), x, y, { ancho: 136, alto: 32, z: 4 });
    return { nodo, anota: (puntos) => (cifra.textContent = puntos) };
  }

  const llena = async (e) => {
    const puntos = { n4: 12, n6: 18, straight: 20, full: 30, poker: 40, generala: 50 };
    const casillas = Object.keys(puntos).map((id, i) => casilla(e, id, i % 2 ? 236 : 84, 34 + Math.floor(i / 2) * 40));
    await e.espera(400);
    for (const [i, cifra] of Object.values(puntos).entries()) {
      casillas[i].anota(cifra);
      void e.late(casillas[i].nodo, 1);
      await e.espera(330);
    }
    e.rotulo(r(e, 'total'), 160, 170, { tono: 'oro' });
    await e.espera(1600);
  };

  const tira = async (e) => {
    const dados = fila(e, e.fija ? [3, 5, 5, 2, 5] : [1, 1, 1, 1, 1], 84, 44);
    await e.espera(300);
    await Promise.all(dados.map((dado, i) => dado.tira([3, 5, 5, 2, 5][i])));
    e.rotulo(r(e, 'primera'), 160, 160, { tono: 'claro' });
    await e.espera(1500);
  };

  const guarda = async (e) => {
    const dados = fila(e, [3, 5, 5, 2, 5], 140, 40);
    e.pon(e.el('span', { style: { 'border-radius': '16px', background: 'rgb(0 0 0/.28)', 'box-shadow': 'inset 0 0 0 2px #ffd668' } }), 160, 54, { ancho: 296, alto: 66, z: 1 });
    await e.espera(300);
    for (const i of [1, 2, 4]) {
      if (i === 1) await e.toca(dados[i]);
      await e.mueve(dados[i], e.donde(dados[i]).x, 54, { ms: 320, flecha: i === 2 });
    }
    await e.sueltaDedo();
    await Promise.all([dados[0].tira(5), dados[3].tira(1)]);
    e.rotulo(r(e, 'cuatro'), 160, 100, { tono: 'bien' });
    await e.espera(1500);
  };

  const anota = async (e) => {
    fila(e, [5, 5, 5, 5, 1], 44, 36);
    const poker = casilla(e, 'poker', 160, 112);
    casilla(e, 'full', 160, 152, '30');
    await e.espera(500);
    await e.toca(210, 112);
    poker.anota('40');
    await e.late(poker.nodo, 1);
    await e.sueltaDedo();
    e.rotulo('+40', 276, 100, { tono: 'oro' });
    await e.espera(1500);
  };

  const servida = async (e) => {
    const dados = fila(e, e.fija ? [2, 3, 4, 5, 6] : [1, 1, 1, 1, 1], 76, 44);
    await e.espera(300);
    await Promise.all(dados.map((dado, i) => dado.tira(i + 2)));
    e.rotulo(r(e, 'servida'), 160, 140, { tono: 'oro' });
    e.confeti(160, 80);
    await e.espera(1600);
  };

  const tabla = (ids) => () => Guia.tabla({ filas: ids.map((id) => [nombre(id), Nucleo.texto(`guia.generala.t.${id}`)]) });

  Guia.registrar('generala', {
    pasos: [{ id: 'llena', escena: llena }, { id: 'tira', escena: tira }, { id: 'guarda', escena: guarda }, { id: 'anota', escena: anota }, { id: 'servida', escena: servida, si: ({ served }) => served !== 'none' }],
    secciones: [{ id: 'objetivo' }, { id: 'turno' }, { id: 'puntuacion', piezas: { clasico: tabla(['straight', 'full', 'poker', 'generala', 'double']), ampliado: tabla(['trio', 'short', 'long', 'chance']) } }, { id: 'especiales' }, { id: 'final' }, { id: 'consejos' }],
    mesa: [{ id: 'table', inicial: 'classic', valores: ['classic', 'extended'] }, { id: 'served', inicial: 'bonus', valores: ['bonus', 'win', 'none'] }],
  });
})();
