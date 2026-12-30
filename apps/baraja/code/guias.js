(() => {
  function mazo(e, x, y, { ancho = 46, cuantas = 4 } = {}) {
    return Array.from({ length: cuantas }, (_nada, i) => e.carta(null, x - i * 1.5, y - i * 1.5, { ancho, tapada: true, z: 3 + i }));
  }

  function mano(e, ids, { x = 160, y = 166, ancho = 54, paso = 44, giro = 7 } = {}) {
    return ids.map((id, i) => {
      const lugar = i - (ids.length - 1) / 2;
      return e.carta(id, x + lugar * paso, y + Math.abs(lugar) * 5, { ancho, giro: lugar * giro, z: 8 + i });
    });
  }

  const brisca = (() => {
    const r = (e, clave) => e.texto(`guia.brisca.r.${clave}`);

    const reparto = async (e) => {
      mazo(e, 212, 58);
      const muestra = e.carta(e.fija ? 'e6' : null, e.fija ? 176 : 208, 58, { tapada: !e.fija, giro: e.fija ? 90 : 0, z: 2 });
      const mias = mano(e, ['o1', 'c5', 'b12']);
      const sitios = mias.map(e.donde);
      if (!e.fija) mias.forEach((carta) => e.pon(carta, 208, 54, { giro: 0, alfa: 0 }));
      await e.espera(350);
      for (const [i, carta] of mias.entries()) await e.pasa(carta, { ...sitios[i], alfa: 1 }, { ms: 420, arco: 14 });
      if (!e.fija) {
        await e.mueve(muestra, 140, 58, { ms: 380 });
        await e.descubre(muestra, 'e6');
        await e.pasa(muestra, { x: 176, giro: 90 }, { ms: 420 });
      }
      e.rotulo(r(e, 'triunfo'), 88, 58, { tono: 'oro' });
      await e.espera(1500);
    };

    const juega = async (e) => {
      e.carta('b10', 128, 58, { giro: -4 });
      const mias = mano(e, ['c5', 'e4', 'b7']);
      await e.espera(500);
      for (const carta of mias) void e.late(carta, 1).catch(() => {});
      const letrero = e.rotulo(r(e, 'cualquiera'), 262, e.fija ? 104 : 58, { tono: 'claro' });
      await e.espera(1000);
      if (!e.fija) await e.quita(letrero);
      await e.arrastra(mias[0], 188, 60, { giro: 5 });
      await e.sueltaDedo();
      await e.espera(1200);
    };

    const gana = async (e) => {
      const alto = e.fija ? 62 : 88;
      const rey = e.carta('c12', e.fija ? 58 : 118, alto, { ancho: 60, giro: -5 });
      const tres = e.carta('c3', e.fija ? 112 : 202, alto, { ancho: 60, giro: 5, z: 6 });
      if (!e.fija) await e.surge(rey);
      await e.surge(tres);
      const alta = e.rotulo(r(e, 'alta'), e.fija ? 85 : 160, 170, { tono: 'claro' });
      await e.late(tres, 2);
      await e.espera(900);
      if (!e.fija) await e.quita(rey, tres, alta);
      const as = e.carta('c1', e.fija ? 208 : 118, alto, { ancho: 60, giro: -5 });
      await e.surge(as);
      const dos = e.carta('e2', e.fija ? 262 : 202, alto, { ancho: 60, giro: 5, z: 6 });
      await e.surge(dos);
      e.rotulo(r(e, 'manda'), e.fija ? 235 : 160, e.fija ? 140 : 170, { tono: 'oro' });
      if (!e.fija) e.confeti(202, 80, 12);
      await e.late(dos, 2);
      await e.espera(1300);
    };

    const roba = async (e) => {
      const [, , tapa, primera] = mazo(e, 160, 86);
      e.carta('e6', 126, 86, { giro: 90, z: 2 });
      mano(e, ['e4', 'b7'], { x: 146, paso: 44 });
      for (const x of [128, 162]) e.carta(null, x, 8, { tapada: true, z: 4 });
      const baza = [e.carta('c1', 236, 80, { giro: -6 }), e.carta('e2', 258, 86, { giro: 6, z: 7 })];
      await e.espera(700);
      await Promise.all(baza.map((carta, i) => e.pasa(carta, { x: 276 + i * 3, y: 164 + i * 2, escala: 0.8, giro: 80 + i * 8 }, { ms: 620 })));
      e.rotulo(r(e, 'primero'), 64, 146, { tono: 'oro' });
      await e.mueve(primera, 214, 168, { ms: 620, giro: 7, z: 12, flecha: true });
      if (!e.fija) await e.descubre(primera, 'o11');
      await e.espera(400);
      e.rotulo(r(e, 'despues'), 62, 36, { tono: 'claro' });
      await e.mueve(tapa, 196, 8, { ms: 620, flecha: true });
      await e.espera(1300);
    };

    const puntos = async (e) => {
      for (const [i, [numero, valor]] of [[1, 11], [3, 10], [12, 4], [11, 3], [10, 2]].entries()) {
        const x = 42 + i * 59;
        const carta = e.carta(`o${numero}`, x, 122, { ancho: 54 });
        await e.surge(carta);
        e.rotulo(String(valor), x, 52, { tono: i < 2 ? 'oro' : 'claro' });
        await e.espera(i < 2 ? 420 : 160);
      }
      await e.espera(1500);
    };

    const cambio = async (e) => {
      mazo(e, 176, 58);
      const rey = e.carta('e12', 140, 58, { giro: 90, z: 2 });
      const mias = mano(e, ['b5', 'e7', 'c2']);
      const siete = mias[1];
      const hueco = e.donde(siete);
      await e.espera(500);
      await e.toca(siete);
      await e.sueltaDedo();
      if (e.fija) {
        e.flecha([146, 118], [120, 92], { curva: -0.2 });
        e.flecha([152, 88], [174, 114], { tono: 'claro', curva: -0.2 });
      } else {
        await e.mueve(rey, 74, 78, { giro: 0, ms: 480 });
        await e.mueve(siete, 140, 58, { giro: 90, ms: 560 });
        siete.style.zIndex = 2;
        rey.style.zIndex = 9;
        await e.pasa(rey, hueco, { ms: 560, arco: 16 });
        await e.late(rey, 1);
      }
      await e.espera(1500);
    };

    const meta = async (e) => {
      const monton = (x, cuantas) => Array.from({ length: cuantas }, (_nada, i) => e.carta(null, x + ((i * 7) % 5) - 2, 112 - i * 2.2, { ancho: 58, tapada: true, giro: ((i * 37) % 13) - 6, z: 3 + i }));
      monton(92, 9);
      monton(228, 8);
      e.rotulo(r(e, 'tu'), 92, 172, { tono: 'claro' });
      e.rotulo(r(e, 'rival'), 228, 172, { tono: 'tinta' });
      const cifra = (x, tono) => e.rotulo('0', x, 98, { tono, escala: 1.7 });
      const [mia, suya] = [cifra(92, 'oro'), cifra(228, 'claro')];
      const pasos = e.fija ? [1] : Array.from({ length: 14 }, (_nada, i) => (i + 1) / 14);
      for (const parte of pasos) {
        await e.espera(70);
        mia.textContent = String(Math.round(61 * parte));
        suya.textContent = String(Math.round(59 * parte));
      }
      await e.espera(250);
      e.rotulo(r(e, 'ganas'), 160, 26, { tono: 'bien' });
      e.confeti(92, 90);
      await e.late(mia, 2);
      await e.espera(1300);
    };

    const trueque = (e) => {
      mazo(e, 214, 74, { ancho: 60 });
      e.carta('e12', 164, 74, { giro: 90, z: 2, ancho: 60 });
      e.carta('e7', 60, 92, { ancho: 60, giro: -6 });
      e.flecha([92, 48], [136, 40], { curva: -0.2 });
      e.flecha([150, 114], [96, 136], { tono: 'claro', curva: -0.2 });
    };

    const asientos = (e) => {
      const alrededor = { x: 160, y: 100 };
      e.pon(e.el('span', { style: { 'border-radius': '50%', background: 'rgb(255 255 255/.12)', 'box-shadow': 'inset 0 0 0 3px rgb(255 214 104/.8)' } }), alrededor.x, alrededor.y, { ancho: 128, alto: 84, z: 1 });
      e.flecha([160, 128], [160, 72], { curva: 0 });
      e.flecha([160, 72], [160, 128], { curva: 0 });
      e.rotulo(r(e, 'tu'), 160, 172, { tono: 'oro' });
      e.rotulo(r(e, 'pareja'), 160, 28, { tono: 'oro' });
      e.rotulo(r(e, 'rival'), 50, 100, { tono: 'tinta' });
      e.rotulo(r(e, 'rival'), 270, 100, { tono: 'tinta' });
    };

    const texto = (clave) => Nucleo.texto(`guia.brisca.${clave}`);
    const conPuntos = [[1, 11], [3, 10], [12, 4], [11, 3], [10, 2]];

    return {
      pasos: [
        { id: 'reparto', escena: reparto },
        { id: 'juega', escena: juega },
        { id: 'gana', escena: gana },
        { id: 'roba', escena: roba },
        { id: 'puntos', escena: puntos },
        { id: 'cambio', escena: cambio, si: (opciones) => opciones.swap !== 'none' },
        { id: 'meta', escena: meta },
      ],
      secciones: [
        { id: 'objetivo' },
        { id: 'preparacion' },
        { id: 'turno', piezas: { orden: () => Guia.cartas([1, 3, 12, 11, 10, 7, 6, 5, 4, 2].map((numero) => ({ carta: `c${numero}` }))) } },
        { id: 'puntuacion', piezas: { valores: () => Guia.cartas(conPuntos.map(([numero, valor]) => ({ carta: `o${numero}`, valor, pie: texto(`puntuacion.${numero}`) }))) } },
        { id: 'especiales', piezas: { cambio: () => Guia.lamina(trueque, texto('especiales.escena'), { ancho: 280, alto: 160 }) } },
        { id: 'parejas', icono: 'gente', piezas: { asientos: () => Guia.lamina(asientos, texto('parejas.escena')) } },
        { id: 'final' },
        { id: 'consejos' },
      ],
      mesa: [
        { id: 'wins', inicial: 1, valores: [1, 2, 3] },
        { id: 'swap', inicial: 'seven_two', valores: ['none', 'seven', 'seven_two'] },
      ],
      asientos: [2, 3, 4],
    };
  })();

  Guia.registrar('brisca', brisca);
})();
