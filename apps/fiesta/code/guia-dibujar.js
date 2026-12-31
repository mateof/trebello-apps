{
  const r = (e, clave) => e.texto(`guia.dibujar.r.${clave}`);
  const TRAZO = 'fill="none" stroke="#23212c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
  const CASA = {
    muros: `<path d="M32 60V104H92V60" ${TRAZO}/>`,
    tejado: `<path d="M20 64 62 26 104 64" ${TRAZO}/>`,
    puerta: `<path d="M54 104V80H72V104" ${TRAZO}/>`,
  };
  const LAPIZ = '<svg viewBox="0 0 40 40"><path d="M4 36 8 25 28 4l8 8L16 32Z" fill="#ffd02e" stroke="#23212c" stroke-width="2.5" stroke-linejoin="round"/><path d="m4 36 4-11 8 7Z" fill="#23212c"/></svg>';
  const lienzo = (partes) => `<svg viewBox="0 0 124 124">${partes}</svg>`;

  function papel(e, x = 160, y = 100, tam = 176) {
    const k = Corro.estampas(e);
    k.nota('', x, y, { tono: '#fffdf7', ancho: tam, alto: tam, z: 2 });
    return { ...k, parte: (nombre) => k.dibujo(lienzo(CASA[nombre]), x, y, tam - 12) };
  }

  function casaHecha(e, x, y, tam) {
    const k = papel(e, x, y, tam);
    Object.keys(CASA).forEach(k.parte);
    return k;
  }

  const elige = async (e) => {
    const { nota } = Corro.estampas(e);
    const blanca = { tinta: '#fff', ancho: 170, alto: 42 };
    const cartas = [nota(r(e, 'arbol'), 160, 45, { tono: '#1f7a48', ...blanca }), nota(r(e, 'casa'), 160, 100, { tono: '#2a63d6', ...blanca }), nota(r(e, 'llave'), 160, 155, { tono: '#8647c9', ...blanca })];
    await e.espera(700);
    await e.toca(cartas[1]);
    await e.sueltaDedo();
    if (!e.fija) await e.quita(cartas[0], cartas[2]);
    else e.luz(160, 100, { ancho: 184, alto: 54, tono: 'oro', z: 9 });
    await e.late(cartas[1]);
    await e.espera(1500);
  };

  const dibuja = async (e) => {
    const { parte, dibujo } = papel(e);
    const lapiz = dibujo(LAPIZ, 124, 90, 38, 38, 9);
    await e.espera(300);
    for (const [nombre, x, y] of [['muros', 214, 90], ['tejado', 226, 88], ['puerta', 192, 142]]) {
      await e.mueve(lapiz, x, y, { ms: 480, arco: 26 });
      await e.surge(parte(nombre));
      await e.espera(160);
    }
    await e.espera(1500);
  };

  const adivina = async (e) => {
    const { persona, nota } = casaHecha(e, 92, 100, 150);
    persona(1, 210, 52);
    persona(2, 210, 142);
    await e.espera(600);
    for (const [y, puntos] of [[52, 10], [142, 8]]) {
      const intento = nota(r(e, 'casa'), 272, y, { ancho: 80 });
      await e.surge(intento);
      e.rotulo(`+${puntos}`, 272, y + 32, { tono: 'bien' });
      await e.espera(500);
    }
    await e.espera(1400);
  };

  const casi = async (e) => {
    const { persona, nota } = casaHecha(e, 92, 100, 150);
    persona(1, 210, 80);
    await e.espera(500);
    const intento = nota(r(e, 'parecida'), 272, 80, { ancho: 82, tono: '#ffe08a' });
    await e.surge(intento);
    await e.tiembla(intento);
    e.rotulo(r(e, 'casi'), 250, 122, { tono: 'oro' });
    await e.espera(1700);
  };

  const pistas = async (e) => {
    const { nota } = Corro.estampas(e);
    const letras = [...r(e, 'casa')];
    const paso = 52;
    const sitio = (i) => 160 + (i - (letras.length - 1) / 2) * paso;
    letras.forEach((_letra, i) => nota('', sitio(i), 100, { ancho: 44, alto: 54, tono: 'rgb(255 255 255/.35)' }));
    await e.espera(900);
    const vista = nota(letras[1], sitio(1), 100, { ancho: 44, alto: 54, tono: '#ffe07a', z: 7 });
    await e.surge(vista);
    e.rotulo(r(e, 'pista'), 160, 158, { tono: 'claro' });
    await e.espera(2000);
  };

  const puntos = async (e) => {
    const { persona, dibujo } = Corro.estampas(e);
    persona(0, 160, 52, 54);
    dibujo(LAPIZ, 194, 34, 30, 30, 8);
    const quienes = [1, 2, 3].map((i) => persona(i, 160 + (i - 2) * 88, 138));
    await e.espera(500);
    for (const [i, valor] of [10, 8, 7].entries()) {
      await e.late(quienes[i], 1);
      e.rotulo(`+${valor}`, 72 + i * 88, 176, { tono: 'bien' });
      await e.espera(200);
    }
    e.rotulo('+7', 160, 92, { tono: 'oro' });
    await e.espera(1700);
  };

  Guia.registrar('dibujar', {
    pasos: [{ id: 'elige', escena: elige }, { id: 'dibuja', escena: dibuja }, { id: 'adivina', escena: adivina }, { id: 'casi', escena: casi }, { id: 'pistas', escena: pistas, si: (opciones) => opciones.hints }, { id: 'puntos', escena: puntos }],
    secciones: [{ id: 'objetivo' }, { id: 'turno' }, { id: 'especiales' }, { id: 'puntuacion' }, { id: 'final' }, { id: 'consejos' }],
    mesa: [
      { id: 'rounds', inicial: 2, valores: [1, 2, 3] },
      { id: 'seconds', inicial: 80, valores: [60, 80, 120] },
      { id: 'level', inicial: 'mixed', valores: ['easy', 'mixed', 'hard'] },
      { id: 'hints', inicial: true, valores: [true, false] },
    ],
    tiempo: false,
  });
}
