{
  const { fila, mano, tabla } = Escenas52;
  const r = (e, clave) => e.texto(`guia.mentiroso.r.${clave}`);

  const tapa = async (e, cartas, x = 160, y = 66) => {
    for (const [i, carta] of cartas.entries()) await e.mueve(carta, x + i * 26 - (cartas.length - 1) * 13, y, { ms: 380, giro: i * 9 - 5, arco: 16 });
  };

  async function anuncia(e) {
    const mias = mano(e, ['p5', 'h5', 'd9', 't12', 'h1']);
    await e.espera(800);
    if (!e.fija) await tapa(e, mias.slice(0, 2));
    const dorsos = [0, 1].map((i) => e.carta(null, 147 + i * 26, 66, { tapada: true, ancho: 54, giro: i * 9 - 5, z: 20 + i }));
    if (!e.fija) await e.quita(...mias.slice(0, 2));
    await e.late(dorsos[1]);
    e.rotulo(r(e, 'doscincos'), 160, 116, { tono: 'oro', escala: 1.2 });
    await e.espera(1600);
  }

  async function miente(e) {
    const cartas = fila(e, ['p5', 'd9'], { x: 90, y: 86, ancho: 58, paso: 48 });
    e.rotulo(r(e, 'doscincos'), 90, 158, { tono: 'oro' });
    await e.espera(900);
    e.aro(114, 86, { tam: 104 });
    e.rotulo(r(e, 'farol'), 236, 70, { tono: 'mal', escala: 1.2 });
    await e.tiembla(cartas[1]);
    e.rotulo(r(e, 'secreto'), 236, 118, { tono: 'claro' });
    await e.espera(1700);
  }

  const levanta = (ids, clave, tono, quien) => async (e) => {
    const cartas = ids.map((id, i) => e.carta(e.fija ? id : null, 116 + i * 88, 82, { ancho: 62, tapada: !e.fija }));
    e.rotulo(r(e, 'doscincos'), 160, 20, { tono: 'claro' });
    await e.espera(700);
    for (const [i, carta] of cartas.entries()) {
      if (!e.fija) await e.descubre(carta, ids[i]);
      await e.espera(350);
    }
    await e.surge(e.rotulo(r(e, clave), 160, 146, { tono, escala: 1.35 }));
    e.rotulo(r(e, quien), 160, 180, { tono: 'claro' });
    await e.espera(1700);
  };

  async function ultima(e) {
    const sola = e.carta('h11', 160, e.fija ? 66 : 164, { ancho: 56 });
    await e.espera(600);
    if (!e.fija) await e.mueve(sola, 160, 66, { ms: 440 });
    e.rotulo(r(e, 'jota'), 160, 122, { tono: 'oro' });
    await e.espera(700);
    e.rotulo(r(e, 'creen'), 90, 172, { tono: 'claro' });
    e.rotulo(r(e, 'dudan'), 232, 172, { tono: 'claro' });
    await e.espera(700);
    e.confeti(160, 70, 20);
    await e.espera(1300);
  }

  Guia.registrar('mentiroso', {
    pasos: [
      { id: 'anuncia', escena: anuncia },
      { id: 'miente', escena: miente },
      { id: 'pillado', escena: levanta(['p5', 'd9'], 'mentira', 'mal', 'mentia') },
      { id: 'honrado', escena: levanta(['p5', 'h5'], 'verdad', 'bien', 'dudaba') },
      { id: 'ultima', escena: ultima },
    ],
    secciones: [
      { id: 'objetivo' },
      { id: 'preparacion', piezas: { reparto: tabla('mentiroso', 'reparto', [3, 4, 5, 6, 7, 8]) } },
      { id: 'turno' },
      { id: 'duda', icono: 'ojo' },
      { id: 'especiales' },
      { id: 'final' },
      { id: 'consejos' },
    ],
    mesa: [{ id: 'claim', inicial: 'same', valores: ['same', 'next'] }, { id: 'doubt', inicial: 'next', valores: ['next', 'all'] }, { id: 'fours', inicial: true, valores: [true, false] }],
  });
}
