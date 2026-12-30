defineGame('saltarana', {
  setup() {
    return { state: { tablero: [1, 1, 1, 1, null, null, null, null, null, null, null, null, 0, 0, 0, 0], turno: 0, jugadas: 0, dado: 3, fin: null }, events: [] };
  },
  act(state, action, ctx) {
    const { de, a } = action ?? {};
    if (state.tablero[de] !== ctx.seat) throw illegal('no_es_tuya');
    if (!this.salidas(state.tablero, de).includes(a)) throw illegal('casilla');
    const comida = state.tablero[a];
    state.tablero[a] = ctx.seat;
    state.tablero[de] = null;
    state.turno = 1 - ctx.seat;
    state.jugadas += 1;
    state.dado = ctx.random.dice();
    const rivales = state.tablero.filter((ocupa) => ocupa === state.turno).length;
    if (!rivales || state.jugadas >= 40) state.fin = { winners: rivales ? [] : [ctx.seat], draw: rivales > 0, scores: null, reason: rivales ? 'jugadas' : 'captura' };
    return { state, events: [{ type: 'movida', de, a, comida: comida !== null, dado: state.dado }] };
  },
  salidas(tablero, de) {
    const [x, y] = [de % 4, Math.floor(de / 4)];
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([cx, cy]) => cx >= 0 && cy >= 0 && cx < 4 && cy < 4).map(([cx, cy]) => cy * 4 + cx).filter((a) => tablero[a] !== tablero[de]);
  },
  view(state, seat) {
    const legales = {};
    if (seat === state.turno && !state.fin) state.tablero.forEach((ocupa, i) => ocupa === seat && (legales[i] = this.salidas(state.tablero, i)));
    return { tablero: state.tablero, legales, dado: state.dado };
  },
  turn(state) {
    return state.fin ? [] : [state.turno];
  },
  result(state) {
    return state.fin;
  },
  timeout(state, seat, ctx) {
    const posibles = state.tablero.flatMap((ocupa, de) => (ocupa === seat ? this.salidas(state.tablero, de).map((a) => ({ de, a })) : []));
    return this.act(state, ctx.random.pick(posibles), { ...ctx, seat });
  },
  leave() {
    return null;
  },
});
