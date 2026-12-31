{
  const r = (e, clave) => e.texto(`guia.impostor.r.${clave}`);
  const ANTIFAZ = '<svg viewBox="0 0 100 76"><path d="M8 34C8 16 28 12 50 20 72 12 92 16 92 34 92 58 76 70 62 62 56 58 54 52 50 52 46 52 44 58 38 62 24 70 8 58 8 34Z" fill="#2a1b46" stroke="#fff8e8" stroke-width="4" stroke-linejoin="round"/><path d="M22 38q12-12 22 0-10 12-22 0ZM56 38q12-12 22 0-10 12-22 0Z" fill="#fff8e8"/></svg>';
  const SITIOS = [62, 160, 258];

  const reparto = (ultima, conAntifaz) => async (e) => {
    const { persona, nota, dibujo } = Corro.estampas(e);
    SITIOS.forEach((x, i) => persona(i, x, 40));
    const tapadas = SITIOS.map((x) => nota('?', x, 118, { ancho: 82, alto: 100, tono: '#d8437c', tinta: '#fff', z: 8 }));
    await e.espera(700);
    SITIOS.forEach((x, i) => {
      const suya = i === 2;
      nota(suya ? (conAntifaz ? '' : r(e, ultima)) : r(e, 'gato'), x, 118, { ancho: 82, alto: 100, ...(suya && { tono: conAntifaz ? '#1d0f33' : '#ffd668' }) });
      if (suya && conAntifaz) dibujo(ANTIFAZ, x, 118, 64, 50, 7);
    });
    for (const tapada of tapadas) {
      if (e.fija) tapada.remove();
      else await e.quita(tapada);
    }
    await e.espera(1800);
  };

  const pista = async (e) => {
    const { persona, nota } = Corro.estampas(e);
    for (const [i, clave] of ['bigotes', 'sofa', 'animal'].entries()) {
      persona(i, 62, 40 + i * 60);
      await e.espera(350);
      await e.surge(nota(r(e, clave), 168, 40 + i * 60, { ancho: 130 }));
    }
    e.rotulo('?', 262, 160, { tono: 'mal' });
    await e.espera(1700);
  };

  const votar = async (e) => {
    const { persona, dibujo } = Corro.estampas(e);
    persona(2, 160, 62, 66);
    const votos = [0, 1, 3].map((i, orden) => persona(i, 72 + orden * 88, 162, 36));
    await e.espera(500);
    await Promise.all(votos.map((voto, i) => e.mueve(voto, 124 + i * 36, 112, { ms: 620, arco: 24 })));
    await e.espera(250);
    await e.surge(dibujo(ANTIFAZ, 160, 58, 62, 48, 9));
    e.rotulo(r(e, 'pillado'), 160, 166, { tono: 'bien' });
    await e.espera(1700);
  };

  const ultima = async (e) => {
    const { persona, nota, dibujo } = Corro.estampas(e);
    persona(2, 96, 100, 74);
    dibujo(ANTIFAZ, 96, 95, 70, 54, 9);
    await e.espera(600);
    const intento = nota(r(e, 'intento'), 220, 78, { ancho: 116, alto: 46 });
    await e.surge(intento);
    await e.espera(400);
    e.rotulo(r(e, 'salva'), 220, 132, { tono: 'oro' });
    await e.espera(1700);
  };

  const puntos = async (e) => {
    const { persona, dibujo } = Corro.estampas(e);
    [0, 1, 3].forEach((i, orden) => persona(i, 56 + orden * 52, 62));
    e.rotulo(r(e, 'pillado'), 108, 24, { tono: 'claro' });
    await e.espera(500);
    e.rotulo('+3', 108, 104, { tono: 'bien' });
    persona(2, 252, 128, 54);
    dibujo(ANTIFAZ, 252, 125, 50, 40, 9);
    e.rotulo(r(e, 'escapa'), 252, 84, { tono: 'claro' });
    await e.espera(700);
    e.rotulo('+3', 252, 172, { tono: 'oro' });
    await e.espera(1800);
  };

  Guia.registrar('impostor', {
    pasos: [
      { id: 'carta', escena: reparto('gato', true), si: (opciones) => opciones.mode === 'blank' },
      { id: 'parecida', escena: reparto('tigre', false), si: (opciones) => opciones.mode === 'similar' },
      { id: 'pista', escena: pista }, { id: 'votar', escena: votar }, { id: 'ultima', escena: ultima }, { id: 'puntos', escena: puntos },
    ],
    secciones: [{ id: 'objetivo' }, { id: 'preparacion' }, { id: 'turno' }, { id: 'especiales' }, { id: 'puntuacion' }, { id: 'final' }, { id: 'consejos' }],
    mesa: [
      { id: 'mode', inicial: 'blank', valores: ['blank', 'similar'] },
      { id: 'impostors', inicial: 1, valores: [1, 2], si: (_opciones, sillas) => sillas >= 6 },
      { id: 'clues', inicial: 'written', valores: ['written', 'spoken'] },
      { id: 'laps', inicial: 2, valores: [1, 2, 3] },
      { id: 'talk', inicial: 120, valores: [60, 120, 180] },
      { id: 'rounds', inicial: 3, valores: [1, 3, 5] },
      { id: 'category', inicial: true, valores: [true, false], si: (opciones) => opciones.mode !== 'similar' },
    ],
  });
}
