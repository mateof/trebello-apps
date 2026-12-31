{
  const t = (clave) => Nucleo.texto(`guia.holdem.${clave}`);
  const r = (e, clave) => e.texto(`guia.holdem.r.${clave}`);
  const fila = (e, ids, { x = 160, y = 100, ancho = 46, paso = ancho + 5, z = 5 } = {}) => ids.map((id, i) => e.carta(id, x + (i - (ids.length - 1) / 2) * paso, y, { ancho, z: z + i }));
  const ficha = (e, x, y, color = '#cf2435', tam = 26) => e.pon(e.el('span', { style: { 'border-radius': '50%', background: `radial-gradient(circle,${color} 0 30%,#fffaf0 32% 42%,${color} 44%)`, border: '3px dashed #fffaf0', 'box-sizing': 'border-box', 'box-shadow': '0 3px 5px rgb(0 0 0/.5)', 'background-origin': 'border-box' } }), x, y, { ancho: tam, alto: tam, z: 9 });
  const MESA = ['h10', 'p10', 'd4', 't6', 'h2'];

  async function manos(e) {
    const comunes = fila(e, MESA, { y: 62, ancho: 48 });
    const mias = fila(e, ['h1', 'd10'], { x: 160, y: 154, ancho: 50, paso: 44 });
    e.rotulo(r(e, 'tuyas'), 62, 154, { tono: 'claro' });
    await e.espera(900);
    for (const carta of [comunes[0], comunes[1], mias[1]]) e.aro(...Object.values(e.donde(carta)).slice(0, 2), { ancho: 52, alto: 76 });
    await e.late(e.rotulo(r(e, 'trio'), 256, 154, { tono: 'oro', escala: 1.2 }), 2);
    await e.espera(1700);
  }

  async function ciegas(e) {
    const gente = [['boton', 62, 60], ['pequena', 160, 40], ['grande', 258, 60]];
    gente.forEach(([cual, x, y]) => e.rotulo(r(e, cual), x, y, { tono: cual === 'boton' ? 'oro' : 'tinta' }));
    const fichas = [ficha(e, 160, 72, '#1f63b5'), ficha(e, 246, 90), ficha(e, 272, 90)];
    e.rotulo('10', 160, 172, { tono: 'claro' });
    await e.espera(700);
    await e.mueve(fichas[0], 134, 134, { ms: 480, flecha: true });
    await e.mueve(fichas[1], 164, 134, { ms: 420 });
    await e.mueve(fichas[2], 192, 134, { ms: 420, flecha: true });
    e.rotulo(e.texto('guia.holdem.r.bote', { n: 30 }), 160, 172, { tono: 'oro' });
    await e.espera(1600);
  }

  async function turno(e) {
    const opciones = ['retirarse', 'igualar', 'subir'].map((cual, i) => e.rotulo(r(e, cual), 62 + i * 98, 158, { tono: ['mal', 'claro', 'oro'][i] }));
    fila(e, ['p13', 'h13'], { x: 160, y: 66, ancho: 56, paso: 48 });
    e.rotulo(r(e, 'apuesta'), 262, 40, { tono: 'tinta' });
    ficha(e, 262, 78);
    await e.espera(600);
    for (const opcion of opciones) {
      await e.late(opcion, 1, 1.12);
      await e.espera(350);
    }
    await e.espera(1300);
  }

  async function calles(e) {
    const cartas = fila(e, MESA, { y: 104, ancho: 50 });
    if (!e.fija) cartas.forEach((carta) => (carta.style.visibility = 'hidden'));
    for (const [desde, hasta, clave, x] of [[0, 3, 'tres', 105], [3, 4, 'cuarta', 215], [4, 5, 'quinta', 270]]) {
      e.rotulo(r(e, clave), x, clave === 'cuarta' ? 32 : 172, { tono: 'oro' });
      for (const carta of cartas.slice(desde, hasta)) {
        carta.style.visibility = '';
        await e.surge(carta);
      }
      await e.espera(650);
    }
    await e.espera(1400);
  }

  async function todo(e) {
    const mias = [0, 1, 2, 3].map((i) => ficha(e, 60, 150 - i * 7, '#7a2f8f', 32));
    const suyas = [0, 1].map((i) => ficha(e, 260, 150 - i * 7, '#1c7f4b', 32));
    e.rotulo(r(e, 'principal'), 160, 40, { tono: 'oro' });
    e.rotulo('400', 60, 180, { tono: 'claro' });
    e.rotulo('200', 260, 180, { tono: 'claro' });
    await e.espera(600);
    await Promise.all([...suyas, ...mias.slice(0, 2)].map((nodo, i) => e.mueve(nodo, 130 + (i % 4) * 20, 78 - (i > 1 ? 7 : 0), { ms: 600, arco: 16 })));
    e.rotulo(r(e, 'vuelve'), 92, 112, { tono: 'bien' });
    await e.espera(1700);
  }

  async function final(e) {
    const datos = [['tu', 190, 'oro'], ['rival', 96, 'claro'], ['otra', 0, 'mal']];
    datos.forEach(([quien, largo], i) => {
      const y = 48 + i * 52;
      e.rotulo(r(e, quien), 50, y, { tono: i ? 'tinta' : 'oro' });
      for (let n = 0; n < largo / 19; n += 1) ficha(e, 104 + n * 17, y, ['#cf2435', '#1f63b5', '#1c7f4b'][n % 3], 28);
    });
    await e.espera(500);
    await e.late(e.rotulo(r(e, 'fuera'), 138, 152, { tono: 'mal', escala: 1.15 }), 2);
    await e.espera(1700);
  }

  const MANOS = [['p10', 'p11', 'p12', 'p13', 'p1'], ['h9', 'p9', 'd9', 't9', 'h4'], ['h12', 'p12', 'd12', 't5', 'h5'], ['d2', 'd6', 'd8', 'd11', 'd13'], ['t5', 'h6', 'p7', 'd8', 't9'], ['h8', 'p8', 'd8', 't13', 'h3'], ['h11', 'p11', 'd4', 't4', 'h1'], ['h1', 'p1', 'd9', 't6', 'h3'], ['p13', 'h11', 'd8', 't5', 'h2']];
  const jugadas = () => Guia.laminas(MANOS.map((ids, i) => ({ escena: (e) => fila(e, ids, { x: 80, y: 62, ancho: 48, paso: 25 }), alt: t(`mano.${i}.escena`), pie: t(`mano.${i}`), alto: 124 })));

  Guia.registrar('holdem', {
    pasos: [{ id: 'manos', escena: manos }, { id: 'ciegas', escena: ciegas }, { id: 'turno', escena: turno }, { id: 'calles', escena: calles }, { id: 'todo', escena: todo }, { id: 'final', escena: final }],
    secciones: [{ id: 'objetivo' }, { id: 'preparacion' }, { id: 'piezas', icono: 'trofeo', piezas: { jugadas } }, { id: 'turno' }, { id: 'especiales' }, { id: 'puntuacion' }, { id: 'final' }, { id: 'consejos' }],
    mesa: [
      { id: 'stack', inicial: 2000, valores: [1000, 2000, 4000] },
      { id: 'pace', inicial: 'normal', valores: ['fast', 'normal', 'slow'] },
      { id: 'hands', inicial: 0, valores: [0, 10, 20, 40] },
    ],
  });
}
