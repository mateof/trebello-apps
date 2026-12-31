{
  const { fila, mano, obliga, apaga, tabla } = Escenas52;
  const r = (e, clave) => e.texto(`guia.picas.r.${clave}`);

  async function pide(e) {
    fila(e, ['p1', 'p13', 'h1', 'd12', 't5'], { y: 76, ancho: 52, paso: 48, giro: 5 });
    await e.espera(700);
    const cifras = [1, 2, 3, 4, 5].map((n, i) => e.rotulo(String(n), 80 + i * 40, 160, { tono: 'claro', escala: 1.2 }));
    await e.espera(700);
    await e.toca(160, 160);
    await e.quita(cifras[2]);
    e.rotulo('3', 160, 160, { tono: 'oro', escala: 1.5 });
    await e.espera(1500);
  }

  async function suma(e) {
    e.rotulo(r(e, 'tu'), 62, 52, { tono: 'claro' });
    e.rotulo(r(e, 'pareja'), 178, 52, { tono: 'claro' });
    const mia = e.rotulo('3', 62, 104, { tono: 'oro', escala: 1.9 });
    await e.late(mia);
    e.rotulo('+', 120, 104, { tono: 'tinta' });
    const suya = e.rotulo('4', 178, 104, { tono: 'oro', escala: 1.9 });
    await e.late(suya);
    e.rotulo('=', 226, 104, { tono: 'tinta' });
    const total = e.rotulo('7', 272, 104, { tono: 'bien', escala: 2.1 });
    await e.late(total, 2);
    e.rotulo(r(e, 'contrato'), 160, 168, { tono: 'claro' });
    await e.espera(1600);
  }

  async function mandan(e) {
    const puestas = [];
    for (const [id, x] of [['d9', 72], ['d1', 130], ['p2', 188], ['d12', 246]]) {
      const carta = e.carta(id, x, 88, { ancho: 54 });
      puestas.push(carta);
      if (!e.fija) await e.surge(carta);
      await e.espera(320);
    }
    e.aro(188, 88, { tam: 98 });
    e.rotulo(r(e, 'triunfo'), 188, 162, { tono: 'oro' });
    await e.late(puestas[2], 2);
    await e.espera(1500);
  }

  async function cierra(e) {
    const mias = mano(e, ['p4', 'p11', 'h6', 'd9', 't10']);
    apaga(mias.slice(0, 2));
    e.rotulo(r(e, 'cerradas'), 160, 34, { tono: 'mal' });
    await e.tiembla(mias[1]);
    await e.espera(1000);
    await e.arrastra(mias[3], 160, 106);
    await e.sueltaDedo();
    await e.espera(1300);
  }

  async function bolsas(e) {
    e.rotulo(r(e, 'pedidas'), 94, 40, { tono: 'claro' });
    e.rotulo('5', 94, 88, { tono: 'oro', escala: 1.8 });
    e.rotulo(r(e, 'hechas'), 226, 40, { tono: 'claro' });
    const hechas = e.rotulo('7', 226, 88, { tono: 'oro', escala: 1.8 });
    await e.late(hechas, 2);
    e.rotulo(r(e, 'cuentas'), 160, 140, { tono: 'bien' });
    await e.espera(900);
    e.rotulo(r(e, 'dos'), 160, 176, { tono: 'mal' });
    await e.espera(1600);
  }

  async function nil(e) {
    fila(e, ['h2', 'd4', 't3', 'p2', 'h6'], { y: 78, ancho: 52, paso: 46, giro: 5 });
    await e.espera(700);
    await e.surge(e.rotulo(r(e, 'nil'), 160, 146, { tono: 'oro', escala: 1.3 }));
    await e.espera(500);
    e.rotulo(r(e, 'cien'), 160, 180, { tono: 'claro' });
    await e.espera(1600);
  }

  Guia.registrar('picas', {
    pasos: [{ id: 'pide', escena: pide }, { id: 'suma', escena: suma }, { id: 'mandan', escena: mandan }, { id: 'sigue', escena: obliga('d10', ['d3', 'd13', 'p5', 'h7', 't8'], ['d3', 'd13'], 'd13', 'guia.picas.r.sigue') }, { id: 'cierra', escena: cierra }, { id: 'bolsas', escena: bolsas }, { id: 'nil', escena: nil }],
    secciones: [
      { id: 'objetivo' },
      { id: 'preparacion' },
      { id: 'pujas', icono: 'chat' },
      { id: 'turno' },
      { id: 'puntuacion', piezas: { tanteo: tabla('picas', 'tanteo', [1, 2, 3, 4, 5, 6]) } },
      { id: 'final' },
      { id: 'consejos' },
    ],
    mesa: [{ id: 'target', inicial: 250, valores: [250, 500] }],
  });
}
