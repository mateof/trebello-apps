{
  const GRANDE = 54;
  const PEQUENA = 12;
  const MONTA = 0.46;
  const contratoDe = ({ sets, runs }) => T[`continental.k.${sets}-${runs}`];

  Nucleo.estilo('co-estilo', `
.co{position:absolute;inset:0;display:grid;grid-template:"cabeza" auto "juegos" minmax(0,1fr) "mandos" 48px "mano" auto/minmax(0,1fr);row-gap:4px;--naipe:clamp(50px,min(16.6cqw,14.6cqh),96px);--laton:#f0c36a;--noche:#3a0c1b}
.co.co-solo{grid-template:"cabeza" auto "juegos" minmax(0,1fr)/minmax(0,1fr)}
.co-solo :is(.co-mandos,.li-mano){display:none}
.co-cabeza{grid-area:cabeza;display:flex;align-items:flex-start;gap:15px;padding:7px 16px 9px 12px;min-width:0;--naipe:clamp(38px,min(12.4cqw,10.6cqh),74px)}
.co-cabeza .li-hueco{flex:none;padding:5px;border-radius:11px}
.co-cabeza .naipes-mazo{--naipe:inherit}
.co-cabeza .naipes-cuenta{bottom:auto;top:-9px;right:-10px;min-width:24px;height:22px;padding:0 5px;font-size:12px}
.co-contrato{flex:1;min-width:0;align-self:stretch;display:flex;flex-direction:column;justify-content:center;gap:3px;padding:6px 10px;border-radius:14px;background:linear-gradient(160deg,rgb(30 4 14/.55),rgb(30 4 14/.3));box-shadow:inset 0 0 0 1.5px color-mix(in oklab,var(--laton) 45%,transparent)}
.co-contrato small{font:700 .7rem/1.2 var(--t-font);color:#ffdf9f}
.co-contrato strong{font:800 clamp(.95rem,4.6cqw,1.3rem)/1.12 var(--display);letter-spacing:-.015em;text-wrap:balance}
.co-contrato em{font:650 .76rem/1.2 var(--t-font);font-style:normal}
.co-contrato em.co-ya{color:#ffe08a;font-weight:800}
.co-pasos{display:flex;gap:3px;margin-top:1px}
.co-pasos i{flex:1;height:4px;border-radius:4px;background:rgb(255 255 255/.22)}
.co-pasos i.co-hecha{background:var(--laton)}
.co-pasos i.co-esta{background:#fff}
.co-juegos{grid-area:juegos;position:relative;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:7px;margin:0 8px;min-height:0;min-width:0;border-radius:16px;background:rgb(0 0 0/.13);box-shadow:inset 0 2px 7px rgb(0 0 0/.3);--naipe:var(--tam)}
.co-vacia{align-self:center;margin:0;padding:0 18px;font:650 .84rem/1.35 var(--t-font);color:rgb(255 248 232/.82);text-align:center;text-wrap:balance}
.co .co-juego{position:relative;display:flex;min-height:0;padding:3px;border:0;border-radius:7px;background:color-mix(in oklab,var(--a) 62%,rgb(0 0 0/.35));color:#fff;box-shadow:0 2px 5px rgb(0 0 0/.35)}
.co .co-juego:hover{background:color-mix(in oklab,var(--a) 72%,rgb(0 0 0/.35))}
.co-juego .naipe+.naipe{margin-left:calc(var(--naipe)*-${1 - MONTA})}
.co-juego .naipe{box-shadow:-1px 1px 2px rgb(20 0 10/.45)}
.co-juego>b{position:absolute;left:-4px;top:-6px;z-index:2;min-width:15px;height:15px;padding:0 3px;border-radius:9px;display:grid;place-items:center;font:800 .58rem/1 var(--t-font);color:#fff;background:var(--a);box-shadow:0 0 0 1.5px #fff8e8}.co-juego>b:has(.t-face){width:20px;height:20px;padding:0}
.co .co-juego.co-cabe{outline:3px solid #ffd668;outline-offset:1px;box-shadow:0 0 16px 3px rgb(255 208 110/.6)}
.co .co-juego.fx-encima{outline:3px dashed #fff}
.co-mandos{grid-area:mandos;display:flex;gap:7px;align-items:center;justify-content:center;padding:0 10px;min-width:0}
.co-mandos .li-ordenar{padding:0;width:46px}
.co-botones{flex:1;min-width:0;display:flex;gap:7px;justify-content:center;align-items:center}
.co-botones .mz-boton{min-height:46px;padding:.25rem .8rem;min-width:0;line-height:1.1}
.co-botones .mz-oro{flex:0 1 190px}
.co-botones .co-menor{font-size:.8rem;padding:.25rem .6rem}
.co .li-mano{grid-area:mano;margin:0 6px 13px}
.co-lupa{display:grid;gap:12px;--naipe:46px}
.co-lupa section{display:flex;flex-wrap:wrap;gap:8px 12px}
.co-lupa h4{flex:1 0 100%;margin:0;font:800 .95rem/1.2 var(--t-font)}
.co-fin .li-fila{--naipe:clamp(20px,min(6.6cqw,5.6cqh),40px)}
@container (min-width:700px) and (min-height:420px){.co-cabeza{width:min(100%,680px);justify-self:center;padding-top:16px}.co-juegos{width:min(100%,820px);justify-self:center;margin:0}.co-mandos{width:min(100%,620px);justify-self:center}.co .li-mano{width:min(100%,820px);justify-self:center;margin-inline:0}}
@container (max-height:380px) and (orientation:landscape){.co{grid-template:"cabeza juegos" minmax(0,1fr) "cabeza mandos" 48px "mano mano" auto/minmax(148px,34cqw) minmax(0,1fr);--naipe:clamp(48px,17.4cqh,70px);row-gap:3px;column-gap:4px}.co-solo.co-solo{grid-template:"cabeza juegos" minmax(0,1fr)/minmax(148px,34cqw) minmax(0,1fr)}.co-cabeza{flex-wrap:wrap;align-content:space-evenly;justify-content:center;gap:7px 16px;padding:7px 0 8px 12px;--naipe:clamp(34px,14.6cqh,60px)}.co-contrato{flex:1 0 100%;align-self:auto;padding:4px 9px;gap:1px}.co-contrato strong{font-size:.95rem}.co-contrato em,.co-contrato small{font-size:.68rem}.co-juegos{margin:9px 12px 0 4px}.co-mandos{padding:0 12px 0 4px}.co-botones .mz-boton{padding:.25rem .6rem;font-size:.88rem}.co-botones .co-menor{font-size:.74rem}.co .li-mano{width:calc(100% - 16px);max-width:760px;justify-self:center;margin:0 0 1px}.co-fin .li-fila{--naipe:20px}}
`);

  function portada() {
    const { naipe, rayos } = Ligar.portada;
    const { estrella } = Baraja.pieza;
    const oro = '#f2c14e';
    return [
      rayos(150, 200, 'rgb(255 255 255/.055)', 20),
      `<circle cx="150" cy="190" r="136" fill="${oro}" opacity=".14"/>`,
      naipe('dorso', 58, 104, 88, -28), naipe('dorso', 242, 104, 88, 28),
      naipe('j1', 150, 122, 118, 0),
      naipe('h7', 62, 252, 82, -13), naipe('p7', 104, 240, 82, -4), naipe('d7', 146, 238, 82, 5),
      naipe('t9', 164, 318, 76, -5), naipe('t10', 200, 312, 76, 1), naipe('t11', 236, 312, 76, 7), naipe('t12', 270, 318, 76, 13),
      estrella(38, 338, 13, oro, 2.5), estrella(84, 366, 9, '#fffdf6', 2.5), estrella(246, 222, 12, oro, 2.5), estrella(34, 182, 8, '#fffdf6', 2.5),
    ].join('');
  }

  function tamanoDe(largos, ancho, alto) {
    for (let naipe = GRANDE; naipe > PEQUENA; naipe -= 1) {
      let filas = 1;
      let x = 0;
      for (const cartas of largos) {
        const hace = naipe * (1 + (cartas - 1) * MONTA) + 6;
        if (x && x + 7 + hace > ancho) {
          filas += 1;
          x = 0;
        }
        x += (x ? 7 : 0) + hace;
      }
      if (x <= ancho && filas * (naipe * 1.54 + 6) + (filas - 1) * 7 + 10 <= alto) return naipe;
    }
    return PEQUENA;
  }

  Mesa.registrar('continental', {
    color: '#8c2342',
    portada,
    menosEsMejor: true,
    sinRotulo: true,
    menu: () => [Baraja.menu()],
    opciones: [
      { id: 'hands', tipo: 'eleccion', etiqueta: T['continental.o.hands'], ayuda: T['continental.o.hands.a'], valores: [3, 5, 7].map((n) => ({ valor: n, etiqueta: String(n) })), inicial: 7 },
      { id: 'buy', tipo: 'eleccion', etiqueta: T['continental.o.buy'], ayuda: T['continental.o.buy.a'], valores: ['penalty', 'free', 'none'].map((cual) => ({ valor: cual, etiqueta: T[`continental.o.buy.${cual}`] })), inicial: 'penalty' },
      { id: 'rescue', tipo: 'interruptor', etiqueta: T['continental.o.rescue'], ayuda: T['continental.o.rescue.a'], inicial: true },
    ],
    motivos: Object.fromEntries(['finished', 'abandoned'].map((motivo) => [motivo, T[`continental.m.${motivo}`]])),
    errores: Object.fromEntries(['already_drawn', 'empty_pile', 'bad_source', 'draw_first', 'lay_first', 'bad_meld', 'already_down', 'bad_melds', 'not_the_contract', 'keep_one', 'does_not_fit', 'not_allowed', 'just_taken', 'not_your_card', 'not_now'].map((codigo) => [codigo, T[`continental.e.${codigo}`]])),
    estado(foto, api) {
      const { view, status } = foto;
      if (!view || status !== 'playing') return '';
      if (view.phase === 'between') return T['ligar.s.entre'];
      if (view.step === 'offer') return api.meToca ? T['continental.s.compra'] : T['continental.s.pregunta'];
      return api.meToca ? T[view.step === 'draw' ? 'continental.s.roba' : 'continental.s.tira'] : '';
    },

    montar(raiz, api) {
      const { el, fx, texto } = api;
      const pilas = Ligar.montones(api, { alRobar: (from) => void (vista?.step === 'offer' ? from === 'discard' && comprar() : robar(from)) });
      const { mazo, descarte, pila, monton } = pilas;
      const contrato = el('div', { class: 'co-contrato' });
      const mesa = el('div', { class: 'co-juegos', role: 'group', 'aria-label': T['continental.juegos'] });
      const botones = el('div', { class: 'co-botones' });
      const ordenar = el('button', { type: 'button', class: 'li-ordenar', onclick: () => {
        const modos = ['juegos', 'palo', 'numero'];
        const sigue = modos[(modos.indexOf(abajo.modo()) + 1) % modos.length];
        void abajo.ordenar(sigue).then(refrescar);
        api.anunciar(T[`continental.orden.${sigue}`]);
      } }, api.icono('ajustes', { tam: 19 }));
      const caja = el('div', {});
      raiz.append(el('div', { class: `li co ${api.yo === null ? 'co-solo' : ''}` }, el('div', { class: 'co-cabeza' }, contrato, mazo, descarte), mesa, el('div', { class: 'co-mandos' }, ordenar, botones), caja));

      let vista = null;
      let ocupada = false;
      let animando = false;
      let leido = 0;

      const jugando = () => vista?.phase === 'play' && api.meToca && !ocupada && !animando;
      const enPaso = (paso) => jugando() && vista.step === paso;
      const bajado = () => api.yo !== null && vista.players[api.yo].down;
      const quien = (i) => (i === api.yo ? T['ligar.tu'] : api.nombre(i));
      const encajes = (carta) => (enPaso('play') && carta ? vista.legal.filter((jugada) => (jugada.type === 'add' || jugada.type === 'swap') && jugada.card === carta) : []);
      const juegoDe = (indice) => mesa.querySelector(`[data-juego="${indice}"]`);

      const abajo = Ligar.mano(api, caja, {
        agrupar(cartas) {
          const ligadas = (vista?.plan?.groups ?? []).map((grupo) => grupo.filter((carta) => cartas.includes(carta))).filter((grupo) => grupo.length > 1);
          return [...ligadas, ...Ligar.parejas(cartas.filter((carta) => !ligadas.flat().includes(carta)))];
        },
        rotular: (grupo) => (grupo.length < 3 ? '' : { set: T['ligar.trio'], run: T['ligar.escalera'] }[Contrato.arrange(grupo)?.kind] ?? ''),
        contar: (grupo) => String(Ronda.sum(grupo.map(Contrato.value))),
        destinos: (carta) => (enPaso('play') ? [...new Set(encajes(carta).map(({ meld }) => meld))].map((meld) => ({ nodo: juegoDe(meld), margen: 5, alSoltar: () => colocar(carta, meld) })).concat({ nodo: descarte, margen: 16, alSoltar: tirar }) : []),
        alJugar: (carta) => {
          if (!enPaso('play')) return false;
          const donde = encajes(carta);
          void (donde.length ? colocar(carta) : tirar(carta));
          return true;
        },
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

      const robar = (from) => (enPaso('draw') ? mandar({ type: 'draw', from }) : undefined);
      const comprar = () => (enPaso('offer') ? mandar({ type: 'buy' }) : undefined);

      async function tirar(carta) {
        if (!enPaso('play')) return false;
        if (!vista.legal.some(({ type, card }) => type === 'discard' && card === carta)) {
          api.sonar('error');
          void fx.sacudir(abajo.naipeDe(carta), 5);
          botones.replaceChildren(el('p', { class: 'li-pista', role: 'alert' }, T['continental.e.just_taken']));
          return false;
        }
        return mandar({ type: 'discard', card: carta });
      }

      async function colocar(carta, indice) {
        let posibles = encajes(carta).filter(({ meld }) => indice === undefined || meld === indice);
        if (!posibles.length) return false;
        const cambio = posibles.find(({ type }) => type === 'swap');
        if (cambio) return mandar({ type: 'swap', card: carta, meld: cambio.meld });
        if (posibles.length > 1) {
          const elegida = await api.elegir({
            titulo: T['continental.donde'],
            opciones: posibles.map(({ meld, end }, i) => ({ valor: i, etiqueta: texto(`continental.donde.${vista.melds[meld].kind === 'run' ? end : 'set'}`, { quien: quien(vista.melds[meld].seat) }), dibujo: el('span', { style: { '--naipe': '30px' } }, Ligar.tira(end === 'low' ? [carta, ...vista.melds[meld].cards] : [...vista.melds[meld].cards, carta])) })),
          });
          posibles = elegida === null || elegida === undefined ? [] : [posibles[elegida]];
        }
        if (!posibles.length || !enPaso('play')) return false;
        const [{ meld, end }] = posibles;
        return mandar({ type: 'add', card: carta, meld, end });
      }

      function propuesta() {
        if (!enPaso('play') || bajado()) return null;
        if (abajo.modo() === 'propio') {
          const { sets, runs } = vista.contract;
          const validos = abajo.grupos().map((grupo) => Contrato.arrange(grupo)).filter(Boolean);
          const elegidos = [...validos.filter(({ kind }) => kind === 'set').slice(0, sets), ...validos.filter(({ kind }) => kind === 'run').slice(0, runs)];
          if (Contrato.meets(elegidos, vista.contract) && Ronda.sum(elegidos.map(({ cards }) => cards.length)) < vista.hand.length) return elegidos.map(({ cards }) => cards);
        }
        return vista.plan?.ready ? vista.plan.melds : null;
      }

      async function bajarse() {
        const juegos = propuesta();
        if (!juegos) return;
        const quedan = vista.hand.filter((carta) => !juegos.flat().includes(carta));
        const respuesta = await Ligar.repaso(api, {
          titulo: T['continental.b.titulo'],
          figuras: [...juegos.map((cartas) => ({ cartas, pie: T[Contrato.arrange(cartas).kind === 'set' ? 'ligar.trio' : 'ligar.escalera'] })), { cartas: quedan, pie: T['continental.b.quedan'], suelta: true }],
          cuentas: quedan.length === 1 ? T['continental.b.cierras'] : T['continental.b.luego'],
          aceptar: T['continental.bajar'],
        });
        if (respuesta && enPaso('play')) await mandar({ type: 'lay', melds: juegos });
      }

      function ampliar() {
        const lista = vista.order.filter((seat) => vista.melds.some((juego) => juego.seat === seat)).map((seat) => el('section', {}, el('h4', { style: { color: api.color(seat) } }, quien(seat)), vista.melds.filter((juego) => juego.seat === seat).map(({ cards }) => Ligar.tira(cards))));
        api.hoja({ titulo: T['continental.juegos'], contenido: el('div', { class: 'co-lupa' }, lista) });
      }

      const boton = (nombre, etiqueta, alPulsar, clase = '') => el('button', { type: 'button', class: `mz-boton ${clase}`, data: { co: nombre }, onclick: () => void alPulsar() }, etiqueta);

      function pintarBotones() {
        const lista = [];
        if (enPaso('offer')) {
          lista.push(
            boton('nunca', T['continental.nunca'], () => mandar({ type: 'pass', rest: true }), 'co-menor'),
            boton('pasar', T['continental.pasar'], () => mandar({ type: 'pass' })),
            boton('comprar', T['continental.comprar'], comprar, 'mz-oro'),
          );
        }
        if (enPaso('play')) {
          const alzada = abajo.alzada();
          const [encaje] = encajes(alzada).sort((a, b) => (b.type === 'swap') - (a.type === 'swap'));
          const juegos = propuesta();
          if (alzada) lista.push(boton('tirar', T['ligar.tirar'], () => tirar(alzada), encaje || juegos ? '' : 'mz-oro'));
          if (encaje) lista.push(boton('colocar', T[encaje.type === 'swap' ? 'continental.rescatar' : 'continental.colocar'], () => colocar(alzada), 'mz-oro'));
          if (juegos) lista.push(boton('bajar', T['continental.bajar'], bajarse, 'mz-oro'));
        }
        if (!lista.length && vista?.phase === 'play' && api.yo !== null && !ocupada && !vista.players[api.yo].left) {
          const pista = enPaso('draw') ? 'ligar.p.roba' : enPaso('play') ? (bajado() ? 'continental.p.coloca' : 'ligar.p.tira') : 'ligar.p.espera';
          lista.push(el('p', { class: 'li-pista' }, T[pista]));
        }
        botones.replaceChildren(...lista);
      }

      function pintarContrato() {
        const { plan, contracts, contract, round } = vista;
        const falta = api.yo === null || vista.phase !== 'play' ? '' : vista.step === 'offer' && api.meToca ? T[`continental.f.compra.${vista.options.buy}`] : bajado() ? T['continental.f.bajado'] : plan?.ready ? T['continental.f.ya'] : plan ? api.cuantos('continental.f.faltan', Math.max(1, plan.missing)) : '';
        contrato.replaceChildren(
          el('small', {}, texto('continental.mano', { n: round, total: contracts.length })),
          el('strong', {}, contratoDe(contract)),
          falta ? el('em', { class: plan?.ready ? 'co-ya' : '' }, falta) : '',
          el('span', { class: 'co-pasos', 'aria-hidden': 'true' }, contracts.map((_uno, i) => el('i', { class: i < round - 1 ? 'co-hecha' : i === round - 1 ? 'co-esta' : '' }))),
        );
      }

      function ajustar() {
        const { clientWidth, clientHeight } = mesa;
        mesa.style.setProperty('--tam', `${tamanoDe(vista?.melds.map(({ cards }) => cards.length) ?? [], clientWidth - 12, clientHeight)}px`);
      }

      const vozDe = ({ kind, seat, cards }) => texto('continental.voz.juego', { que: T[kind === 'set' ? 'ligar.trio' : 'ligar.escalera'], quien: quien(seat), cartas: cards.map((carta) => Baraja.nombre(carta)).join(', ') });

      function pintarJuegos() {
        const { melds } = vista;
        mesa.querySelector('.co-vacia')?.remove();
        const nodos = melds.map((juego, i) => {
          const naipes = juego.cards.map((carta) => mesa.querySelector(`[data-carta="${carta}"]`) ?? Baraja.carta(carta));
          const nodo = juegoDe(i) ?? el('button', { type: 'button', class: 'co-juego', data: { juego: i }, onclick: () => {
            const carta = abajo.alzada();
            if (carta && encajes(carta).some(({ meld }) => meld === i)) void colocar(carta, i);
            else ampliar();
          } });
          nodo.style.setProperty('--a', api.color(juego.seat));
          nodo.setAttribute('aria-label', vozDe(juego));
          nodo.replaceChildren(...naipes, el('b', { 'aria-hidden': 'true' }, api.cara(juego.seat, { tam: 20, sitio: `juego${i}` })));
          return nodo;
        });
        mesa.replaceChildren(...(nodos.length ? nodos : [el('p', { class: 'co-vacia' }, T['continental.vacia'])]));
        ajustar();
      }

      function refrescar() {
        if (!vista) return;
        const compra = enPaso('offer');
        pilas.activar(enPaso('draw'), compra || (enPaso('draw') && Boolean(vista.top)), vista.stock);
        ordenar.setAttribute('aria-label', T['ligar.ordenar']);
        ordenar.style.visibility = vista.phase === 'play' && !compra ? '' : 'hidden';
        ordenar.style.display = compra ? 'none' : '';
        const caben = new Set(encajes(abajo.alzada()).map(({ meld }) => meld));
        mesa.querySelectorAll('.co-juego').forEach((nodo) => {
          const cabe = caben.has(Number(nodo.dataset.juego));
          nodo.classList.toggle('co-cabe', cabe);
        });
        pintarContrato();
        if (!animando) pintarBotones();
      }

      function marcar() {
        vista.players.forEach(({ seat, total, cards, left }) => api.marcas(seat, {
          texto: api.asientos > 4 ? String(total) : texto('ligar.pts', { n: total }),
          ...(vista.phase === 'play' && !left && seat !== api.yo ? { cartas: cards } : {}),
          nodo: Ligar.sello(api, vista, seat),
        }));
      }

      async function hojaFinal(animada) {
        const { last } = vista;
        leido = performance.now() + 3200;
        const mio = last.closer === api.yo;
        const titulo = last.closer === null ? T['continental.f.agotado'] : texto(`continental.f.${last.kind}${mio ? '.tuyo' : ''}`, { quien: quien(last.closer) });
        const lista = last.rows.slice().sort((a, b) => a.added - b.added);
        const hecha = Ligar.hoja(raiz, api, vista, {
          titulo,
          animada,
          filas: lista.map(({ seat, loose, added }) => ({
            seat,
            nota: texto('continental.f.total', { n: last.totals[seat] }),
            cartas: loose.length ? [Ligar.tira(loose)] : [el('small', {}, T['continental.f.vacia'])],
            suma: added ? Ligar.firmar(added) : '0',
            bien: added <= 0,
          })),
        });
        raiz.querySelector('.li-fin').classList.add('co-fin');
        for (const [i, fila] of raiz.querySelectorAll('.li-fin .li-cartas').entries()) fila.style.setProperty('--monta', String(-Math.min(0.72, 0.42 + Math.max(0, lista[i].loose.length - 7) * 0.05)));
        await hecha;
      }

      async function bajar(evento) {
        const mio = evento.seat === api.yo;
        api.globo(evento.seat, T['continental.meBajo'], 1800);
        api.sonar('barajar');
        await fx.flip(raiz, () => {
          pintarJuegos();
          if (mio) {
            mover.tengo(vista.hand);
            abajo.pintar(vista.hand);
          }
        }, { entra: api.avatar(evento.seat), escalonado: 28, arco: 0.18, muelle: 'vivo' });
        evento.melds.forEach((_juego, i) => void fx.onda(juegoDe(evento.first + i), { color: api.color(evento.seat), tam: 110 }));
        if (mio) fx.particulas('chispas', mesa, { cuantas: 26 });
        api.anunciar(texto('continental.voz.baja', { quien: quien(evento.seat) }));
      }

      async function anadir(evento) {
        api.sonar(evento.type === 'swap' ? 'comer' : 'carta');
        await fx.flip(raiz, () => {
          mover.soltar([evento.card]);
          pintarJuegos();
          if (evento.seat === api.yo) {
            mover.tengo(vista.hand);
            abajo.pintar(vista.hand, { reciente: evento.joker });
          }
        }, { entra: api.avatar(evento.seat), sale: evento.seat === api.yo ? undefined : api.avatar(evento.seat), arco: 0.18, muelle: 'vivo' });
        if (evento.type === 'swap') {
          fx.particulas('chispas', juegoDe(evento.meld));
          api.globo(evento.seat, T['continental.rescate'], 1400);
        }
        if (evento.seat !== api.yo) api.anunciar(texto('continental.voz.coloca', { quien: api.nombre(evento.seat), carta: Baraja.nombre(evento.card) }));
      }

      async function animar(eventos) {
        for (const evento of eventos) {
          if (evento.type === 'round') {
            abajo.nueva();
            pintarJuegos();
          }
          if (evento.type === 'deal') await mover.repartir(vista.hand, eventos.find(({ type }) => type === 'flip')?.card);
          if (evento.type === 'round' && vista.round > 1) void api.cinta(contratoDe(vista.contract), { ms: 700 });
          if (evento.type === 'shuffle') mover.rehacer(evento);
          if (evento.type === 'buy') {
            api.globo(evento.seat, T['continental.compro'], 1600);
            api.sonar('moneda');
          }
          if (evento.type === 'draw') await mover.robar(evento, eventos);
          if (evento.type === 'lay') await bajar(evento);
          if (evento.type === 'add' || evento.type === 'swap') await anadir(evento);
          if (evento.type === 'discard') await mover.tirar(evento);
          if (evento.type === 'close') {
            const redondo = evento.kind === 'straight';
            api.globo(evento.seat, T['continental.cierro'], 2000);
            fx.particulas(redondo ? 'confeti' : 'chispas', monton, { cuantas: 34, fuerza: 1.3 });
            api.vibrar(redondo ? [30, 40, 30, 40, 90] : 35);
            await api.cinta(T[redondo ? 'continental.cierre.straight' : 'continental.cierre'], { ms: redondo ? 900 : 480 });
          }
          if (evento.type === 'exhausted') await api.cinta(T['continental.f.agotado'], { ms: 600 });
          if (evento.type === 'fold') await fx.volar(Baraja.dorso(), api.avatar(evento.seat), pila.nodo, { apagar: true });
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
          botones.replaceChildren();
          if (reparto || entrada) pila.pintar(vista.stock + vista.discards);
          if (entrada && !reparto) await mover.repartir(vista.hand, vista.top);
          else await animar(eventos);
          animando = false;
        }
        const cartas = acabada ? [] : vista.hand;
        mover.tengo(cartas);
        pila.pintar(vista.stock);
        pilas.ponerCima(vista.top, vista.discards);
        abajo.pintar(cartas, { reciente: vista.step === 'play' && vista.drawn ? vista.drawn.card : null });
        pintarJuegos();
        marcar();
        refrescar();
        if (acabada && (puntuada || !raiz.querySelector('.li-fin'))) await hojaFinal(puntuada);
        else if (acabada) Ligar.repasarPie(raiz, api, vista);
      }

      return {
        pintar,
        redimensionar() {
          abajo.colocar();
          ajustar();
        },
        destruir: abajo.quitar,
      };
    },
  });
}
