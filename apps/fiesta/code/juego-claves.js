{
  const FARO = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 10 8 21h8l-1.5-11z"/><path d="M8.5 6.5h7V10h-7z" fill="currentColor"/><path d="M9 6.5 12 3l3 3.5"/><path d="M5.5 6 2.5 4.5M5.5 10l-3 1.5M18.5 6l3-1.5M18.5 10l3 1.5"/></svg>';
  const DIBUJOS = {
    0: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 25q13-11 26 0-13 5-26 0Z" fill="#ffd668" stroke="#fff" stroke-width="1.5"/><path d="M16 22Q14 14 17 8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M17 8Q10 3 6 9M17 8Q24 3 28 9M17 8Q12 8 10 15M17 8Q23 9 24 15" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    1: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 26 12 9 17 17 21 11 29 26Z" fill="#fff"/><path d="M12 9 8.5 16l3.5-1.5 3 1.5ZM21 11l-2.5 4 2.5-1 2.5 1.5Z" fill="#8fe3e8"/><path d="M2 28q3.5-3 7 0t7 0 7 0 7 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>',
    n: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 17a5 5 0 0 1 1-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1 1 9Z" fill="#fff" opacity=".9"/><path d="M5 22h16M10 26.5h17" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    t: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 16a5 5 0 0 1 1-10 7 7 0 0 1 13 1 4.5 4.5 0 0 1 1 9Z" fill="#8d86a8"/><path d="M18 12 11 21h5l-2.5 8L22 18h-5.5Z" fill="#ffd02e" stroke="#2a2338" stroke-width="1.200" stroke-linejoin="round"/></svg>',
  };
  const TONOS = { 0: '#d8482c', 1: '#0f7f8c', n: '#7f8aa0', t: '#241c36' };
  const CLASES = { 0: 'a', 1: 'b', n: 'niebla', t: 'tormenta' };
  const LETRAS = 'AB';

  const ESTILO = `
.cl{display:grid;grid-template:auto minmax(0,1fr) auto/minmax(0,1fr);gap:6px;padding:7px 7px 13px;background:radial-gradient(60% 34% at 50% 0%,rgb(255 230 150/.35),transparent),repeating-radial-gradient(120% 40% at 50% 118%,rgb(255 255 255/.06) 0 8px,transparent 8px 22px),linear-gradient(180deg,#1c5d80,#0c2b46)}
.cl-cab{display:grid;grid-template:auto auto/auto minmax(0,1fr) auto;gap:5px 7px;align-items:center}
.cl-cab .gr-tiempo{grid-column:1/-1}
.cl-marca{display:grid;place-items:center;grid-auto-flow:column;gap:5px;min-width:56px;height:42px;padding:0 9px;border-radius:14px;background:var(--e);box-shadow:inset 0 0 0 2px rgb(255 255 255/.35);font:800 1.32rem/1 var(--display);color:#fff}
.cl-marca svg{width:22px;height:22px}
.cl-marca[data-turno]{box-shadow:0 0 0 3px #ffd668}
.cl .cl-senal{min-height:44px;height:44px;width:100%;border:0;padding:2px 8px;border-radius:14px;background:rgb(255 250 240/.95);color:#1c2a3c;display:flex;align-items:center;justify-content:center;gap:8px;font:750 .84rem/1.15 var(--t-font);min-width:0;text-wrap:balance}
.cl .cl-senal strong{font:800 min(1.2rem,calc(46cqw/var(--largo)))/1.05 var(--display);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cl .cl-senal b{flex:none;min-width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--e);color:#fff;font:800 1rem/1 var(--t-font)}
.cl .cl-senal small{flex:none;max-width:4.9em;text-align:left;font:700 .7rem/1.05 var(--t-font);color:#4c5a6d}
.cl-mapa{display:grid;grid-template:repeat(5,minmax(0,1fr))/repeat(5,minmax(0,1fr));gap:4px;min-height:0;max-height:640px;width:100%;max-width:820px;margin:0 auto}
.cl .cl-carta{position:relative;min-height:0;min-width:0;padding:2px 1px;border:0;border-radius:11px;background:linear-gradient(180deg,#fffaf0,#efe2c6);color:#1c2433;box-shadow:0 2.5px 0 #b39a6c,0 5px 8px -3px rgb(0 0 0/.5);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font:750 var(--f)/1.05 var(--t-font);overflow:visible;container-type:inline-size}
.cl .cl-carta:disabled{opacity:1;cursor:default}
.cl .cl-carta>span{max-width:100%;white-space:nowrap;font-size:min(15cqh,calc(150cqw/var(--largo)),1.12rem)}
.cl-carta>svg{width:22px;height:22px;flex:none}
.cl .cl-carta[data-sabe]{background:var(--e);color:#fff;box-shadow:0 2.5px 0 color-mix(in oklab,var(--e) 58%,#000),inset 0 0 0 2px rgb(255 255 255/.5)}
.cl .cl-carta[data-sabe]>svg{position:absolute;right:1px;top:1px;width:17px;height:17px}
.cl .cl-carta[data-abierta]{background:repeating-linear-gradient(135deg,rgb(255 255 255/.13) 0 5px,transparent 5px 12px),var(--e);color:#fff;box-shadow:inset 0 3px 6px rgb(0 0 0/.4)}
.cl .cl-carta[data-abierta]>span{font-size:min(11cqh,calc(120cqw/var(--largo)),.8rem);opacity:.92}
.cl .cl-carta[data-abierta][data-guia]{opacity:.55}
.cl .cl-carta[data-mia]{box-shadow:0 0 0 3px #ffc02e,0 3px 0 3px #a86c10;translate:0 -2px;z-index:2}
.cl .cl-carta[data-ultima]{outline:2.5px solid #ffd668;outline-offset:-1px}
.cl .cl-carta:focus-visible{outline:3px solid #ffc93c;outline-offset:1px;z-index:3}
.cl-dedos{position:absolute;left:-2px;bottom:-4px;display:flex;z-index:4;pointer-events:none}
.cl-dedos .gr-cara{width:19px;height:19px;font-size:.5rem;margin-right:-6px;box-shadow:0 0 0 1.5px #fff}
.cl-pie{display:flex;flex-direction:column;gap:5px;align-items:center;min-height:0}
.cl-aviso{margin:0;min-height:46px;display:flex;align-items:center;justify-content:center;gap:8px;text-align:center;font:700 .9rem/1.25 var(--t-font);text-wrap:balance}
.cl-aviso svg{width:26px;height:26px;flex:none}
.cl-enviar{display:flex;gap:6px;width:100%}
.cl-enviar .gr-linea{flex:1;min-width:0}
.cl-cuantas{flex:none;display:flex;align-items:center;border-radius:14px;background:#fffaf0;color:#241a2e;height:46px;box-shadow:0 3px 0 rgb(0 0 0/.28)}
.cl-cuantas output{min-width:18px;text-align:center;font:800 1.2rem/1 var(--display)}
.cl .cl-cuantas button{width:44px;height:46px;min-height:46px;padding:0;border:0;background:none;color:inherit;display:grid;place-items:center;border-radius:14px}
.cl .cl-cuantas button:disabled{opacity:.3}
.cl-claves{display:flex;gap:4px 12px;flex-wrap:wrap;justify-content:center;font:650 .74rem/1.1 var(--t-font)}
.cl-claves span{display:flex;gap:4px;align-items:center}
.cl-claves i{width:18px;height:18px;border-radius:5px;background:var(--e);display:grid;place-items:center;box-shadow:inset 0 0 0 1px rgb(255 255 255/.5)}
.cl-claves svg{width:14px;height:14px}
.cl-diario{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px}
.cl-diario li{display:grid;grid-template-columns:30px minmax(0,1fr);gap:3px 9px;align-items:center;padding:8px 10px;border-radius:13px;background:var(--caja-2)}
.cl-diario li>b{grid-row:1/3;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:var(--e);color:#fff}
.cl-diario strong{font-size:1.02rem}
.cl-diario div{display:flex;gap:4px;flex-wrap:wrap;font-size:.8rem}
.cl-diario div span{display:inline-flex;align-items:center;gap:3px;padding:2px 7px;border-radius:8px;background:var(--e);color:#fff;font-weight:650}
@container (min-aspect-ratio:1/1){
.cl{gap:5px;padding:6px}
.cl .cl-senal strong{font-size:1.15rem}.cl .cl-senal small{max-width:none}
.cl-marca,.cl .cl-senal{height:34px;min-height:34px}
.cl .cl-senal{min-height:44px;margin:-5px 0}
.cl-aviso{min-height:0}
.cl-claves{display:none}
.cl .cl-carta{border-radius:9px;flex-direction:row;gap:4px}
}
@container (min-height:560px){.cl .cl-carta>span{font-size:min(17cqh,calc(150cqw/var(--largo)),1.3rem)}}
`;

  function portada() {
    const T0 = '#101b2c';
    const borde = (ancho) => `stroke="${T0}" stroke-width="${ancho}" stroke-linejoin="round" stroke-linecap="round"`;
    const linea = borde(5);
    const isla = (x, y, tono, dibujo) => `<g transform="translate(${x} ${y}) rotate(${(x - 150) / 16})"><rect x="-38" y="-28" width="76" height="56" rx="12" fill="${tono}" ${linea}/><g transform="translate(-22 -22) scale(1.38)">${dibujo.replace(/<\/?svg[^>]*>/g, '')}</g></g>`;
    return `<path d="M150 118-60 20V250Z" fill="rgb(255 230 140/.42)"/><path d="M150 118 360 20V250Z" fill="rgb(255 230 140/.42)"/><circle cx="52" cy="54" r="3" fill="#fff"/><circle cx="238" cy="40" r="3.5" fill="#fff"/><circle cx="270" cy="86" r="2.5" fill="#fff"/><circle cx="90" cy="30" r="2.5" fill="#fff"/><path d="M-10 262q26-22 52 0t52 0 52 0 52 0 52 0 52 0 52 0V410H-10Z" fill="#1d7fa3"/><path d="M84 276q66-48 132 0l16 26H68Z" fill="#6b5a4a" ${linea}/><path d="M124 276 134 136h32l10 140Z" fill="#fffaf0" ${linea}/><path d="M131.5 176h37l2.5 32h-42ZM127 240h46l2.5 34h-51Z" fill="#d8482c"/><path d="M124 276 134 136h32l10 140Z" fill="none" ${linea}/><path d="M126 100h48v36h-48Z" fill="#ffd668" ${linea}/><path d="M120 100 150 68 180 100Z" fill="#d8482c" ${linea}/><path d="M118 136h64" ${borde(8)}/><path d="M-10 306q26-20 52 0t52 0 52 0 52 0 52 0 52 0 52 0V410H-10Z" fill="#12607f"/>${isla(56, 340, '#d8482c', DIBUJOS[0])}${isla(150, 348, '#241c36', DIBUJOS.t)}${isla(244, 340, '#0f7f8c', DIBUJOS[1])}`;
  }

  Mesa.registrar('claves', {
    color: '#17607f',
    portada,
    equipos: (asiento) => asiento % 2,
    opciones: [
      { id: 'clock', tipo: 'eleccion', etiqueta: T['claves.o.clock'], ayuda: T['claves.o.clock.d'], valores: [120, 60, 180, 0].map((valor) => ({ valor, etiqueta: valor ? Nucleo.texto('m.tiempo.min', { n: valor / 60 }) : T['m.tiempo.sin'] })), inicial: 120 },
      { id: 'guides', tipo: 'eleccion', etiqueta: T['claves.o.guides'], ayuda: T['claves.o.guides.d'], valores: ['random', 'first'].map((valor) => ({ valor, etiqueta: T[`claves.o.guides.${valor}`] })), inicial: 'random' },
    ],
    motivos: { found: T['claves.fin.found'], storm: T['claves.fin.storm'], abandon: T['claves.fin.abandon'] },
    errores: { on_board: T['claves.error.mesa'], one_word: T['fiesta.error.una'], too_long: T['fiesta.error.largo'], empty: T['fiesta.error.vacio'], touch_first: T['claves.error.antes'], already_open: T['claves.error.abierta'], point_first: T['claves.error.senala'], wrong_phase: T['claves.error.fase'] },
    menu: (api) => [{ icono: 'chat', etiqueta: T['claves.diario'], alPulsar: () => verDiario(api) }],
    estado(foto, api) {
      const { view } = foto;
      if (!view || view.over) return '';
      const equipo = api.texto('m.grupo', { n: LETRAS[view.team] });
      if (view.phase === 'signal') return api.meToca ? api.texto('claves.e.tusenal') : api.texto('claves.e.senal', { nombre: api.nombre(view.guides[view.team]) });
      return api.meToca ? api.texto('claves.e.busca') : api.texto('claves.e.buscan', { equipo });
    },
    montar(raiz, api) {
      const { el, fx, texto, cuantos, dibujo } = api;
      Corro.preparar('cl-estilo', ESTILO);
      const marcas = [0, 1].map((equipo) => el('div', { class: 'cl-marca', style: { '--e': TONOS[equipo] } }));
      const senal = el('button', { type: 'button', class: 'cl-senal', onclick: () => verDiario(api) });
      const reloj = Corro.tiempo(api);
      const mapa = el('div', { class: 'cl-mapa', role: 'group', 'aria-label': texto('claves.mapa') });
      const pie = el('div', { class: 'cl-pie' });
      const nodo = el('div', { class: 'gr cl' }, el('div', { class: 'cl-cab' }, marcas[0], senal, marcas[1], reloj.nodo), mapa, pie);
      raiz.append(nodo);
      const soltarTeclado = Corro.conTeclado(nodo);
      const pasos = api.flechas(mapa, '.cl-carta');
      let vista = null;
      let cuantas = 1;
      let firmaPie = '';
      let enviando = false;

      const cartas = Array.from({ length: 25 }, (_nada, i) => {
        const carta = el('button', { type: 'button', class: 'cl-carta', data: { carta: i }, onclick: () => void senalar(i) });
        mapa.append(carta);
        return carta;
      });

      const busco = () => api.meToca && vista.phase === 'search';
      const mia = () => (api.yo === null ? null : vista.marks[api.yo]);

      async function mandar(accion) {
        if (enviando) return;
        enviando = true;
        await api.actuar(accion);
        enviando = false;
      }

      async function senalar(i) {
        if (!busco() || vista.cards[i].open) return;
        api.sonar('ficha');
        await mandar({ type: 'point', card: mia() === i ? null : i });
      }

      function pintarCarta(carta, i) {
        const { word, open, kind } = vista.cards[i];
        const dedos = vista.marks.flatMap((marca, quien) => (marca === i ? [quien] : []));
        const firma = JSON.stringify([word, open, kind, dedos, dedos.map((quien) => api.foto.seats[quien]?.avatar), vista.guide, Boolean(vista.over)]);
        carta.disabled = !busco() || open;
        carta.toggleAttribute('data-mia', mia() === i);
        if (busco()) carta.setAttribute('aria-pressed', String(mia() === i));
        else carta.removeAttribute('aria-pressed');
        carta.toggleAttribute('data-ultima', open && vista.last?.card === i);
        if (carta.dataset.firma === firma) return;
        carta.dataset.firma = firma;
        carta.style.setProperty('--e', kind ? TONOS[kind] : 'transparent');
        carta.style.setProperty('--largo', Math.max(5, [...word].length));
        carta.toggleAttribute('data-abierta', open);
        carta.toggleAttribute('data-sabe', Boolean(kind) && !open);
        carta.toggleAttribute('data-guia', open && vista.guide && !vista.over);
        carta.replaceChildren(...[kind ? dibujo(DIBUJOS[kind]) : null, el('span', {}, word), dedos.length ? el('div', { class: 'cl-dedos' }, dedos.slice(0, 4).map((quien) => Corro.cara(api, quien))) : null].filter(Boolean));
        carta.setAttribute('aria-label', [word, kind ? texto(`claves.k.${CLASES[kind]}`) : '', open ? texto('claves.destapada') : '', dedos.length ? texto('claves.senalan', { nombres: dedos.map(api.nombre).join(', ') }) : ''].filter(Boolean).join(', '));
      }

      function pintarSenal() {
        const { signal, team } = vista;
        senal.style.setProperty('--e', TONOS[team]);
        senal.style.setProperty('--largo', Math.max(6, [...(signal?.word ?? '')].length));
        senal.setAttribute('aria-label', `${signal ? texto('claves.senal.es', { palabra: signal.word, n: signal.count }) : texto('claves.senal.espera')}. ${texto('claves.diario')}`);
        if (!signal) {
          senal.replaceChildren(el('span', {}, texto('claves.senal.espera')), Corro.espera());
          return;
        }
        const quedan = signal.count + 1 - signal.cards.length;
        senal.replaceChildren(el('strong', {}, signal.word), el('b', {}, String(signal.count)), el('small', {}, cuantos('claves.quedan', quedan)));
      }

      function montarSenal() {
        const linea = Corro.linea({ etiqueta: texto('claves.tusenal'), max: 24, alEnviar: (word) => api.actuar({ type: 'signal', word, count: cuantas }) });
        const numero = el('output', { 'aria-label': texto('claves.cuantas') }, String(cuantas));
        const cambiar = (paso) => {
          cuantas = Math.max(1, Math.min(9, cuantas + paso));
          numero.textContent = String(cuantas);
          menos.disabled = cuantas === 1;
          mas.disabled = cuantas === 9;
        };
        const menos = el('button', { type: 'button', 'aria-label': texto('claves.menos'), onclick: () => cambiar(-1) }, api.icono('menos'));
        const mas = el('button', { type: 'button', 'aria-label': texto('claves.mas'), onclick: () => cambiar(1) }, api.icono('mas'));
        linea.nodo.insertBefore(el('div', { class: 'cl-cuantas', role: 'group', 'aria-label': texto('claves.cuantas') }, menos, numero, mas), linea.nodo.lastChild);
        cambiar(0);
        return linea.nodo;
      }

      const leyenda = () => el('div', { class: 'cl-claves', 'aria-hidden': 'true' }, ['0', '1', 'n', 't'].map((kind) => el('span', {}, el('i', { style: { '--e': TONOS[kind] } }, dibujo(DIBUJOS[kind])), texto(`claves.k.${CLASES[kind]}`))));

      function pintarPie() {
        const { phase, guide, team } = vista;
        const suyo = api.yo !== null && api.yo % 2 === team;
        const clase = vista.over ? 'fin' : phase === 'signal' && api.meToca ? 'senal' : busco() ? 'busca' : guide ? `guia/${suyo}/${phase}` : `espera/${suyo}/${phase}`;
        const firma = `${clase}/${vista.log.length}`;
        if (firma === firmaPie) return;
        firmaPie = firma;
        cuantas = 1;
        if (clase === 'senal') pie.replaceChildren(montarSenal());
        else if (clase === 'busca') pie.replaceChildren(el('p', { class: 'cl-aviso' }, texto('claves.a.busca')));
        else if (clase === 'fin') pie.replaceChildren(leyenda());
        else {
          const frase = guide ? texto(suyo ? 'claves.a.calla' : 'claves.a.descansa') : phase === 'signal' ? texto('claves.a.piensa', { nombre: api.nombre(vista.guides[team]) }) : texto('claves.a.rival', { equipo: texto('m.grupo', { n: LETRAS[team] }) });
          pie.replaceChildren(...[el('p', { class: 'cl-aviso' }, guide ? dibujo(FARO) : null, frase), guide ? leyenda() : null].filter(Boolean));
        }
      }

      function pintarAcciones() {
        if (!busco()) {
          api.acciones([]);
          return;
        }
        const card = mia();
        api.acciones([
          { id: 'tocar', etiqueta: card === null ? texto('claves.elige') : texto('claves.destapar', { palabra: vista.cards[card].word }), icono: 'visto', primaria: true, inactiva: card === null, alPulsar: () => void mandar({ type: 'touch', card: mia() }) },
          vista.signal.cards.length ? { id: 'fin', etiqueta: texto('claves.parar'), alPulsar: () => void mandar({ type: 'end' }) } : null,
        ]);
      }

      async function animar(eventos) {
        for (const evento of eventos) {
          if (evento.type === 'touch') {
            const carta = cartas[evento.card];
            const { kind, team } = evento;
            const bien = kind === String(team);
            api.sonar(kind === 't' ? 'explosion' : bien ? 'moneda' : 'agua');
            void fx.animar(carta, [{ scale: 0.6, rotate: '-12deg' }, { scale: 1.12, rotate: '3deg', offset: 0.6 }, { scale: 1, rotate: '0deg' }], { muelle: 'vivo' });
            fx.particulas(bien ? 'chispas' : kind === 't' ? 'fuego' : 'agua', carta, { cuantas: kind === 't' ? 46 : 18 });
            if (kind === 't') void fx.sacudir(nodo, 11);
            api.anunciar(`${vista.cards[evento.card].word}: ${texto(`claves.k.${CLASES[kind]}`)}`, true);
            await fx.pausa(kind === 't' ? 1000 : 420);
          } else if (evento.type === 'signal') {
            api.sonar('listo');
            api.anunciar(texto('claves.senal.es', { palabra: evento.word, n: evento.count }), true);
            void fx.aparecer(senal.firstChild);
          } else if (evento.type === 'turn') void api.cinta(texto('claves.c.turno', { equipo: texto('m.grupo', { n: LETRAS[evento.team] }) }), { ms: 650 });
          else if (evento.type === 'point' && evento.seat !== api.yo) api.sonar('ficha');
          else if (evento.type === 'guide' && evento.seat === api.yo) api.anunciar(texto('claves.v.faro'), true);
        }
      }

      return {
        async pintar(foto, eventos, { entrada }) {
          vista = foto.view;
          reloj.poner(vista.over ? null : vista.until, (foto.options.clock || 1) * 1000);
          marcas.forEach((marca, equipo) => {
            marca.replaceChildren(dibujo(DIBUJOS[equipo]), String(vista.left[equipo]));
            marca.toggleAttribute('data-turno', !vista.over && vista.team === equipo);
            marca.setAttribute('role', 'img');
            marca.setAttribute('aria-label', cuantos('claves.faltan', vista.left[equipo], { equipo: texto('m.grupo', { n: LETRAS[equipo] }) }));
          });
          cartas.forEach(pintarCarta);
          pasos.repasar();
          pintarSenal();
          pintarPie();
          pintarAcciones();
          foto.seats.forEach((_dato, i) => api.marcas(i, { nodo: vista.guides.includes(i) ? el('span', { role: 'img', 'aria-label': texto('claves.faro') }, dibujo(FARO.replace('<svg', '<svg width="14" height="14"'))) : null }));
          if (entrada) {
            cartas.forEach((carta, i) => void fx.animar(carta, [{ opacity: 0, translate: '0px -40px', rotate: '-14deg' }, { opacity: 1, translate: '0px 0px', rotate: '0deg' }], { muelle: 'vivo', retraso: i * 22 }));
            api.sonar('barajar');
            if (vista.guide) api.anunciar(texto('claves.v.faro'), true);
          }
          await animar(eventos);
        },
        destruir() {
          reloj.quitar();
          pasos.quitar();
          soltarTeclado();
        },
      };
    },
  });

  function verDiario(api) {
    const { el, texto } = api;
    const { log, cards } = api.foto.view;
    const lista = el('ol', { class: 'cl-diario' }, [...log].reverse().map((signal) => el('li', { style: { '--e': TONOS[signal.team] } }, el('b', {}, LETRAS[signal.team]), el('strong', {}, `${signal.word} · ${signal.count}`), el('div', {}, signal.cards.length ? signal.cards.map(({ card, kind }) => el('span', { style: { '--e': TONOS[kind] } }, cards[card].word)) : texto('claves.diario.ninguna')))));
    api.hoja({ titulo: texto('claves.diario'), contenido: log.length ? lista : el('p', {}, texto('claves.diario.nada')) });
  }
}
