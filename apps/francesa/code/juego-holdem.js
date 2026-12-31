{
  const PASOS = 100;
  const cifra = (n) => n.toLocaleString(document.documentElement.lang || 'es');
  const redonda = (n) => Math.round(n / 5) * 5;
  const TONOS = [[1000, '#7a2f8f'], [400, '#1d1a26'], [150, '#1c7f4b'], [50, '#1f63b5'], [0, '#cf2435']];
  const tonoDe = (n) => TONOS.find(([desde]) => n >= desde)[1];

  Nucleo.estilo('ho-estilo', `
.ho{position:absolute;inset:0;display:grid;grid-template:"mesa" minmax(0,1fr) "mia" auto "mandos" 50px/minmax(0,1fr);row-gap:6px;padding-bottom:14px;--laton:#f0cf7a;--techo:52px}
.ho.ho-solo{grid-template:"mesa" minmax(0,1fr)/minmax(0,1fr)}
.ho-solo :is(.ho-mia,.ho-mandos){display:none}
.ho-ovalo{position:absolute;inset:3px;border:2px solid rgb(255 244 210/.17);border-radius:min(42cqw,44cqh);pointer-events:none}
.ho-mesa{grid-area:mesa;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:var(--techo) 6px 0;min-height:0;min-width:0;--naipe:clamp(38px,min(15.2cqw,13cqh),94px)}
.ho-bote{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 7px;min-height:26px;font:800 .95rem/1.1 var(--t-font);font-variant-numeric:tabular-nums}
.ho-bote>span{display:flex;align-items:center;gap:6px;padding:.16rem .7rem .16rem .3rem;border-radius:99px;background:rgb(4 22 14/.55);box-shadow:inset 0 0 0 1.5px rgb(240 207 122/.55)}
.ho-bote>span+span{font-size:.76rem;padding:.12rem .55rem .12rem .25rem}
.ho-ficha{flex:none;display:inline-block;width:var(--f,20px);height:var(--f,20px);border-radius:50%;background:radial-gradient(circle,var(--c) 0 34%,#fffaf0 35% 43%,var(--c) 44% 58%,transparent 59%),repeating-conic-gradient(from 12deg,#fffaf0 0 22deg,var(--c) 22deg 60deg);box-shadow:0 2px 0 color-mix(in oklab,var(--c) 60%,#000),0 3px 5px rgb(0 0 0/.45)}
.ho-montones{display:flex;gap:2px}
.ho-montones .ho-ficha+.ho-ficha{margin-left:-11px}
.ho-tablero{display:flex;gap:clamp(4px,1.4cqw,10px)}
.ho-hueco{width:var(--naipe);aspect-ratio:200/308;border-radius:7.5%/4.9%;box-shadow:inset 0 0 0 1.5px rgb(255 255 255/.2);background:rgb(0 0 0/.12)}
.ho-hueco .naipe{display:block}
.ho :is(.ho-hueco,.ho-par) .naipe{transition:filter .25s,translate .25s,box-shadow .25s}
.ho .naipe.ho-gana{box-shadow:0 0 0 2.5px #ffd668,0 0 18px 4px rgb(255 208 110/.6);translate:0 -5px;z-index:2}
.ho .naipe.ho-apagada{filter:brightness(.62) saturate(.7)}
.ho-ciegas{margin:0;font:650 .74rem/1.25 var(--t-font);color:rgb(255 248 226/.86);text-align:center;text-wrap:balance}
.ho-ciegas b{font-weight:800;color:#ffe3a0}
.ho-sitios{position:absolute;inset:0;pointer-events:none;z-index:3}
.ho-sitio{position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;gap:2px;--naipe:clamp(19px,min(6.2cqw,6cqh),42px)}
.ho-sitio.ho-lado{flex-direction:row;gap:5px}
.ho-sitio.ho-lado.ho-vuelta{flex-direction:row-reverse}
.ho-par{position:relative;display:flex;min-height:calc(var(--naipe)*1.54)}
.ho-par .naipe+.naipe{margin-left:calc(var(--naipe)*-.42)}
.ho-par .naipe:first-child:not(:only-child){rotate:-5deg}.ho-par .naipe:last-child:not(:only-child){rotate:5deg}
.ho-sitio .ho-par.ho-vista{--naipe:clamp(23px,min(7.6cqw,7.6cqh),54px)}
.ho-sitio .ho-par.ho-vista .naipe{rotate:0deg}
.ho-sitio .ho-par.ho-vista .naipe+.naipe{margin-left:calc(var(--naipe)*-.2)}
.ho-dice{display:flex;align-items:center;gap:3px;max-width:62px;padding:.08rem .36rem;border-radius:99px;font:750 .68rem/1.15 var(--t-font);font-variant-numeric:tabular-nums;color:#fff8e6;background:rgb(4 22 14/.66);text-align:center;--f:13px}
.ho-dice:empty{display:none}
.ho-dice.ho-todo{background:#a51f33;box-shadow:0 0 0 1.5px #ffd668}
.ho-dice.ho-no{background:none;color:rgb(255 248 226/.66);font-weight:650}
.ho-dice.ho-mano{border-radius:8px;background:#fffaf0;color:#241a2e;line-height:1.05;font-size:.6rem;max-width:47px;padding:.08rem .2rem}
.ho-dice.ho-premio{padding-inline:.26rem;background:linear-gradient(180deg,#ffe48f,#f3b233);color:#2b1a05}
.ho-boton{position:absolute;right:-9px;top:-5px;z-index:4;width:17px;height:17px;border-radius:50%;display:grid;place-items:center;font:800 .6rem/1 var(--t-font);color:#241a2e;background:radial-gradient(circle at 35% 28%,#fff,#e9dfc8);box-shadow:0 0 0 1.5px #b8872c,0 2px 4px rgb(0 0 0/.5)}
.ho-mia{grid-area:mia;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:12px;margin:0 10px;min-height:95px;position:relative;--naipe:clamp(54px,min(17.4cqw,15.4cqh),92px)}
.ho-mias{position:relative;padding-top:2px}
.ho-mias .ho-par .naipe+.naipe{margin-left:calc(var(--naipe)*-.36)}
.ho-mias.ho-fuera .ho-par{filter:grayscale(.8) brightness(.6)}
.ho-mias .ho-boton{width:22px;height:22px;font-size:.74rem;right:-8px;top:-6px}
.ho-jugada{position:absolute;left:50%;bottom:-7px;translate:-50% 0;white-space:nowrap;padding:.14rem .6rem;border-radius:99px;font:750 .74rem/1.25 var(--t-font);background:#0c2f1f;color:#fff3da;box-shadow:0 0 0 1.5px var(--laton);z-index:3}
.ho-jugada:empty{display:none}
.ho-mi-apuesta{position:absolute;left:0;bottom:calc(100% + 3px);z-index:3}
.ho-mi-apuesta .ho-dice{max-width:none;font-size:.8rem;--f:17px}
.ho-panel{min-width:0;display:grid;gap:5px;align-content:center}
.ho-panel p{margin:0;font:650 .88rem/1.3 var(--t-font);text-wrap:balance}
.ho-panel p b{color:#ffe08a}
.ho-panel .ho-gran{font:800 1.06rem/1.2 var(--display);letter-spacing:-.01em}
.ho-panel .ho-chica{font-size:.76rem;color:rgb(255 248 226/.86)}
.ho-tamanos{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
.ho .ho-tamano{min-height:44px;min-width:0;padding:0 2px;border-radius:12px;border:1.5px solid rgb(255 240 210/.42);background:rgb(4 22 14/.45);color:#fff6e0;font:700 .76rem/1.1 var(--t-font);letter-spacing:-.01em}
.ho .ho-tamano:hover{background:rgb(4 22 14/.66)}
.ho .ho-tamano[aria-pressed=true]{background:#fff3cf;color:#241a05;border-color:#ffd668}
.ho-regla{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:4px;align-items:center}
.ho .ho-paso{width:44px;height:44px;min-height:0;padding:0;border-radius:50%;border:1.5px solid rgb(255 240 210/.42);background:rgb(4 22 14/.45);color:#fff6e0;display:grid;place-items:center}
.ho .ho-paso:hover{background:rgb(4 22 14/.66)}
.ho input.ho-barra{appearance:none;-webkit-appearance:none;width:100%;height:44px;margin:0;padding:0;border:0;background:none;box-shadow:none;cursor:pointer;touch-action:none}
.ho input.ho-barra::-webkit-slider-runnable-track{height:9px;border-radius:9px;background:linear-gradient(90deg,#ffd668 var(--va),rgb(0 0 0/.42) var(--va));box-shadow:inset 0 1px 2px rgb(0 0 0/.4)}
.ho input.ho-barra::-moz-range-track{height:9px;border-radius:9px;background:linear-gradient(90deg,#ffd668 var(--va),rgb(0 0 0/.42) var(--va))}
.ho input.ho-barra::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;margin-top:-9.5px;border-radius:50%;border:4px solid #fffaf0;background:#cf2435;box-shadow:0 3px 7px rgb(0 0 0/.5)}
.ho input.ho-barra::-moz-range-thumb{width:21px;height:21px;border-radius:50%;border:4px solid #fffaf0;background:#cf2435;box-shadow:0 3px 7px rgb(0 0 0/.5)}
.ho input.ho-barra:focus-visible{outline:3px solid #fff;outline-offset:-6px;border-radius:14px}
.ho-mandos{grid-area:mandos;display:flex;gap:7px;align-items:center;justify-content:center;padding:0 10px;min-width:0}
.ho-mandos .mz-boton{flex:1 1 0;max-width:190px;min-height:48px;min-width:0;padding:.2rem .5rem;line-height:1.08;flex-direction:column;gap:1px;font-size:.92rem}
.ho-mandos .mz-boton b{font:800 1.02rem/1 var(--t-font);font-variant-numeric:tabular-nums}
.ho-mandos .li-sigue,.ho-mandos .ho-pista{margin:0;font:650 .88rem/1.3 var(--t-font);text-align:center;text-wrap:balance}
@container (min-width:700px) and (min-height:420px){.ho{padding-bottom:20px;--techo:26px}.ho-mia,.ho-mandos{width:min(100%,560px);justify-self:center;margin-inline:0}.ho-ciegas{font-size:.86rem}.ho-dice{font-size:.84rem;max-width:110px;--f:17px}.ho-dice.ho-mano{font-size:.8rem;max-width:110px;padding:.1rem .5rem}.ho-boton{width:22px;height:22px;font-size:.76rem}}
@container (max-height:380px) and (orientation:landscape){.ho{margin-left:96px;--techo:4px;padding-bottom:7px;row-gap:4px;grid-template-rows:minmax(0,1fr) auto 48px}.ho-ovalo{left:-93px}.ho .ho-tamano{font-size:.7rem}.ho-mesa{gap:4px;padding-right:12px;--naipe:clamp(36px,min(12.6cqw,19cqh),72px)}.ho-mia{margin:0 12px 0 2px;min-height:92px;--naipe:clamp(50px,18cqh,64px)}.ho-jugada{bottom:-2px}.ho-mandos{padding:0 12px 0 2px}.ho-dice{max-width:46px}.ho-mi-apuesta{bottom:auto;top:-19px}.ho-sitio{--naipe:20px}.ho-sitio .ho-par.ho-vista{--naipe:23px}}
`);

  function portada() {
    const { naipe, rayos } = Ligar.portada;
    const { palo, estrella } = Baraja.pieza;
    const oro = '#f2c14e';
    const vuelta = (n, trazo) => Array.from({ length: n }, (_nada, i) => `<g transform="rotate(${(360 / n) * i})">${trazo}</g>`).join('');
    const ficha = (x, y, r, color, cual, giro = 0) => `<g transform="translate(${x} ${y}) rotate(${giro})"><circle cy="${r * 0.13}" r="${r}" fill="#120a18" opacity=".45"/><circle r="${r}" fill="${color}" stroke="#211a2c" stroke-width="4"/>${vuelta(6, `<path d="M${-r * 0.17} ${-r + 2}H${r * 0.17}L${r * 0.13} ${-r * 0.7}H${-r * 0.13}Z" fill="#fffdf6"/>`)}<circle r="${r * 0.66}" fill="#fffdf6" stroke="#211a2c" stroke-width="3"/><circle r="${r * 0.54}" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="6 5"/>${palo(cual, 0, 0, r / 118, color)}</g>`;
    return [
      rayos(150, 180, 'rgb(255 255 255/.06)', 18),
      `<ellipse cx="150" cy="210" rx="176" ry="138" fill="#0a3b26"/><ellipse cx="150" cy="204" rx="170" ry="132" fill="rgb(255 255 255/.07)" stroke="${oro}" stroke-width="4"/><ellipse cx="150" cy="204" rx="146" ry="110" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="3"/>`,
      naipe('h1', 108, 140, 126, -13), naipe('p1', 192, 140, 126, 12),
      ficha(72, 300, 46, '#1f63b5', 'diamantes', 14), ficha(228, 304, 46, '#1c7f4b', 'treboles', -10),
      ficha(150, 338, 55, '#cf2435', 'corazones', 6), ficha(150, 316, 55, '#cf2435', 'corazones', 0),
      estrella(34, 46, 12, oro, 2.5), estrella(268, 44, 10, '#fffdf6', 2.5), estrella(30, 372, 9, '#fffdf6', 2.5), estrella(272, 372, 12, oro, 2.5),
    ].join('');
  }

  Mesa.registrar('holdem', {
    color: '#14694a',
    portada,
    menosEsMejor: true,
    sinRotulo: true,
    menu: () => [Baraja.menu()],
    opciones: [
      { id: 'stack', tipo: 'eleccion', etiqueta: T['holdem.o.stack'], ayuda: T['holdem.o.stack.a'], valores: [1000, 2000, 4000].map((n) => ({ valor: n, etiqueta: cifra(n) })), inicial: 2000 },
      { id: 'pace', tipo: 'eleccion', etiqueta: T['holdem.o.pace'], ayuda: T['holdem.o.pace.a'], valores: ['fast', 'normal', 'slow'].map((cual) => ({ valor: cual, etiqueta: T[`holdem.o.pace.${cual}`] })), inicial: 'normal' },
      { id: 'hands', tipo: 'eleccion', etiqueta: T['holdem.o.hands'], ayuda: T['holdem.o.hands.a'], valores: [0, 10, 20, 40].map((n) => ({ valor: n, etiqueta: n ? String(n) : T['holdem.o.hands.0'] })), inicial: 0 },
    ],
    motivos: Object.fromEntries(['finished', 'hand_limit', 'abandoned'].map((motivo) => [motivo, T[`holdem.m.${motivo}`]])),
    errores: Object.fromEntries(['can_check', 'must_call', 'nothing_to_call', 'cannot_raise', 'bad_amount', 'already_shown', 'not_now'].map((codigo) => [codigo, T[`holdem.e.${codigo}`]])),
    estado(foto, api) {
      const { view, status } = foto;
      if (!view || status !== 'playing') return '';
      if (view.phase === 'between') return T['ligar.s.entre'];
      const iguala = api.meToca && view.legal.find(({ type }) => type === 'call');
      return iguala ? Nucleo.texto('holdem.s.iguala', { n: cifra(iguala.call) }) : '';
    },

    montar(raiz, api) {
      const { el, fx, texto } = api;
      const bote = el('div', { class: 'ho-bote', role: 'status' });
      const huecos = Array.from({ length: 5 }, () => el('div', { class: 'ho-hueco' }));
      const ciegas = el('p', { class: 'ho-ciegas' });
      const sitios = el('div', { class: 'ho-sitios' });
      const mias = el('div', { class: 'ho-mias', role: 'group', 'aria-label': T['holdem.mias'] });
      const miApuesta = el('div', { class: 'ho-mi-apuesta' });
      const panel = el('div', { class: 'ho-panel' });
      const mandos = el('div', { class: 'ho-mandos' });
      const tablero = el('div', { class: 'ho-tablero', role: 'group', 'aria-label': T['holdem.comunes'] }, huecos);
      raiz.append(el('div', { class: `li ho ${api.yo === null ? 'ho-solo' : ''}` }, el('div', { class: 'ho-ovalo' }), el('div', { class: 'ho-mesa' }, bote, tablero, ciegas), el('div', { class: 'ho-mia' }, mias, miApuesta, panel), mandos), sitios);

      let vista = null;
      let cuadro = null;
      let ocupada = false;
      let animando = false;
      let pedida = null;
      let turnoDe = '';
      let leido = 0;

      const jugando = () => vista?.phase === 'play' && api.meToca && !ocupada && !animando;
      const legal = (tipo) => vista?.legal.find(({ type }) => type === tipo);
      const quien = (i) => (i === api.yo ? T['ligar.tu'] : api.nombre(i));
      const ficha = (n) => el('i', { class: 'ho-ficha', 'aria-hidden': 'true', style: { '--c': tonoDe(n) } });
      const celdas = Array.from({ length: api.asientos }, (_nada, seat) => {
        const mia = seat === api.yo;
        const par = el('div', { class: 'ho-par' });
        const dice = el('span', { class: 'ho-dice' });
        const nodo = mia ? mias : el('div', { class: 'ho-sitio', data: { sitio: seat } }, par, dice);
        if (mia) {
          mias.append(par, el('span', { class: 'ho-jugada' }));
          miApuesta.append(dice);
        } else sitios.append(nodo);
        return { nodo, par, dice, mia };
      });

      function situar() {
        const marco = raiz.getBoundingClientRect();
        const escala = marco.width / raiz.offsetWidth || 1;
        celdas.forEach(({ nodo, mia }, seat) => {
          if (mia) return;
          const cara = api.avatar(seat)?.getBoundingClientRect();
          if (!cara) return;
          const x = (cara.left + cara.width / 2 - marco.left) / escala;
          const y = (cara.top + cara.height / 2 - marco.top) / escala;
          const lado = x < 0 || x > raiz.offsetWidth;
          nodo.classList.toggle('ho-lado', lado);
          nodo.classList.toggle('ho-vuelta', lado && x > 0);
          const { offsetWidth: ancho, offsetHeight: alto } = nodo;
          const margen = lado ? 9 : 2;
          const encaja = (centro, tam, total, borde) => Math.max(borde, Math.min(total - tam - borde, centro - tam / 2));
          nodo.style.translate = `${encaja(x, ancho, raiz.offsetWidth, margen).toFixed(1)}px ${encaja(y, alto, raiz.offsetHeight, lado ? 4 : 5).toFixed(1)}px`;
        });
      }

      function cuadroDe(view) {
        const ultimas = {};
        for (const { seat, street, type } of view.history) if (type === 'fold' || street === view.street) ultimas[seat] = type;
        const fin = view.phase === 'play' ? null : view.last;
        return {
          board: view.board.slice(),
          pot: fin ? Ronda.sum(fin.pots.map(({ amount }) => amount)) : view.put,
          pots: fin ? fin.pots : view.players.some(({ allIn }) => allIn) ? view.pots : [],
          dealer: view.dealer,
          fin,
          gente: view.players.map((jugador) => ({ ...jugador, dice: ultimas[jugador.seat] ?? null, dentro: jugador.cards > 0 && !jugador.folded })),
          mia: api.yo === null ? [] : view.hand,
        };
      }

      function ponerPar(par, cartas, { vistas }) {
        const ids = cartas.join();
        par.classList.toggle('ho-vista', vistas);
        if (par.dataset.ids === ids) return;
        par.dataset.ids = ids;
        par.replaceChildren(...cartas.map((carta) => (carta === '?' ? Baraja.dorso() : Baraja.carta(carta))));
      }

      function pintarSitio(jugador) {
        const { nodo, par, dice, mia } = celdas[jugador.seat];
        const { fin } = cuadro;
        const ensenada = fin?.hands.find(({ seat }) => seat === jugador.seat);
        const premio = fin ? Ronda.sum(fin.pots.flatMap(({ wins }) => wins.filter(({ seat }) => seat === jugador.seat).map(({ amount }) => amount))) : 0;
        const cartas = mia ? cuadro.mia : jugador.shown ?? (jugador.dentro ? ['?', '?'] : []);
        ponerPar(par, cartas, { vistas: !mia && Boolean(jugador.shown) });
        nodo.classList.toggle('ho-fuera', mia && jugador.folded);
        nodo.querySelector('.ho-boton')?.remove();
        if (cuadro.dealer === jugador.seat && !jugador.out) (mia ? nodo : par).append(el('span', { class: 'ho-boton', role: 'img', 'aria-label': T['holdem.boton'] }, 'D'));
        let clase = '';
        let dentro = [];
        if (premio) [clase, dentro] = ['ho-premio', [`+${cifra(premio)}`]];
        else if (ensenada && !mia) [clase, dentro] = ['ho-mano', [T[`holdem.k.${ensenada.kind}`]]];
        else if (jugador.out) [clase, dentro] = ['ho-no', [texto('holdem.puesto', { n: jugador.place })]];
        else if (jugador.allIn) [clase, dentro] = ['ho-todo', [jugador.bet ? cifra(jugador.bet) : T['holdem.d.todo']]];
        else if (jugador.bet) dentro = [ficha(jugador.bet), cifra(jugador.bet)];
        else if (!fin && jugador.dice) [clase, dentro] = [jugador.dice === 'fold' ? 'ho-no' : '', [T[`holdem.d.${jugador.dice}`]]];
        dice.className = `ho-dice ${clase}`;
        dice.replaceChildren(...dentro);
        api.marcas(jugador.seat, { texto: jugador.out ? T['holdem.fuera'] : cifra(jugador.chips), nodo: vista ? Ligar.sello(api, vista, jugador.seat) : null });
      }

      function resaltar() {
        const { fin } = cuadro;
        const ganan = new Set(fin?.pots.flatMap(({ wins }) => wins.map(({ seat }) => seat)));
        const buenas = new Set(fin?.hands.filter(({ seat }) => ganan.has(seat)).flatMap(({ best }) => best));
        for (const naipe of raiz.querySelectorAll('.naipe[data-carta]')) {
          const { carta } = naipe.dataset;
          naipe.classList.toggle('ho-gana', buenas.has(carta));
          naipe.classList.toggle('ho-apagada', buenas.size > 0 && !buenas.has(carta));
        }
      }

      function pintarBote() {
        const varios = cuadro.pots.length > 1;
        bote.replaceChildren(...(varios ? cuadro.pots : cuadro.pot ? [{ amount: cuadro.pot }] : []).map(({ amount }, i) => el('span', { data: { bote: i } }, el('span', { class: 'ho-montones', 'aria-hidden': 'true' }, (i ? [amount] : [amount, amount / 3]).map(ficha)), i ? texto('holdem.lateral', { n: cifra(amount) }) : texto('holdem.bote', { n: cifra(amount) }))));
      }

      function dibujar() {
        cuadro.gente.forEach(pintarSitio);
        huecos.forEach((hueco, i) => {
          const carta = cuadro.board[i];
          if (hueco.firstChild?.dataset.carta === carta) return;
          hueco.replaceChildren(...(carta ? [Baraja.carta(carta)] : []));
        });
        pintarBote();
        resaltar();
        situar();
      }

      function pintarCiegas() {
        const { small, big, left } = vista.blinds;
        const limite = vista.options.hands;
        ciegas.replaceChildren(texto('holdem.ciegas'), ' ', el('b', {}, `${cifra(small)}/${cifra(big)}`), limite ? ` · ${texto('holdem.mano', { n: vista.round, total: limite })}` : left ? ` · ${api.cuantos('holdem.suben', left)}` : '');
      }

      async function mandar(accion) {
        ocupada = true;
        pintarMandos();
        const vale = await api.actuar(accion);
        if (!vale) {
          ocupada = false;
          pintarMandos();
        }
        return vale;
      }

      const acotar = (n, { min, max }) => Math.max(min, Math.min(max, n));

      function tamanos({ min, max }) {
        const paraIgualar = legal('call')?.call ?? 0;
        const con = (parte) => acotar(redonda(vista.high + (vista.put + paraIgualar) * parte), { min, max });
        return [['min', min], ['medio', con(0.5)], ['bote', con(1)], ['todo', max]];
      }

      function pintarApuesta({ amount }) {
        const { min, max } = amount;
        const valorDe = (paso) => (paso >= PASOS ? max : acotar(redonda(min + (max - min) * (paso / PASOS) ** 2), amount));
        const pasoDe = (n) => (max === min ? PASOS : Math.round(PASOS * Math.sqrt((n - min) / (max - min))));
        const barra = el('input', { type: 'range', class: 'ho-barra', min: 0, max: PASOS, step: 1, 'aria-label': T['holdem.cuanto'] });
        const botones = tamanos(amount).map(([cual, n]) => el('button', { type: 'button', class: 'ho-tamano', data: { tamano: cual, n }, onclick: () => poner(n) }, T[`holdem.t.${cual}`]));
        const mover = (signo) => el('button', { type: 'button', class: 'ho-paso', 'aria-label': T[signo > 0 ? 'holdem.mas' : 'holdem.menos'], onclick: () => poner(acotar(pedida + signo * vista.blinds.big, amount)) }, api.icono(signo > 0 ? 'mas' : 'menos', { tam: 20, grosor: 3 }));
        function poner(n, desdeBarra = false) {
          pedida = n;
          if (!desdeBarra) barra.value = String(pasoDe(n));
          barra.style.setProperty('--va', `${barra.value}%`);
          barra.setAttribute('aria-valuetext', cifra(n));
          botones.forEach((boton) => boton.setAttribute('aria-pressed', String(Number(boton.dataset.n) === n)));
          mandos.querySelector('[data-ho=subir]')?.replaceChildren(...rotuloSubir(max));
        }
        barra.addEventListener('input', () => poner(valorDe(Number(barra.value)), true));
        panel.replaceChildren(el('div', { class: 'ho-tamanos', role: 'group', 'aria-label': T['holdem.cuanto'] }, botones), el('div', { class: 'ho-regla' }, mover(-1), barra, mover(1)));
        poner(acotar(pedida ?? min, amount));
      }

      const rotuloSubir = (max) => [pedida === max ? T['holdem.b.todo'] : T[vista.high ? 'holdem.b.subir' : 'holdem.b.apostar'], el('b', {}, cifra(pedida))];

      function pintarPanel() {
        const yo = api.yo === null ? null : cuadro.gente[api.yo];
        if (!yo) return;
        const lineas = [];
        if (cuadro.fin) {
          const { fin } = cuadro;
          for (const [i, { amount, wins }] of fin.pots.entries()) {
            const mano = fin.hands.find(({ seat }) => seat === wins[0].seat);
            const nombres = new Intl.ListFormat(document.documentElement.lang || 'es').format(wins.map(({ seat }) => quien(seat)));
            const clave = wins.length > 1 ? 'reparten' : wins[0].seat === api.yo ? 'ganas' : 'gana';
            lineas.push(el('p', { class: i ? 'ho-chica' : 'ho-gran' }, texto(`holdem.f.${clave}`, { quien: nombres, n: cifra(amount) })));
            if (mano && !i) lineas.push(el('p', { class: 'ho-chica' }, texto('holdem.f.con', { mano: T[`holdem.k.${mano.kind}`].toLocaleLowerCase() })));
          }
          if (fin.kind === 'fold') lineas.push(el('p', { class: 'ho-chica' }, T['holdem.f.nadie']));
          for (const seat of fin.busted.slice(0, 1)) lineas.push(el('p', { class: 'ho-chica' }, texto(seat === api.yo ? 'holdem.f.caes' : 'holdem.f.cae', { quien: quien(seat), n: vista.players[seat].place })));
        } else if (yo.out) lineas.push(el('p', {}, texto('holdem.p.fuera', { n: yo.place })));
        else if (yo.folded) lineas.push(el('p', {}, T['holdem.p.retirado']));
        else if (yo.allIn) lineas.push(el('p', {}, T['holdem.p.todo']));
        else if (vista.phase === 'play' && !api.meToca) lineas.push(el('p', {}, texto('holdem.p.espera', { calle: T[`holdem.c.${vista.street}`] })));
        else if (vista.phase === 'play') lineas.push(el('p', {}, T['holdem.p.sinSubir']));
        panel.replaceChildren(...lineas);
      }

      const boton = (nombre, etiqueta, alPulsar, clase = '') => el('button', { type: 'button', class: `mz-boton ${clase}`, data: { ho: nombre }, onclick: () => void alPulsar() }, etiqueta);

      function pintarMandos() {
        const clave = `${vista.round}-${vista.history.length}`;
        if (clave !== turnoDe) pedida = null;
        turnoDe = clave;
        const jugada = mias.querySelector('.ho-jugada');
        if (jugada) jugada.textContent = vista.made && (vista.phase === 'play' || vista.last?.kind === 'showdown') ? T[`holdem.k.${vista.made.kind}`] : '';
        if (animando) return;
        if (jugando()) {
          const igualar = legal('call');
          const subir = legal('raise');
          mandos.replaceChildren(...[
            igualar ? boton('retirarse', T['holdem.b.retirarse'], () => mandar({ type: 'fold' })) : null,
            igualar ? boton('igualar', [T[igualar.call === cuadro.gente[api.yo].chips ? 'holdem.b.todo' : 'holdem.b.igualar'], el('b', {}, cifra(igualar.call))], () => mandar({ type: 'call' }), subir ? '' : 'mz-oro') : boton('pasar', T['holdem.b.pasar'], () => mandar({ type: 'check' })),
            subir ? boton('subir', '', () => mandar({ type: 'raise', amount: pedida }), 'mz-oro') : null,
          ].filter(Boolean));
          if (subir) pintarApuesta(subir);
          else pintarPanel();
          return;
        }
        pintarPanel();
        const pie = Ligar.pie(api, vista);
        const ensenar = vista.phase === 'between' && legal('show') && !ocupada ? boton('ensenar', T['holdem.b.ensenar'], () => mandar({ type: 'show' })) : null;
        mandos.replaceChildren(...[ensenar, pie].filter(Boolean));
      }

      const vuela = (desde, hasta, n, extra = {}) => {
        const nodo = ficha(n);
        nodo.style.setProperty('--f', '22px');
        return fx.volar(nodo, desde, hasta, { apagar: true, arco: 0.16, ...extra });
      };
      const cara = (seat) => api.avatar(seat);
      const destinoDe = (seat) => (celdas[seat].dice.childNodes.length ? celdas[seat].dice : celdas[seat].nodo);

      async function apostar(seat, total) {
        const jugador = cuadro.gente[seat];
        const pone = total - jugador.bet;
        if (pone <= 0) return;
        jugador.chips -= pone;
        cuadro.pot += pone;
        api.sonar('ficha');
        await Promise.all([0, 1].map((i) => vuela(cara(seat), destinoDe(seat), pone, { retraso: i * 60 })));
        jugador.bet = total;
        dibujar();
      }

      async function recoger() {
        const ponen = cuadro.gente.filter(({ bet }) => bet > 0);
        if (!ponen.length) return;
        const vuelos = ponen.map(({ seat, bet }) => vuela(destinoDe(seat), bote, bet));
        ponen.forEach((jugador) => (jugador.bet = 0));
        api.sonar('moneda');
        dibujar();
        await Promise.all(vuelos);
      }

      async function repartir() {
        api.sonar('barajar');
        const orden = Ronda.from(vista.order, Ronda.after(vista.order, vista.dealer));
        const centro = tablero;
        const vuelos = [0, 1].flatMap((vez) => orden.map((seat, i) => fx.volar(Baraja.dorso(), centro, celdas[seat].nodo, { retraso: (vez * orden.length + i) * 55, apagar: true, arco: 0.12 })));
        await Promise.all(vuelos);
        cuadro.gente.forEach((jugador) => (jugador.dentro = vista.order.includes(jugador.seat)));
        cuadro.mia = api.yo === null ? [] : vista.hand;
        dibujar();
        celdas[api.yo]?.par.querySelectorAll('.naipe').forEach((naipe, i) => void fx.animar(naipe, [{ opacity: 0, transform: 'rotateY(90deg) translateY(-20px)' }, { opacity: 1, transform: 'none' }], { ms: 260, retraso: i * 110 }));
        api.sonar('voltear');
      }

      const PASADAS = {
        async round() {
          cuadro = { ...cuadroDe(vista), board: [], pot: 0, pots: [], fin: null, mia: [] };
          cuadro.gente = cuadro.gente.map((jugador) => ({ ...jugador, chips: vista.began[jugador.seat], bet: 0, dice: null, allIn: false, folded: false, dentro: false, shown: null }));
          dibujar();
          await repartir();
        },
        async blinds({ smallSeat, bigSeat, paid }) {
          await Promise.all([apostar(smallSeat, paid[0]), apostar(bigSeat, paid[1])]);
        },
        async move({ seat, move, total, allIn }) {
          const jugador = cuadro.gente[seat];
          jugador.dice = move;
          if (seat !== api.yo) api.anunciar(texto(`holdem.voz.${move}`, { quien: api.nombre(seat), n: cifra(total) }));
          if (move === 'fold') {
            const { par } = celdas[seat];
            api.sonar('carta');
            const vuelos = seat === api.yo ? [] : [...par.querySelectorAll('.naipe')].map((_naipe, i) => fx.volar(Baraja.dorso(), par, tablero, { apagar: true, retraso: i * 50 }));
            jugador.dentro = false;
            jugador.folded = true;
            dibujar();
            await Promise.all(vuelos);
            return;
          }
          if (move === 'check') {
            api.sonar('carta');
            dibujar();
            await fx.latir(celdas[seat].dice);
            return;
          }
          await apostar(seat, total);
          jugador.allIn = allIn;
          if (!allIn) return;
          dibujar();
          api.globo(seat, T['holdem.voy'], 1700);
          api.vibrar([20, 40, 60]);
          void fx.onda(celdas[seat].dice, { color: '#ffd668', tam: 120 });
        },
        return({ seat, amount }) {
          const jugador = cuadro.gente[seat];
          jugador.bet = Math.max(0, jugador.bet - amount);
          jugador.chips += amount;
          cuadro.pot -= amount;
          dibujar();
        },
        async street({ cards, board }) {
          await recoger();
          cuadro.gente.forEach((jugador) => jugador.dice !== 'fold' && (jugador.dice = null));
          const desde = board.length - cards.length;
          for (const [i, carta] of cards.entries()) {
            const tapada = Baraja.dorso();
            huecos[desde + i].replaceChildren(tapada);
            void fx.animar(tapada, [{ opacity: 0, transform: 'translateY(-46px) rotate(-14deg)' }, { opacity: 1, transform: 'none' }], { ms: 190 });
            await fx.pausa(70);
            await Baraja.descubrir(tapada, carta);
          }
          cuadro.board = board.slice();
          dibujar();
          api.anunciar(texto('holdem.voz.mesa', { cartas: board.map((carta) => Baraja.nombre(carta)).join(', ') }));
          await fx.pausa(180);
        },
        async show({ seat, cards, kind }) {
          await recoger();
          cuadro.gente[seat].shown = cards;
          if (seat !== api.yo) api.sonar('voltear');
          dibujar();
          celdas[seat].par.querySelectorAll('.naipe').forEach((naipe, i) => void fx.animar(naipe, [{ transform: 'rotateY(90deg)' }, { transform: 'none' }], { ms: 240, retraso: i * 80 }));
          api.anunciar(texto(kind ? 'holdem.voz.ensena' : 'holdem.voz.cartas', { quien: quien(seat), mano: kind ? T[`holdem.k.${kind}`] : '', cartas: cards.map((carta) => Baraja.nombre(carta)).join(', ') }));
          await fx.pausa(260);
        },
        async muck({ seat }) {
          cuadro.gente[seat].dentro = false;
          dibujar();
        },
        async win({ wins }) {
          await recoger();
          cuadro.fin = vista.last;
          cuadro.pots = vista.last.pots;
          resaltar();
          api.sonar('moneda');
          await Promise.all(wins.flatMap(({ seat, amount }) => [0, 1, 2, 3].map((i) => vuela(bote, cara(seat), amount, { retraso: i * 70 }))));
          for (const { seat, amount } of wins) {
            cuadro.gente[seat].chips += amount;
            if (seat === api.yo) fx.particulas('confeti', mias, { cuantas: 30 });
            else fx.particulas('chispas', cara(seat), { cuantas: 14 });
          }
          dibujar();
        },
        async out({ seat, place }) {
          api.globo(seat, texto('holdem.puesto', { n: place }), 1900);
          await fx.pausa(250);
        },
        fold({ seat }) {
          cuadro.gente[seat].dentro = false;
          cuadro.gente[seat].folded = true;
          dibujar();
        },
      };

      async function pintar(foto, eventos, { entrada }) {
        if (!foto.view) return;
        const nuevaMano = eventos.some(({ type }) => type === 'round');
        if (nuevaMano && vista?.phase === 'between') await fx.pausa(Math.max(0, leido - performance.now()));
        vista = foto.view;
        ocupada = false;
        pintarCiegas();
        if ((eventos.length && cuadro) || entrada) {
          animando = true;
          mandos.replaceChildren();
          panel.replaceChildren();
          if (entrada && !nuevaMano) {
            await PASADAS.round();
            await PASADAS.blinds({ smallSeat: vista.small, bigSeat: vista.big, paid: [vista.small, vista.big].map((seat) => vista.players[seat].put) });
          } else for (const evento of eventos) await PASADAS[evento.type]?.(evento);
          animando = false;
        }
        if (eventos.some(({ type }) => type === 'score')) leido = performance.now() + 2600;
        cuadro = cuadroDe(vista);
        dibujar();
        pintarMandos();
      }

      return { pintar, redimensionar: situar, destruir() {} };
    },
  });
}
