{
  const { texto } = Nucleo;
  const COLOR = '#1c7a55';
  const prima = (segundos) => (segundos < 30 ? 0 : Math.round(700000 / segundos));

  const tapa = (tapadas, carta) => Array.from({ length: tapadas }, (_nada, i) => ({ carta: null, x: 0, y: i * 9 })).concat({ carta, x: 0, y: tapadas * 9 });
  const columna = (x, tapadas, carta) => tapa(tapadas, carta).map((una) => ({ ...una, x, y: 112 + una.y, escala: 0.36 }));

  Pasatiempos.registrar('klondike', {
    color: COLOR,
    portada: () => MesaSolitario.portadaDe([...columna(58, 1, 12), ...columna(126, 2, 23), ...columna(194, 3, 48), ...columna(262, 4, 26)], COLOR),
    niveles: [
      { id: 'facil', etiqueta: texto('klondike.n.facil'), detalle: texto('klondike.n.facil.detalle') },
      { id: 'dificil', etiqueta: texto('klondike.n.dificil'), detalle: texto('klondike.n.dificil.detalle') },
    ],
    nivelInicial: 'facil',
    diario: (_dia, semana) => (semana > 4 ? 'dificil' : 'facil'),
    medida: { por: 'puntos', mayorEsMejor: true, formato: (n) => texto('sl.puntos', { n }) },
    ajustes: [{ id: 'ganables', etiqueta: texto('sl.ajuste.ganables'), ayuda: texto('sl.ajuste.ganables.ayuda'), inicial: true }, ...MesaSolitario.ajustes()],
    ayuda: [
      { titulo: texto('klondike.ayuda.1.titulo'), texto: texto('klondike.ayuda.1'), figura: () => MesaSolitario.figura([[0, 56, 56]]) },
      { titulo: texto('klondike.ayuda.2.titulo'), texto: texto('klondike.ayuda.2'), figura: () => MesaSolitario.figura([[7, 44, 40], [19, 64, 70]]) },
      { titulo: texto('klondike.ayuda.3.titulo'), texto: texto('klondike.ayuda.3'), figura: () => MesaSolitario.figura([[null, 36, 56], [22, 74, 56]]) },
      { titulo: texto('klondike.ayuda.4.titulo'), texto: texto('klondike.ayuda.4') },
      { titulo: texto('sl.ayuda.manejo.titulo'), texto: texto('sl.ayuda.manejo') },
    ],
    montar(raiz, api) {
      const robar = api.nivel === 'dificil' ? 3 : 1;
      return MesaSolitario.montar(raiz, api, {
        motor: MotorKlondike,
        opciones: { robar },
        izquierda: ['b0', 'b1', 'b3', 'b2'],
        derecha: ['ds', 'mz'],
        semilla: () => (api.diario || api.ajuste('ganables') ? MesaSolitario.deLista(`klondike${robar}`, api) : MesaSolitario.suelta(api)),
        progreso: ({ bases }) => bases.reduce((suma, cuantas) => suma + cuantas, 0) / 52,
        robar: (estado) => (estado.mazo.length ? 'mzds1' : estado.descarte.length ? 'dsmz1' : null),
        pista: async (estado) => ({ jugada: MotorKlondike.pista(estado) }),
        final: ({ puntos }, { segundos, jugadas }) => ({ puntos: puntos + prima(segundos), detalles: [[texto('sl.final.movimientos'), jugadas], [texto('sl.final.prima'), prima(segundos)]] }),
        rotular({ actual, medidas, rotulo }) {
          const { x, y } = medidas.sitios.mz;
          rotulo('mazo', actual.mazo.length || null, { x: x + medidas.an - 24, y: y + medidas.al - 16 });
          rotulo('puntos', texto('sl.puntos', { n: actual.puntos }), null, 'sl-puntos');
        },
      });
    },
  });
}
