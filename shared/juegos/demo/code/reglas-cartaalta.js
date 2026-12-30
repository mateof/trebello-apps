defineGame('cartaalta', {
  options(input, { seats }) {
    return { bazas: [3, 5, 7, 10, 20].includes(input?.bazas) && input.bazas * seats <= 40 ? input.bazas : 5, comodin: input?.comodin === true, parejas: input?.parejas === true };
  },
  setup(ctx) {
    const mazo = [];
    for (const palo of 'oceb') for (const numero of [1, 2, 3, 4, 5, 6, 7, 10, 11, 12]) mazo.push(`${palo}${numero}`);
    if (ctx.options.comodin) mazo.push('j1');
    const barajado = ctx.random.shuffle(mazo);
    const manos = Array.from({ length: ctx.seats }, (_nada, i) => barajado.slice(i * ctx.options.bazas, (i + 1) * ctx.options.bazas));
    return { state: { manos, mesa: [], bazas: Array(ctx.seats).fill(0), turno: 0, quedan: 40 - ctx.seats * ctx.options.bazas, fin: null }, events: [{ type: 'reparto' }] };
  },
  act(state, action, ctx) {
    if (action?.tipo !== 'jugar') throw illegal('accion');
    const mano = state.manos[ctx.seat];
    if (!mano.includes(action.carta)) throw illegal('no_la_tienes');
    state.manos[ctx.seat] = mano.filter((carta) => carta !== action.carta);
    state.mesa.push({ asiento: ctx.seat, carta: action.carta });
    const events = [{ type: 'jugada', asiento: ctx.seat, carta: action.carta }];
    state.turno = (ctx.seat + 1) % ctx.seats;
    if (state.mesa.length === ctx.seats) {
      const fuerza = ({ carta }) => (carta[0] === 'j' ? 99 : Number(carta.slice(1)) === 1 ? 13 : Number(carta.slice(1)));
      const mejor = state.mesa.reduce((a, b) => (fuerza(b) > fuerza(a) ? b : a));
      state.bazas[mejor.asiento] += 1;
      state.turno = mejor.asiento;
      events.push({ type: 'baza', asiento: mejor.asiento });
      state.mesa = [];
      if (state.manos.every((cartas) => !cartas.length)) {
        if (ctx.options.parejas && ctx.seats === 4) state.bazas = state.bazas.map((n, i) => n + state.bazas[(i + 2) % 4]);
        const mas = Math.max(...state.bazas);
        const ganan = state.bazas.flatMap((n, i) => (n === mas ? [i] : []));
        state.fin = { winners: ganan.length === ctx.seats ? [] : ganan, draw: ganan.length === ctx.seats, scores: state.bazas, reason: 'bazas' };
      }
    }
    return { state, events };
  },
  view(state, seat) {
    return { mano: seat === null ? null : state.manos[seat], cuentas: state.manos.map((mano) => mano.length), mesa: state.mesa, bazas: state.bazas, mazo: state.quedan };
  },
  turn(state) {
    return state.fin ? [] : [state.turno];
  },
  result(state) {
    return state.fin;
  },
  timeout(state, seat, ctx) {
    return this.act(state, { tipo: 'jugar', carta: ctx.random.pick(state.manos[seat]) }, { ...ctx, seat });
  },
  leave() {
    return null;
  },
});
