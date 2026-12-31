(() => {
  const r = (e, clave) => e.texto(`guia.diezmil.r.${clave}`);
  const fila = (e, valores, y = 70, tam = 36) => valores.map((valor, i) => e.dado(valor, 160 + (i - (valores.length - 1) / 2) * (tam + 13), y, { tam, z: 5 }));
  const bandeja = (e) => e.pon(e.el('span', { style: { 'border-radius': '16px', background: 'rgb(0 0 0/.28)', 'box-shadow': 'inset 0 0 0 2px #ffd668' } }), 160, 50, { ancho: 304, alto: 60, z: 1 });

  const meta = async (e) => {
    const barra = (x, tono) => e.pon(e.el('span', { style: { 'border-radius': '9px 9px 3px 3px', background: tono, 'box-shadow': '0 0 0 2.5px #1d1a2b' } }), x, 0, { ancho: 46, alto: 1, z: 3 });
    const barras = [['#de4130', [40, 84, 142]], ['#2f74d0', [26, 96, 112]], ['#2b9a57', [54, 60, 88]]].map(([tono, altos], i) => ({ nodo: barra(80 + i * 80, tono), altos }));
    e.pon(e.el('span', { style: { 'border-top': '3px dashed #ffd668' } }), 160, 44, { ancho: 290, alto: 3, z: 6 });
    e.rotulo('10\u202f000', 276, 26, { tono: 'oro' });
    for (const ronda of [0, 1, 2]) {
      for (const { nodo, altos } of barras) {
        e.pon(nodo, e.donde(nodo).x, 184 - altos[ronda] / 2, { alto: altos[ronda] });
        void e.late(nodo, 1);
        await e.espera(230);
      }
      await e.espera(250);
    }
    e.confeti(80, 44);
    await e.espera(1500);
  };

  const puntuan = async (e) => {
    const casos = [[[1], '100'], [[5], '50'], [[4, 4, 4], '400']];
    for (const [i, [valores, puntos]] of casos.entries()) {
      const y = 38 + i * 60;
      const dados = valores.map((valor, j) => e.dado(valor, 60 + j * 50, y, { tam: 36, z: 5 }));
      await Promise.all(dados.map((dado) => e.surge(dado)));
      e.rotulo(puntos, 256, y, { tono: 'oro' });
      await e.espera(800);
    }
    await e.espera(900);
  };

  const sigue = async (e) => {
    bandeja(e);
    const dados = fila(e, [1, 3, 3, 3, 4, 6], 130);
    await e.espera(300);
    await e.toca(dados[0]);
    await e.mueve(dados[0], e.donde(dados[0]).x, 50, { ms: 320, flecha: true });
    await e.sueltaDedo();
    e.rotulo('100', 276, 92, { tono: 'oro' });
    await Promise.all([2, 5, 6, 4, 2].map((cara, i) => dados[i + 1].tira(cara)));
    e.rotulo(r(e, 'otro'), 124, 92, { tono: 'bien' });
    await e.espera(1500);
  };

  const pierde = async (e) => {
    bandeja(e);
    for (const x of [62, 111]) e.dado(1, x, 50, { tam: 36, z: 5 });
    const bote = e.rotulo('200', 276, 50, { tono: 'oro' });
    const dados = fila(e, e.fija ? [2, 3, 4, 6] : [1, 1, 1, 1], 130);
    await e.espera(300);
    await Promise.all(dados.map((dado, i) => dado.tira([2, 3, 4, 6][i])));
    await e.tiembla(bote);
    if (!e.fija) await e.quita(bote);
    e.rotulo(r(e, 'nada'), 160, 92, { tono: 'mal' });
    await e.espera(1600);
  };

  const calientes = async (e) => {
    bandeja(e);
    const dados = fila(e, [1, 1, 5, 2, 2, 2], 50);
    e.rotulo('450', 276, 92, { tono: 'oro' });
    await e.espera(900);
    if (!e.fija) {
      await Promise.all(dados.map((dado) => e.mueve(dado, e.donde(dado).x, 130, { ms: 380 })));
      await Promise.all(dados.map((dado, i) => dado.tira([5, 3, 1, 6, 4, 2][i])));
    }
    e.rotulo(r(e, 'seis'), 124, e.fija ? 130 : 92, { tono: 'bien' });
    await e.espera(1600);
  };

  const tabla = () => Guia.tabla({ filas: ['uno', 'cinco', 'trio', 'unos', 'mas', 'escalera', 'parejas'].map((id) => [Nucleo.texto(`guia.diezmil.t.${id}`), { uno: '100', cinco: '50', trio: Nucleo.texto('guia.diezmil.t.por'), unos: '1\u202f000', mas: '× 2', escalera: '1\u202f500', parejas: '1\u202f000' }[id]]) });

  Guia.registrar('diezmil', {
    pasos: [{ id: 'meta', escena: meta }, { id: 'puntuan', escena: puntuan }, { id: 'sigue', escena: sigue }, { id: 'pierde', escena: pierde }, { id: 'calientes', escena: calientes }],
    secciones: [{ id: 'objetivo' }, { id: 'turno' }, { id: 'puntuacion', piezas: { tabla } }, { id: 'especiales' }, { id: 'final' }, { id: 'consejos' }],
    mesa: [{ id: 'goal', inicial: 10000, valores: [10000, 5000] }, { id: 'entry', inicial: 500, valores: [0, 500, 1000] }],
  });
})();
