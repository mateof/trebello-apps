{
  const PASO = 130;
  const TONOS = [['#ff9f8c', '#d8392b', '#6d120c'], ['#9fd4ff', '#2f7ad1', '#0c2f63'], ['#fff0a3', '#eeae1b', '#7c4b03'], ['#a9efbd', '#2c9b58', '#0b4a26'], ['#e8c4ff', '#8c4fc4', '#3e1463']];

  const semilla = ([luz, base, borde], i = 0) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><radialGradient id="m${i}" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".2" stop-color="${luz}"/><stop offset=".62" stop-color="${base}"/><stop offset="1" stop-color="${borde}"/></radialGradient></defs><ellipse cx="20" cy="20" rx="18.5" ry="17" fill="url(#m${i})" stroke="${borde}" stroke-width="2"/><path d="M10 15Q13 8 21 7" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".85"/></svg>`;

  Nucleo.estilo('mc-estilo', `
.mc{position:absolute;inset:4px;display:grid;gap:4px;grid-template:minmax(48px,1.2fr) repeat(6,minmax(44px,1fr)) minmax(48px,1.2fr)/repeat(2,minmax(0,1fr));padding:9px;border-radius:44px;--veta:90deg;background:linear-gradient(135deg,rgb(255 226 170/.4),transparent 35%,rgb(40 14 4/.4)),repeating-linear-gradient(var(--veta),rgb(92 40 12/.2) 0 3px,transparent 3px 11px,rgb(255 214 150/.13) 11px 13px,transparent 13px 22px),#b9713a;box-shadow:inset 0 2px 0 rgb(255 235 195/.65),inset 0 0 0 4px #7a3f18,inset 0 0 0 5.5px rgb(255 215 150/.45),0 12px 20px -6px rgb(0 0 0/.65);user-select:none;-webkit-user-select:none}
.mc-pozo,.mc .mc-hueco{position:relative;min-width:0;min-height:0;padding:0;border:0;border-radius:999px;background:radial-gradient(90% 90% at 50% 25%,#3c1a08,#6b3413 70%,#8a4a20);box-shadow:inset 0 7px 12px rgb(20 6 0/.75),inset 0 -2px 3px rgb(255 206 140/.35),0 1.5px 0 rgb(255 226 176/.6)}
.mc .mc-hueco{cursor:pointer;touch-action:manipulation;grid-row:var(--fv);grid-column:var(--cv)}
.mc .mc-hueco:disabled{cursor:default;opacity:1}
.mc-hueco.mc-vale{box-shadow:inset 0 7px 12px rgb(20 6 0/.75),0 0 0 3px #ffd668,0 0 14px rgb(255 214 104/.5)}
.mc .mc-hueco:focus-visible{outline:3px solid #fff8e8;outline-offset:3px}
.mc-hueco:active:not(:disabled){filter:brightness(1.2)}
.mc-destino::before{content:"";position:absolute;inset:3px;border-radius:inherit;border:3px dashed #fff3c4;z-index:3;pointer-events:none}
.mc-ultimo{box-shadow:inset 0 7px 12px rgb(20 6 0/.75),0 0 0 2.5px rgb(255 248 232/.85)}
.mc-pozo{grid-column:1/-1;grid-row:var(--fv)}
.mc-semillas{position:absolute;inset:4px 34px 4px 10px;pointer-events:none}
.mc-suyo .mc-semillas{inset:4px 10px 4px 34px}
.mc-pozo .mc-semillas{inset:5px 62px 5px 132px}
.mc-semilla{position:absolute;width:var(--g);height:var(--g);margin:calc(var(--g)/-2);left:calc(50% + var(--x)*(50% - var(--g)/2));top:calc(50% + var(--y)*(50% - var(--g)/2));rotate:var(--r);background:center/contain no-repeat;filter:drop-shadow(0 2px 1.5px rgb(0 0 0/.55));transition:left .25s,top .25s;--g:19px}
.mc-pozo .mc-semilla{--g:17px}
${TONOS.map((tono, i) => `.mc-t${i}{background-image:${Duelo.imagen(semilla(tono))}}`).join('')}
.mc-cuenta{position:absolute;z-index:4;right:7px;top:50%;translate:0 -50%;min-width:25px;padding:3px 4px;border-radius:9px;background:#fff6df;color:#3a1a06;font:800 1.02rem/1.05 var(--display);text-align:center;font-variant-numeric:tabular-nums;box-shadow:0 2px 0 rgb(0 0 0/.4);pointer-events:none}
.mc-suyo .mc-cuenta{right:auto;left:7px}
.mc-pozo .mc-cuenta{left:auto;right:12px;font-size:1.75rem;min-width:44px;padding:5px 5px;border-radius:13px}
.mc-dueno{position:absolute;left:14px;top:50%;translate:0 -50%;width:112px;display:flex;align-items:center;gap:6px;color:#fff3dc;font:750 .86rem/1.1 var(--t-font);text-shadow:0 1px 2px #000}
.mc-dueno i{flex:none;width:13px;height:13px;border-radius:50%;background:var(--a);box-shadow:0 0 0 2px #fff3dc}
.mc-dueno span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-block:2px}
.mc-turno{box-shadow:inset 0 7px 12px rgb(20 6 0/.75),0 0 0 3px #ffd668}
.mc-presa{animation:mc-presa .5s ease-in-out 2 alternate}
@keyframes mc-presa{to{box-shadow:inset 0 0 0 4px #ff7a5c,0 0 20px #ff7a5c}}
@container (min-aspect-ratio:1/1){
.mc{--veta:0deg;grid-template:repeat(2,minmax(0,1fr))/minmax(48px,1.25fr) repeat(6,minmax(44px,1fr)) minmax(48px,1.25fr);max-height:min(100cqh - 8px,62cqw);margin-block:auto}
.mc .mc-hueco{grid-row:var(--fh);grid-column:var(--ch)}
.mc-pozo{grid-row:1/-1;grid-column:var(--ch)}
.mc-semillas{inset:12px 4px 34px}
.mc-suyo .mc-semillas{inset:34px 4px 12px}
.mc-pozo .mc-semillas{inset:44px 5px 54px}
.mc-cuenta,.mc-suyo .mc-cuenta{right:auto;left:50%;translate:-50% 0;top:auto;bottom:8px}
.mc-suyo .mc-cuenta{bottom:auto;top:8px}
.mc-pozo .mc-cuenta{left:50%;right:auto;top:auto;bottom:16px;font-size:1.5rem}
.mc-dueno{left:4px;right:4px;top:20px;translate:0;width:auto;flex-direction:column;gap:4px;font-size:.74rem;text-align:center}
.mc-dueno span{max-width:100%}
}
@container (min-width:640px) and (min-height:420px){.mc-semilla{--g:clamp(20px,4cqw,34px)}.mc-pozo .mc-semilla{--g:clamp(18px,3.4cqw,28px)}.mc-cuenta{font-size:1.4rem}.mc-pozo .mc-cuenta{font-size:2.4rem}.mc-dueno{font-size:1rem}}
@media (prefers-reduced-motion:reduce){.mc-presa{animation:none}.mc-semilla{transition:none}}
`);

  function portada() {
    const cuenta = (x, y, i, r = 13) => `<g transform="translate(${x} ${y})"><ellipse cx="2" cy="4" rx="${r}" ry="${r * 0.9}" fill="rgb(0 0 0/.4)"/><ellipse rx="${r}" ry="${r * 0.92}" fill="${TONOS[i][1]}" stroke="${TONOS[i][2]}" stroke-width="2.6"/><path d="M${-r * 0.55} ${-r * 0.2}Q${-r * 0.35} ${-r * 0.65} ${r * 0.1} ${-r * 0.68}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/></g>`;
    const hueco = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y + 3}" rx="${rx}" ry="${ry}" fill="#f0b878"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#5a2a0e" stroke="#2d1204" stroke-width="3"/><path d="M${x - rx + 8} ${y - 4}Q${x} ${y - ry * 1.35} ${x + rx - 8} ${y - 4}" fill="none" stroke="rgb(0 0 0/.45)" stroke-width="7"/>`;
    const filas = [0, 1, 2, 3].map((fila) => [104, 196].map((x) => hueco(x, 128 + fila * 48, 39, 20)).join('')).join('');
    return `<g transform="rotate(-9 150 180)"><rect x="50" y="34" width="200" height="290" rx="58" fill="rgb(0 0 0/.35)" transform="translate(8 13)"/><rect x="50" y="34" width="200" height="290" rx="58" fill="#c67d41" stroke="#1d1a2b" stroke-width="6"/><path d="M62 110Q150 96 238 112M60 250Q150 236 240 256M66 300Q150 290 236 304" fill="none" stroke="#a35f2a" stroke-width="5" opacity=".7"/>${hueco(150, 76, 72, 24)}${filas}${cuenta(122, 74, 0)}${cuenta(148, 80, 2)}${cuenta(174, 71, 1)}${cuenta(92, 126, 3, 11)}${cuenta(114, 130, 0, 11)}${cuenta(196, 128, 2, 11)}${cuenta(184, 176, 1, 11)}${cuenta(207, 178, 4, 11)}${cuenta(104, 225, 2, 11)}${cuenta(192, 272, 0, 11)}</g><path d="M104 268C96 214 20 214 46 150" fill="none" stroke="#fff3c4" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round"/>${cuenta(46, 146, 0, 17)}${cuenta(62, 190, 1, 15)}${cuenta(92, 236, 2, 15)}`;
  }

  function montar(raiz, api) {
    const { el, fx, texto } = api;
    const abajo = api.yo ?? 0;
    let vista = null;
    let ocupado = false;
    let enviando = false;
    const montones = Array.from({ length: 14 }, () => []);
    const sitios = Array.from({ length: 14 }, (_nada, at) => {
      const r = (at + 14 - abajo * 7) % 14;
      const pozo = r % 7 === 6;
      const mio = r < 7;
      const orden = mio ? r : 12 - r;
      const puesto = pozo ? { '--fv': mio ? 8 : 1, '--ch': mio ? 8 : 1 } : { '--fv': orden + 2, '--cv': mio ? 1 : 2, '--ch': orden + 2, '--fh': mio ? 2 : 1 };
      const semillas = el('span', { class: 'mc-semillas', 'aria-hidden': 'true' });
      const cuenta = el('span', { class: 'mc-cuenta', 'aria-hidden': 'true' }, '0');
      const quien = Math.floor(at / 7);
      const nodo = pozo
        ? el('div', { class: `mc-pozo ${mio ? '' : 'mc-suyo'}`, role: 'img', style: puesto }, el('span', { class: 'mc-dueno', style: { '--a': api.color(quien) } }, el('i'), el('span', {}, api.nombre(quien))), semillas, cuenta)
        : el('button', { type: 'button', class: `mc-hueco ${mio ? '' : 'mc-suyo'}`, style: puesto, data: { hueco: at }, onclick: () => void sembrar(at) }, semillas, cuenta);
      return { nodo, semillas, cuenta, quien, pozo, numero: (at % 7) + 1 };
    });
    const tablero = el('div', { class: 'mc', role: 'group', 'aria-label': texto('mancala.tablero') }, sitios.filter((_nada, at) => at !== 6 && at !== 13).map(({ nodo }) => nodo), sitios[6].nodo, sitios[13].nodo);
    raiz.append(tablero);
    const pasos = api.flechas(tablero, '.mc-hueco');
    const puedo = (at) => api.meToca && !ocupado && !enviando && Boolean(vista?.legal?.pits.includes(at));

    function destinoDe(desde) {
      let at = desde;
      const rival = desde < 7 ? 13 : 6;
      for (let quedan = vista.board[desde]; quedan > 0; quedan -= 1) {
        at = (at + 1) % 14;
        if (at === rival) at = (at + 1) % 14;
      }
      return at;
    }

    function senalar(at) {
      const fin = at !== null && puedo(at) ? destinoDe(at) : null;
      sitios.forEach(({ nodo }, i) => nodo.classList.toggle('mc-destino', i === fin));
    }
    const alMirar = ({ target }) => senalar(Number(target.closest?.('.mc-hueco')?.dataset.hueco ?? NaN));
    const alDejar = () => senalar(null);
    for (const tipo of ['pointerover', 'pointerdown', 'focusin']) tablero.addEventListener(tipo, alMirar);
    for (const tipo of ['pointerleave', 'focusout', 'pointercancel']) tablero.addEventListener(tipo, alDejar);

    async function sembrar(at) {
      if (!puedo(at)) return;
      enviando = true;
      senalar(null);
      api.sonar('coger');
      const bien = await api.actuar({ type: 'sow', pit: at });
      enviando = false;
      if (!bien) habilitar();
    }

    function acomodar(at) {
      const monton = montones[at];
      const holgura = Math.max(monton.length, sitios[at].pozo ? 14 : 7);
      monton.forEach((nodo, i) => {
        const lejos = Math.sqrt((i + 0.4) / holgura);
        const giro = i * 2.39996 + at;
        nodo.style.setProperty('--x', (Math.cos(giro) * lejos).toFixed(3));
        nodo.style.setProperty('--y', (Math.sin(giro) * lejos).toFixed(3));
      });
      sitios[at].cuenta.textContent = String(monton.length);
    }

    function crear() {
      const i = tablero.querySelectorAll('.mc-semilla').length;
      return el('span', { class: `mc-semilla mc-t${(i * 3 + Math.floor(i / 5)) % TONOS.length}`, style: { '--r': `${(i * 67) % 360}deg` } });
    }

    function asentar() {
      const sobran = [];
      vista.board.forEach((n, at) => {
        while (montones[at].length > n) sobran.push(montones[at].pop());
      });
      vista.board.forEach((n, at) => {
        while (montones[at].length < n) {
          const nodo = sobran.pop() ?? crear();
          montones[at].push(nodo);
          sitios[at].semillas.append(nodo);
        }
        acomodar(at);
      });
      for (const nodo of sobran) nodo.remove();
    }

    async function pasar(nodo, a, opciones) {
      const desde = fx.centro(nodo);
      montones[a].push(nodo);
      sitios[a].semillas.append(nodo);
      acomodar(a);
      await fx.llevar(nodo, desde, { muelle: 'vivo', arco: 0.25, alzar: 0.35, ...opciones });
    }

    async function siembra({ from, path }) {
      const mano = montones[from].splice(0);
      sitios[from].cuenta.textContent = String(mano.length);
      sitios[from].nodo.classList.add('mc-destino');
      const ritmo = Math.min(PASO, 2300 / path.length);
      await Promise.all(mano.map((nodo) => fx.animar(nodo, [{ scale: 1 }, { scale: 1.25 }, { scale: 1.12 }], { ms: 170 })));
      const vuelos = path.map(async (a, i) => {
        await fx.pausa(i * ritmo);
        sitios[from].cuenta.textContent = String(path.length - i - 1);
        api.sonar('ficha');
        await pasar(mano[i], a);
        void fx.latir(sitios[a].cuenta, 0.18);
      });
      await Promise.all(vuelos);
      sitios[from].nodo.classList.remove('mc-destino');
      api.vibrar(8);
    }

    async function recoger(origenes, a) {
      const todas = origenes.flatMap((at) => {
        const suyas = montones[at].splice(0);
        sitios[at].cuenta.textContent = '0';
        return suyas;
      });
      const ritmo = Math.min(55, 900 / Math.max(1, todas.length));
      await Promise.all(todas.map(async (nodo, i) => {
        await fx.pausa(i * ritmo);
        await pasar(nodo, a, { arco: 0.4 });
      }));
      api.sonar('moneda');
      fx.particulas('chispas', sitios[a].cuenta, { cuantas: 10 + todas.length });
      void fx.latir(sitios[a].cuenta, 0.3);
    }

    async function captura({ seat, at, facing, seeds }) {
      for (const i of [at, facing]) sitios[i].nodo.classList.add('mc-presa');
      api.vibrar([20, 30, 40]);
      await fx.pausa(420);
      await recoger([facing, at], seat * 7 + 6);
      for (const i of [at, facing]) sitios[i].nodo.classList.remove('mc-presa');
      api.anunciar(texto('mancala.a.captura', { nombre: api.nombre(seat), n: seeds }));
    }

    function habilitar() {
      sitios.forEach(({ nodo, pozo, quien, numero }, at) => {
        const n = vista.board[at];
        const mio = quien === api.yo;
        if (pozo) {
          nodo.classList.toggle('mc-turno', !vista.over && vista.turn.includes(quien));
          nodo.setAttribute('aria-label', texto('mancala.a.granero', { nombre: api.nombre(quien), n }));
          return;
        }
        const vale = puedo(at);
        nodo.disabled = !vale;
        nodo.classList.toggle('mc-vale', vale);
        const repite = vale && destinoDe(at) === quien * 7 + 6;
        nodo.setAttribute('aria-label', texto(mio ? 'mancala.a.mio' : 'mancala.a.suyo', { numero, n }) + (repite ? `. ${texto('mancala.a.repite')}` : ''));
      });
      pasos.repasar();
    }

    return {
      async pintar(foto, eventos, { entrada } = {}) {
        if (!foto.view) return;
        const primera = !vista;
        vista = foto.view;
        ocupado = true;
        habilitar();
        const nueva = eventos.some(({ type }) => type === 'start');
        if (!primera && !nueva) {
          for (const { nodo } of sitios) nodo.classList.remove('mc-ultimo');
          for (const evento of eventos) {
            if (evento.type === 'sow') await siembra(evento);
            if (evento.type === 'capture') await captura(evento);
            if (evento.type === 'again') await api.cinta(texto(evento.seat === api.yo ? 'mancala.k.repites' : 'mancala.k.repite'), { ms: 500 });
            if (evento.type === 'sweep') await recoger([0, 1, 2, 3, 4, 5].map((i) => evento.owner * 7 + i), evento.seat * 7 + 6);
          }
          const siembras = eventos.filter(({ type }) => type === 'sow');
          const ultima = siembras.at(-1);
          if (ultima && ultima.seat !== api.yo) api.anunciar(texto('mancala.a.siembra', { nombre: api.nombre(ultima.seat), numero: (ultima.from % 7) + 1, n: ultima.path.length }));
        }
        asentar();
        if (vista.last) sitios[vista.last.end]?.nodo.classList.add('mc-ultimo');
        ocupado = false;
        habilitar();
        if (entrada || nueva) {
          api.sonar('barajar');
          [...tablero.querySelectorAll('.mc-semilla')].forEach((nodo, i) => void fx.animar(nodo, [{ opacity: 0, translate: '0 -60px' }, { opacity: 1, translate: '0 0' }], { muelle: 'vivo', retraso: i * 12 }));
        }
      },
      destruir() {
        pasos.quitar();
      },
    };
  }

  Mesa.registrar('mancala', {
    color: '#a85a2b',
    portada,
    opciones: [
      Duelo.empieza(),
      { id: 'seeds', tipo: 'eleccion', etiqueta: T['mancala.o.semillas'], valores: [3, 4, 5, 6].map((valor) => ({ valor, etiqueta: String(valor) })), inicial: 4 },
      { id: 'capture', tipo: 'interruptor', etiqueta: T['mancala.o.captura'], ayuda: T['mancala.o.captura.ayuda'], inicial: true },
      { id: 'rest', tipo: 'eleccion', etiqueta: T['mancala.o.resto'], valores: [{ valor: 'owner', etiqueta: T['mancala.o.dueno'] }, { valor: 'finisher', etiqueta: T['mancala.o.acaba'] }], inicial: 'owner' },
    ],
    motivos: { ...Duelo.motivos, most_seeds: T['mancala.fin.mas'], tie: T['mancala.fin.empate'] },
    errores: { not_your_pit: T['mancala.error.ajeno'], empty_pit: T['mancala.error.vacio'] },
    menu: Duelo.menuRendirse,
    estado: (foto, api) => (api.meToca && foto.view?.last?.again && foto.view.last.seat === api.yo ? api.texto('mancala.e.otra') : ''),
    montar,
  });
}
