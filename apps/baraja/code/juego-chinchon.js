{
  const PALOS = 'oceb';
  const comodin = (carta) => carta[0] === 'j';
  const numero = (carta) => Number(carta.slice(1));
  const valor = (carta) => (comodin(carta) ? 25 : Math.min(10, numero(carta)));
  const lugar = (carta, baraja) => (baraja === 40 && numero(carta) > 7 ? numero(carta) - 2 : numero(carta));
  const porPalo = (a, b) => PALOS.indexOf(a[0]) - PALOS.indexOf(b[0]) || numero(a) - numero(b);

  function claseDe(cartas, baraja) {
    const limpias = cartas.filter((carta) => !comodin(carta));
    if (cartas.length < 3 || limpias.length < 2) return null;
    if (cartas.length <= 4 && limpias.every((carta) => numero(carta) === numero(limpias[0]))) return cartas.length === 4 ? 'cuarteto' : 'trio';
    if (limpias.some((carta) => carta[0] !== limpias[0][0])) return null;
    const sitios = limpias.map((carta) => lugar(carta, baraja));
    return Math.max(...sitios) - Math.min(...sitios) < cartas.length ? 'escalera' : null;
  }

  const unir = (juegos, tipo) => (tipo?.startsWith('chinchon') && juegos.length > 1 ? [juegos.flat().sort((a, b) => (a[0] === 'j') - (b[0] === 'j') || Number(a.slice(1)) - Number(b.slice(1)))] : juegos);

  function agrupar(plan, baraja) {
    const sueltas = plan.loose.slice().sort(porPalo);
    const parejas = [];
    const solas = [];
    while (sueltas.length) {
      const carta = sueltas.shift();
      const amiga = sueltas.findIndex((otra) => !comodin(otra) && !comodin(carta) && (numero(otra) === numero(carta) || (otra[0] === carta[0] && Math.abs(lugar(otra, baraja) - lugar(carta, baraja)) < 3)));
      if (amiga >= 0) parejas.push([carta, ...sueltas.splice(amiga, 1)]);
      else solas.push(carta);
    }
    return [...plan.melds.map((juego) => juego.slice()), ...parejas, ...(solas.length ? [solas] : [])];
  }

  Nucleo.estilo('ch-estilo', `
.ch{position:absolute;inset:0;display:grid;grid-template:"centro" minmax(0,1fr) "cuenta" 48px "mandos" 46px "mano" auto/minmax(0,1fr);row-gap:7px;--naipe:clamp(54px,min(18.5cqw,16.5cqh),104px);--laton:#f0c868}
.ch.ch-solo{grid-template:"centro" minmax(0,1fr) "mandos" 46px/minmax(0,1fr)}
.ch-solo .ch-centro{--naipe:clamp(60px,min(33cqw,32cqh),150px)}
.ch-solo .ch-cuenta,.ch-solo .ch-mano{display:none}
.ch-centro{grid-area:centro;position:relative;display:flex;align-items:center;justify-content:center;gap:clamp(20px,8cqw,60px);min-height:0;--naipe:clamp(50px,min(29cqw,16.6cqh),124px);padding:2px 0 9px}
.ch-hueco{position:relative;padding:9px;border-radius:15px;background:linear-gradient(160deg,rgb(0 0 0/.3),rgb(0 0 0/.14));box-shadow:inset 0 3px 9px rgb(0 0 0/.5),0 1px 0 rgb(255 255 255/.18);outline:1.5px solid rgb(240 200 104/.55);outline-offset:3px}
.ch .ch-hueco{border:0;min-height:0;display:block;color:inherit;font:inherit}
.ch .ch-hueco:hover{background:linear-gradient(160deg,rgb(0 0 0/.3),rgb(0 0 0/.14))}
.ch .ch-hueco:disabled{opacity:1;cursor:default}
.ch-hueco.ch-listo{outline:3px solid var(--laton);box-shadow:inset 0 3px 9px rgb(0 0 0/.5),0 0 26px 5px rgb(255 208 110/.55)}
.ch-hueco:focus-visible{outline:4px solid #fff}
.ch-hueco.fx-encima{outline:3px dashed #fff}
.ch-rotulo{position:absolute;left:50%;bottom:-10px;translate:-50% 0;white-space:nowrap;padding:.12rem .6rem;border-radius:99px;font:750 .74rem/1.3 var(--t-font);background:#2b1436;color:#fff3da;box-shadow:0 0 0 1.5px var(--laton);z-index:3}
.ch-listo .ch-rotulo{background:var(--laton);color:#2b1436}
.ch-monton{position:relative;width:var(--naipe);aspect-ratio:200/308}
.ch-monton::before,.ch-monton::after{content:"";position:absolute;inset:0;border-radius:7.5%/4.9%;background:#efe2c4;box-shadow:0 1px 3px rgb(0 0 0/.4);rotate:-7deg;display:none}
.ch-monton::after{rotate:5deg}
.ch-monton[data-n="2"]::before,.ch-monton[data-n="3"]::before,.ch-monton[data-n="3"]::after{display:block}
.ch-monton .naipe{position:absolute;inset:0;z-index:1;rotate:var(--giro,0deg)}
.ch-mazo .naipes-mazo{--naipe:inherit}
.ch-cuenta{grid-area:cuenta;display:flex;align-items:center;gap:9px;margin:0 12px;min-width:0}
.ch-resto{flex:1;min-width:0;display:flex;align-items:center;gap:9px;font:600 .82rem/1.25 var(--t-font)}
.ch-resto b{flex:none;position:relative;min-width:46px;height:46px;padding:0 6px;border-radius:50%;display:grid;place-items:center;font:800 1.2rem/1 var(--display);color:#fff6e0;background:radial-gradient(circle at 35% 25%,#6a3580,#33123f);box-shadow:0 0 0 3px rgb(255 255 255/.28),0 4px 8px rgb(0 0 0/.35);font-variant-numeric:tabular-nums}
.ch-resto.ch-cierra b{color:#33123f;background:radial-gradient(circle at 35% 25%,#fff0be,#f2b93c);box-shadow:0 0 0 3px #fff3d2,0 0 18px 3px rgb(255 208 110/.6)}
.ch .ch-ordenar{flex:none;min-height:44px;padding:0 13px;border-radius:13px;border:1.5px solid rgb(255 240 210/.45);background:rgb(30 8 42/.4);color:#fff3da;font:700 .84rem/1 var(--t-font);display:flex;align-items:center;gap:6px}
.ch .ch-ordenar:hover{background:rgb(30 8 42/.6)}
.ch .ch-ordenar[aria-pressed=true]{opacity:.62}
.ch-mandos{grid-area:mandos;display:flex;gap:8px;justify-content:center;align-items:center;padding:0 12px;min-width:0}
.ch-mandos .mz-boton{min-height:46px;padding:.3rem .95rem;white-space:nowrap;min-width:0}
.ch-mandos .mz-oro{flex:0 1 200px}
.ch-pista{margin:0;font:650 .92rem/1.25 var(--t-font);text-align:center;text-wrap:balance}
.ch-mano{grid-area:mano;position:relative;height:calc(var(--naipe)*1.54 + 38px);margin:0 6px 9px;touch-action:none}
.ch .ch-mano .naipe{position:absolute;top:12px;left:0;translate:var(--lleva,var(--x)) var(--sube,0);cursor:grab;touch-action:none;transition:translate .2s cubic-bezier(.2,.9,.3,1)}
.ch .ch-mano .naipe.ch-alzada{--sube:-13px;transition-timing-function:cubic-bezier(.2,1.4,.4,1);box-shadow:none}
.ch-mano .ch-alzada:not(.ch-llevada)::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;box-shadow:0 0 0 3px #ffd668,0 16px 20px -8px rgb(20 0 30/.7);animation:naipe-aro .2s}
.ch .ch-mano .naipe.ch-llevada{transition:none;z-index:60!important;scale:1.07;cursor:grabbing;box-shadow:0 0 0 3px #fff,0 26px 30px -10px rgb(20 0 30/.75)}
.ch .ch-mano .naipe.ch-nueva{box-shadow:0 0 0 3px #8fe0c4,0 0 16px 3px rgb(143 224 196/.6)}
.ch .ch-mano .naipe.ch-nueva.ch-alzada{box-shadow:none}
.ch-bandeja{position:absolute;bottom:0;height:22px;left:var(--x);width:var(--w);display:grid;place-items:center;transition:left .2s cubic-bezier(.2,.9,.3,1),width .2s;font:750 .7rem/1 var(--t-font);color:rgb(255 243 218/.85);pointer-events:none;overflow:hidden;white-space:nowrap}
.ch-bandeja::before{content:"";position:absolute;inset:0 0 auto;height:8px;border:2px solid rgb(255 243 218/.45);border-top:0;border-radius:0 0 8px 8px}
.ch-bandeja span{padding:5px 5px 0}
.ch-bandeja.ch-juego{color:#33123f;border-radius:4px 4px 10px 10px;background:linear-gradient(180deg,#ffe7a0,#eeb23a);box-shadow:0 3px 6px rgb(0 0 0/.35);height:20px;bottom:2px}
.ch-bandeja.ch-juego::before{display:none}
.ch-bandeja.ch-juego span{padding:0 4px;display:flex;align-items:center;gap:3px}
.ch-fin{position:absolute;inset:0;z-index:20;display:grid;place-items:center;padding:8px;background:radial-gradient(closest-side,rgb(24 6 34/.8),transparent)}
.ch-hoja{width:min(100%,560px);max-height:100%;display:flex;flex-direction:column;padding:9px 10px 10px 24px;color:#2c2140;border-radius:6px 16px 16px 6px;background:linear-gradient(90deg,transparent 15px,#e58b86 15px,#e58b86 16.5px,transparent 16.5px),repeating-linear-gradient(180deg,transparent 0 23px,rgb(90 120 190/.2) 23px 24px),#fffaf0;box-shadow:0 22px 38px -10px rgb(0 0 0/.7),0 0 0 1px rgb(0 0 0/.15)}
.ch-hoja::before{content:"";position:absolute;margin:4px 0 0 -20px;width:7px;height:calc(100% - 60px);max-height:360px;background:radial-gradient(circle,#5b2c6f 0 3px,transparent 3.5px) 0 0/7px 26px repeat-y;opacity:.55}
.ch-hoja h3{margin:0 0 7px;font:800 1.08rem/1.15 var(--display);letter-spacing:-.02em;text-align:center;overflow-wrap:anywhere}
.ch-filas{list-style:none;margin:0;padding:0;display:grid;min-height:0}
.ch-fila{display:grid;grid-template-columns:62px minmax(0,1fr) auto;align-items:center;gap:7px;padding:4px 0;border-top:1.5px solid rgb(91 44 111/.18);min-width:0;--naipe:clamp(24px,min(7.6cqw,6.6cqh),44px)}
.ch-hoja:is([data-n="2"],[data-n="3"]) .ch-fila{padding:9px 0;--naipe:clamp(27px,min(8.8cqw,10cqh),50px)}
.ch-fila:first-child{border:0}
.ch-quien{min-width:0;line-height:1.15}
.ch-quien strong{display:block;font-size:.8rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ch-quien small{font-size:.7rem;color:#5d4f73;font-weight:650;white-space:nowrap}
.ch-barra{display:block;height:5px;margin-top:3px;border-radius:9px;background:rgb(91 44 111/.17);overflow:hidden}
.ch-barra i{display:block;height:100%;width:var(--parte);border-radius:inherit;background:linear-gradient(90deg,#7b3d94,#c2436a)}
.ch-cartas{display:flex;align-items:center;min-width:0;padding-left:1px}
.ch-tira{display:flex;padding-right:7px}
.ch-tira .naipe+.naipe{margin-left:calc(var(--naipe)*var(--monta,-.44))}
.ch-tira .naipe{box-shadow:-1px 1px 3px rgb(20 0 30/.4)}
.ch-tira.ch-suelta{margin-left:auto;padding-right:0}
.ch-tira.ch-suelta .naipe{filter:grayscale(.75) brightness(.86)}
.ch-tira .naipe.ch-puesta{translate:0 -4px;box-shadow:0 0 0 2px var(--a),0 3px 5px rgb(0 0 0/.35)}
.ch-suma{min-width:39px;text-align:end;font:800 1.16rem/1 var(--display);font-variant-numeric:tabular-nums;color:#a3261d}
.ch-suma.ch-bien{color:#1f7a4c}
.ch-sello{display:inline-block;font:750 .66rem/1.2 var(--t-font);padding:.05rem .35rem;border-radius:5px;background:#7b3d94;color:#fff;white-space:nowrap}
.ch-sello.ch-fuera{background:#a3261d}
.ch-hoja .mz-boton{align-self:center;min-width:62%;margin-top:7px;min-height:45px}
.ch-sigue{margin:8px 0 2px;text-align:center;font-size:.82rem}
.ch-repaso{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:center;gap:12px 14px;--naipe:46px}
.ch-repaso figure{margin:0;display:grid;gap:5px;justify-items:center;font-size:.8rem;font-weight:700}
.ch-repaso .ch-tira{padding:0;--monta:-.5}
.ch-repaso .ch-tira.ch-suelta{margin:0}
.ch-cuentas{text-align:center;font-weight:700;font-size:1.02rem}
@container (min-width:700px) and (min-height:420px){.ch-cuenta,.ch-mandos{width:min(100%,600px);justify-self:center}.ch-mano{width:min(100%,720px);justify-self:center;margin-inline:0}.ch-fila{grid-template-columns:120px minmax(0,1fr) auto}}
@container (max-height:380px) and (orientation:landscape){.ch{grid-template:"centro cuenta" minmax(0,1fr) "centro mandos" 50px "mano mano" auto/auto minmax(0,1fr);--naipe:clamp(54px,20cqh,74px);row-gap:4px;column-gap:14px}.ch-centro{--naipe:clamp(46px,23cqh,84px);gap:20px;padding:10px 0 8px 18px}.ch-cuenta{align-self:center;margin:14px 14px 0 0}.ch-mandos{padding:0 14px 0 0}.ch-mano{width:calc(100% - 16px);max-width:560px;justify-self:center;margin:0 0 3px}.ch-hoja{width:min(100%,600px);padding-top:6px}.ch-fila{padding:2px 0;grid-template-columns:96px minmax(0,1fr) auto;--naipe:21px}.ch-quien{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:5px;align-items:baseline}.ch-barra{grid-column:1/-1}.ch-hoja:is([data-n="2"],[data-n="3"]) .ch-fila{--naipe:38px}.ch-hoja .mz-boton{margin-top:4px}}
@container (max-height:380px) and (orientation:landscape) and (max-width:500px){.ch{column-gap:9px}.ch-centro{gap:16px;padding-left:14px;--naipe:clamp(44px,21cqh,72px)}.ch-cuenta{margin-right:10px;gap:7px}.ch .ch-ordenar{padding:0 11px}.ch-ordenar span{display:none}.ch-resto{font-size:.76rem;gap:7px}}
`);

  Mesa.registrar('chinchon', {
    menosEsMejor: true,
    sinRotulo: true,
    opciones: [
      { id: 'deck', tipo: 'eleccion', etiqueta: T['chinchon.o.deck'], ayuda: T['chinchon.o.deck.a'], valores: [40, 48].map((n) => ({ valor: n, etiqueta: String(n) })), inicial: 40, si: (_opciones, asientos) => asientos === undefined || asientos < 5 },
      { id: 'jokers', tipo: 'eleccion', etiqueta: T['chinchon.o.jokers'], valores: [0, 1, 2].map((n) => ({ valor: n, etiqueta: n ? String(n) : T['chinchon.o.nada'] })), inicial: 0 },
      { id: 'closeAt', tipo: 'eleccion', etiqueta: T['chinchon.o.closeAt'], ayuda: T['chinchon.o.closeAt.a'], valores: [0, 3, 5].map((n) => ({ valor: n, etiqueta: String(n) })), inicial: 5 },
      { id: 'limit', tipo: 'eleccion', etiqueta: T['chinchon.o.limit'], valores: [50, 100].map((n) => ({ valor: n, etiqueta: String(n) })), inicial: 100 },
      { id: 'reentry', tipo: 'interruptor', etiqueta: T['chinchon.o.reentry'], ayuda: T['chinchon.o.reentry.a'], inicial: true },
      { id: 'layOff', tipo: 'interruptor', etiqueta: T['chinchon.o.layOff'], ayuda: T['chinchon.o.layOff.a'], inicial: true },
      { id: 'chinchon', tipo: 'eleccion', etiqueta: T['chinchon.o.premio'], valores: ['win', 'minus25', 'minus50'].map((cual) => ({ valor: cual, etiqueta: T[`chinchon.o.premio.${cual}`] })), inicial: 'win' },
    ],
    motivos: Object.fromEntries(['finished', 'abandoned', 'chinchon', 'hand_limit'].map((motivo) => [motivo, T[`chinchon.m.${motivo}`]])),
    errores: Object.fromEntries(['already_drawn', 'draw_first', 'bad_source', 'just_taken', 'cannot_close', 'not_your_card', 'not_now'].map((codigo) => [codigo, T[`chinchon.e.${codigo}`]])),
    estado: (foto, api) => (!foto.view || foto.status !== 'playing' ? '' : foto.view.phase === 'between' ? T['chinchon.s.entre'] : api.meToca ? T[foto.view.step === 'draw' ? 'chinchon.s.roba' : 'chinchon.s.tira'] : ''),

    montar(raiz, api) {
      const { el, fx, texto } = api;
      const pila = Baraja.mazo(el('div', {}));
      const mazo = el('button', { type: 'button', class: 'ch-hueco ch-mazo', data: { ch: 'mazo' }, onclick: () => void robar('stock') }, pila.nodo, el('span', { class: 'ch-rotulo' }, T['chinchon.mazo']));
      const monton = el('div', { class: 'ch-monton' });
      const descarte = el('button', { type: 'button', class: 'ch-hueco ch-descarte', data: { ch: 'descarte' }, onclick: () => void robar('discard') }, monton, el('span', { class: 'ch-rotulo' }, T['chinchon.descarte']));
      const resto = el('div', { class: 'ch-resto', role: 'status' });
      const ordenar = el('button', { type: 'button', class: 'ch-ordenar', 'aria-label': T['chinchon.ordenar'], onclick: () => {
        automatica = true;
        void fx.flip(abajo, () => componerMano(vista.hand));
        api.sonar('barajar');
      } }, api.icono('ajustes', { tam: 17 }), el('span', {}, T['chinchon.ordenar']));
      const cuenta = el('div', { class: 'ch-cuenta' }, resto, ordenar);
      const mandos = el('div', { class: 'ch-mandos' });
      const abajo = el('div', { class: 'ch-mano', role: 'group', 'aria-label': T['chinchon.mano'] });
      raiz.append(el('div', { class: `ch ${api.yo === null ? 'ch-solo' : ''}` }, el('div', { class: 'ch-centro' }, mazo, descarte), cuenta, mandos, abajo));

      let vista = null;
      let grupos = [];
      let automatica = true;
      let alzada = null;
      let alzadaEn = 0;
      let nueva = null;
      let cima = null;
      let ocupada = false;
      let animando = false;
      let gesto = null;
      let callar = false;
      let leido = 0;

      const jugando = () => vista?.phase === 'play' && api.meToca && !ocupada && !animando;
      const robando = () => jugando() && vista.step === 'draw';
      const tirando = () => jugando() && vista.step === 'discard';
      const baraja = () => vista?.options.deck ?? 40;
      const tirables = () => (vista?.legal ?? []).filter((jugada) => jugada.type === 'discard').map((jugada) => jugada.card);
      const cierres = () => (vista?.legal ?? []).filter((jugada) => jugada.type === 'close').sort((a, b) => a.points - b.points || valor(b.card) - valor(a.card));
      const quien = (i) => (i === api.yo ? T['chinchon.tu'] : api.nombre(i));
      const naipeDe = (carta) => [...abajo.querySelectorAll('.naipe')].find((naipe) => naipe.dataset.carta === carta);
      const firmar = (n) => (n < 0 ? `−${-n}` : `+${n}`);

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

      const robar = (from) => (robando() ? mandar({ type: 'draw', from }) : undefined);

      async function tirar(carta) {
        if (!tirando()) return false;
        if (!tirables().includes(carta)) {
          api.sonar('error');
          void fx.sacudir(naipeDe(carta), 5);
          mandos.replaceChildren(el('p', { class: 'ch-pista', role: 'alert' }, T['chinchon.e.just_taken']));
          return false;
        }
        return mandar({ type: 'discard', card: carta });
      }

      const tira = (cartas, clase = '', marcar = () => {}) => el('span', { class: `ch-tira ${clase}` }, cartas.map((carta) => {
        const naipe = Baraja.carta(carta, { clave: false });
        marcar(naipe, carta);
        return naipe;
      }));

      async function cerrar() {
        const posibles = cierres();
        if (!tirando() || !posibles.length) return;
        const { card, kind, points } = posibles.find((cierre) => cierre.card === alzada) ?? posibles[0];
        const suelta = vista.plan.loose.includes(card);
        const juegos = suelta ? unir(vista.plan.melds, kind) : [vista.hand.filter((carta) => carta !== card)];
        const sobran = suelta ? vista.plan.loose.filter((carta) => carta !== card) : [];
        const contenido = el('div', { class: 'mz-pila' }, el('div', { class: 'ch-repaso' },
          juegos.map((juego) => el('figure', {}, tira(juego), el('figcaption', {}, T[`chinchon.c.${claseDe(juego, baraja()) ?? 'ligadas'}`]))),
          sobran.length ? el('figure', {}, tira(sobran, 'ch-suelta'), el('figcaption', {}, T['chinchon.c.sueltas'])) : null,
          el('figure', {}, tira([card]), el('figcaption', {}, T['chinchon.c.cierre']))),
        el('p', { class: 'ch-cuentas' }, kind === 'chinchon' && vista.options.chinchon === 'win' ? T['chinchon.c.gana'] : points < 0 ? texto('chinchon.c.restas', { n: -points }) : api.cuantos('chinchon.c.apuntas', points)));
        const respuesta = await api.hoja({ titulo: T[kind.startsWith('chinchon') ? 'chinchon.c.chinchon' : 'chinchon.c.titulo'], clase: 'mz-hoja-corta', contenido, acciones: [{ etiqueta: T['chinchon.c.no'], valor: false, foco: true }, { etiqueta: T['chinchon.c.si'], valor: true, primaria: true }] }).respuesta;
        if (respuesta && tirando()) await mandar({ type: 'close', card });
      }

      function posiciones(orden, extra = 0) {
        const total = orden.flat().length;
        const ancho = abajo.clientWidth;
        const naipe = abajo.querySelector('.naipe')?.offsetWidth || 60;
        const juntas = orden.length > 1 ? Math.min(18 + extra, 70 / (orden.length - 1)) : 0;
        const paso = total > 1 ? Math.min(naipe * 0.74, (ancho - naipe - juntas * (orden.length - 1)) / (total - 1)) : 0;
        const largo = paso * Math.max(0, total - 1) + juntas * (orden.length - 1) + naipe;
        let x = (ancho - largo) / 2;
        const sitios = [];
        orden.forEach((grupo, g) => {
          if (g) x += juntas;
          grupo.forEach((carta) => {
            sitios.push({ carta, grupo: g, x });
            x += paso;
          });
        });
        return { sitios, paso, naipe, juntas };
      }

      function colocar() {
        if (!abajo.querySelector('.naipe')) {
          abajo.querySelectorAll('.ch-bandeja').forEach((nodo) => nodo.remove());
          return;
        }
        const { sitios, paso, naipe } = posiciones(grupos);
        const borde = abajo.getBoundingClientRect().left;
        sitios.forEach(({ carta, x }, i) => {
          const nodo = naipeDe(carta);
          if (!nodo) return;
          if (!nodo.style.getPropertyValue('--x')) abajo.insertBefore(nodo, nodo.nextSibling);
          nodo.style.setProperty('--x', `${(Math.round((borde + x) * devicePixelRatio) / devicePixelRatio - borde).toFixed(3)}px`);
          nodo.style.zIndex = String(i + 1);
        });
        const bandejas = [...abajo.querySelectorAll('.ch-bandeja')];
        while (bandejas.length > grupos.length) bandejas.pop().remove();
        grupos.forEach((grupo, g) => {
          const suyas = sitios.filter((sitio) => sitio.grupo === g);
          const ultima = g === grupos.length - 1;
          let bandeja = bandejas[g];
          if (!bandeja) {
            bandeja = el('div', { class: 'ch-bandeja', 'aria-hidden': 'true' });
            abajo.append(bandeja);
          }
          const clase = claseDe(grupo, baraja());
          bandeja.style.setProperty('--x', `${suyas[0].x.toFixed(1)}px`);
          bandeja.style.setProperty('--w', `${(suyas.at(-1).x - suyas[0].x + (ultima ? naipe : Math.min(naipe, paso + 10))).toFixed(1)}px`);
          bandeja.className = `ch-bandeja ${clase ? 'ch-juego' : ''}`;
          const puntos = grupo.reduce((suma, carta) => suma + valor(carta), 0);
          bandeja.replaceChildren(el('span', {}, clase ? [api.icono('visto', { tam: 12, grosor: 3.4 }), T[`chinchon.c.${clase}`]] : String(puntos)));
        });
      }

      function componerMano(cartas) {
        const plan = vista?.plan;
        if (automatica && plan && !gesto) grupos = agrupar({ ...plan, melds: unir(plan.melds, vista.legal.find(({ type }) => type === 'close')?.kind) }, baraja());
        const faltan = cartas.filter((carta) => !grupos.flat().includes(carta));
        grupos = grupos.map((grupo) => grupo.filter((carta) => cartas.includes(carta))).filter((grupo) => grupo.length);
        if (faltan.length) grupos.push(faltan.slice().sort(porPalo));
        const viejas = new Map([...abajo.querySelectorAll('.naipe')].map((naipe) => [naipe.dataset.carta, naipe]));
        const orden = grupos.flat();
        const foco = abajo.contains(document.activeElement) ? document.activeElement.dataset.carta : null;
        const actuales = [...viejas.keys()];
        if (gesto?.activo && !orden.includes(gesto.carta)) gesto = null;
        if (!gesto?.activo && (actuales.length !== orden.length || actuales.some((carta, i) => carta !== orden[i]))) {
          const naipes = orden.map((carta) => viejas.get(carta) ?? Baraja.carta(carta, { boton: true }));
          viejas.forEach((naipe, carta) => orden.includes(carta) || naipe.remove());
          naipes.forEach((naipe, i) => abajo.insertBefore(naipe, abajo.children[i] ?? null));
        }
        if (alzada && !cartas.includes(alzada)) alzada = null;
        marcarMano();
        colocar();
        pasos.repasar();
        if (foco && document.activeElement?.dataset?.carta !== foco) naipeDe(foco)?.focus({ preventScroll: true });
      }

      function marcarMano() {
        const ligadas = new Map(unir(vista?.plan?.melds ?? [], vista?.legal.find(({ type }) => type === 'close')?.kind).flatMap((juego) => juego.map((carta) => [carta, claseDe(juego, baraja())])));
        for (const naipe of abajo.querySelectorAll('.naipe')) {
          const { carta } = naipe.dataset;
          naipe.classList.toggle('ch-alzada', carta === alzada);
          naipe.classList.toggle('ch-nueva', carta === nueva && vista?.step === 'discard');
          naipe.setAttribute('aria-pressed', String(carta === alzada));
          naipe.setAttribute('aria-label', `${Baraja.nombre(carta)}, ${ligadas.has(carta) ? texto('chinchon.voz.ligada', { juego: T[`chinchon.c.${ligadas.get(carta) ?? 'ligadas'}`] }) : texto('chinchon.voz.suelta', { n: valor(carta) })}`);
        }
      }

      function refrescar() {
        for (const hueco of [mazo, descarte]) {
          hueco.disabled = !robando();
          hueco.classList.toggle('ch-listo', robando());
        }
        mazo.setAttribute('aria-label', texto('chinchon.voz.mazo', { n: vista?.stock ?? 0 }));
        descarte.setAttribute('aria-label', cima ? texto('chinchon.voz.descarte', { carta: Baraja.nombre(cima) }) : T['chinchon.descarte']);
        ordenar.setAttribute('aria-pressed', String(automatica));
        marcarMano();
        const conMano = Boolean(vista?.plan) && vista.phase === 'play';
        cuenta.style.visibility = conMano ? '' : 'hidden';
        if (conMano) {
          const posibles = cierres();
          const { points, loose } = vista.plan;
          const queda = vista.hand.length > 7 ? (posibles.length ? Math.max(0, posibles[0].points) : points - Math.max(0, ...loose.map(valor))) : points;
          const cierra = queda <= vista.options.closeAt;
          resto.className = `ch-resto ${cierra ? 'ch-cierra' : ''}`;
          resto.replaceChildren(el('b', {}, String(queda)), el('span', {}, texto(cierra ? (posibles.length ? 'chinchon.r.ya' : 'chinchon.r.casi') : 'chinchon.r.lejos', { n: vista.options.closeAt })));
        }
        if (animando) return;
        const botones = [];
        if (tirando()) {
          const posibles = cierres();
          const cierre = posibles.find((uno) => uno.card === alzada) ?? posibles[0];
          if (alzada) botones.push(el('button', { type: 'button', class: `mz-boton ${posibles.length ? '' : 'mz-oro'}`, data: { ch: 'tirar' }, onclick: () => void tirar(alzada) }, T['chinchon.tirar']));
          if (cierre) botones.push(el('button', { type: 'button', class: 'mz-boton mz-oro', data: { ch: 'cerrar' }, onclick: () => void cerrar() }, api.icono('visto', { tam: 18 }), cierre.kind.startsWith('chinchon') ? T['chinchon.canto'] : cierre.points < 0 ? texto('chinchon.cerrar.menos', { n: -cierre.points }) : T['chinchon.cerrar']));
        }
        if (!botones.length && vista?.phase === 'play') {
          const fuera = api.yo !== null && vista.players[api.yo].out;
          const mensaje = fuera ? T['chinchon.p.fuera'] : robando() ? T['chinchon.p.roba'] : tirando() ? T['chinchon.p.tira'] : api.yo === null || ocupada ? '' : T['chinchon.p.espera'];
          if (mensaje) botones.push(el('p', { class: 'ch-pista' }, mensaje));
        }
        mandos.replaceChildren(...botones);
      }

      function ponerCima(carta, cuantas) {
        cima = carta;
        monton.dataset.n = String(Math.min(3, cuantas));
        const actual = monton.querySelector('.naipe');
        if (actual?.dataset.carta === carta) return;
        actual?.remove();
        if (!carta) return;
        const naipe = Baraja.carta(carta);
        naipe.style.setProperty('--giro', `${(numero(carta) * 5) % 7 - 3}deg`);
        monton.append(naipe);
      }

      const alzar = (carta) => {
        alzada = carta;
        alzadaEn = performance.now();
        api.sonar('coger');
        refrescar();
      };

      abajo.addEventListener('click', (evento) => {
        if (callar) return;
        const naipe = evento.target.closest('.naipe');
        if (!naipe) return;
        const { carta } = naipe.dataset;
        if (carta !== alzada) alzar(carta);
        else if (tirando() && (evento.detail === 0 || performance.now() - alzadaEn > 260)) void tirar(carta);
        else if (!tirando()) alzar(null);
      });

      const sinCarta = (carta) => grupos.map((grupo) => grupo.filter((otra) => otra !== carta)).filter((grupo) => grupo.length);

      function hueco(x, carta) {
        const otras = sinCarta(carta);
        const { sitios, paso } = posiciones(otras, 26);
        const candidatos = [];
        otras.forEach((grupo, g) => {
          const suyas = sitios.filter((sitio) => sitio.grupo === g);
          const previa = sitios.filter((sitio) => sitio.grupo === g - 1).at(-1);
          candidatos.push({ x: previa ? (previa.x + suyas[0].x) / 2 : suyas[0].x - paso, g, aparte: true });
          for (let i = 0; i <= suyas.length; i += 1) candidatos.push({ x: i === 0 ? suyas[0].x - paso * 0.3 : i === suyas.length ? suyas[i - 1].x + paso * 0.45 : (suyas[i - 1].x + suyas[i].x) / 2, g, i });
        });
        if (sitios.length) candidatos.push({ x: sitios.at(-1).x + paso * 1.25, g: otras.length, aparte: true });
        const { g, i, aparte } = candidatos.reduce((mejor, uno) => (Math.abs(uno.x - x) < Math.abs(mejor.x - x) ? uno : mejor));
        const salida = otras.map((grupo) => grupo.slice());
        if (aparte) salida.splice(g, 0, [carta]);
        else salida[g].splice(i, 0, carta);
        return salida;
      }

      const sobreDescarte = (evento) => {
        const caja = descarte.getBoundingClientRect();
        return evento.clientX > caja.left - 30 && evento.clientX < caja.right + 30 && evento.clientY < caja.bottom + 24;
      };

      const alBajar = (evento) => {
        const naipe = evento.target.closest('.naipe');
        if (!naipe || evento.button || gesto) return;
        gesto = { id: evento.pointerId, carta: naipe.dataset.carta, naipe, x: evento.clientX, y: evento.clientY, izquierda: parseFloat(naipe.style.getPropertyValue('--x')), arriba: naipe.offsetTop, activo: false };
      };
      const alMover = (evento) => {
        if (!gesto || evento.pointerId !== gesto.id) return;
        const dx = evento.clientX - gesto.x;
        const dy = evento.clientY - gesto.y;
        if (!gesto.activo) {
          if (Math.hypot(dx, dy) < 8) return;
          gesto.activo = true;
          gesto.antes = grupos;
          gesto.naipe.classList.add('ch-llevada');
          alzada = null;
          api.sonar('coger');
          refrescar();
        }
        gesto.naipe.style.setProperty('--lleva', `${gesto.izquierda + dx}px`);
        gesto.naipe.style.top = `${gesto.arriba + dy}px`;
        const tirable = tirando() && sobreDescarte(evento);
        descarte.classList.toggle('fx-encima', tirable);
        if (tirable || dy < -abajo.clientHeight) return;
        const propuesta = hueco(gesto.izquierda + dx, gesto.carta);
        if (JSON.stringify(propuesta) === JSON.stringify(grupos)) return;
        grupos = propuesta;
        gesto.movida = true;
        colocar();
      };
      const alSubir = (evento) => {
        if (!gesto || evento.pointerId !== gesto.id) return;
        const { naipe, activo, carta, movida } = gesto;
        const fuera = activo && evento.type === 'pointerup' && tirando() && sobreDescarte(evento);
        const cancelado = activo && evento.type === 'pointercancel';
        if (cancelado || (fuera && movida)) grupos = gesto.antes;
        else if (movida) automatica = false;
        gesto = null;
        descarte.classList.remove('fx-encima');
        if (!activo) return;
        callar = true;
        setTimeout(() => (callar = false), 60);
        const volver = () => fx.flip(abajo, () => {
          naipe.style.removeProperty('--lleva');
          naipe.style.top = '';
          naipe.classList.remove('ch-llevada');
          if (vista) componerMano(vista.hand);
        }, { muelle: 'vivo' });
        if (fuera) {
          void tirar(carta).then((vale) => vale || volver());
          return;
        }
        void volver();
        refrescar();
      };
      const alTeclear = (evento) => {
        if (!evento.shiftKey || !['ArrowLeft', 'ArrowRight'].includes(evento.key)) return;
        const carta = evento.target.closest('.naipe')?.dataset.carta;
        if (!carta) return;
        evento.preventDefault();
        evento.stopPropagation();
        const g = grupos.findIndex((grupo) => grupo.includes(carta));
        const i = grupos[g].indexOf(carta);
        const paso = evento.key === 'ArrowRight' ? 1 : -1;
        const orden = grupos.map((grupo) => grupo.slice());
        orden[g].splice(i, 1);
        if (i + paso >= 0 && i + paso <= orden[g].length) orden[g].splice(i + paso, 0, carta);
        else if (orden[g].length) orden.splice(paso > 0 ? g + 1 : g, 0, [carta]);
        else if (orden[g + paso]) orden[g + paso].splice(paso > 0 ? 0 : orden[g + paso].length, 0, carta);
        else return;
        grupos = orden.filter((grupo) => grupo.length);
        automatica = false;
        void fx.flip(abajo, () => componerMano(vista.hand));
        refrescar();
        api.anunciar(texto('chinchon.voz.lugar', { carta: Baraja.nombre(carta), i: grupos.flat().indexOf(carta) + 1, n: vista.hand.length }));
      };
      abajo.addEventListener('pointerdown', alBajar);
      abajo.addEventListener('keydown', alTeclear, true);
      window.addEventListener('pointermove', alMover);
      window.addEventListener('pointerup', alSubir);
      window.addEventListener('pointercancel', alSubir);
      const pasos = api.flechas(abajo, '.naipe');

      const listos = () => (vista.phase === 'between' ? vista.ready ?? [] : []);
      const alListo = (seat) => (listos().includes(seat) ? el('span', { data: { ch: 'listo' } }, api.icono('visto', { tam: 12, grosor: 3.4, etiqueta: T['chinchon.listo'] })) : null);

      function pieDeMano() {
        if (vista.phase !== 'between') return null;
        const puede = () => api.foto.view?.legal.some(({ type }) => type === 'continue');
        if (api.yo !== null && puede()) {
          return el('button', { type: 'button', class: 'mz-boton mz-oro', data: { ch: 'seguir' }, onclick: async (evento) => {
            const pulsado = evento.currentTarget;
            if (!puede()) return;
            pulsado.disabled = true;
            leido = 0;
            if (!(await api.actuar({ type: 'continue' }))) pulsado.disabled = false;
          } }, T['chinchon.seguir']);
        }
        const faltan = vista.ready ? vista.players.filter(({ seat, left, out }) => !left && !out && !vista.ready.includes(seat) && !api.foto.seats[seat]?.bot).map(({ seat }) => api.nombre(seat)) : [];
        const mensaje = !faltan.length ? T['chinchon.sigue'] : faltan.length > 3 ? texto('chinchon.esperan', { n: faltan.length }) : texto('chinchon.esperando', { quienes: new Intl.ListFormat(document.documentElement.lang || 'es').format(faltan) });
        return el('p', { class: 'ch-sigue', role: 'status', tabindex: '-1', data: { ch: 'esperando' } }, mensaje);
      }

      function repasarPie() {
        const viejo = raiz.querySelector('[data-ch=seguir],[data-ch=esperando]');
        const nuevo = pieDeMano();
        if (!viejo || !nuevo || (viejo.tagName === nuevo.tagName && viejo.textContent === nuevo.textContent)) return;
        const enfocado = viejo === document.activeElement || document.activeElement === document.body;
        viejo.replaceWith(nuevo);
        if (enfocado && nuevo.tagName === 'P') nuevo.focus({ preventScroll: true });
      }

      function marcar() {
        vista.players.forEach(({ seat, total, reentered, out }) => api.marcas(seat, {
          texto: out ? T['chinchon.fuera'] : texto('chinchon.pts', { n: total }),
          nodo: alListo(seat) ?? (reentered && !out ? el('span', { title: T['chinchon.reenganchado'] }, api.icono('repetir', { tam: 12, etiqueta: T['chinchon.reenganchado'] })) : null),
        }));
      }

      function hojaFinal(animado) {
        raiz.querySelector('.ch-fin')?.remove();
        const { last, limit } = vista;
        const puestas = new Map(last.rows.flatMap((fila) => fila.laid.flatMap(({ cards }) => cards.map((carta) => [carta, fila.seat]))));
        const titulo = last.closer === null ? T['chinchon.f.agotado'] : last.kind.startsWith('chinchon') ? texto(last.closer === api.yo ? 'chinchon.f.tuyo' : 'chinchon.f.chinchon', { quien: quien(last.closer) }) : texto(last.closer === api.yo ? 'chinchon.f.cierras' : 'chinchon.f.cierra', { quien: quien(last.closer) });
        const sumas = [];
        const filas = last.rows.map((fila) => {
          const total = last.totals[fila.seat];
          const suma = el('b', { class: `ch-suma ${fila.added <= 0 ? 'ch-bien' : ''}` }, firmar(fila.added));
          sumas.push([suma, fila.added]);
          const juegos = fila.closer ? unir(last.table, last.kind) : fila.melds;
          const cartas = juegos.flat().length + fila.loose.length;
          const sello = last.eliminated.includes(fila.seat) ? el('span', { class: 'ch-sello ch-fuera' }, T['chinchon.fuera']) : last.reentered.includes(fila.seat) ? el('span', { class: 'ch-sello' }, texto('chinchon.f.vuelve', { n: total })) : el('small', {}, texto('chinchon.f.total', { n: total }));
          return el('li', { class: 'ch-fila' },
            el('div', { class: 'ch-quien' }, el('strong', { style: { color: `color-mix(in oklab, ${api.color(fila.seat)} 72%, #1d1030)` } }, quien(fila.seat)), sello, el('span', { class: 'ch-barra', 'aria-hidden': 'true' }, el('i', { style: { '--parte': `${Math.max(0, Math.min(100, (total / limit) * 100))}%` } }))),
            el('div', { class: 'ch-cartas', style: { '--monta': cartas > 10 ? -0.62 : cartas > 7 ? -0.54 : -0.42 } },
              juegos.map((juego) => tira(juego, '', (naipe, carta) => {
                if (!puestas.has(carta)) return;
                naipe.classList.add('ch-puesta');
                naipe.style.setProperty('--a', api.color(puestas.get(carta)));
              })),
              fila.loose.length ? tira(fila.loose, 'ch-suelta') : null),
            suma);
        });
        const pie = pieDeMano();
        const hoja = el('div', { class: 'ch-hoja', role: 'region', 'aria-label': titulo, data: { n: filas.length } }, el('h3', {}, titulo), el('ol', { class: 'ch-filas' }, filas), pie);
        raiz.append(el('div', { class: 'ch-fin' }, hoja));
        leido = performance.now() + 3200;
        if (!animado) return Promise.resolve();
        api.anunciar(`${titulo}. ${last.rows.map((fila) => `${quien(fila.seat)}: ${firmar(fila.added)}`).join('. ')}`);
        void fx.animar(hoja, [{ opacity: 0, translate: '0px 50px', rotate: '-2deg' }, { opacity: 1, translate: '0px 0px', rotate: '0deg' }], { muelle: 'vivo' });
        filas.forEach((fila, i) => {
          fila.querySelectorAll('.naipe').forEach((naipe, n) => void fx.animar(naipe, [{ opacity: 0, transform: 'translateY(-14px) rotateY(90deg)' }, { opacity: 1, transform: 'none' }], { ms: 220, retraso: 160 + i * 190 + n * 22 }));
          void fx.animar(sumas[i][0], [{ opacity: 0, scale: 2 }, { opacity: 1, scale: 1 }], { muelle: 'vivo', retraso: 380 + i * 190 });
          void fx.animar(fila.querySelector('.ch-barra i'), [{ width: `${Math.max(0, ((last.totals[last.rows[i].seat] - last.rows[i].added) / limit) * 100)}%` }, { width: `${Math.max(0, Math.min(100, (last.totals[last.rows[i].seat] / limit) * 100))}%` }], { ms: 600, retraso: 420 + i * 190 });
        });
        return fx.pausa(700 + filas.length * 190);
      }

      async function repartir(cartas, primera) {
        api.sonar('barajar');
        automatica = true;
        const vuelos = [];
        const rivales = vista.order.filter((i) => i !== api.yo);
        rivales.forEach((i, orden) => {
          for (let n = 0; n < 3; n += 1) vuelos.push(fx.volar(Baraja.dorso(), pila.nodo, api.avatar(i), { retraso: (n * rivales.length + orden) * 40, apagar: true, arco: 0.12 }));
        });
        ponerCima(null, 0);
        await Promise.all([fx.flip(raiz, () => componerMano(cartas), { entra: pila.nodo, escalonado: 55, arco: 0.16 }), ...vuelos]);
        if (!primera) return;
        api.sonar('voltear');
        await fx.flip(monton, () => ponerCima(primera, 1), { entra: pila.nodo });
      }

      async function animar(eventos) {
        for (const evento of eventos) {
          if (evento.type === 'round') {
            grupos = [];
            abajo.querySelectorAll('.naipe').forEach((naipe) => naipe.remove());
          }
          if (evento.type === 'deal') await repartir(vista.hand, eventos.find((otro) => otro.type === 'flip')?.card ?? vista.top);
          if (evento.type === 'shuffle') {
            api.sonar('barajar');
            void fx.sacudir(mazo, 8);
            pila.pintar(evento.count);
            api.anunciar(T['chinchon.rebarajado']);
          }
          if (evento.type === 'draw') {
            const abierta = evento.from === 'discard';
            api.sonar(abierta ? 'coger' : 'voltear');
            if (evento.seat === api.yo) {
              const propia = eventos.find((otro) => otro.type === 'hand')?.cards[0];
              nueva = propia;
              await fx.flip(raiz, () => {
                if (abierta) ponerCima(vista.top, vista.discards);
                else pila.pintar(vista.stock);
                componerMano(vista.hand);
              }, { entra: pila.nodo, arco: 0.2, muelle: 'vivo' });
            } else if (abierta) {
              await fx.flip(monton, () => ponerCima(vista.top, vista.discards), { sale: api.avatar(evento.seat), arco: 0.14, entra: (naipe) => naipe });
            } else await fx.volar(Baraja.dorso(), pila.nodo, api.avatar(evento.seat), { apagar: true, muelle: 'vivo' });
          }
          if (evento.type === 'discard') {
            api.sonar('carta');
            nueva = null;
            await fx.flip(raiz, () => {
              naipeDe(evento.card)?.remove();
              ponerCima(evento.card, vista.discards);
              if (evento.seat === api.yo) componerMano(vista.hand);
            }, { entra: api.avatar(evento.seat), sale: (naipe) => (monton.contains(naipe) ? naipe : null), arco: 0.16, muelle: 'vivo' });
            if (evento.seat !== api.yo) api.anunciar(texto('chinchon.voz.tira', { quien: api.nombre(evento.seat), carta: Baraja.nombre(evento.card) }));
          }
          if (evento.type === 'close') await cierre(evento);
          if (evento.type === 'exhausted') await api.cinta(T['chinchon.f.agotado'], { ms: 500 });
          if (evento.type === 'fold') await fx.volar(Baraja.dorso(), api.avatar(evento.seat), pila.nodo, { apagar: true });
        }
      }

      async function cierre({ seat, kind, card }) {
        const redondo = kind.startsWith('chinchon');
        api.globo(seat, T[redondo ? 'chinchon.canto' : 'chinchon.cierro'], 2200);
        await fx.flip(raiz, () => {
          naipeDe(card)?.remove();
          monton.querySelector('.naipe')?.remove();
          const tapada = Baraja.dorso({ clave: `carta-${card}` });
          tapada.style.setProperty('--giro', '8deg');
          monton.append(tapada);
        }, { entra: api.avatar(seat), sale: (naipe) => (monton.contains(naipe) ? naipe : null), arco: 0.3, muelle: 'vivo' });
        api.sonar('ficha');
        api.vibrar(redondo ? [30, 40, 30, 40, 90] : 35);
        void fx.onda(monton, { color: '#ffd668', tam: 190 });
        fx.particulas(redondo ? 'fuego' : 'polvo', monton, { cuantas: redondo ? 40 : 20, fuerza: 1.5 });
        if (redondo) {
          const siete = grupos.flat().filter((carta) => carta !== card);
          if (seat === api.yo) siete.forEach((carta, i) => void fx.mover(naipeDe(carta), [{}, { y: -34 }, {}], { ms: 480, retraso: i * 70 }));
          fx.particulas('confeti', monton, { fuerza: 1.2 });
          api.sonar('victoria');
        } else fx.particulas('chispas', monton);
        await api.cinta(T[redondo ? 'chinchon.canto' : kind === 'minus10' ? 'chinchon.f.menos10' : 'chinchon.f.cierre'], { ms: redondo ? 900 : 380 });
      }

      async function pintar(foto, eventos, { entrada }) {
        if (!foto.view) return;
        vista = foto.view;
        ocupada = false;
        const acabada = vista.last && vista.last.round === vista.round && (vista.phase === 'between' || vista.phase === 'over');
        const puntuada = eventos.some((evento) => evento.type === 'score');
        const abierta = raiz.querySelector('.ch-fin');
        if (abierta && !acabada && eventos.length) await fx.pausa(Math.max(0, leido - performance.now()));
        if (!acabada || puntuada) raiz.querySelector('.ch-fin')?.remove();
        const reparto = eventos.some((evento) => evento.type === 'deal');
        if (eventos.length || entrada) {
          animando = true;
          refrescar();
          mandos.replaceChildren();
          if (reparto || entrada) pila.pintar(vista.stock + vista.discards);
          if (entrada && !reparto) await repartir(vista.hand, vista.top);
          else await animar(eventos);
          animando = false;
        }
        if (vista.step !== 'discard' || !api.meToca) nueva = null;
        else if (vista.drawn) nueva = vista.drawn.card;
        pila.pintar(vista.stock);
        if (!acabada || vista.last.closer === null) ponerCima(vista.top, vista.discards);
        componerMano(acabada ? [] : vista.hand);
        marcar();
        refrescar();
        if (acabada && (puntuada || !raiz.querySelector('.ch-fin'))) await hojaFinal(puntuada);
        else if (acabada) repasarPie();
      }

      return {
        pintar,
        redimensionar: colocar,
        destruir() {
          window.removeEventListener('pointermove', alMover);
          window.removeEventListener('pointerup', alSubir);
          window.removeEventListener('pointercancel', alSubir);
          pasos.quitar();
        },
      };
    },
  });
}
