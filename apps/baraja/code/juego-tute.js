{
  const { el, texto, cuantos } = Nucleo;

  const FONDO = '<svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M0-96C30-96 40-80 62-76C80-72 90-58 88-36C86-18 96-10 96 4C96 40 60 74 0 96C-60 74-96 40-96 4C-96-10-86-18-88-36C-90-58-80-72-62-76C-40-80-30-96 0-96Z"/><path d="M0-86C26-86 36-71 58-67C73-64 81-53 79-35C77-17 86-9 86 4C86 34 54 65 0 86C-54 65-86 34-86 4C-86-9-77-17-79-35C-81-53-73-64-58-67C-36-71-26-86 0-86Z" stroke-dasharray="5 5"/><path d="M-46 24L-58-26L-28-6L0-48L28-6L58-26L46 24Z"/><path d="M-44 34H44V46H-44Z"/><circle cx="-58" cy="-32" r="6"/><circle cy="-55" r="7"/><circle cx="58" cy="-32" r="6"/><path d="M0-22L10-6L0 10L-10-6ZM-26 6L-20 14L-26 22L-32 14ZM26 6L32 14L26 22L20 14Z"/></svg>';

  Nucleo.estilo('tu-estilo', `
.tu-placa{display:grid;gap:6px;padding:8px 10px;border-radius:14px;color:#ffeec4;background:radial-gradient(120% 100% at 50% 0,rgb(255 210 130/.22),transparent 60%),linear-gradient(180deg,#4b0f1c,#2c0710);box-shadow:inset 0 0 0 1.5px #e7b95c,0 0 0 3px #7a4d16,0 0 0 4.5px #e7b95c,0 10px 14px -4px rgb(0 0 0/.65)}
.tu-fila{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 6px;align-items:center;font:650 .74rem/1.1 var(--t-font);text-align:left}
.tu-fila b{font:800 1.12rem/1 var(--display);font-variant-numeric:tabular-nums;color:var(--c)}
.tu-nombre{display:flex;align-items:center;gap:4px;min-width:0;height:20px;white-space:nowrap}
.tu-nombre em{font-style:normal;overflow:hidden;text-overflow:ellipsis}
.tu-riel{grid-column:1/-1;height:7px;border-radius:7px;background:rgb(255 255 255/.16);overflow:hidden}
.tu-riel i{display:block;height:100%;width:var(--w);border-radius:7px;background:var(--c);transition:width .5s cubic-bezier(.2,.8,.2,1)}
.tu-fila:nth-child(2) .tu-riel i{background-image:repeating-linear-gradient(115deg,transparent 0 4px,rgb(0 0 0/.35) 4px 6px)}
@container (min-aspect-ratio:1/1){.tu-placa{min-width:118px}.tu-nombre{flex-wrap:wrap;height:auto;min-height:20px}}
`);

  const suma = (melds, asientos) => melds.filter(({ seat }) => asientos.includes(seat)).reduce((total, { value }) => total + value, 0);

  Mesa.registrar('tute', {
    sinRotulo: true,
    opciones: [
      Bazas.opcion('tute.mode', ['points', 'hands'], 'points'),
      Bazas.opcion('tute.wins', [1, 2, 3], 1),
      Bazas.opcion('tute.tute', ['match', 'game', 'off'], 'match'),
      Bazas.opcion('tute.swap', ['seven_two', 'seven', 'none'], 'seven_two', (_opciones, asientos) => asientos === undefined || asientos === 2),
    ],
    equipos: (i, asientos) => (asientos === 4 ? i % 2 : null),
    motivos: { finished: ({ options }) => (options.wins > 1 ? texto('tute.motivo.finished', { n: options.wins }) : texto(options.mode === 'hands' ? 'tute.motivo.hand' : 'tute.motivo.points')), abandoned: texto('brisca.motivo.abandoned'), tute: texto('tute.motivo.tute') },
    errores: { must_follow: texto('tute.error.must_follow'), cannot_meld: texto('tute.error.cannot_meld'), cannot_swap: texto('brisca.error.cannot_swap'), not_your_card: texto('brisca.error.not_your_card'), not_now: texto('brisca.error.not_now') },
    estado: Bazas.estado((vista) => (vista.strict ? true : null)),
    montar(raiz, api) {
      function cuenta(vista, last) {
        const lados = Bazas.bandos(vista, api);
        const gana = lados.find(({ side }) => side === last.winner);
        const quien = { nombre: gana?.nombre ?? '' };
        const voz = !gana ? '' : gana.mio ? (vista.teams ? 'ganais' : 'ganas') : vista.teams && api.yo !== null ? 'ganan' : 'gana';
        const titulo = last.reason === 'more' ? texto('tute.fin.more') : texto(`tute.fin.${last.reason.startsWith('tute') ? 'tute' : last.reason}.${voz}`, quien);
        const cantes = lados.map(({ asientos }) => suma(last.melds, asientos));
        const ultimas = lados.map(({ asientos }) => (asientos.includes(last.lastTrick) ? 10 : 0));
        const arrastre = lados.map(({ side }) => last.totals[side] - last.points[side]);
        return Bazas.hoja(titulo, [
          Bazas.desglose(lados.map(({ nombre }) => nombre), [
            { rotulo: texto('tute.fila.cartas'), valores: lados.map(({ side }, i) => last.points[side] - cantes[i] - ultimas[i]) },
            { rotulo: texto('tute.fila.cantes'), valores: cantes.map((n) => (n ? `+${n}` : '0')) },
            { rotulo: texto('tute.fila.ultimas'), valores: ultimas.map((n) => (n ? `+${n}` : '0')) },
            arrastre.some(Boolean) ? { rotulo: texto('tute.fila.arrastre'), valores: arrastre.map((n) => (n ? `+${n}` : '0')) } : null,
            { rotulo: texto('tute.fila.total'), valores: lados.map(({ side }) => last.totals[side]), total: true },
          ]),
          vista.options.wins > 1 ? el('div', { class: 'bz-duelo', data: { paso: 1 } }, lados.map(({ side, nombre }) => el('span', { class: side === last.winner ? 'bz-gana' : '' }, nombre, Bazas.pips(last.wins[side], vista.options.wins)))) : null,
        ], texto(last.reason === 'more' ? 'tute.fin.pie.more' : vista.goal ? 'tute.fin.pie' : 'tute.fin.pie.hands'));
      }

      const mesa = Bazas.montar(raiz, api, {
        clase: 'tu',
        tinta: 'azul',
        fondo: FONDO,
        puntos: true,
        estricta: (vista) => (vista.strict ? true : null),
        cuenta,
        marcador(vista) {
          const lados = Bazas.bandos(vista, api);
          const meta = vista.goal ?? 130;
          return {
            contenido: el('span', { class: 'tu-placa' }, lados.map(({ side, nombre, asientos }, i) => el('span', { class: 'tu-fila', style: { '--c': ['#ffd668', '#a9d4ff'][i], '--w': `${Math.min(100, (vista.totals[side] / meta) * 100)}%` } }, el('span', { class: 'tu-nombre' }, el('em', {}, nombre), vista.options.wins > 1 ? Bazas.pips(vista.wins[side], vista.options.wins) : null, vista.melds.filter(({ seat }) => asientos.includes(seat)).map(Bazas.fichaCante)), el('b', {}, String(vista.totals[side])), el('span', { class: 'tu-riel' }, el('i', {}))))),
            rotulo: lados.map(({ side, nombre }) => `${nombre}: ${cuantos('brisca.c.puntos', vista.totals[side])}`).join(', '),
          };
        },
        marcas: (jugador, vista) => ({ ...(vista.stock ? {} : { cartas: jugador.cards }), nodo: Bazas.bazasDe(jugador.tricks) }),
        detalle: (vista) => [vista.last ? cuenta(vista, vista.last) : null, Bazas.chuleta()],
        async alGanar({ winner, points }, { corro, tabla }) {
          if (points >= 10) mesa.monedas(Math.min(9, Math.round(points / 3)), corro, winner === api.yo ? tabla : api.avatar(winner));
        },
        al: { declare: (evento) => Bazas.cantar(mesa, evento) },
        acciones: (vista) => Bazas.botonesCante(vista, api).concat(Bazas.botonCambio(vista, api)),
        marcar: (vista) => Bazas.cartasCante(vista).concat(vista.legal.filter(({ type }) => type === 'swap').map(({ card }) => card)),
      });
      return mesa.instancia;
    },
  });
}
