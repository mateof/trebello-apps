{
  const { SIZE, CELLS, CENTER, RACK, BLANK, EMPTY, premiums, alphabet, isBlank, valueOf, valueOn, resolve, known } = Cruzadas;
  const DEDO = 44;
  const PREMIOS = { W: 'palabra3', w: 'palabra2', L: 'letra3', l: 'letra2' };
  const FACTOR = { W: 3, w: 2, L: 3, l: 2 };

  Nucleo.estilo('cz-estilo', `
.cz{position:absolute;inset:0;display:grid;grid-template:minmax(0,1fr) auto auto/minmax(0,1fr);gap:6px;padding:7px 5px 13px;justify-items:center}
.cz-ventana{position:relative;align-self:center;width:var(--lado,320px);height:var(--lado,320px);border-radius:10px;background:#0c3f44;box-shadow:0 0 0 3px #0a2b30,0 0 0 5px #e2b566,0 12px 20px rgb(0 0 0/.35);touch-action:none;--c:calc(var(--lado,320px)/15)}
.cz-ventana[data-cerca]{overflow:hidden}
.cz-mundo{position:absolute;inset:0;display:grid;grid-template-columns:repeat(15,1fr);grid-template-rows:repeat(15,1fr);transform-origin:0 0;transform:translate(var(--dx,0px),var(--dy,0px)) scale(var(--z,1))}
.cz-ventana:not([data-pasea]) .cz-mundo{transition:transform .34s cubic-bezier(.2,.9,.3,1)}
.cz .cz-casilla,.cz-suelta.cz-casilla{position:relative;min-width:0;min-height:0;width:100%;height:100%;padding:0;margin:0;border:0;border-radius:0;background:light-dark(#f3ead4,#26444a);box-shadow:inset 0 0 0 .5px light-dark(#cdbf9d,#163238);color:light-dark(#6b5a3a,#cfe5e2);font:800 calc(var(--c)*.44)/1 var(--display);display:grid;place-items:center;cursor:pointer}
.cz .cz-casilla:focus-visible{outline:2px solid #ffd668;outline-offset:-2px;z-index:6}
.gu-cosa.cz-suelta{position:absolute}
.cz-premio{width:78%;height:78%;display:grid;place-items:center;color:#fff}
.cz-palabra3 .cz-premio,.cz-palabra2 .cz-premio{width:92%;height:92%;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}
.cz-letra3 .cz-premio,.cz-letra2 .cz-premio{border-radius:50%}
.cz-palabra3 .cz-premio{background:#c93c34}.cz-palabra2 .cz-premio{background:#b8650c}.cz-letra3 .cz-premio{background:#2a62b8}.cz-letra2 .cz-premio{background:#24786c}
.cz-centro .cz-premio{background:#7b4bb5}
.cz-ficha.cz-ficha{color:#2a1a08;background:linear-gradient(160deg,#fff3cf,#f3cf83 70%,#e5b45c)}
.cz-ficha[data-comodin].cz-ficha{color:#8b2f7f}
.cz-ficha{position:relative;display:grid;place-items:center;border-radius:17%;box-shadow:inset 0 .06em .02em rgb(255 255 255/.9),inset 0 -.09em .02em rgb(140 84 16/.5),0 .06em .1em rgb(30 15 0/.55);font-family:var(--display);font-weight:800;line-height:1;text-transform:uppercase}
.cz-ficha>b{font-weight:800;translate:-7% -2%}
.cz-ficha>small{position:absolute;right:8%;bottom:6%;font:700 .42em/1 var(--t-font);font-variant-numeric:tabular-nums}
.cz-ficha[data-comodin]>b{text-decoration:underline;text-decoration-thickness:.07em;text-underline-offset:.1em}
.cz-casilla>.cz-ficha{position:absolute;inset:3.5%;font-size:calc(var(--c)*.62)}
.cz-casilla>.cz-ficha>small{font-size:.46em}
.cz-casilla>.cz-propia{background:linear-gradient(160deg,#fffdf4,#ffe9a8 70%,#ffd668);box-shadow:0 0 0 calc(var(--c)*.07) #12805a,0 .12em .2em rgb(0 0 0/.5);z-index:3}
.cz-casilla>.cz-duda{background:linear-gradient(160deg,#fff,#dcd0f5 70%,#b9a4e8)}
.cz-ultima>.cz-ficha{box-shadow:0 0 0 calc(var(--c)*.06) #ff8a3c,0 .06em .1em rgb(30 15 0/.55);z-index:2}
.cz .cz-cursor{z-index:4;box-shadow:inset 0 0 0 calc(var(--c)*.09) #12805a}
.cz-guia{position:absolute;inset:14%;display:grid;place-items:center;color:#fff;background:#12805a;border-radius:24%;rotate:var(--g,0deg)}
.cz-guia svg{width:86%;height:86%}
.cz-saldo{position:absolute;left:calc(var(--col)*var(--c));top:calc(var(--fila)*var(--c));translate:-18% -88%;scale:calc(1/var(--z,1));z-index:9;min-width:30px;padding:5px 8px;border-radius:99px;background:#12805a;color:#fff;font:800 15px/1 var(--display);text-align:center;box-shadow:0 0 0 2px #fff,0 5px 9px rgb(0 0 0/.45);pointer-events:none;font-variant-numeric:tabular-nums}
.cz-saldo[data-no]{background:#a3352c}
.cz .cz-lente{position:absolute;right:5px;top:5px;z-index:12;width:44px;height:44px;min-height:0;padding:0;border:0;border-radius:50%;display:grid;place-items:center;background:rgb(10 43 48/.9);color:#fff;box-shadow:0 0 0 2px rgb(255 255 255/.75)}
.cz-ventana[data-izquierda] .cz-lente{right:auto;left:5px}
.cz-franja{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px;width:100%;min-height:44px;padding:0 2px}
.cz-bolsa{display:inline-flex;align-items:center;gap:4px;font:800 .95rem/1 var(--display);font-variant-numeric:tabular-nums}
.cz-bolsa svg{width:24px;height:24px}
.cz-dice{margin:0;font-size:.86rem;line-height:1.2;font-weight:650;text-align:center;text-wrap:balance;text-shadow:0 1px 2px rgb(0 0 0/.5);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cz-dice b{color:#ffd668;text-transform:uppercase}
.cz-dice[data-mal] b{color:#ffb3a5}
.cz .cz-util{width:44px;height:44px;min-height:0;padding:0;border-radius:14px;border:0;display:grid;place-items:center;background:rgb(255 248 232/.16);color:#fff8e8}
.cz .cz-util:hover{background:rgb(255 248 232/.28)}
.cz-atril{display:grid;grid-template-columns:repeat(var(--cols,7),var(--t,44px));gap:4px;justify-content:center;padding:5px 7px 8px;border-radius:14px;background:linear-gradient(#8a5a30,#5f3a1c);box-shadow:inset 0 2px 0 rgb(255 226 170/.45),inset 0 -5px 0 rgb(0 0 0/.25),0 5px 8px rgb(0 0 0/.35)}
.cz .cz-atril .cz-ficha{width:var(--t,44px);height:var(--t,44px);min-height:0;padding:0;border:0;font-size:calc(var(--t,44px)*.58);touch-action:none;cursor:grab;transition:translate .15s}
.cz-atril .cz-ficha[data-fuera]{opacity:0;pointer-events:none}
.cz-atril .cz-ficha[aria-pressed=true]{translate:0 -9px;box-shadow:0 0 0 3px #ffd668,0 9px 8px rgb(0 0 0/.4)}
.cz-atril .cz-ficha.fx-cogida{z-index:30}
.cz-casilla.fx-encima{box-shadow:inset 0 0 0 calc(var(--c)*.14) #ff8a3c;z-index:5}
.cz-mando{display:none}
.cz-voto{position:absolute;inset:auto 6px 9px;z-index:20;padding:12px 12px 13px;border-radius:22px;background:#fffaf0;color:#241a2e;box-shadow:0 0 0 3px #1d3b40,0 0 0 6px #ffd668,0 18px 34px rgb(0 0 0/.5);display:grid;gap:9px;justify-items:center;text-align:center}
.cz-voto p{margin:0;font-weight:650;font-size:.94rem;line-height:1.25;text-wrap:balance}
.cz-voto small{font-weight:600;color:#6a5a70}
.cz-voto-palabras{display:flex;flex-wrap:wrap;gap:5px 12px;justify-content:center}
.cz-voto-palabra{display:flex;gap:2px;font-size:19px}
.cz-voto-palabra .cz-ficha{width:29px;height:29px}
.cz-voto-largo .cz-ficha{width:21px;height:21px;font-size:14px}
.cz-voto-botones{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}
.cz-voto .cz-si,.cz-voto .cz-nones{min-height:48px;border:0;border-radius:14px;color:#fff;font-weight:750;font-size:1rem;padding:.4rem .6rem}
.cz-voto .cz-si{background:#12805a}.cz-voto .cz-nones{background:#a3352c}
.cz-voto i{display:block;width:100%;height:6px;border-radius:9px;background:#e8dcc4;overflow:hidden}
.cz-voto i::before{content:"";display:block;height:100%;width:var(--p,100%);background:#12805a;border-radius:9px;transition:width .25s linear}
.cz-cambio{display:grid;grid-template-columns:repeat(7,minmax(0,52px));gap:3px;justify-content:center;padding-top:6px}
.cz-cambio .cz-ficha{width:100%;height:50px;min-height:0;padding:0;border:0;font-size:30px}
.cz-cambio .cz-ficha:disabled{opacity:.45}
.cz-cambio .cz-ficha[aria-pressed=true]{outline:4px solid #12805a;outline-offset:-3px;translate:0 -7px}
.cz-letras{display:grid;grid-template-columns:repeat(auto-fill,minmax(46px,1fr));gap:7px}
.cz-letras .cz-ficha{width:100%;height:46px;min-height:0;padding:0;border:0;font-size:26px}
.cz-jugadas{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.cz-jugadas li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 10px;padding:8px 12px;border-radius:14px;background:var(--caja-2)}
.cz-jugadas strong{text-transform:uppercase;letter-spacing:.03em;overflow-wrap:anywhere}
.cz-jugadas small{grid-column:1/-1;color:var(--letra-2)}
@container (min-aspect-ratio:1/1){
.cz{grid-template:minmax(0,1fr) auto auto auto minmax(0,1fr)/auto minmax(0,1fr);gap:6px 12px;padding:8px 10px}
.cz-ventana{grid-row:1/-1;grid-column:1}
.cz-franja{grid-row:2;grid-column:2;justify-self:center;max-width:460px;grid-template:auto minmax(34px,auto)/1fr auto;gap:3px 8px}
.cz-util{grid-area:1/2}
.cz-dice{grid-area:2/1/auto/-1}
.cz-atril{grid-row:3;grid-column:2;justify-self:center}
.cz-mando{grid-row:4;grid-column:2;display:flex;gap:7px;width:100%;justify-content:center;min-height:44px}
.cz-mando .mz-boton{min-height:44px;padding:.3rem .8rem;font-size:.92rem}
.cz-voto{inset:auto 8px 8px auto;width:min(100cqw - 16px,390px)}
}
@media (prefers-reduced-motion:no-preference){
.cz-guia{animation:cz-late 1.2s ease-in-out infinite}
@keyframes cz-late{50%{scale:.8}}
}
`);

  const FLECHA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15"/><path d="m13 5 7 7-7 7"/></svg>';
  const SACO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6.5C4.5 10 3 13.5 3 16.5 3 20 6 21.5 12 21.500S21 20 21 16.500C21 13.5 19.5 10 16 6.500z" fill="#e2b566" stroke="#1d1a2b" stroke-width="1.6"/><path d="M7 2.5 9 6.500h6l2-4-3 1.2-2-1.2-2 1.200z" fill="#f3d9a0" stroke="#1d1a2b" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const MEZCLA = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h3.500c5 0 6 10 11 10H21"/><path d="M3 17h3.500c2 0 3.3-1.6 4.3-3.500M13.2 10.500C14.2 8.6 15.5 7 17.5 7H21"/><path d="m18 4 3 3-3 3M18 14l3 3-3 3"/></svg>';

  function ficha(letra, comodin = false, etiqueta = 'span', atributos = {}) {
    const { class: clase = '', data = {}, ...resto } = atributos;
    const vacia = letra === BLANK;
    return Nucleo.el(etiqueta, { ...resto, class: `cz-ficha ${clase}`, data: { ...data, ...(comodin || vacia ? { comodin: '' } : {}) } }, Nucleo.el('b', {}, vacia ? '?' : letra), comodin || vacia ? null : Nucleo.el('small', { 'aria-hidden': 'true' }, String(valueOf(letra))));
  }

  const casilla = (tipo) => Nucleo.el('span', { class: `cz-casilla cz-suelta ${PREMIOS[tipo] ? `cz-${PREMIOS[tipo]}` : ''}` }, PREMIOS[tipo] ? Nucleo.el('span', { class: 'cz-premio' }, String(FACTOR[tipo])) : null);
  Cruzadas.dibujos = { ficha, casilla, flecha: () => Nucleo.el('span', { class: 'cz-guia cz-suelta' }, Nucleo.dibujo(FLECHA)) };

  function portada() {
    const pieza = (letra, columna, fila) => {
      const [x, y] = [30 + columna * 60, 62 + fila * 60];
      return `<g transform="translate(${x} ${y})"><rect y="5" width="54" height="54" rx="10" fill="#7a4a12"/><rect width="54" height="54" rx="10" fill="#ffe6a6"/><path d="M8 5h38q3 0 3 3" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".9"/><text x="25" y="39" text-anchor="middle" font-family="Avenir Next,Avenir,Century Gothic,Trebuchet MS,sans-serif" font-weight="800" font-size="35" fill="#2a1a08">${letra}</text><text x="48" y="49" text-anchor="end" font-family="Avenir Next,Trebuchet MS,sans-serif" font-weight="700" font-size="11" fill="#2a1a08">${valueOf(letra.toLowerCase())}</text></g>`;
    };
    const [tumbada, erguida] = [T['cruzadas.portada.h'], T['cruzadas.portada.v']];
    const cruce = 1;
    const premios = { '0-0': ['#c93c34', 3], '4-0': ['#2a62b8', 2], '1-3': ['#24786c', 2], '3-3': ['#b8650c', 2], '0-4': ['#2a62b8', 3], '4-4': ['#c93c34', 3], '3-2': ['#24786c', 2], '1-4': ['#b8650c', 2] };
    const casillas = Array.from({ length: 25 }, (_nada, i) => {
      const [columna, fila] = [i % 5, Math.floor(i / 5)];
      const [x, y] = [30 + columna * 60, 62 + fila * 60];
      const premio = premios[`${columna}-${fila}`];
      return `<rect x="${x - 2}" y="${y - 2}" width="58" height="58" rx="7" fill="#fff" fill-opacity=".13"/>${premio ? `<circle cx="${x + 27}" cy="${y + 27}" r="19" fill="${premio[0]}"/><text x="${x + 27}" y="${y + 35}" text-anchor="middle" font-family="Avenir Next,Trebuchet MS,sans-serif" font-weight="800" font-size="22" fill="#fff">${premio[1]}</text>` : ''}`;
    }).join('');
    return `<g transform="translate(-28 26) rotate(-6 150 200)">${casillas}${[...erguida].map((letra, i) => pieza(letra, 2, i)).join('')}${[...tumbada].map((letra, i) => (i === 2 ? '' : pieza(letra, i, cruce))).join('')}</g>`;
  }

  const errores = ['no_tiles', 'occupied', 'not_in_line', 'gap', 'center', 'too_short', 'alone', 'unknown_word', 'no_votes', 'already_proposed', 'small_bag', 'not_your_tile', 'wrong_phase'];

  Mesa.registrar('cruzadas', {
    color: '#0f6f78',
    portada,
    opciones: [
      { id: 'length', tipo: 'eleccion', etiqueta: T['cruzadas.o.largo'], valores: [{ valor: 'full', etiqueta: T['cruzadas.o.entera'] }, { valor: 'short', etiqueta: T['cruzadas.o.corta'] }], inicial: 'full' },
      { id: 'vote', tipo: 'interruptor', etiqueta: T['cruzadas.o.votos'], ayuda: T['cruzadas.o.votos.ayuda'], inicial: true },
    ],
    motivos: { out: T['cruzadas.fin.fichas'], blocked: T['cruzadas.fin.bloqueo'], abandon: T['m.motivo.abandono'] },
    errores: Object.fromEntries(errores.map((codigo) => [codigo, T[`cruzadas.error.${codigo}`]])),
    estado(foto, api) {
      const { view } = foto;
      if (!view || view.over || view.phase !== 'vote') return '';
      return api.texto(view.legal ? 'cruzadas.e.vota' : 'cruzadas.e.votan');
    },
    menu: (api) => [{ icono: 'reglas', etiqueta: T['cruzadas.jugadas'], alPulsar: () => verJugadas(api) }],
    montar,
  });

  function verJugadas(api) {
    const { history } = api.foto.view;
    const fila = (jugada) => {
      const que = jugada.type === 'play' ? jugada.words.map(({ word }) => word).join(' · ') : api.texto(`cruzadas.h.${jugada.type}`, { n: jugada.count });
      return api.el('li', {}, jugada.type === 'play' ? api.el('strong', {}, que) : que, api.el('b', {}, jugada.type === 'play' ? `+${jugada.points}` : ''), api.el('small', {}, api.nombre(jugada.seat)));
    };
    api.hoja({ titulo: T['cruzadas.jugadas'], contenido: history.length ? api.el('ol', { class: 'cz-jugadas' }, history.toReversed().map(fila)) : api.el('p', {}, T['cruzadas.jugadas.nada']) });
  }

  function montar(raiz, api) {
    const { el, fx, texto } = api;
    const mundo = el('div', { class: 'cz-mundo', role: 'group', 'aria-label': texto('cruzadas.a.tablero') });
    const lente = el('button', { type: 'button', class: 'cz-lente', 'aria-label': texto('cruzadas.a.alejar'), hidden: true, onclick: () => acercar(null) }, api.icono('ampliar', { tam: 22 }));
    const ventana = el('div', { class: 'cz-ventana' }, mundo, lente);
    const bolsa = el('span', { class: 'cz-bolsa', role: 'img' });
    const dice = el('p', { class: 'cz-dice' });
    const util = el('button', { type: 'button', class: 'cz-util', onclick: () => (puestas.length ? recoger() : mezclar()) });
    const atril = el('div', { class: 'cz-atril', role: 'group', 'aria-label': texto('cruzadas.a.atril') });
    const mando = el('div', { class: 'cz-mando' });
    const caja = el('div', { class: 'cz' }, ventana, el('div', { class: 'cz-franja' }, bolsa, dice, util), atril, mando);
    raiz.append(caja);

    let vista = null;
    let tablero = EMPTY.repeat(CELLS);
    let fichas = [];
    let serie = 0;
    let puestas = [];
    let elegida = null;
    let cursor = null;
    let zoom = null;
    let ocupado = false;
    let enviando = false;
    let ordenes = [];
    let voto = null;
    let relojVoto = null;
    let paseo = null;
    let callar = false;
    let resaltadas = new Set();

    const casillas = Array.from({ length: CELLS }, (_nada, at) => {
      const premio = PREMIOS[premiums[at]];
      return el('button', { type: 'button', class: `cz-casilla ${premio ? `cz-${premio}` : ''} ${at === CENTER ? 'cz-centro' : ''}`, data: { casilla: at }, onclick: () => tocarCasilla(at) }, premio ? el('span', { class: 'cz-premio', 'aria-hidden': 'true' }, String(FACTOR[premiums[at]])) : null);
    });
    mundo.append(...casillas);

    const puestaEn = (at) => puestas.find((puesta) => puesta.at === at);
    const libre = (at) => tablero[at] === EMPTY && !puestaEn(at);
    const juega = () => !api.foto?.view?.over && vista?.me !== null && vista?.rack;
    const puedeJugar = () => api.meToca && !ocupado && vista?.phase === 'play' && Boolean(vista.legal);
    const hayGente = () => api.foto.seats.some((asiento, i) => i !== api.yo && !asiento.bot && vista.players[i].active);

    function medir() {
      const tumbado = raiz.clientWidth >= raiz.clientHeight;
      const ancho = raiz.clientWidth - (tumbado ? 20 : 10);
      const alto = raiz.clientHeight - 16;
      const columnas = tumbado && ancho < 640 ? 4 : RACK;
      const t = columnas < RACK ? 40 : tumbado ? Math.max(36, Math.min(58, (ancho - Math.min(alto, ancho * 0.6) - 60) / RACK)) : Math.max(36, Math.min(54, (ancho - 40) / RACK));
      const lado = tumbado ? Math.min(alto, ancho - (t + 4) * columnas - 24) : Math.min(ancho - 6, alto - t - 13 - 44 - 22);
      caja.style.setProperty('--t', `${Math.floor(t)}px`);
      caja.style.setProperty('--cols', columnas);
      caja.style.setProperty('--lado', `${Math.floor(lado / SIZE) * SIZE}px`);
      encuadrar();
    }

    function encuadrar() {
      const lado = ventana.clientWidth;
      const z = zoom ? Math.max(1.7, (DEDO * SIZE) / lado) : 1;
      const limite = lado * (1 - z);
      const sujetar = (valor) => Math.min(0, Math.max(limite, valor));
      if (zoom) Object.assign(zoom, { dx: sujetar(zoom.dx ?? lado / 2 - zoom.x * lado * z), dy: sujetar(zoom.dy ?? lado / 2 - zoom.y * lado * z) });
      ventana.style.setProperty('--z', z);
      ventana.style.setProperty('--dx', `${zoom?.dx ?? 0}px`);
      ventana.style.setProperty('--dy', `${zoom?.dy ?? 0}px`);
      ventana.toggleAttribute('data-cerca', Boolean(zoom));
      lente.hidden = !zoom;
      if (zoom && cursor) {
        const x = zoom.dx + ((cursor.at % SIZE) + 0.5) * (lado / SIZE) * z;
        const y = zoom.dy + (Math.floor(cursor.at / SIZE) + 0.5) * (lado / SIZE) * z;
        ventana.toggleAttribute('data-izquierda', x > lado - 95 && y < 95);
      }
    }

    function acercar(at) {
      zoom = at === null ? null : { x: ((at % SIZE) + 0.5) / SIZE, y: (Math.floor(at / SIZE) + 0.5) / SIZE };
      encuadrar();
    }

    function asomar(at) {
      if (!zoom) return;
      const lado = ventana.clientWidth;
      const z = Number(ventana.style.getPropertyValue('--z'));
      const paso = (lado / SIZE) * z;
      for (const [eje, n] of [['dx', at % SIZE], ['dy', Math.floor(at / SIZE)]]) {
        const desde = zoom[eje] + n * paso;
        if (desde < paso) zoom[eje] += paso * 1.5 - desde;
        else if (desde + paso * 2 > lado) zoom[eje] -= desde + paso * 2.5 - lado;
      }
      encuadrar();
    }

    function mandar(lista) {
      ordenes = lista;
      const bajo = window.innerHeight <= 480 && window.innerWidth >= 560;
      api.acciones(bajo ? [] : lista);
      mando.replaceChildren(...(bajo ? lista.map((orden) => el('button', { type: 'button', class: `mz-boton ${orden.primaria ? 'mz-oro' : ''}`, disabled: orden.inactiva, data: { accion: orden.id }, onclick: orden.alPulsar }, orden.etiqueta)) : []));
    }

    function siguiente(at, paso) {
      for (let donde = at + paso; donde < CELLS && (paso !== 1 || donde % SIZE !== 0); donde += paso) if (libre(donde)) return donde;
      return null;
    }

    function sentidoEn(at) {
      const llena = (donde, vale) => vale && tablero[donde] !== EMPTY;
      const aLoLargo = llena(at - 1, at % SIZE > 0) || llena(at + 1, at % SIZE < SIZE - 1);
      const aLoAlto = llena(at - SIZE, at >= SIZE) || llena(at + SIZE, at + SIZE < CELLS);
      if (aLoLargo !== aLoAlto) return aLoLargo ? 1 : SIZE;
      if (puestas.length) return puestas.every((puesta) => puesta.at % SIZE === at % SIZE) ? SIZE : 1;
      return cursor?.paso ?? 1;
    }

    function tocarCasilla(at) {
      if (!juega() || enviando) return;
      const puesta = puestaEn(at);
      if (puesta) {
        devolver(puesta);
        return;
      }
      if (tablero[at] !== EMPTY) {
        acercar(at);
        return;
      }
      if (cursor?.at === at && !elegida) cursor.paso = cursor.paso === 1 ? SIZE : 1;
      else cursor = { at, paso: sentidoEn(at) };
      if (!zoom) acercar(at);
      else asomar(at);
      if (elegida) void poner(elegida, at);
      else {
        api.sonar('coger');
        repasar();
      }
    }

    function tocarFicha(id) {
      if (!juega() || enviando || puestas.some((puesta) => puesta.id === id)) return;
      if (cursor && libre(cursor.at)) void poner(id, cursor.at);
      else {
        elegida = elegida === id ? null : id;
        api.sonar('coger');
        repasar();
      }
    }

    async function pedirLetra() {
      let abierta = null;
      const lista = el('div', { class: 'cz-letras' }, alphabet.map((letra) => ficha(letra, true, 'button', { type: 'button', onclick: () => abierta.cerrar(letra) })));
      abierta = api.hoja({ titulo: texto('cruzadas.comodin'), contenido: lista, clase: 'mz-hoja-corta' });
      return abierta.respuesta;
    }

    async function poner(id, at, letraPedida) {
      const una = fichas.find((otra) => otra.id === id);
      const comodin = una.letra === BLANK;
      const letra = comodin ? (letraPedida ?? (await pedirLetra())) : una.letra;
      if (!letra || !libre(at)) {
        elegida = null;
        repasar();
        return false;
      }
      const paso = cursor?.paso ?? sentidoEn(at);
      const nodo = nodoDe(id);
      const arrastrada = nodo?.classList.contains('fx-cogida');
      puestas = [...puestas, { id, at, letra, comodin }];
      elegida = null;
      const luego = siguiente(at, paso);
      cursor = luego === null ? null : { at: luego, paso };
      api.sonar('ficha');
      repasar();
      if (luego !== null) asomar(luego);
      const nueva = casillas[at].querySelector('.cz-ficha');
      if (nueva && !arrastrada) void fx.animar(nueva, [{ scale: 1.7, opacity: 0.4 }, { scale: 1, opacity: 1 }], { muelle: 'vivo' });
      api.anunciar(texto('cruzadas.n.pones', { letra: letra.toUpperCase(), sitio: sitioDe(at) }));
      return true;
    }

    function devolver(puesta) {
      puestas = puestas.filter((otra) => otra !== puesta);
      cursor = { at: puesta.at, paso: cursor?.paso ?? 1 };
      api.sonar('coger');
      repasar();
    }

    function recoger() {
      cursor = puestas.length ? { at: puestas[0].at, paso: cursor?.paso ?? 1 } : null;
      puestas = [];
      elegida = null;
      api.sonar('carta');
      acercar(null);
      repasar();
    }

    function mezclar() {
      api.sonar('barajar');
      const nodos = [...atril.children];
      const antes = new Map(nodos.map((nodo) => [nodo, nodo.getBoundingClientRect().left]));
      for (let i = fichas.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [fichas[i], fichas[j]] = [fichas[j], fichas[i]];
      }
      repasar();
      for (const [nodo, izquierda] of antes) void fx.animar(nodo, [{ translate: `${izquierda - nodo.getBoundingClientRect().left}px 0px` }, { translate: '0px 0px' }], { muelle: 'vivo' });
    }

    const sitioDe = (at) => texto('cruzadas.a.sitio', { fila: Math.floor(at / SIZE) + 1, columna: (at % SIZE) + 1 });
    const nodoDe = (id) => [...atril.children].find((nodo) => Number(nodo.dataset.id) === id);
    const enJuego = () => puestas.map(({ at, letra, comodin }) => ({ at, letter: letra, blank: comodin }));

    function tantear() {
      if (!puestas.length) return null;
      const jugada = resolve(tablero, enJuego());
      if (jugada.error) return jugada;
      return { ...jugada, dudas: [...new Set(jugada.words.map(({ word }) => word))].filter((word) => !vista.extra.includes(word) && !known(word)) };
    }

    function pintarCasillas(jugada) {
      const propuestas = vista.vote && vista.vote.seat !== api.yo ? vista.vote.tiles.map(({ at, letter, blank }) => ({ at, letra: letter, comodin: blank })) : [];
      casillas.forEach((nodo, at) => {
        const puesta = propuestas.find((otra) => otra.at === at) ?? puestaEn(at);
        const marca = puesta ? (puesta.comodin ? puesta.letra : puesta.letra.toUpperCase()) : tablero[at];
        const clave = `${marca}${puesta ? '+' : ''}`;
        if (nodo.dataset.marca !== clave) {
          nodo.dataset.marca = clave;
          nodo.querySelector('.cz-ficha')?.remove();
          if (marca !== EMPTY) nodo.append(ficha(marca.toLowerCase(), isBlank(marca), 'span', { class: puesta ? 'cz-propia' : '' }));
        }
        const aqui = cursor?.at === at && marca === EMPTY && juega();
        nodo.classList.toggle('cz-cursor', Boolean(aqui));
        nodo.classList.toggle('cz-ultima', resaltadas.has(at) && !puesta);
        nodo.querySelector('.cz-guia')?.remove();
        if (aqui) nodo.append(el('span', { class: 'cz-guia', style: { '--g': cursor.paso === 1 ? '0deg' : '90deg' } }, api.dibujo(FLECHA)));
        nodo.querySelector('.cz-propia')?.classList.toggle('cz-duda', propuestas.includes(puesta) || Boolean(jugada?.dudas?.length));
        const premio = PREMIOS[premiums[at]];
        const que = marca !== EMPTY ? texto(puesta ? 'cruzadas.a.tuya' : 'cruzadas.a.letra', { letra: marca.toUpperCase(), n: valueOn(marca) }) : premio ? texto(`cruzadas.a.${premio}`) : texto('cruzadas.a.libre');
        nodo.setAttribute('aria-label', `${sitioDe(at)}: ${que}${aqui ? `. ${texto(cursor.paso === 1 ? 'cruzadas.a.derecha' : 'cruzadas.a.abajo')}` : ''}`);
      });
      mundo.querySelector('.cz-saldo')?.remove();
      if (!jugada?.words) return;
      const [principal] = jugada.words;
      const fin = principal.cells.at(-1);
      mundo.append(el('span', { class: 'cz-saldo', 'data-no': jugada.dudas.length > 0, 'aria-hidden': 'true', style: { '--col': Math.min(SIZE - 1, (fin % SIZE) + 1), '--fila': Math.max(1, Math.floor(fin / SIZE)) } }, jugada.dudas.length ? '?' : `+${jugada.points}`));
    }

    function pintarAtril() {
      const previas = new Map([...atril.children].map((nodo) => [Number(nodo.dataset.id), nodo]));
      const visibles = juega() ? fichas : [];
      atril.hidden = !visibles.length;
      atril.replaceChildren(...visibles.map(({ id, letra }) => {
        const nodo = previas.get(id) ?? ficha(letra, false, 'button', { type: 'button', data: { id }, onclick: () => tocarFicha(id) });
        const fuera = puestas.some((puesta) => puesta.id === id);
        nodo.toggleAttribute('data-fuera', fuera);
        nodo.disabled = fuera;
        if (fuera) {
          nodo.style.translate = '';
          nodo.classList.remove('fx-cogida');
        }
        nodo.setAttribute('aria-pressed', String(id === elegida));
        nodo.setAttribute('aria-label', letra === BLANK ? texto('cruzadas.a.comodin') : texto('cruzadas.a.ficha', { letra: letra.toUpperCase(), n: valueOf(letra) }));
        return nodo;
      }));
    }

    function explicar(jugada) {
      dice.toggleAttribute('data-mal', Boolean(jugada?.dudas?.length));
      if (jugada?.error) return [texto(`cruzadas.error.${jugada.error}`)];
      if (jugada?.dudas.length) return [el('b', {}, jugada.dudas.join(', ')), ` ${texto(jugada.dudas.length > 1 ? 'cruzadas.n.dudas' : 'cruzadas.n.duda')}`];
      if (jugada) return jugada.words.flatMap(({ word, points }, i) => [i ? ' · ' : '', el('b', {}, word), ` ${points}`]).concat(jugada.bonus ? [` · ${texto('cruzadas.n.siete', { n: jugada.bonus })}`] : []);
      if (elegida) return [texto('cruzadas.n.elige')];
      return [narrar()];
    }

    function narrar() {
      const { last, verdict, board, phase } = vista;
      if (vista.over || phase === 'vote') return '';
      if (verdict && !verdict.accepted) return texto(verdict.seat === api.yo ? 'cruzadas.n.negada.tu' : 'cruzadas.n.negada', { nombre: api.nombre(verdict.seat), palabra: verdict.words.join(', ').toUpperCase() });
      if (api.meToca && board === EMPTY.repeat(CELLS)) return texto('cruzadas.n.abres');
      if (last) return contar(last);
      return texto(api.meToca ? 'cruzadas.n.toca' : 'cruzadas.n.abre', { nombre: api.nombre(vista.turn[0]) });
    }

    function contar(jugada) {
      const tuya = jugada.seat === api.yo ? '.tu' : '';
      const palabra = jugada.words?.map(({ word }) => word.toUpperCase()).join(' · ');
      return texto(`cruzadas.n.${jugada.type}${tuya}`, { nombre: api.nombre(jugada.seat), palabra, n: jugada.points ?? jugada.count });
    }

    function baseOrdenes(jugada) {
      if (!puedeJugar()) return [];
      if (!puestas.length) return [{ id: 'cambiar', etiqueta: texto('cruzadas.b.cambiar'), alPulsar: cambiar }];
      if (jugada.error) return [{ id: 'jugar', etiqueta: texto('cruzadas.b.jugar.nada'), primaria: true, inactiva: true }];
      if (!jugada.dudas.length) return [{ id: 'jugar', etiqueta: texto('cruzadas.b.jugar', { n: jugada.points }), primaria: true, alPulsar: () => enviar({ type: 'play', tiles: enJuego() }) }];
      const puede = vista.legal.propose && hayGente();
      return [{ id: 'proponer', etiqueta: texto(puede ? 'cruzadas.b.proponer' : 'cruzadas.b.noesta'), inactiva: !puede, alPulsar: () => proponer(jugada) }];
    }

    function repasar() {
      if (!vista) return;
      const jugada = tantear();
      pintarAtril();
      pintarCasillas(jugada);
      dice.replaceChildren(...explicar(jugada));
      util.hidden = !juega();
      util.replaceChildren(puestas.length ? api.icono('volver', { tam: 24 }) : api.dibujo(MEZCLA));
      util.setAttribute('aria-label', texto(puestas.length ? 'cruzadas.a.recoger' : 'cruzadas.a.mezclar'));
      mandar(baseOrdenes(jugada));
      pasosTablero.repasar();
      pasosAtril.repasar();
    }

    async function enviar(accion) {
      if (enviando) return false;
      enviando = true;
      mandar([]);
      const vale = await api.actuar(accion);
      enviando = false;
      if (!vale && !ocupado) repasar();
      return vale;
    }

    async function proponer({ dudas, points }) {
      const palabra = dudas.join(', ').toUpperCase();
      if (await api.confirmar({ titulo: texto('cruzadas.proponer.titulo', { palabra }), detalle: texto('cruzadas.proponer.detalle', { n: points }), aceptar: texto('cruzadas.b.proponer') })) await enviar({ type: 'play', tiles: enJuego(), propose: true });
    }

    async function cambiar() {
      const marcadas = new Set();
      let boton = null;
      const rotular = () => {
        boton ??= abierta.nodo.querySelector('.mz-primario');
        boton.textContent = marcadas.size ? api.cuantos('cruzadas.cambiar.si', marcadas.size) : texto('cruzadas.b.pasar');
      };
      const lista = el('div', { class: 'cz-cambio' }, fichas.map(({ id, letra }) => {
        const nodo = ficha(letra, false, 'button', { type: 'button', disabled: !vista.legal.exchange, 'aria-pressed': 'false', 'aria-label': letra === BLANK ? texto('cruzadas.a.comodin') : texto('cruzadas.a.ficha', { letra: letra.toUpperCase(), n: valueOf(letra) }), onclick: () => {
          if (!marcadas.delete(id)) marcadas.add(id);
          nodo.setAttribute('aria-pressed', String(marcadas.has(id)));
          api.sonar('coger');
          rotular();
        } });
        return nodo;
      }));
      const abierta = api.hoja({ titulo: texto('cruzadas.cambiar.titulo'), contenido: [el('p', {}, texto(vista.legal.exchange ? 'cruzadas.cambiar.detalle' : 'cruzadas.error.small_bag')), lista], clase: 'mz-hoja-corta', acciones: [{ etiqueta: texto('cruzadas.b.pasar'), primaria: true, valor: true }] });
      rotular();
      if (await abierta.respuesta) await enviar(marcadas.size ? { type: 'exchange', tiles: fichas.filter(({ id }) => marcadas.has(id)).map(({ letra }) => letra) } : { type: 'pass' });
    }

    function pintarVoto() {
      clearInterval(relojVoto);
      voto?.remove();
      voto = null;
      const { vote } = vista;
      if (!vote || vista.phase !== 'vote') return;
      const mio = vote.seat === api.yo;
      const largo = vote.words.join('').length > 9;
      const barra = el('i', { 'aria-hidden': 'true' });
      const botones = vista.legal?.vote ? el('div', { class: 'cz-voto-botones' }, el('button', { type: 'button', class: 'cz-si', onclick: () => votar('yes') }, texto('cruzadas.b.si')), el('button', { type: 'button', class: 'cz-nones', onclick: () => votar('no') }, texto('cruzadas.b.no'))) : el('small', {}, texto('cruzadas.voto.van', { n: vote.voted.length }));
      voto = el('section', { class: 'cz-voto', 'aria-label': texto('cruzadas.voto') }, el('p', {}, texto(mio ? 'cruzadas.voto.tuya' : 'cruzadas.voto.suya', { nombre: api.nombre(vote.seat), n: vote.points })), el('div', { class: `cz-voto-palabras ${largo ? 'cz-voto-largo' : ''}`, role: 'img', 'aria-label': vote.words.join(', ') }, vote.words.map((word) => el('span', { class: 'cz-voto-palabra' }, [...word].map((letra) => ficha(letra))))), botones, barra);
      caja.append(voto);
      const total = 30000;
      const contarTiempo = () => barra.style.setProperty('--p', `${Math.max(0, Math.min(100, ((vote.until - api.ahora()) / total) * 100))}%`);
      contarTiempo();
      relojVoto = setInterval(contarTiempo, 250);
    }

    async function votar(choice) {
      voto?.querySelectorAll('button').forEach((boton) => (boton.disabled = true));
      if (!(await enviar({ type: 'vote', choice }))) pintarVoto();
    }

    function recogerAtril() {
      const quedan = [...(vista.rack ?? [])];
      const siguen = fichas.filter(({ letra }) => {
        const i = quedan.indexOf(letra);
        if (i < 0) return false;
        quedan.splice(i, 1);
        return true;
      });
      fichas = [...siguen, ...quedan.map((letra) => ({ id: (serie += 1), letra }))];
      puestas = puestas.filter(({ id, at }) => fichas.some((una) => una.id === id) && tablero[at] === EMPTY);
      if (elegida && !fichas.some(({ id }) => id === elegida)) elegida = null;
    }

    async function sumar(cells, puntos) {
      const fin = casillas[cells.at(-1)];
      const cartel = el('span', { class: 'cz-saldo', 'aria-hidden': 'true', style: { '--col': Math.min(SIZE - 1, (cells.at(-1) % SIZE) + 1), '--fila': Math.max(1, Math.floor(cells.at(-1) / SIZE)) } }, `+${puntos}`);
      mundo.append(cartel);
      if (puntos >= 30) fx.particulas('chispas', fin, { cuantas: 34 });
      await fx.animar(cartel, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.35)' }], { muelle: 'rebote', dejar: true });
      await fx.pausa(420);
      await fx.animar(cartel, [{ opacity: 1, transform: 'scale(1.35)' }, { opacity: 0, transform: 'scale(1) translateY(-26px)' }], { ms: 260, dejar: true });
      cartel.remove();
    }

    async function jugada({ seat, tiles, words, points, bonus }) {
      const mia = seat === api.yo;
      const cells = tiles.map(({ at }) => at);
      if (mia) puestas = [];
      acercar(null);
      tablero = vista.board;
      resaltadas = new Set(cells);
      if (!mia) puestas = puestas.filter(({ at }) => tablero[at] === EMPTY);
      pintarCasillas(null);
      const nodos = cells.map((at) => casillas[at].querySelector('.cz-ficha')).filter(Boolean);
      if (mia) await Promise.all(nodos.map((nodo, i) => fx.animar(nodo, [{ translate: '0px 0px', scale: 1 }, { translate: '0px -9px', scale: 1.3 }, { translate: '0px 0px', scale: 1 }], { ms: 340, retraso: i * 55 })));
      else {
        for (const nodo of nodos) nodo.style.opacity = '0';
        await Promise.all(nodos.map(async (nodo, i) => {
          await fx.pausa(i * 95);
          nodo.style.opacity = '';
          await fx.llevar(nodo, api.avatar(seat), { arco: 0.2, ms: 360 });
          api.sonar('ficha');
        }));
      }
      const largo = words[0].word.length;
      api.sonar(points >= 30 ? 'listo' : 'moneda');
      api.anunciar(contar({ type: 'play', seat, words, points }));
      if (bonus) void api.cinta(texto('cruzadas.g.siete', { n: bonus }), { ms: 900 });
      if (points >= 40 && !fx.reducido()) void fx.sacudir(ventana, Math.min(9, largo));
      await sumar(cells, points);
    }

    async function animarEvento(evento) {
      const { type, seat } = evento;
      if (type === 'play') await jugada(evento);
      else if (type === 'drawn') {
        const antes = new Set(fichas.map(({ id }) => id));
        recogerAtril();
        pintarAtril();
        const nuevas = [...atril.children].filter((nodo) => !antes.has(Number(nodo.dataset.id)));
        api.sonar('carta');
        await Promise.all(nuevas.map((nodo, i) => fx.llevar(nodo, bolsa, { arco: 0.3, retraso: i * 60 })));
      } else if (type === 'pass' || type === 'exchange') {
        resaltadas = new Set();
        api.sonar('carta');
        api.globo(seat, texto(`cruzadas.g.${type}`, { n: evento.count }), 1500);
        api.anunciar(contar(evento));
        await fx.pausa(420);
      } else if (type === 'propose') {
        acercar(null);
        api.sonar('listo');
        api.globo(seat, texto('cruzadas.g.propone', { palabra: evento.words.join(', ').toUpperCase() }), 2200);
        await fx.pausa(300);
      } else if (type === 'verdict') {
        api.sonar(evento.accepted ? 'listo' : 'error');
        await api.cinta(texto(evento.accepted ? 'cruzadas.g.vale' : 'cruzadas.g.novale'), { ms: 800 });
      } else if (type === 'end') await fx.pausa(700);
    }

    async function repartir() {
      api.sonar('barajar');
      await Promise.all([...atril.children].map((nodo, i) => fx.llevar(nodo, bolsa, { arco: 0.3, vueltas: 1, retraso: i * 70 })));
    }

    function marcadores() {
      vista.players.forEach(({ score, count }, i) => api.marcas(i, { puntos: texto('cruzadas.puntos', { n: score }), ...(vista.bag ? {} : { texto: api.cuantos('cruzadas.quedan', count) }) }));
      bolsa.replaceChildren(api.dibujo(SACO), String(vista.bag));
      bolsa.setAttribute('aria-label', api.cuantos('cruzadas.a.bolsa', vista.bag));
    }

    async function pintar(foto, eventos, { entrada } = {}) {
      if (!foto.view) return;
      const primera = !vista;
      const cambia = vista?.me !== foto.view.me;
      vista = foto.view;
      ocupado = true;
      if (cambia) {
        fichas = [];
        puestas = [];
      }
      if (primera) {
        medir();
        tablero = eventos.some(({ type }) => type === 'play') ? tablero : vista.board;
        recogerAtril();
        repasar();
      }
      mandar([]);
      marcadores();
      if (!vista.vote) pintarVoto();
      if (entrada) await repartir();
      try {
        for (const evento of eventos) await animarEvento(evento);
      } catch (error) {
        console.error(error);
      }
      if (vista !== foto.view) return;
      tablero = vista.board;
      recogerAtril();
      resaltadas = new Set(vista.last?.type === 'play' ? vista.last.cells : []);
      if (cursor && tablero[cursor.at] !== EMPTY) cursor = null;
      if (!cursor && juega() && tablero === EMPTY.repeat(CELLS)) cursor = { at: CENTER, paso: 1 };
      if (vista.over) acercar(null);
      ocupado = false;
      repasar();
      pintarVoto();
    }

    const esComodin = (nodo) => fichas.find(({ id }) => id === Number(nodo.dataset.id))?.letra === BLANK;
    const quitarArrastre = api.arrastrar(atril, {
      selector: '.cz-ficha',
      puede: (nodo) => Boolean(juega()) && !enviando && !nodo.disabled,
      elevar: 40,
      destinos: () => {
        const marco = ventana.getBoundingClientRect();
        return casillas.filter((nodo, at) => {
          if (!libre(at)) return false;
          const { left, top, width, height } = nodo.getBoundingClientRect();
          return left + width / 2 > marco.left && left + width / 2 < marco.right && top + height / 2 > marco.top && top + height / 2 < marco.bottom;
        });
      },
      alSoltar: async (nodo, casilla) => {
        const at = Number(casilla.dataset.casilla);
        cursor = { at, paso: sentidoEn(at) };
        if (esComodin(nodo)) await new Promise((listo) => setTimeout(listo, 60));
        return poner(Number(nodo.dataset.id), at);
      },
    });
    const pasosTablero = api.flechas(mundo, '.cz-casilla');
    const pasosAtril = api.flechas(atril, '.cz-ficha');

    function alBajar(evento) {
      if (evento.button || !zoom || evento.target.closest('.cz-lente')) return;
      paseo = { id: evento.pointerId, x: evento.clientX, y: evento.clientY, dx: zoom.dx, dy: zoom.dy, activo: false };
    }
    function alMover(evento) {
      if (!paseo || evento.pointerId !== paseo.id || !zoom) return;
      const [dx, dy] = [evento.clientX - paseo.x, evento.clientY - paseo.y];
      if (!paseo.activo && Math.hypot(dx, dy) < 9) return;
      if (!paseo.activo) ventana.setPointerCapture(paseo.id);
      paseo.activo = true;
      ventana.setAttribute('data-pasea', '');
      Object.assign(zoom, { dx: paseo.dx + dx, dy: paseo.dy + dy });
      encuadrar();
    }
    function alSubir() {
      if (paseo?.activo) {
        callar = true;
        setTimeout(() => (callar = false), 0);
      }
      paseo = null;
      ventana.removeAttribute('data-pasea');
    }
    const alPulsar = (evento) => {
      if (!callar) return;
      evento.stopPropagation();
      evento.preventDefault();
    };
    ventana.addEventListener('pointerdown', alBajar);
    ventana.addEventListener('pointermove', alMover);
    ventana.addEventListener('pointerup', alSubir);
    ventana.addEventListener('pointercancel', alSubir);
    ventana.addEventListener('click', alPulsar, true);

    function alTeclear(evento) {
      if (evento.ctrlKey || evento.metaKey || evento.altKey || !juega() || enviando || document.querySelector('dialog[open]') || evento.target.closest?.('input,textarea')) return;
      if (evento.key === 'Backspace' && puestas.length) {
        evento.preventDefault();
        devolver(puestas.at(-1));
        return;
      }
      if (evento.key === 'Escape' && (puestas.length || zoom)) {
        recoger();
        return;
      }
      const letra = evento.key.toLowerCase();
      if (!alphabet.includes(letra) || !caja.contains(document.activeElement)) return;
      const enfocada = Number(document.activeElement.dataset.casilla);
      if (!cursor && Number.isInteger(enfocada) && libre(enfocada)) cursor = { at: enfocada, paso: sentidoEn(enfocada) };
      const quedan = fichas.filter(({ id }) => !puestas.some((puesta) => puesta.id === id));
      const una = quedan.find((otra) => otra.letra === letra) ?? quedan.find((otra) => otra.letra === BLANK);
      if (!cursor || !una) return;
      evento.preventDefault();
      void poner(una.id, cursor.at, letra);
    }
    document.addEventListener('keydown', alTeclear);

    const mirar = new ResizeObserver(() => vista && medir());
    mirar.observe(raiz);

    return {
      pintar,
      redimensionar: () => {
        medir();
        mandar(ordenes);
      },
      destruir() {
        mirar.disconnect();
        clearInterval(relojVoto);
        quitarArrastre();
        document.removeEventListener('keydown', alTeclear);
      },
    };
  }
}
