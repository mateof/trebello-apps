{
  const { el, texto, cuantos, icono, dibujo } = Nucleo;

  const FONDO = '<svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle r="94"/><circle r="87" stroke-dasharray="2 6"/><g transform="rotate(-38)"><path d="M-22-62H22V-20H-22ZM-28-68H28V-58H-28ZM-28-24H28V-14H-28Z"/><path d="M-6-14L-4 62C-4 68 4 68 4 62L6-14"/></g><path d="M-52 58H20M-60 68H28"/><path d="M52-40L58-26L72-24L62-14L64 0L52-7L40 0L42-14L32-24L46-26Z"/></svg>';

  const MAZO = '<svg viewBox="0 0 200 150" class="su-mazo" aria-hidden="true"><g stroke="#2b140b" stroke-width="4" stroke-linejoin="round"><ellipse cx="66" cy="128" rx="58" ry="14" fill="#5b2f17"/><ellipse cx="66" cy="120" rx="58" ry="14" fill="#a5673a"/><ellipse cx="66" cy="119" rx="40" ry="8" fill="#7d4a27" stroke-width="2.5"/></g><g class="su-golpe" stroke="#2b140b" stroke-width="4" stroke-linejoin="round"><path d="M84 66L186 92C194 94 192 106 184 104L80 82Z" fill="#c98a52"/><path d="M36 38H96V112H36Z" fill="#8f5227"/><path d="M42 44H58V106H42Z" fill="#c98a52" stroke="none"/><path d="M28 30H104V48H28ZM28 100H104V118H28Z" fill="#e7b95c"/><path d="M33 35H70M33 105H70" stroke="#fff2c8" stroke-width="3" stroke-linecap="round"/></g></svg>';

  Nucleo.estilo('su-estilo', `
.su-atril{display:grid;gap:6px;padding:8px 10px;border-radius:12px;color:#fff1d6;background:linear-gradient(180deg,rgb(255 220 160/.2),transparent 40%),repeating-linear-gradient(92deg,rgb(0 0 0/.13) 0 2px,transparent 2px 9px),#6b3a20;box-shadow:inset 0 0 0 1.5px rgb(255 214 150/.5),0 0 0 3px #3b1c0d,0 10px 14px -4px rgb(0 0 0/.65)}
.su-lote{display:flex;align-items:center;gap:6px;min-height:28px;font:650 .74rem/1.15 var(--t-font);text-align:left}
.su-lote .bz-chapa{position:static;translate:none;flex:none}
.su-lote b{font:800 1.5rem/1 var(--display);color:#ffd668;font-variant-numeric:tabular-nums}
.su-lote>span:last-child{min-width:0}
.su-lote svg{flex:none}
.su-riel{height:8px;border-radius:8px;background:rgb(0 0 0/.4);overflow:hidden}
.su-riel i{display:block;height:100%;width:var(--w);background:linear-gradient(90deg,#f3b233,#ffe28a);border-radius:8px;transition:width .5s cubic-bezier(.2,.8,.2,1)}
.su-tanteo{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px;font:600 .7rem/1.15 var(--t-font)}
.su-tanteo span{display:flex;justify-content:center;gap:4px;align-items:baseline;min-width:0;white-space:nowrap}
.su-tanteo em{font-style:normal;overflow:hidden;text-overflow:ellipsis}
.su-tanteo b{font-weight:800;font-size:.9rem;font-variant-numeric:tabular-nums}
.su-tanteo[data-lados="3"] span,.su-tanteo[data-lados="4"] span{flex-direction:column;align-items:center;gap:1px}
.su-ronda{display:flex;justify-content:space-evenly;gap:4px}
.su-puja{display:flex;flex-direction:column;align-items:center;gap:2px;width:72px;font-size:.74rem;font-weight:650;min-width:0}
.su-puja>span:last-child{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.su-pala{position:relative;width:46px;height:46px;margin-bottom:13px;border-radius:50%;display:grid;place-items:center;font:800 1.12rem/1 var(--display);background:#fff;color:#241a2e;box-shadow:inset 0 0 0 3px #a8346b,0 3px 6px -2px rgb(0 0 0/.5);font-variant-numeric:tabular-nums}
.su-pala::before{content:"";position:absolute;left:50%;top:calc(100% - 3px);width:9px;height:16px;margin-left:-4.5px;border-radius:0 0 4px 4px;background:#a5673a;box-shadow:inset 0 0 0 1px #5b2f17;z-index:-1}
.su-puja{isolation:isolate}
.su-puja[data-voz=alta] .su-pala{background:linear-gradient(180deg,#ffe89c,#f3b233);box-shadow:inset 0 0 0 3px #7d4f0b,0 0 0 4px rgb(243 178 51/.4)}
.su-puja[data-voz=pasa] .su-pala{background:#d9cbb0;color:#5e4a33;box-shadow:inset 0 0 0 2px #a48d66;font:750 .7rem/1 var(--t-font);rotate:14deg}
.su-puja[data-voz=pasa]{color:#5e4a33}
.su-puja[data-habla=si]>span:last-child{background:#241a2e;color:#ffd668;border-radius:99px;padding:1px 8px}
.su-palos{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
.bz .su-palo{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;min-height:86px;padding:6px 2px;border:0;border-radius:15px;background:#fff;color:#241a2e;box-shadow:inset 0 0 0 1.5px rgb(90 60 20/.28);font-size:.78rem;font-weight:700;line-height:1.1}
.bz .su-palo[aria-pressed=true]{background:linear-gradient(180deg,#ffe89c,#f6c04a);box-shadow:inset 0 0 0 3px #7d4f0b;translate:0 -3px}
.su-palo small{font-size:.68rem;font-weight:650;color:#5e4a33;min-height:1.1em}
.su-mazo{width:clamp(120px,46cqw,210px);margin-bottom:-6px;overflow:visible}
.su-golpe{transform-box:view-box;transform-origin:186px 98px}
@container (min-aspect-ratio:1/1){.su-atril{min-width:128px}}
@container (min-aspect-ratio:1/1) and (max-height:380px){.bz .su-palo{min-height:66px}.su-pala{width:38px;height:38px;margin-bottom:9px;font-size:.98rem}.su-mazo{width:110px}}
`);

  const ultimaVoz = (historia, seat) => historia.findLast((voz) => voz.seat === seat);

  Mesa.registrar('subastado', {
    reglas: texto('subastado.reglas'),
    sinRotulo: true,
    opciones: [
      Bazas.interruptor('subastado.pairs', true, (_opciones, asientos) => asientos === undefined || asientos === 4),
      Bazas.opcion('subastado.target', [300, 500, 1000], 500),
      Bazas.opcion('subastado.minimum', [50, 60, 70, 80], 60),
      Bazas.opcion('subastado.step', [5, 10], 10),
      Bazas.opcion('subastado.allPass', ['redeal', 'last'], 'redeal'),
      Bazas.opcion('subastado.lead', ['mano', 'bidder'], 'mano'),
    ],
    equipos: (i, asientos, opciones) => (asientos === 4 && opciones.pairs !== false ? i % 2 : null),
    motivos: { finished: texto('subastado.motivo.finished'), abandoned: texto('brisca.motivo.abandoned'), hand_limit: texto('subastado.motivo.hand_limit') },
    errores: { bad_amount: texto('subastado.error.bad_amount'), must_bid: texto('subastado.error.must_bid'), bad_suit: texto('subastado.error.bad_suit'), must_follow: texto('tute.error.must_follow'), cannot_meld: texto('tute.error.cannot_meld'), not_your_card: texto('brisca.error.not_your_card'), not_now: texto('brisca.error.not_now') },
    estado(foto, api) {
      const vista = foto.view;
      if (!vista) return '';
      if (vista.phase === 'auction' && api.meToca) return texto(vista.auction.forced ? 'subastado.estado.obligado' : 'subastado.estado.puja');
      if (vista.phase === 'trump') return api.meToca ? texto('subastado.estado.triunfo') : texto('subastado.estado.elige', { nombre: api.nombre(vista.contract.seat) });
      return Bazas.estado(() => true)(foto, api);
    },
    montar(raiz, api) {
      const { fx } = api;

      function cuenta(vista, last) {
        const { contract, rows, totals } = last;
        const lados = Bazas.bandos(vista, api).filter(({ side }) => rows.some((fila) => fila.side === side));
        const dato = lados.map(({ side }) => rows.find((fila) => fila.side === side));
        const mio = api.yo !== null && vista.players[api.yo].side === contract.side;
        const nombre = lados.find(({ side }) => side === contract.side).nombre;
        const titulo = texto(`subastado.fin.${contract.made ? 'cumple' : 'falla'}.${mio ? (vista.teams ? 'vosotros' : 'tu') : vista.teams && api.yo !== null ? 'ellos' : 'otro'}`, { nombre, puntos: contract.points, puja: contract.bid });
        const signo = (n) => (n > 0 ? `+${n}` : String(n));
        return Bazas.hoja(titulo, [
          el('p', { class: 'bz-papel-pie' }, texto('subastado.fin.trato', { puja: contract.bid, puntos: contract.points, triunfo: Bazas.nombrePalo(last.trump) })),
          Bazas.desglose(lados.map((lado) => lado.nombre), [
            { rotulo: texto('tute.fila.cartas'), valores: dato.map((fila) => fila.cards) },
            { rotulo: texto('tute.fila.cantes'), valores: dato.map((fila) => signo(fila.melds)) },
            { rotulo: texto('tute.fila.ultimas'), valores: dato.map((fila) => signo(fila.last)) },
            { rotulo: texto('subastado.fila.apunta'), valores: dato.map((fila) => signo(fila.added)), total: true },
            { rotulo: texto('subastado.fila.total'), valores: lados.map(({ side }) => totals[side]) },
          ]),
        ], texto(contract.made ? 'subastado.fin.pie.cumple' : vista.teams ? 'subastado.fin.pie.falla' : 'subastado.fin.pie.solo', { puja: contract.bid }));
      }

      function lote(vista) {
        const { contract } = vista;
        if (!vista.trump || !contract) return null;
        const hecho = contract.needs === 0;
        return [
          el('span', { class: 'su-lote' }, Bazas.chapa(api, contract.seat), el('b', {}, String(contract.bid)), el('span', {}, hecho ? [icono('visto', { tam: 15 }), ' ', texto('subastado.hecho')] : cuantos('subastado.faltan', contract.needs))),
          el('span', { class: 'su-riel', style: { '--w': `${Math.min(100, ((contract.bid - contract.needs) / contract.bid) * 100)}%` } }, el('i', {})),
        ];
      }

      function ronda(vista) {
        return el('div', { class: 'su-ronda' }, vista.order.toSorted((a, b) => ((a - vista.first + api.asientos) % api.asientos) - ((b - vista.first + api.asientos) % api.asientos)).map((seat) => {
          const voz = ultimaVoz(vista.auction.history, seat);
          const pasa = vista.auction.passed[seat];
          const alta = vista.contract?.seat === seat;
          return el('span', { class: 'su-puja', data: { voz: pasa ? 'pasa' : alta ? 'alta' : 'espera', habla: vista.turn.includes(seat) ? 'si' : 'no' } }, el('span', { class: 'su-pala' }, pasa ? texto('subastado.paso') : String(voz?.amount ?? '…')), el('span', {}, Bazas.corto(api.nombre(seat))));
        }));
      }

      function panelSubasta(vista) {
        const panel = el('div', { class: 'bz-panel' }, ronda(vista));
        if (!api.meToca || !vista.auction.next) return panel;
        const { min, max, step } = vista.auction.next;
        const pujar = el('button', { type: 'button', class: 'mz-boton mz-oro', onclick: () => api.actuar({ type: 'bid', amount: eleccion.valor() }) });
        const eleccion = Bazas.selector({ min, max, paso: step, valor: min, atajos: [20, 50], etiqueta: texto('subastado.tupuja'), alCambiar: (n) => (pujar.textContent = texto('subastado.pujar', { n })) });
        panel.append(eleccion.nodo, el('div', { class: 'bz-fila' }, vista.auction.forced ? null : el('button', { type: 'button', class: 'mz-boton', onclick: () => api.actuar({ type: 'pass' }) }, texto('subastado.pasar')), pujar));
        return panel;
      }

      function panelTriunfo(vista) {
        let elegido = null;
        const confirmar = el('button', { type: 'button', class: 'mz-boton mz-oro', disabled: true, onclick: () => api.actuar({ type: 'trump', suit: elegido }) }, texto('subastado.toca'));
        const botones = ['o', 'c', 'e', 'b'].map((suit) => {
          const mias = vista.hand.filter((carta) => carta[0] === suit);
          const canta = mias.includes(`${suit}12`) && mias.includes(`${suit}11`);
          return el('button', { type: 'button', class: 'su-palo', 'aria-pressed': 'false', data: { palo: suit }, onclick: () => {
            elegido = suit;
            botones.forEach((boton) => boton.setAttribute('aria-pressed', String(boton.dataset.palo === suit)));
            confirmar.disabled = false;
            confirmar.textContent = texto('subastado.jugar', { palo: Bazas.nombrePalo(suit) });
            api.sonar('coger');
          } }, Bazas.simbolo(suit, 38), cuantos('subastado.cartas', mias.length), el('small', {}, canta ? texto('subastado.cantas') : ''));
        });
        return el('div', { class: 'bz-panel' }, el('p', { class: 'bz-panel-titulo' }, texto('subastado.elige', { n: vista.contract.bid })), el('div', { class: 'su-palos' }, botones), el('div', { class: 'bz-fila' }, confirmar));
      }

      const mesa = Bazas.montar(raiz, api, {
        clase: 'su',
        tinta: 'verde',
        fondo: FONDO,
        puntos: true,
        estricta: () => true,
        cuenta,
        marcador(vista) {
          const lados = Bazas.bandos(vista, api);
          return {
            contenido: el('span', { class: 'su-atril' }, lote(vista), el('span', { class: 'su-tanteo', data: { lados: lados.length } }, lados.map(({ side, nombre }) => el('span', {}, el('em', {}, nombre), el('b', {}, String(vista.score[side])))))),
            rotulo: lados.map(({ side, nombre }) => `${nombre}: ${cuantos('brisca.c.puntos', vista.score[side])}`).concat(texto('subastado.meta', { n: vista.target })).join(', '),
          };
        },
        marcas: (jugador) => (jugador.resting ? { texto: texto('subastado.descansa') } : { cartas: jugador.cards, nodo: Bazas.bazasDe(jugador.tricks) }),
        detalle: (vista) => [el('p', {}, texto('subastado.meta', { n: vista.target })), vista.melds.length ? el('p', {}, `${texto('tute.fila.cantes')}: `, vista.melds.map((cante) => [Bazas.corto(api.nombre(cante.seat)), ' ', Bazas.fichaCante(cante), ' '])) : null, vista.last ? cuenta(vista, vista.last) : null, Bazas.chuleta()],
        async alGanar({ winner, points }, { corro, tabla }) {
          if (points >= 10) mesa.monedas(Math.min(9, Math.round(points / 3)), corro, winner === api.yo ? tabla : api.avatar(winner));
        },
        al: {
          declare: (evento) => Bazas.cantar(mesa, evento),
          async bet({ seat, amount }) {
            api.globo(seat, texto('subastado.voz', { n: amount }));
            api.sonar('ficha');
            await fx.pausa(260);
          },
          async pass({ seat }) {
            api.globo(seat, texto('subastado.voz.paso'), 1500);
            api.sonar('coger');
            await fx.pausa(180);
          },
          async redeal() {
            mesa.mandar(null);
            await mesa.cartel({ titulo: texto('subastado.redeal'), detalle: texto('subastado.redeal.d'), tono: 'noche', sonido: 'barajar', ms: 600 });
          },
          async contract({ seat, bid }) {
            mesa.mandar(null);
            const mazo = dibujo(MAZO);
            void fx.animar(mazo.querySelector('.su-golpe'), [{ transform: 'rotate(0deg)' }, { transform: 'rotate(38deg)', offset: 0.45 }, { transform: 'rotate(-3deg)', offset: 0.72 }, { transform: 'rotate(5deg)', offset: 0.84 }, { transform: 'rotate(0deg)' }], { ms: 520, curva: 'ease-in' });
            setTimeout(() => {
              api.sonar('comer');
              api.vibrar([50, 30, 20]);
              fx.particulas('polvo', mazo, { cuantas: 22, fuerza: 1.6 });
              void fx.sacudir(mesa.nodo, 6);
            }, 370);
            await mesa.cartel({ titulo: texto('subastado.adjudicado'), detalle: texto('subastado.adjudicado.d', { nombre: api.nombre(seat), n: bid }), quien: seat, arriba: mazo, sonido: 'coger', ms: 900 });
          },
          async trump({ suit, seat }) {
            api.globo(seat, texto('subastado.voz.triunfo', { palo: Bazas.nombrePalo(suit).replace(/^./, (letra) => letra.toUpperCase()) }));
            await fx.volar(Bazas.simbolo(suit, 60), { ...fx.centro(api.avatar(seat)), ancho: 60, alto: 60 }, mesa.triunfo, { arco: 0.2 });
          },
          async trick(_evento, vista, antes) {
            if (antes?.contract?.needs > 0 && vista.phase === 'play' && vista.contract.needs === 0) {
              const mio = vista.players[vista.contract.seat].side === vista.players[api.yo ?? 0].side;
              await mesa.cartel({ titulo: texto('subastado.cumplida'), detalle: texto('subastado.cumplida.d', { nombre: api.nombre(vista.contract.seat), n: vista.contract.bid }), tono: mio ? 'oro' : 'noche', motas: mio ? 'confeti' : 'chispas', ms: 480 });
            }
          },
        },
        asentar(vista) {
          if (vista.phase === 'auction') mesa.mandar(`s${vista.round}-${vista.auction.redeals}-${vista.auction.history.length}-${vista.turn}`, () => panelSubasta(vista));
          else if (vista.phase === 'trump' && api.meToca) mesa.mandar(`t${vista.round}`, () => panelTriunfo(vista));
          else mesa.mandar(null);
        },
        acciones: (vista) => (vista.phase === 'play' ? Bazas.botonesCante(vista, api) : []),
        marcar: Bazas.cartasCante,
      });
      return mesa.instancia;
    },
  });
}
