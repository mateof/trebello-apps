{
  const ORDEN = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
  const PALOS = ['o', 'c', 'e', 'b'];
  const LARGOS = { o: 'oros', c: 'copas', e: 'espadas', b: 'bastos' };
  const TINTAS = { o: '#b4651a', c: '#b3261e', e: '#1f4e8c', b: '#1f6b3b' };
  const numero = (carta) => Number(carta.slice(1));
  const sitio = (n) => ORDEN.indexOf(n);

  Nucleo.estilo('ci-estilo', `
.ci{position:absolute;inset:0;display:grid;grid-template:"tablero" minmax(0,1fr) "aviso" 46px "mano" auto/minmax(0,1fr);row-gap:6px;--naipe:clamp(56px,min(20cqw,17cqh),112px)}
.ci.ci-muchas{--naipe:clamp(50px,min(17cqw,14cqh),88px)}
.ci-tablero{grid-area:tablero;min-height:0;margin:9px 8px 0;display:grid;grid-template-rows:repeat(4,minmax(0,1fr));gap:5px;justify-items:center}
.ci-fila{position:relative;width:100%;max-width:calc(25cqh*6);display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:2px;padding:3px;border-radius:12px;background:linear-gradient(180deg,rgb(0 26 32/.42),rgb(0 26 32/.24));box-shadow:inset 0 2px 7px rgb(0 0 0/.42),0 1px 0 rgb(255 255 255/.17)}
.ci-riel{position:absolute;inset:0 auto 0 calc(3px + (100% - 6px)*var(--desde)/10);width:calc((100% - 6px)*var(--cuantas)/10);border-radius:12px;background:linear-gradient(180deg,#ffe7a4,#c98a24);opacity:var(--vivo,0);box-shadow:0 0 14px rgb(255 206 96/.4);transition:left .35s cubic-bezier(.2,1.2,.4,1),width .35s cubic-bezier(.2,1.2,.4,1),opacity .3s}
.ci-fila.ci-llena{box-shadow:0 0 0 2px #ffe08a,0 0 20px 2px rgb(255 214 110/.5)}
.ci .ci-celda{position:relative;min-width:0;min-height:0;padding:0;border:0;border-radius:6px;background:none;color:rgb(233 250 250/.5);display:grid;place-items:center;font:750 clamp(.8rem,3.4cqw,1.15rem)/1 var(--display);opacity:1;cursor:default}
.ci .ci-celda:hover{background:none}
.ci .ci-celda:active{transform:none}
.ci-celda .naipe-palo{width:78%;height:auto;max-height:86%;opacity:.62}
.ci .ci-celda.ci-sigue{color:#fff;box-shadow:inset 0 0 0 1.5px rgb(255 255 255/.5)}
.ci .ci-celda.ci-mia{color:#ffe9ae;cursor:pointer;background:rgb(255 214 104/.2);box-shadow:inset 0 0 0 2.5px #ffd668}
.ci .ci-celda.ci-mia .naipe-palo,.ci .ci-celda.ci-sigue .naipe-palo{opacity:1}
.ci .ci-celda.ci-diana{background:#ffd668;color:#3a2505;box-shadow:0 0 0 3px #fff,0 0 20px 5px rgb(255 214 104/.8);z-index:4}
.ci .ci-celda:focus-visible{outline:3px solid #fff;outline-offset:1px}
.ci-tablero .naipe{position:absolute;inset:0;margin:auto;z-index:2;--naipe:min(100cqw,65cqh);width:min(100%,var(--alto)*.649);box-shadow:0 1px 2px rgb(0 0 0/.4),0 3px 5px -2px rgb(0 0 0/.5)}
.ci-chico .ci-tablero .naipe{width:100%;height:100%;aspect-ratio:auto;border-radius:6px}
.ci-cifra{display:none}
.ci-chico .ci-tablero .naipe img{border-radius:6px;object-fit:cover}
.ci-chico .ci-cifra{position:absolute;inset:0;display:grid;grid-template-rows:minmax(0,1.05fr) minmax(0,1fr);place-items:center;padding:2px 1px 3px;border-radius:6px;background:linear-gradient(175deg,#fffaf0,#f7ead0);color:var(--tinta);box-shadow:inset 0 0 0 1.5px var(--tinta),inset 0 0 0 3px #fffaf0;font:800 clamp(1rem,min(5cqw,5.6cqh),1.5rem)/1 var(--display);letter-spacing:-.05em}
.ci-cifra .naipe-palo{width:auto;height:100%;max-width:92%}
.ci-tablero .naipe.ci-ultima{box-shadow:0 0 0 2.5px #fff,0 0 14px 3px rgb(255 255 255/.55);z-index:3}
.ci-aviso{grid-area:aviso;display:flex;align-items:center;justify-content:center;gap:12px;margin:0 12px;min-width:0}
.ci-aviso p{margin:0;font:650 .92rem/1.25 var(--t-font);text-align:center;text-wrap:balance;min-width:0}
.ci-aviso .mz-boton{flex:none;min-height:46px;min-width:112px}
.ci-mano{grid-area:mano;padding:0 4px;margin-bottom:-4px}
.mz .mz-marcas .ci-ojo{background:#c7301f;color:#fff;box-shadow:inset 0 0 0 1.5px #ffd9a8}
.mz .mz-marcas .ci-ojo::before{display:block}
@media (prefers-reduced-motion:no-preference){.ci-ojo{animation:ci-aviso 1.1s ease-in-out 5}.ci .ci-celda.ci-diana{box-shadow:0 0 0 3px #fff}.ci-diana::before,.ci-diana::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:0 0 20px 5px rgb(255 214 104/.8);animation:ci-late .5s ease-in-out infinite alternate-reverse}.ci-diana::after{box-shadow:0 0 30px 10px rgb(255 214 104/.9);animation-direction:alternate}}
@keyframes ci-aviso{50%{scale:1.16}}
@keyframes ci-late{from{opacity:0}}
.ci-fin{position:absolute;inset:0;z-index:20;display:grid;place-items:center;padding:9px;background:radial-gradient(closest-side,rgb(0 24 30/.82),transparent)}
.ci-panel{width:min(100%,540px);max-height:100%;display:flex;flex-direction:column;gap:4px;padding:12px;border-radius:20px;color:#eafcfb;background:radial-gradient(90% 60% at 30% 0,rgb(140 236 232/.2),transparent 70%),linear-gradient(165deg,#0f5560,#06303a);box-shadow:inset 0 0 0 2px #e4b551,inset 0 0 0 5px #06303a,inset 0 0 0 6px rgb(228 181 81/.5),0 24px 40px -10px rgb(0 0 0/.7)}
.ci-panel h3{margin:2px 0;font:800 1.16rem/1.1 var(--display);letter-spacing:-.02em;text-align:center;overflow-wrap:anywhere}
.ci-panel ol{list-style:none;margin:0;padding:0;display:grid;gap:3px}
.ci-puesto{display:grid;grid-template-columns:74px minmax(0,1fr) 38px 44px;align-items:center;gap:6px;padding:4px 8px;border-radius:11px;min-height:clamp(36px,9.6cqh,52px);--naipe:clamp(21px,min(6.6cqw,5.8cqh),34px)}
.ci-puesto:nth-child(odd){background:rgb(255 255 255/.07)}
.ci-puesto.ci-gana{background:linear-gradient(90deg,#ffdf85,#eeb038);color:#33210a}
.ci-puesto strong{font-size:.84rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ci-quedan{display:flex;min-width:0;align-items:center}
.ci-quedan .naipe+.naipe{margin-left:calc(var(--naipe)*var(--monta,-.4))}
.ci-puesto b{font:800 1.08rem/1 var(--display);text-align:end;font-variant-numeric:tabular-nums}
.ci-puesto small{text-align:end;font-size:.76rem;font-weight:700;opacity:.85;font-variant-numeric:tabular-nums;white-space:nowrap}
.ci-sin{font-size:.82rem;font-weight:750;display:flex;align-items:center;gap:5px}
.ci-panel .mz-boton{align-self:center;min-width:62%;margin-top:5px}
.ci-espera{margin:6px 0 0;text-align:center;font-size:.9rem}
.ci-cabeza{display:grid;grid-template-columns:74px minmax(0,1fr) 38px 44px;gap:6px;padding:0 8px;font-size:.7rem;font-weight:650;opacity:.82}
.ci-cabeza span{text-align:end}
@container (max-height:380px) and (orientation:landscape){.ci{--naipe:clamp(50px,18cqh,70px);grid-template-rows:minmax(0,1fr) 44px auto;row-gap:3px}.ci.ci-muchas{--naipe:44px}.ci-muchas .ci-mano{margin-bottom:5px}.ci-tablero{gap:3px;margin-top:7px}.ci-fila{padding:2px;max-width:560px}.ci-panel{padding:8px 12px;gap:2px}.ci-puesto{min-height:31px;padding:1px 8px;--naipe:19px}.ci-panel .mz-boton{min-height:44px}}
@container (min-width:700px) and (min-height:420px){.ci-mano{width:min(100%,900px);justify-self:center}.ci-puesto,.ci-cabeza{grid-template-columns:130px minmax(0,1fr) 44px 54px}}
`);

  Mesa.registrar('cinquillo', {
    menosEsMejor: true,
    sinRotulo: true,
    opciones: [
      { id: 'hands', tipo: 'eleccion', etiqueta: T['cinquillo.o.hands'], valores: [1, 3, 5].map((n) => ({ valor: n, etiqueta: String(n) })), inicial: 3 },
      { id: 'scoring', tipo: 'eleccion', etiqueta: T['cinquillo.o.scoring'], ayuda: T['cinquillo.o.scoring.a'], valores: ['cards', 'points'].map((cual) => ({ valor: cual, etiqueta: T[`cinquillo.o.scoring.${cual}`] })), inicial: 'cards' },
    ],
    motivos: { finished: T['cinquillo.m.finished'], abandoned: T['cinquillo.m.abandoned'] },
    errores: Object.fromEntries(['must_open', 'does_not_fit', 'must_play', 'not_your_card', 'not_now'].map((codigo) => [codigo, T[`cinquillo.e.${codigo}`]])),
    estado: (foto, api) => (!foto.view || foto.status !== 'playing' ? '' : foto.view.phase === 'between' ? T['cinquillo.s.entre'] : api.meToca ? T[foto.view.legal[0]?.type === 'pass' ? 'cinquillo.s.pasa' : 'cinquillo.s.toca'] : ''),

    montar(raiz, api) {
      const { el, fx, texto } = api;
      const celdas = new Map();
      const filas = new Map();
      const tablero = el('div', { class: 'ci-tablero', role: 'group', 'aria-label': T['cinquillo.tablero'] }, PALOS.map((palo) => {
        const riel = el('i', { class: 'ci-riel', style: { '--desde': 4, '--cuantas': 1 } });
        const fila = el('div', { class: 'ci-fila' }, riel, ORDEN.map((n) => {
          const celda = el('button', { type: 'button', class: 'ci-celda', disabled: true, data: { celda: `${palo}${n}` } }, n === 5 ? Baraja.simbolo(LARGOS[palo], 26) : el('span', { 'aria-hidden': 'true' }, String(n)));
          celdas.set(`${palo}${n}`, celda);
          return celda;
        }));
        filas.set(palo, { fila, riel });
        return fila;
      }));
      const aviso = el('div', { class: 'ci-aviso', role: 'status' });
      const abajo = el('div', { class: 'ci-mano' });
      const caja = el('div', { class: 'ci' }, tablero, aviso, abajo);
      raiz.append(caja);

      let vista = null;
      let puestas = [];
      let enMano = [];
      let alzada = null;
      let ocupada = false;
      let animando = false;
      let leido = 0;

      const puedo = () => api.meToca && vista?.phase === 'play' && !ocupada && !animando;
      const legales = () => (vista?.legal ?? []).filter((jugada) => jugada.type === 'play').map((jugada) => jugada.card);
      const quien = (i) => (i === api.yo ? T['cinquillo.tu'] : api.nombre(i));
      const deFila = (palo, fila) => (fila ? ORDEN.filter((n) => n >= fila.low && n <= fila.high).map((n) => `${palo}${n}`) : []);

      async function mandar(accion) {
        if (!puedo()) return false;
        ocupada = true;
        const vale = await api.actuar(accion);
        if (!vale) {
          ocupada = false;
          repasar();
        }
        return vale;
      }

      const mano = api.yo === null ? null : Baraja.mano(abajo, {
        destinos: () => tablero,
        alCambiar: ([carta = null]) => {
          if (carta === alzada) return;
          alzada = carta;
          repasar();
        },
        alJugar: (carta) => mandar({ type: 'play', card: carta }),
      });

      function porQue(carta) {
        const palo = carta[0];
        const fila = vista.rows[palo];
        if (!vista.opened) return T['cinquillo.e.must_open'];
        const nombra = (n) => texto('cinquillo.falta', { carta: Baraja.nombre(`${palo}${n}`) });
        if (!fila) return nombra(5);
        return nombra(ORDEN[numero(carta) < fila.low ? sitio(fila.low) - 1 : sitio(fila.high) + 1]);
      }

      abajo.addEventListener('click', (evento) => {
        const naipe = evento.target.closest('.naipe-vetado');
        if (naipe && puedo()) escribir(porQue(naipe.dataset.carta));
      });

      tablero.addEventListener('click', (evento) => {
        if (!puedo()) return;
        const directa = evento.target.closest('.ci-mia')?.dataset.celda;
        const mias = legales().map((carta) => celdas.get(carta));
        const cerca = Nucleo.masCerca({ x: evento.clientX, y: evento.clientY }, mias.map((celda) => {
          const sitioCelda = celda.getBoundingClientRect();
          return { x: sitioCelda.left + sitioCelda.width / 2, y: sitioCelda.top + sitioCelda.height / 2 };
        }), 34);
        const carta = directa ?? (cerca === null ? null : mias[cerca].dataset.celda);
        if (!carta) {
          mano?.limpiar();
          return;
        }
        if (carta === alzada || evento.detail === 0) void mandar({ type: 'play', card: carta });
        else [...abajo.children].find((naipe) => naipe.dataset.carta === carta)?.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
      });

      function escribir(mensaje, boton = null) {
        aviso.replaceChildren(el('p', {}, mensaje), ...(boton ? [boton] : []));
      }

      function contarUltima() {
        const ultima = vista?.lastPlay;
        if (!ultima) return texto('cinquillo.abre', { quien: api.nombre(vista.turn[0]) });
        if (ultima.card === null) return texto(ultima.seat === api.yo ? 'cinquillo.u.pasas' : 'cinquillo.u.pasa', { quien: quien(ultima.seat) });
        return texto(ultima.seat === api.yo ? 'cinquillo.u.pones' : 'cinquillo.u.pone', { quien: quien(ultima.seat), carta: Baraja.nombre(ultima.card) });
      }

      function repasar() {
        const activo = puedo();
        const mias = activo ? legales() : [];
        const siguen = new Set(PALOS.flatMap((palo) => {
          const fila = vista?.rows[palo];
          if (!vista?.opened) return palo === 'o' ? ['o5'] : [];
          return fila ? [ORDEN[sitio(fila.low) - 1], ORDEN[sitio(fila.high) + 1]].filter(Boolean).map((n) => `${palo}${n}`) : [`${palo}5`];
        }));
        celdas.forEach((celda, carta) => {
          const mia = mias.includes(carta);
          celda.classList.toggle('ci-mia', mia);
          celda.classList.toggle('ci-sigue', siguen.has(carta) && !mia && !puestas.includes(carta));
          celda.classList.toggle('ci-diana', mia && carta === alzada);
          celda.disabled = !mia;
          celda.setAttribute('aria-label', mia ? texto('cinquillo.poner', { carta: Baraja.nombre(carta) }) : Baraja.nombre(carta));
        });
        if (animando || !vista) return;
        const pasar = activo && vista.legal[0]?.type === 'pass';
        if (pasar) escribir(T['cinquillo.nada'], el('button', { type: 'button', class: 'mz-boton mz-oro', data: { ci: 'pasar' }, onclick: () => void mandar({ type: 'pass' }) }, T['cinquillo.pasar']));
        else if (activo) escribir(alzada ? T['cinquillo.otra'] : T[vista.opened ? 'cinquillo.elige' : 'cinquillo.e.must_open']);
        else escribir(vista.phase === 'play' ? contarUltima() : '');
      }

      function ficha(carta) {
        const naipe = Baraja.carta(carta);
        naipe.style.setProperty('--tinta', TINTAS[carta[0]]);
        naipe.append(el('span', { class: 'ci-cifra', 'aria-hidden': 'true' }, String(numero(carta)), Baraja.simbolo(LARGOS[carta[0]], 20)));
        return naipe;
      }

      function componer() {
        celdas.forEach((celda, carta) => {
          const naipe = celda.querySelector('.naipe');
          if (puestas.includes(carta)) {
            if (!naipe) celda.append(ficha(carta));
          } else naipe?.remove();
          celda.querySelector('.naipe')?.classList.toggle('ci-ultima', vista?.lastPlay?.card === carta && vista.phase === 'play');
        });
        for (const [palo, { fila, riel }] of filas) {
          const suyas = puestas.filter((carta) => carta[0] === palo).map((carta) => sitio(numero(carta)));
          fila.classList.toggle('ci-llena', suyas.length === 10);
          riel.style.setProperty('--vivo', suyas.length ? 1 : 0);
          riel.style.setProperty('--desde', suyas.length ? Math.min(...suyas) : 4);
          riel.style.setProperty('--cuantas', suyas.length || 1);
        }
        caja.classList.toggle('ci-muchas', enMano.length > 13);
        mano?.pintar(enMano, { activa: puedo(), legales: puedo() ? legales() : null });
      }

      function medir() {
        const celda = celdas.get('o1');
        caja.classList.toggle('ci-chico', Math.min(celda.clientWidth, celda.clientHeight * 0.65) < 50);
        tablero.style.setProperty('--alto', `${celda.clientHeight}px`);
      }

      const listos = () => (vista.phase === 'between' ? vista.ready ?? [] : []);
      const alListo = (seat) => (listos().includes(seat) ? el('span', { data: { ci: 'listo' } }, api.icono('visto', { tam: 12, grosor: 3.4, etiqueta: T['cinquillo.listo'] })) : null);

      function pieDeMano() {
        if (vista.phase !== 'between') return null;
        const puede = () => api.foto.view?.legal.some(({ type }) => type === 'continue');
        if (api.yo !== null && puede()) {
          return el('button', { type: 'button', class: 'mz-boton mz-oro', data: { ci: 'seguir' }, onclick: async (evento) => {
            const pulsado = evento.currentTarget;
            if (!puede()) return;
            pulsado.disabled = true;
            leido = 0;
            if (!(await api.actuar({ type: 'continue' }))) pulsado.disabled = false;
          } }, T['cinquillo.seguir']);
        }
        const faltan = vista.ready ? vista.players.filter(({ seat, left, out }) => !left && !out && !vista.ready.includes(seat) && !api.foto.seats[seat]?.bot).map(({ seat }) => api.nombre(seat)) : [];
        const mensaje = !faltan.length ? T['cinquillo.sigue'] : faltan.length > 3 ? texto('cinquillo.esperan', { n: faltan.length }) : texto('cinquillo.esperando', { quienes: new Intl.ListFormat(document.documentElement.lang || 'es').format(faltan) });
        return el('p', { class: 'ci-espera', role: 'status', tabindex: '-1', data: { ci: 'esperando' } }, mensaje);
      }

      function repasarPie() {
        const viejo = raiz.querySelector('[data-ci=seguir],[data-ci=esperando]');
        const nuevo = pieDeMano();
        if (!viejo || !nuevo || (viejo.tagName === nuevo.tagName && viejo.textContent === nuevo.textContent)) return;
        const enfocado = viejo === document.activeElement || document.activeElement === document.body;
        viejo.replaceWith(nuevo);
        if (enfocado && nuevo.tagName === 'P') nuevo.focus({ preventScroll: true });
      }

      function marcar() {
        vista.players.forEach(({ seat, cards, total, out, left }) => {
          const pocas = vista.phase === 'play' && cards > 0 && cards <= 3 && !left && !out;
          const voz = api.cuantos('cinquillo.quedan', cards);
          api.marcas(seat, { cartas: pocas || vista.phase !== 'play' ? undefined : cards, nodo: [alListo(seat), pocas ? el('span', { class: 'ci-ojo mz-cartas', title: voz }, String(cards), el('span', { class: 'mz-voz', style: { padding: 0 } }, voz)) : null, vista.players.length > 4 && vista.phase === 'play' ? null : el('span', {}, texto('cinquillo.pts', { n: total }))].filter(Boolean).reduce((grupo, nodo) => (grupo.append(nodo), grupo), document.createDocumentFragment()) });
        });
      }

      function panel(animado) {
        raiz.querySelector('.ci-fin')?.remove();
        const { last } = vista;
        const orden = last.rows.slice().sort((a, b) => a.added - b.added || last.totals[a.seat] - last.totals[b.seat]);
        const titulo = texto(last.winner === api.yo ? 'cinquillo.f.ganas' : 'cinquillo.f.gana', { quien: quien(last.winner) });
        const lineas = orden.map(({ seat, cards, added }) => el('li', { class: `ci-puesto ${seat === last.winner ? 'ci-gana' : ''}` },
          el('strong', {}, quien(seat)),
          el('div', { class: 'ci-quedan', style: { '--monta': cards.length > 9 ? -0.76 : cards.length > 5 ? -0.6 : -0.3 } }, cards.length ? cards.map((carta) => Baraja.carta(carta, { clave: false })) : el('span', { class: 'ci-sin' }, api.icono('corona', { tam: 17 }), T['cinquillo.f.sin'])),
          el('b', {}, `+${added}`),
          el('small', {}, String(last.totals[seat]))));
        const pie = pieDeMano();
        const hoja = el('div', { class: 'ci-panel', role: 'region', 'aria-label': titulo }, el('h3', {}, titulo),
          el('div', { class: 'ci-cabeza', 'aria-hidden': 'true' }, el('i', { style: { 'font-style': 'normal' } }, texto('cinquillo.f.mano', { n: last.round, total: vista.hands })), el('i'), el('span', {}, T['cinquillo.f.suma']), el('span', {}, T['cinquillo.f.total'])),
          el('ol', {}, lineas), pie);
        raiz.append(el('div', { class: 'ci-fin' }, hoja));
        leido = performance.now() + 2800;
        if (!animado) return Promise.resolve();
        api.anunciar(`${titulo}. ${orden.map(({ seat, added }) => `${quien(seat)}: +${added}`).join('. ')}`);
        void fx.animar(hoja, [{ opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1 }], { muelle: 'vivo' });
        lineas.forEach((linea, i) => {
          void fx.animar(linea, [{ opacity: 0, translate: '-24px 0px' }, { opacity: 1, translate: '0px 0px' }], { muelle: 'suave', retraso: 120 + i * 90 });
          linea.querySelectorAll('.naipe').forEach((naipe, n) => void fx.animar(naipe, [{ transform: 'rotateY(90deg)' }, { transform: 'none' }], { ms: 200, retraso: 240 + i * 90 + n * 24 }));
          const [desde, hasta] = [last.totals[orden[i].seat] - orden[i].added, last.totals[orden[i].seat]];
          void fx.contar(linea.lastChild, desde, hasta, { ms: 1000 });
        });
        return fx.pausa(1300);
      }

      async function repartir(cartas) {
        api.sonar('barajar');
        const desde = api.avatar(vista.dealer);
        const rivales = vista.order.filter((i) => i !== api.yo && i !== vista.dealer);
        const vuelos = rivales.flatMap((i, orden) => [0, 1, 2].map((n) => {
          const dorso = Baraja.dorso();
          dorso.dataset.ancho = '44';
          return fx.volar(dorso, desde, api.avatar(i), { retraso: (n * rivales.length + orden) * 45, apagar: true });
        }));
        await Promise.all([fx.flip(raiz, () => {
          puestas = [];
          enMano = cartas;
          componer();
        }, { entra: desde, escalonado: 38, arco: 0.14 }), ...vuelos]);
      }

      async function completar(palo, asiento) {
        const { fila } = filas.get(palo);
        api.sonar('moneda');
        api.vibrar([15, 25, 15, 25, 40]);
        escribir(texto('cinquillo.completa', { palo: Nucleo.texto(`b.${LARGOS[palo]}`) }));
        ORDEN.forEach((n, i) => void fx.animar(celdas.get(`${palo}${n}`).querySelector('.naipe'), [{ translate: '0px 0px' }, { translate: '0px -13px' }, { translate: '0px 0px' }], { ms: 380, retraso: i * 42 }));
        fx.particulas('chispas', fila.firstChild.nextSibling);
        fx.particulas('chispas', fila.lastChild);
        await fx.pausa(520);
      }

      async function animar(eventos) {
        for (const evento of eventos) {
          if (evento.type === 'deal') await repartir(vista.hand);
          if (evento.type === 'start') {
            api.globo(evento.seat, T['cinquillo.tengo'], 1800);
          }
          if (evento.type === 'pass') {
            api.globo(evento.seat, T['cinquillo.paso'], 1300);
            api.sonar('ficha');
            api.anunciar(texto(evento.seat === api.yo ? 'cinquillo.u.pasas' : 'cinquillo.u.pasa', { quien: quien(evento.seat) }));
            await fx.latir(api.avatar(evento.seat));
          }
          if (evento.type === 'play') {
            const { seat, card } = evento;
            api.sonar('carta');
            const vuelo = fx.flip(raiz, () => {
              enMano = enMano.filter((carta) => carta !== card);
              puestas = [...puestas, card];
              componer();
            }, { entra: api.avatar(seat), arco: 0.2, muelle: 'vivo' });
            const completa = puestas.filter((carta) => carta[0] === card[0]).length === 10;
            const acaba = eventos.some((otro) => otro.type === 'score');
            void vuelo.then(() => fx.particulas('polvo', celdas.get(card), { cuantas: 9 }));
            await (completa || acaba ? vuelo : Promise.race([vuelo, fx.pausa(320)]));
            if (seat !== api.yo) api.anunciar(texto('cinquillo.u.pone', { quien: api.nombre(seat), carta: Baraja.nombre(card) }));
            if (completa) await completar(card[0], seat);
            const quedan = vista.players[seat].cards;
            if (quedan === 1 && vista.phase === 'play') {
              api.globo(seat, T['cinquillo.una'], 2400);
              api.sonar('listo');
            }
            if (acaba) await acabarse(seat);
          }
        }
      }

      async function acabarse(asiento) {
        const cara = api.avatar(asiento);
        api.sonar('victoria');
        api.vibrar([20, 30, 20, 30, 70]);
        void fx.onda(cara, { color: '#ffd668', tam: 170 });
        fx.particulas('confeti', cara, { fuerza: 0.9, angulo: asiento === api.yo ? -1.2 : 1.57 });
        for (const { fila } of filas.values()) void fx.destello(fila);
        await api.cinta(T['cinquillo.f.sin'], { ms: 520 });
      }

      async function pintar(foto, eventos, { entrada }) {
        if (!foto.view) return;
        vista = foto.view;
        ocupada = false;
        medir();
        const acabada = vista.last && vista.last.round === vista.round && (vista.phase === 'between' || vista.phase === 'over');
        const puntuada = eventos.some((evento) => evento.type === 'score');
        if (raiz.querySelector('.ci-fin') && !acabada && eventos.length) await fx.pausa(Math.max(0, leido - performance.now()));
        if (!acabada || puntuada) raiz.querySelector('.ci-fin')?.remove();
        if (eventos.length || entrada) {
          animando = true;
          escribir('');
          if (entrada && !eventos.some((evento) => evento.type === 'deal')) await repartir(vista.hand);
          else await animar(eventos);
          animando = false;
        }
        puestas = PALOS.flatMap((palo) => deFila(palo, vista.rows[palo]));
        enMano = acabada ? [] : vista.hand;
        componer();
        marcar();
        repasar();
        medir();
        if (acabada && (puntuada || !raiz.querySelector('.ci-fin'))) await panel(puntuada);
        else if (acabada) repasarPie();
      }

      return {
        pintar,
        redimensionar: medir,
        destruir: () => mano?.quitar(),
      };
    },
  });
}
