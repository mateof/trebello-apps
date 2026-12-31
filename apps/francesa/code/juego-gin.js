{
  const valor = (carta) => Math.min(10, Ronda.rankOf(carta));

  function claseDe(cartas) {
    if (cartas.length < 3) return null;
    if (cartas.every((carta) => Ronda.rankOf(carta) === Ronda.rankOf(cartas[0]))) return cartas.length === 4 ? 'cuarteto' : 'trio';
    const numeros = cartas.map(Ronda.rankOf);
    return cartas.every((carta) => carta[0] === cartas[0][0]) && Math.max(...numeros) - Math.min(...numeros) === cartas.length - 1 ? 'escalera' : null;
  }

  Nucleo.estilo('gi-estilo', `
.gi{position:absolute;inset:0;display:grid;grid-template:"centro" minmax(0,1fr) "cuenta" auto "mandos" 50px "mano" auto/minmax(0,1fr);row-gap:5px;--naipe:clamp(56px,min(19cqw,15.6cqh),104px);--laton:#e9c46a;--noche:#0d2b3a}
.gi.gi-solo{grid-template:"centro" minmax(0,1fr)/minmax(0,1fr)}
.gi-solo .gi-centro{--naipe:clamp(60px,min(30cqw,34cqh),150px)}
.gi-solo :is(.gi-cuenta,.gi-mandos,.li-mano){display:none}
.gi-centro{grid-area:centro;display:flex;align-items:center;justify-content:center;gap:clamp(18px,7cqw,60px);min-height:0;padding:4px 0 12px;--naipe:clamp(48px,min(27cqw,17cqh),128px)}
.gi-aviso{align-self:center;display:grid;justify-items:center;gap:5px;font:700 .72rem/1.15 var(--t-font);text-align:center;width:58px}
.gi-aviso b{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font:800 1.2rem/1 var(--display);color:#241a05;background:radial-gradient(circle at 35% 25%,#ffeeb8,#e0a93a);box-shadow:0 0 0 3px rgb(255 255 255/.35),0 4px 8px rgb(0 0 0/.35)}
.gi-aviso em{font-style:normal;padding:.1rem .4rem;border-radius:7px;background:#fffdf6;color:#231d30;display:flex;align-items:center;gap:3px;font-weight:800}
.gi-cuenta{grid-area:cuenta;display:flex;align-items:center;gap:9px;margin:0 12px;min-width:0}
.gi-resto{flex:1;min-width:0;display:flex;align-items:center;gap:10px;font:650 .84rem/1.25 var(--t-font)}
.gi-resto>span{min-width:0;flex:1}
.gi-resto b{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font:800 1.2rem/1 var(--display);color:#eafcff;background:radial-gradient(circle at 35% 25%,#2f7f96,#0d3345);box-shadow:0 0 0 3px rgb(255 255 255/.28),0 4px 8px rgb(0 0 0/.35);font-variant-numeric:tabular-nums}
.gi-regla{display:block;position:relative;height:7px;margin-top:5px;border-radius:9px;background:rgb(0 0 0/.36);box-shadow:inset 0 1px 2px rgb(0 0 0/.5)}
.gi-regla i{position:absolute;inset:0 auto 0 0;width:var(--parte);border-radius:inherit;background:linear-gradient(90deg,#8fe3cf,#4fb3c8);transition:width .35s}
.gi-regla::after{content:"";position:absolute;left:var(--tope);top:-3px;width:3px;height:13px;border-radius:2px;background:var(--laton)}
.gi-cierra b{color:#241a05;background:radial-gradient(circle at 35% 25%,#fff0be,#f2b93c);box-shadow:0 0 0 3px #fff3d2,0 0 18px 3px rgb(255 208 110/.6)}
.gi-cierra .gi-regla i{background:linear-gradient(90deg,#ffe7a0,#f0b53c)}
.gi-mandos{grid-area:mandos;display:flex;gap:8px;justify-content:center;align-items:center;padding:0 12px;min-width:0}
.gi-mandos .mz-boton{min-height:46px;padding:.3rem 1rem;white-space:nowrap;min-width:0}
.gi-mandos .mz-oro{flex:0 1 210px}
.gi .li-mano{grid-area:mano;margin:0 6px 13px}
.gi-suma{margin:0 0 4px;text-align:center;font:700 .86rem/1.35 var(--t-font);color:#4a4260;text-wrap:balance}
.gi-suma b{color:#1b7549}
@container (min-width:700px) and (min-height:420px){.gi-cuenta,.gi-mandos{width:min(100%,560px);justify-self:center}.gi .li-mano{width:min(100%,700px);justify-self:center;margin-inline:0}}
@container (max-height:380px) and (orientation:landscape){.gi{grid-template:"centro cuenta" minmax(0,1fr) "centro mandos" 50px "mano mano" auto/auto minmax(0,1fr);--naipe:clamp(52px,20cqh,76px);row-gap:3px;column-gap:10px}.gi-centro{--naipe:clamp(42px,min(18cqh,13.4cqw),84px);gap:9px;padding:8px 0 8px 14px}.gi-aviso{width:46px}.gi-cuenta{align-self:center;margin:12px 12px 0 0;gap:7px}.gi-mandos{padding:0 12px 0 0;gap:6px}.gi .li-mano{width:calc(100% - 16px);max-width:600px;justify-self:center;margin:0 0 2px}}
@container (max-height:380px) and (orientation:landscape) and (max-width:480px){.gi-mandos .mz-boton{flex:1 1 0;padding:.2rem .4rem;font-size:.84rem;line-height:1.08;white-space:normal}.gi-mandos .mz-boton svg{display:none}.gi-cuenta .li-ordenar span{display:none}.gi-resto{font-size:.76rem;gap:7px}.gi-resto b{width:42px;height:42px}}
`);

  function portada() {
    const { naipe, rayos } = Ligar.portada;
    const { palo, estrella } = Baraja.pieza;
    const oro = '#f2c14e';
    const golpe = [-52, -26, 0, 26, 52].map((giro) => `<path d="M0 -86L7 -122H-7Z" fill="${oro}" transform="translate(150 306) rotate(${giro})"/>`).join('');
    return [
      rayos(150, 190, 'rgb(255 255 255/.06)', 18),
      `<circle cx="150" cy="150" r="128" fill="none" stroke="${oro}" stroke-opacity=".35" stroke-width="3"/><circle cx="150" cy="150" r="118" fill="rgb(0 0 0/.14)"/>`,
      naipe('h10', 66, 168, 100, -24), naipe('h11', 118, 142, 104, -9), naipe('h12', 176, 140, 104, 7), naipe('h13', 232, 164, 100, 22),
      golpe,
      `<circle cx="150" cy="310" r="66" fill="#0b2a38"/><circle cx="150" cy="306" r="64" fill="#fffdf6" stroke="#211a2c" stroke-width="5"/><circle cx="150" cy="306" r="51" fill="none" stroke="${oro}" stroke-width="5" stroke-dasharray="13 8"/>`,
      palo('picas', 150, 306, 0.78, '#231d30'),
      estrella(42, 52, 13, oro, 2.5), estrella(262, 60, 10, '#fffdf6', 2.5), estrella(268, 330, 12, oro, 2.5), estrella(34, 338, 9, '#fffdf6', 2.5),
    ].join('');
  }

  Mesa.registrar('gin', {
    color: '#12607a',
    portada,
    sinRotulo: true,
    menu: () => [Baraja.menu()],
    opciones: [
      { id: 'target', tipo: 'eleccion', etiqueta: T['gin.o.target'], valores: [50, 100, 200].map((n) => ({ valor: n, etiqueta: String(n) })), inicial: 100 },
      { id: 'oklahoma', tipo: 'eleccion', etiqueta: T['gin.o.oklahoma'], ayuda: T['gin.o.oklahoma.a'], valores: ['none', 'card', 'spades'].map((cual) => ({ valor: cual, etiqueta: T[`gin.o.oklahoma.${cual}`] })), inicial: 'none' },
      { id: 'bonus', tipo: 'eleccion', etiqueta: T['gin.o.bonus'], ayuda: T['gin.o.bonus.a'], valores: ['modern', 'classic'].map((cual) => ({ valor: cual, etiqueta: T[`gin.o.bonus.${cual}`] })), inicial: 'modern' },
    ],
    motivos: Object.fromEntries(['finished', 'abandoned', 'hand_limit'].map((motivo) => [motivo, T[`gin.m.${motivo}`]])),
    errores: Object.fromEntries(['offer_first', 'refused', 'already_drawn', 'bad_source', 'draw_first', 'just_taken', 'cannot_knock', 'not_your_card', 'not_now'].map((codigo) => [codigo, T[`gin.e.${codigo}`]])),
    estado: (foto, api) => (!foto.view || foto.status !== 'playing' ? '' : foto.view.phase === 'between' ? T['ligar.s.entre'] : api.meToca ? T[`gin.s.${foto.view.step}`] : ''),

    montar(raiz, api) {
      const { el, fx, texto } = api;
      const pilas = Ligar.montones(api, { alRobar: (from) => void robar(from) });
      const { mazo, monton, descarte, pila } = pilas;
      const aviso = el('div', { class: 'gi-aviso' });
      const resto = el('div', { class: 'gi-resto', role: 'status' });
      const ordenar = el('button', { type: 'button', class: 'li-ordenar', 'aria-label': T['ligar.ordenar'], onclick: () => void abajo.ordenar('juegos').then(refrescar) }, api.icono('ajustes', { tam: 17 }), el('span', {}, T['ligar.ordenar']));
      const mandos = el('div', { class: 'gi-mandos' });
      const caja = el('div', {});
      raiz.append(el('div', { class: `li gi ${api.yo === null ? 'gi-solo' : ''}` }, el('div', { class: 'gi-centro' }, mazo, aviso, descarte), el('div', { class: 'gi-cuenta' }, resto, ordenar), mandos, caja));

      let vista = null;
      let ocupada = false;
      let animando = false;
      let leido = 0;

      const jugando = () => vista?.phase === 'play' && api.meToca && !ocupada && !animando;
      const enPaso = (paso) => jugando() && vista.step === paso;
      const jugadas = (tipo) => (vista?.legal ?? []).filter(({ type }) => type === tipo);
      const cierres = () => jugadas('knock').sort((a, b) => a.points - b.points || valor(b.card) - valor(a.card));
      const quien = (i) => (i === api.yo ? T['ligar.tu'] : api.nombre(i));
      const nombreDe = (cartas) => T[`ligar.${claseDe(cartas)}`] ?? '';

      const abajo = Ligar.mano(api, caja, {
        agrupar: (cartas) => {
          const plan = vista?.plan ?? { melds: [], loose: cartas };
          return [...plan.melds.map((juego) => juego.filter((carta) => cartas.includes(carta))), ...Ligar.parejas(plan.loose.filter((carta) => cartas.includes(carta)))];
        },
        rotular: nombreDe,
        contar: (grupo) => String(Ronda.sum(grupo.map(valor))),
        destinos: () => (enPaso('discard') ? [{ nodo: descarte, margen: 30, alSoltar: tirar }] : []),
        alJugar: (carta) => (enPaso('discard') ? void tirar(carta) : false),
        alElegir: () => refrescar(),
      });
      const mover = Ligar.movimientos(api, raiz, { pilas, mazo, abajo, vista: () => vista });

      async function mandar(accion) {
        ocupada = true;
        refrescar();
        const vale = await api.actuar(accion);
        if (!vale) {
          ocupada = false;
          refrescar();
        }
        return vale;
      }

      const puedeRobar = (from) => (enPaso('draw') || enPaso('offer')) && jugadas('draw').some((jugada) => jugada.from === from);
      const robar = (from) => (puedeRobar(from) ? mandar({ type: 'draw', from }) : undefined);

      async function tirar(carta) {
        if (!enPaso('discard')) return false;
        if (!jugadas('discard').some(({ card }) => card === carta)) {
          api.sonar('error');
          void fx.sacudir(abajo.naipeDe(carta), 5);
          mandos.replaceChildren(el('p', { class: 'li-pista', role: 'alert' }, T['gin.e.just_taken']));
          return false;
        }
        return mandar({ type: 'discard', card: carta });
      }

      async function cerrar() {
        const posibles = cierres();
        if (!enPaso('discard') || !posibles.length) return;
        const { card, kind, points } = posibles.find((cierre) => cierre.card === abajo.alzada()) ?? posibles[0];
        const { melds, loose } = vista.plan;
        const juegos = melds.map((juego) => juego.filter((carta) => carta !== card));
        const enteros = juegos.every(claseDe);
        const figuras = enteros
          ? [...juegos.map((cartas) => ({ cartas, pie: nombreDe(cartas) })), { cartas: loose.filter((carta) => carta !== card), pie: texto('gin.c.sueltas', { n: points }), suelta: true }]
          : [{ cartas: vista.hand.filter((carta) => carta !== card), pie: texto('gin.c.sueltas', { n: points }) }];
        const respuesta = await Ligar.repaso(api, {
          titulo: T[kind === 'gin' ? 'gin.c.gin' : 'gin.c.titulo'],
          figuras: [...figuras, { cartas: [card], pie: T['gin.c.tapas'] }],
          cuentas: T[kind === 'gin' ? 'gin.c.segura' : 'gin.c.riesgo'],
          aceptar: T[kind === 'gin' ? 'gin.gin' : 'gin.cerrar'],
        });
        if (respuesta && enPaso('discard')) await mandar({ type: 'knock', card });
      }

      const boton = (nombre, etiqueta, alPulsar, { oro = false, icono } = {}) => el('button', { type: 'button', class: `mz-boton ${oro ? 'mz-oro' : ''}`, data: { gi: nombre }, onclick: () => void alPulsar() }, icono ? api.icono(icono, { tam: 18 }) : null, etiqueta);

      function pintarMandos() {
        const botones = [];
        if (enPaso('offer')) botones.push(boton('pasar', T['gin.pasar'], () => mandar({ type: 'pass' })), boton('coger', T['gin.coger'], () => robar('discard'), { oro: true }));
        if (enPaso('discard')) {
          const posibles = cierres();
          const cierre = posibles.find(({ card }) => card === abajo.alzada()) ?? posibles[0];
          if (abajo.alzada()) botones.push(boton('tirar', T['ligar.tirar'], () => tirar(abajo.alzada()), { oro: !cierre }));
          if (cierre) botones.push(boton('cerrar', cierre.kind === 'gin' ? T['gin.canto'] : texto('gin.cerrar.con', { n: cierre.points }), cerrar, { oro: true, icono: 'visto' }));
        }
        if (!botones.length && vista?.phase === 'play' && api.yo !== null && !ocupada) {
          const pista = enPaso('draw') ? (puedeRobar('discard') ? 'ligar.p.roba' : 'gin.p.mazo') : enPaso('discard') ? 'ligar.p.tira' : 'ligar.p.espera';
          botones.push(el('p', { class: 'li-pista' }, T[pista]));
        }
        mandos.replaceChildren(...botones);
      }

      function refrescar() {
        pilas.activar(puedeRobar('stock'), puedeRobar('discard'), vista?.stock ?? 0);
        const conMano = Boolean(vista?.plan) && vista.phase === 'play';
        resto.parentNode.style.visibility = conMano ? '' : 'hidden';
        aviso.replaceChildren(...(vista?.phase === 'play' ? [el('b', {}, String(vista.knock)), T['gin.tope'], vista.doubled ? el('em', {}, Baraja.simbolo('picas', 12), '×2') : ''] : []));
        if (conMano) {
          const posibles = cierres();
          const { points, loose } = vista.plan;
          const queda = posibles.length ? posibles[0].points : vista.hand.length > 10 ? points - Math.max(0, ...loose.map(valor)) : points;
          const cierra = queda <= vista.knock;
          resto.className = `gi-resto ${cierra ? 'gi-cierra' : ''}`;
          resto.replaceChildren(el('b', {}, String(queda)), el('span', {}, queda ? texto(posibles.length ? 'gin.r.ya' : cierra ? 'gin.r.casi' : 'gin.r.lejos', { n: vista.knock }) : T['gin.r.gin'], el('span', { class: 'gi-regla', 'aria-hidden': 'true', style: { '--parte': `${Math.min(100, (queda / 60) * 100)}%`, '--tope': `${(vista.knock / 60) * 100}%` } }, el('i', {}))));
        }
        if (!animando) pintarMandos();
      }

      function marcar() {
        vista.players.forEach(({ seat, total }) => api.marcas(seat, { texto: texto('ligar.pts', { n: total }), nodo: Ligar.sello(api, vista, seat) }));
      }

      function hojaFinal(animada) {
        const { last } = vista;
        leido = performance.now() + 3200;
        if (last.kind === 'void') return Ligar.hoja(raiz, api, vista, { titulo: T['gin.f.agotado'], detalle: el('p', { class: 'gi-suma' }, T['gin.f.nadie']), filas: [], animada });
        const puestas = new Set(last.rows.flatMap(({ laid }) => laid.flatMap(({ cards }) => cards)));
        const mio = last.winner === api.yo;
        const [cierra, otra] = last.rows;
        const titulo = last.kind === 'undercut' ? texto(mio ? 'gin.f.contra.tuya' : 'gin.f.contra', { quien: quien(last.winner) }) : texto(last.kind === 'gin' ? (mio ? 'gin.f.gin.tuyo' : 'gin.f.gin') : mio ? 'gin.f.cierras' : 'gin.f.cierra', { quien: quien(last.winner) });
        const cuenta = `${Math.max(cierra.points, otra.points)} − ${Math.min(cierra.points, otra.points)}`;
        const premio = last.extra ? ` + ${last.extra}` : '';
        const operacion = last.doubled ? `(${cuenta}${premio}) × 2` : `${cuenta}${premio}`;
        const detalle = el('div', {},
          el('p', { class: 'gi-suma' }, `${operacion} = `, el('b', {}, String(last.added))),
          last.final ? el('p', { class: 'gi-suma' }, last.final.map(({ boxes, game }, seat) => texto(game ? 'gin.f.partida' : 'gin.f.manos', { quien: quien(seat), boxes, game })).join(' · ')) : null);
        return Ligar.hoja(raiz, api, vista, {
          titulo,
          detalle,
          animada,
          filas: last.rows.map((fila) => ({
            seat: fila.seat,
            nota: texto('gin.f.sueltos', { n: fila.points }),
            cartas: [...(fila.closer ? last.table : fila.melds).map((juego) => Ligar.tira(juego, '', (naipe, carta) => {
              if (!puestas.has(carta)) return;
              naipe.classList.add('li-puesta');
              naipe.style.setProperty('--a', api.color(1 - fila.seat));
            })), fila.loose.length ? Ligar.tira(fila.loose, 'li-suelta') : null],
            suma: fila.seat === last.winner ? Ligar.firmar(last.added) : '0',
            bien: fila.seat === last.winner,
          })),
        });
      }

      async function cierre({ seat, kind, card }) {
        const redondo = kind === 'gin';
        api.globo(seat, T[redondo ? 'gin.canto' : 'gin.cierro'], 2200);
        await fx.flip(raiz, () => {
          mover.soltar([card]);
          monton.querySelector('.naipe')?.remove();
          const tapada = Baraja.dorso({ clave: `carta-${card}` });
          tapada.style.setProperty('--giro', '8deg');
          monton.append(tapada);
        }, { entra: api.avatar(seat), sale: mover.dejar, arco: 0.3, muelle: 'vivo' });
        api.sonar('ficha');
        api.vibrar(redondo ? [30, 40, 30, 40, 90] : 35);
        void fx.onda(monton, { color: '#ffd668', tam: 190 });
        fx.particulas(redondo ? 'confeti' : 'polvo', monton, { cuantas: redondo ? 40 : 20, fuerza: 1.5 });
        if (redondo && seat === api.yo) mover.recibidas().forEach((carta, i) => void fx.animar(abajo.naipeDe(carta), [{ translate: '0px 0px' }, { translate: '0px -30px' }, { translate: '0px 0px' }], { ms: 460, retraso: i * 55 }));
        await api.cinta(T[redondo ? 'gin.canto' : 'gin.cierre'], { ms: redondo ? 900 : 420 });
      }

      async function animar(eventos) {
        for (const evento of eventos) {
          if (evento.type === 'round') abajo.nueva();
          if (evento.type === 'deal') await mover.repartir(vista.hand, eventos.find(({ type }) => type === 'flip')?.card);
          if (evento.type === 'pass') {
            api.globo(evento.seat, T['gin.paso'], 1300);
            await fx.pausa(300);
          }
          if (evento.type === 'draw') await mover.robar(evento, eventos);
          if (evento.type === 'discard') await mover.tirar(evento);
          if (evento.type === 'knock') await cierre(evento);
          if (evento.type === 'exhausted') await api.cinta(T['gin.f.agotado'], { ms: 500 });
        }
      }

      async function pintar(foto, eventos, { entrada }) {
        if (!foto.view) return;
        vista = foto.view;
        ocupada = false;
        const acabada = vista.phase !== 'play' && vista.last?.round === vista.round;
        const puntuada = eventos.some(({ type }) => type === 'score');
        if (raiz.querySelector('.li-fin') && !acabada && eventos.length) await fx.pausa(Math.max(0, leido - performance.now()));
        if (!acabada || puntuada) raiz.querySelector('.li-fin')?.remove();
        const reparto = eventos.some(({ type }) => type === 'deal');
        if (eventos.length || entrada) {
          animando = true;
          refrescar();
          mandos.replaceChildren();
          if (reparto || entrada) pila.pintar(vista.stock + vista.discards);
          if (entrada && !reparto) await mover.repartir(vista.hand, vista.top);
          else await animar(eventos);
          animando = false;
        }
        const cartas = acabada ? [] : vista.hand;
        mover.tengo(cartas);
        pila.pintar(vista.stock);
        if (!acabada || vista.last.kind === 'void') pilas.ponerCima(vista.top, vista.discards);
        abajo.pintar(cartas, { reciente: vista.step === 'discard' && vista.drawn ? vista.drawn.card : null });
        marcar();
        refrescar();
        if (acabada && (puntuada || !raiz.querySelector('.li-fin'))) await hojaFinal(puntuada);
        else if (acabada) Ligar.repasarPie(raiz, api, vista);
      }

      return { pintar, redimensionar: abajo.colocar, destruir: abajo.quitar };
    },
  });
}
