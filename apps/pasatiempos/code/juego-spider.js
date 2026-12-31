{
  const { texto } = Nucleo;
  const COLOR = '#7a3560';
  const PALOS = { facil: 1, normal: 2, dificil: 4 };

  async function pista(estado, api) {
    const salida = await api.trabajar(ResolverSpider.buscar(estado, { haz: 12 }), { mensaje: texto('sl.pensando') });
    if (!salida) return null;
    const plan = salida.gana ? salida.pasos : MotorSpider.plan(estado);
    return { jugada: plan[0], plan };
  }

  Pasatiempos.registrar('spider', {
    color: COLOR,
    portada: () => MesaSolitario.portadaDe([12, 11, 10, 9, 8].map((carta, i) => ({ carta, x: 76 + i * 42, y: 136 - Math.sin((i / 4) * Math.PI) * 26, giro: -18 + i * 9, escala: 0.5 })), COLOR),
    niveles: [
      { id: 'facil', etiqueta: texto('spider.n.facil'), detalle: texto('spider.n.facil.detalle') },
      { id: 'normal', etiqueta: texto('spider.n.normal'), detalle: texto('spider.n.normal.detalle') },
      { id: 'dificil', etiqueta: texto('spider.n.dificil'), detalle: texto('spider.n.dificil.detalle') },
    ],
    nivelInicial: 'facil',
    diario: (_dia, semana) => (semana > 4 ? 'normal' : 'facil'),
    medida: { por: 'puntos', mayorEsMejor: true, formato: (n) => texto('sl.puntos', { n }) },
    ajustes: MesaSolitario.ajustes().filter(({ id }) => id !== 'subir'),
    ayuda: [
      { titulo: texto('spider.ayuda.1.titulo'), texto: texto('spider.ayuda.1'), figura: () => MesaSolitario.figura([[12, 34, 56], [11, 56, 56], [10, 78, 56]]) },
      { titulo: texto('spider.ayuda.2.titulo'), texto: texto('spider.ayuda.2'), figura: () => MesaSolitario.figura([[7, 44, 40], [6, 64, 70]]) },
      { titulo: texto('spider.ayuda.3.titulo'), texto: texto('spider.ayuda.3'), figura: () => MesaSolitario.figura([[null, 44, 56], [null, 56, 56], [null, 68, 56]]) },
      { titulo: texto('spider.ayuda.4.titulo'), texto: texto('spider.ayuda.4') },
      { titulo: texto('sl.ayuda.manejo.titulo'), texto: texto('sl.ayuda.manejo') },
    ],
    montar(raiz, api) {
      const palos = PALOS[api.nivel];
      return MesaSolitario.montar(raiz, api, {
        motor: MotorSpider,
        opciones: { palos },
        reparte: 10,
        izquierda: ['cc'],
        derecha: ['mz'],
        semilla: () => (palos < 4 ? MesaSolitario.deLista(`spider${palos}`, api) : MesaSolitario.suelta(api)),
        progreso: ({ completas }) => completas.length / 8,
        robar: (estado) => (MotorSpider.reparte(estado) ? 'mzcc1' : null),
        sinRobo: ({ mazo }) => (mazo.length ? 'spider.hayhueco' : 'spider.sinmazo'),
        pista,
        final: ({ puntos }, { jugadas }) => ({ puntos, detalles: [[texto('sl.final.movimientos'), jugadas]] }),
        rotular({ actual, medidas, rotulo }) {
          const { x, y } = medidas.sitios.mz;
          rotulo('mazo', actual.mazo.length ? actual.mazo.length / 10 : null, { x: x + medidas.an - 24, y: y + medidas.al - 16 });
          rotulo('completas', `${actual.completas.length}/8`, { x: medidas.sitios.cc.x, y: medidas.sitios.cc.y + medidas.al - 16 });
          rotulo('puntos', texto('sl.puntos', { n: actual.puntos }), null, 'sl-puntos');
        },
      });
    },
  });
}
