{
  const { texto } = Nucleo;
  const COLOR = '#2b5d9b';
  const LISTAS = { facil: 'cartablancaFacil', normal: 'cartablancaNormal', dificil: 'cartablancaDificil' };
  const NODOS_DE_PISTA = 5000;

  function* pensar(estado) {
    const busqueda = ResolverCartaBlanca.buscar(estado, { nodos: NODOS_DE_PISTA });
    let salida = busqueda.avanzar(20);
    while (!salida) {
      yield;
      salida = busqueda.avanzar(20);
    }
    return salida;
  }

  async function pista(estado, api) {
    const salida = await api.trabajar(pensar(estado), { mensaje: texto('sl.pensando') });
    if (!salida) return null;
    if (salida.gana) return { jugada: salida.pasos[0], plan: salida.pasos };
    return { jugada: null, motivo: salida.gana === false ? 'cartablanca.perdida' : 'cartablanca.nolose' };
  }

  Pasatiempos.registrar('cartablanca', {
    color: COLOR,
    portada: () =>
      MesaSolitario.portadaDe(
        [
          { carta: 0, x: 70, y: 86, giro: -8 },
          { carta: 13, x: 130, y: 80, giro: -3 },
          { carta: 39, x: 190, y: 80, giro: 3 },
          { carta: 26, x: 250, y: 86, giro: 8 },
          { carta: 24, x: 160, y: 168, giro: 0, escala: 0.46 },
        ],
        COLOR,
      ),
    niveles: [
      { id: 'facil', etiqueta: texto('cartablanca.n.facil'), detalle: texto('cartablanca.n.facil.detalle') },
      { id: 'normal', etiqueta: texto('cartablanca.n.normal'), detalle: texto('cartablanca.n.normal.detalle') },
      { id: 'dificil', etiqueta: texto('cartablanca.n.dificil'), detalle: texto('cartablanca.n.dificil.detalle') },
    ],
    nivelInicial: 'facil',
    diario: (_dia, semana) => (semana > 4 ? 'dificil' : semana % 2 ? 'normal' : 'facil'),
    ajustes: MesaSolitario.ajustes(),
    ayuda: [
      { titulo: texto('cartablanca.ayuda.1.titulo'), texto: texto('cartablanca.ayuda.1'), figura: () => MesaSolitario.figura([[7, 44, 40], [19, 64, 70]]) },
      { titulo: texto('cartablanca.ayuda.2.titulo'), texto: texto('cartablanca.ayuda.2') },
      { titulo: texto('cartablanca.ayuda.3.titulo'), texto: texto('cartablanca.ayuda.3'), figura: () => MesaSolitario.figura([[8, 34, 40], [20, 54, 60], [6, 74, 80]]) },
      { titulo: texto('cartablanca.ayuda.4.titulo'), texto: texto('cartablanca.ayuda.4') },
      { titulo: texto('sl.ayuda.manejo.titulo'), texto: texto('sl.ayuda.manejo') },
    ],
    montar(raiz, api) {
      return MesaSolitario.montar(raiz, api, {
        motor: MotorCartaBlanca,
        opciones: {},
        izquierda: ['l0', 'l1', 'l2', 'l3'],
        derecha: ['b0', 'b1', 'b3', 'b2'],
        semilla: () => MesaSolitario.deLista(LISTAS[api.nivel], api),
        progreso: ({ bases }) => bases.reduce((suma, cuantas) => suma + cuantas, 0) / 52,
        robar: () => null,
        pista,
        final: (_estado, { jugadas }) => ({ detalles: [[texto('sl.final.movimientos'), jugadas]] }),
      });
    },
  });
}
