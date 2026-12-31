{
  const r = (e, clave) => e.texto(`guia.claves.r.${clave}`);
  const TONOS = { a: '#d8482c', b: '#0f7f8c', n: '#7f8aa0', t: '#241c36' };
  const MAPA = ['a', 'n', 'b', 'a', 't', 'b', 'n', 'a', 'b'];
  const PALABRAS = ['playa', 'silla', 'reloj', 'barco', 'fuego', 'lapiz', 'nube', 'pez', 'tren'];
  const TORRE = '<svg viewBox="0 0 24 24" fill="none" stroke="#ffd668" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 10 8 21h8l-1.5-11z" fill="#fff"/><path d="M8.5 6.5h7V10h-7z" fill="#ffd668"/><path d="M9 6.5 12 3l3 3.5M5.5 6 2.5 4.5M5.5 10l-3 1.5M18.5 6l3-1.5M18.5 10l3 1.5"/></svg>';

  function mapa(e, { x = 160, paso = 88, vistas = [] } = {}) {
    const k = Corro.estampas(e);
    const sitio = (i) => [x + ((i % 3) - 1) * paso, 100 + (Math.floor(i / 3) - 1) * 58];
    const color = (i) => k.nota(r(e, PALABRAS[i]), ...sitio(i), { ancho: paso - 6, alto: 50, tono: TONOS[MAPA[i]], tinta: '#fff', z: 6 });
    PALABRAS.forEach((palabra, i) => k.nota(r(e, palabra), ...sitio(i), { ancho: paso - 6, alto: 50, tono: '#fbf1dc' }));
    vistas.forEach(color);
    return { ...k, sitio, color, descubre: (i) => e.surge(color(i)) };
  }

  function marca(e, sitio, tono) {
    const nodo = e.aro(...sitio, { ancho: 78, alto: 54, tono, z: 9 });
    nodo.style.borderRadius = '13px';
    return nodo;
  }

  const faro = async (e) => {
    const { color, dibujo } = mapa(e, { x: 196, paso: 78 });
    await e.surge(dibujo(TORRE, 40, 100, 58, 58, 8));
    await e.espera(500);
    for (let i = 0; i < 9; i += 1) {
      void e.surge(color(i)).catch(() => {});
      await e.espera(90);
    }
    await e.espera(2000);
  };

  const senal = async (e) => {
    const { sitio, nota, dibujo } = mapa(e, { x: 196, paso: 78 });
    dibujo(TORRE, 40, 116, 58, 58, 8);
    await e.espera(400);
    await e.surge(nota(`${r(e, 'mar')} · 3`, 42, 56, { ancho: 76, alto: 40, tono: '#ffd668', z: 12 }));
    await e.espera(500);
    for (const i of [0, 3, 7]) {
      marca(e, sitio(i), 'oro');
      await e.espera(260);
    }
    await e.espera(1700);
  };

  const senala = async (e) => {
    const { sitio, persona, descubre } = mapa(e);
    await e.espera(400);
    await e.toca(...sitio(3));
    await e.sueltaDedo();
    const [x, y] = sitio(3);
    await e.surge(persona(1, x - 30, y + 20, 26));
    await e.espera(250);
    await e.surge(persona(2, x - 10, y + 20, 26));
    await e.espera(600);
    await descubre(3);
    e.rotulo(r(e, 'isla'), 160, 100, { tono: 'bien' });
    await e.espera(1700);
  };

  const niebla = async (e) => {
    const { descubre } = mapa(e, { vistas: [0, 3] });
    await e.espera(700);
    await descubre(6);
    e.rotulo(r(e, 'pasa'), 160, 100, { tono: 'mal' });
    await e.espera(1900);
  };

  const tormenta = async (e) => {
    const { descubre, sitio } = mapa(e, { vistas: [0, 3, 2] });
    await e.espera(700);
    await descubre(4);
    const golpe = marca(e, sitio(4), '#ffd02e');
    await e.tiembla(golpe);
    e.rotulo(r(e, 'pierde'), 160, 158, { tono: 'mal' });
    await e.espera(1900);
  };

  const gana = async (e) => {
    const { descubre } = mapa(e, { vistas: [0, 3, 2, 6] });
    await e.espera(700);
    await descubre(7);
    e.rotulo(r(e, 'gana'), 160, 100, { tono: 'oro' });
    e.confeti(160, 90);
    await e.espera(1800);
  };

  Guia.registrar('claves', {
    pasos: [{ id: 'faro', escena: faro }, { id: 'senal', escena: senal }, { id: 'senala', escena: senala }, { id: 'niebla', escena: niebla }, { id: 'tormenta', escena: tormenta }, { id: 'gana', escena: gana }],
    secciones: [{ id: 'objetivo' }, { id: 'preparacion' }, { id: 'turno' }, { id: 'especiales' }, { id: 'final' }, { id: 'consejos' }],
    mesa: [
      { id: 'clock', inicial: 120, valores: [0, 60, 120, 180] },
      { id: 'guides', inicial: 'random', valores: ['random', 'first'] },
    ],
    tiempo: false,
  });
}
