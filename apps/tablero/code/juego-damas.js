{
  const CORONA = 'M27 60L22 34L36 45L50 26L64 45L78 34L73 60Z';

  function chapa(letra) {
    const blanca = letra.toLowerCase() === 'w';
    const [luz, base, honda, canto, borde, surco] = blanca ? ['#fffefa', '#fbeed3', '#dfc597', '#c39f66', '#3a2618', '#c9a469'] : ['#6b647f', '#373146', '#1d1928', '#0f0c17', '#08060d', '#8a83a6'];
    const adorno = blanca
      ? `<circle cx="50" cy="45" r="31" fill="none" stroke="${surco}" stroke-width="3"/><circle cx="50" cy="45" r="22" fill="none" stroke="${surco}" stroke-width="2.4"/><circle cx="50" cy="45" r="12" fill="none" stroke="${surco}" stroke-width="2.4"/>`
      : `<circle cx="50" cy="45" r="31" fill="none" stroke="${surco}" stroke-width="3"/>${Array.from({ length: 8 }, (_nada, i) => `<path d="M50 38C46 30 47 24 50 20C53 24 54 30 50 38Z" fill="${surco}" transform="rotate(${i * 45} 50 45)"/>`).join('')}`;
    const dama = `<circle cx="50" cy="45" r="32" fill="${blanca ? '#f3dcae' : '#262033'}" stroke="#e0a93a" stroke-width="3.4"/><path d="${CORONA}" fill="#8a5a0c" transform="translate(0 3.5)"/><path d="${CORONA}" fill="url(#c)" stroke="#7a4d08" stroke-width="3" stroke-linejoin="round"/><path d="M29 54H71" stroke="#fff3c4" stroke-width="2.6"/><g fill="#fff3c4"><circle cx="22" cy="33" r="3.6"/><circle cx="50" cy="25" r="3.9"/><circle cx="78" cy="33" r="3.6"/></g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 1 92 98"><defs><radialGradient id="a" cx=".36" cy=".26" r=".85"><stop offset="0" stop-color="${luz}"/><stop offset=".5" stop-color="${base}"/><stop offset="1" stop-color="${honda}"/></radialGradient><linearGradient id="c" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".55" stop-color="#ffc93d"/><stop offset="1" stop-color="#d8921a"/></linearGradient></defs><ellipse cx="51" cy="62" rx="42" ry="35" fill="rgb(0 0 0/.34)"/><path d="M9 45V55A41 38 0 0 0 91 55V45Z" fill="${canto}" stroke="${borde}" stroke-width="3"/><path d="M12 60A41 38 0 0 0 88 60" fill="none" stroke="${surco}" stroke-width="1.8" opacity=".7"/><ellipse cx="50" cy="45" rx="41" ry="39" fill="url(#a)" stroke="${borde}" stroke-width="3"/><path d="M18 34A36 34 0 0 1 52 10" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity="${blanca ? 0.95 : 0.5}"/>${letra === letra.toUpperCase() ? dama : adorno}</svg>`;
  }

  Nucleo.estilo('da-estilo', `
.da-tablero{position:relative;display:grid;grid:repeat(var(--n),minmax(0,1fr))/repeat(var(--n),minmax(0,1fr));aspect-ratio:1;padding:5px;border-radius:10px;background:linear-gradient(135deg,#8a5a34,#4a2a16 55%,#6d4224);box-shadow:0 18px 24px -10px rgb(0 0 0/.65),0 2px 0 rgb(255 255 255/.25) inset,0 0 0 1px rgb(20 8 4/.6);touch-action:none;user-select:none}
.da-tablero::before{content:"";position:absolute;inset:3px;border-radius:6px;box-shadow:0 0 0 1.5px #e9c27a;pointer-events:none}
.da-tablero .da-clara,.da-tablero .da-casilla{position:relative;display:block;min-width:0;min-height:0;padding:0;border:0;border-radius:0;background:linear-gradient(140deg,rgb(255 255 255/.3),transparent 60%),#f3dbad}
.da-tablero .da-casilla{background:linear-gradient(140deg,rgb(255 190 140/.2),transparent 55%),linear-gradient(#6f281d,#6f281d);box-shadow:inset 0 1px 3px rgb(0 0 0/.35);cursor:default}
.da-tablero .da-casilla.da-paso{background:linear-gradient(rgb(255 206 92/.42),rgb(255 206 92/.42)),#6f281d}
.da-tablero .da-casilla.da-origen{box-shadow:inset 0 0 0 2.5px rgb(255 214 110/.85)}
.da-ficha{position:absolute;inset:3%;z-index:1;background:center/contain no-repeat}
.da-puede .da-ficha{cursor:grab}
.da-puede::before{content:"";position:absolute;inset:5%;border-radius:50%;box-shadow:0 0 0 2px rgb(255 240 200/.5)}
.da-come::before{inset:1%;box-shadow:0 0 0 3px #ffd14d,0 0 14px 3px rgb(255 200 60/.85);animation:da-late .7s ease-in-out infinite alternate}
@keyframes da-late{to{opacity:.45}}
.da-tablero .da-casilla.fx-destino::after{content:"";position:absolute;inset:27%;border-radius:50%;background:#7ee0a3;box-shadow:0 0 0 3px #12402a,0 0 12px rgb(126 224 163/.8);z-index:3}
.da-tablero .da-casilla.fx-destino.da-medio::after{inset:37%;background:#ffd668;box-shadow:0 0 0 2.5px #4a2a05}
.da-tablero .da-casilla.fx-encima{background:#3f9a63;box-shadow:inset 0 0 0 3px #fff}
.da-ficha.fx-elegida:not(.fx-cogida){scale:1.12;translate:0 -7%}
.da-casilla:has(.fx-elegida){box-shadow:inset 0 0 0 3px #7ee0a3!important}
.da-presa::after{content:"";position:absolute;inset:20%;z-index:2;background:linear-gradient(45deg,transparent 41%,#ff4a30 41% 59%,transparent 59%),linear-gradient(-45deg,transparent 41%,#ff4a30 41% 59%,transparent 59%);filter:drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1px #fff);pointer-events:none}
.da-ruta{position:absolute;inset:5px;width:calc(100% - 10px);height:calc(100% - 10px);pointer-events:none;z-index:2;overflow:visible}
.da-ruta path{fill:none;stroke:#ffe39a;stroke-width:.09;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:.02 .17}
.da-tira{flex:1;min-width:0;display:flex;align-items:center;gap:6px;min-height:28px}
.da-mini{flex:none;width:26px;height:28px;background:center/contain no-repeat}
.da-cifra{font:800 1.3rem/1 var(--t-font);font-variant-numeric:tabular-nums;min-width:1.5rem}
.da-reinas{display:inline-flex;align-items:center;gap:2px;font:800 .84rem/1 var(--t-font);color:#ffd668}
.da-presas{flex:1;min-width:0;display:flex;flex-wrap:wrap;justify-content:flex-end;padding-right:11px}
.da-presas i{width:21px;height:22px;margin-right:-12px;background-position:center;background-size:contain;background-repeat:no-repeat}
.da-limite{padding:.15rem .5rem;border-radius:99px;background:rgb(255 255 255/.18);font-size:.74rem;font-weight:750;white-space:nowrap}
.da-cuenta{position:absolute;z-index:40;translate:-50% -50%;font:900 2.1rem/1 var(--display);color:#ffe08a;-webkit-text-stroke:5px #3a1206;paint-order:stroke fill;pointer-events:none}
@container (min-aspect-ratio:11/10){.da-tira{flex-wrap:wrap}.da-presas{flex:1 1 100%;justify-content:flex-start}}
${[...'wbWB'].map((letra) => `.da-f-${letra === letra.toLowerCase() ? 'p' : 'd'}${letra.toLowerCase()}{background-image:${Duelo.imagen(chapa(letra))}}`).join('')}
`);

  const claseDe = (letra) => `da-f-${letra === letra.toLowerCase() ? 'p' : 'd'}${letra.toLowerCase()}`;

  function montar(raiz, api) {
    const { el, svg, fx, texto } = api;
    const abajo = api.yo ?? 0;
    let vista = null;
    let filtro = null;
    let serie = 0;
    let armado = '';
    let casillas = [];
    let quitarLupa = null;
    let agarra = false;
    const ruta = svg('svg', { class: 'da-ruta', 'aria-hidden': 'true' });
    const tablero = el('div', { class: 'da-tablero', role: 'group', 'aria-label': texto('damas.tablero') });
    const limite = el('span', { class: 'da-limite', hidden: true, title: texto('damas.tablas.cerca.ayuda') });
    const tiras = [0, 1].map(() => {
      const mini = el('span', { class: 'da-mini' });
      const cifra = el('span', { class: 'da-cifra' });
      const reinas = el('span', { class: 'da-reinas' });
      const presas = el('span', { class: 'da-presas' });
      return { mini, cifra, reinas, presas, nodo: el('div', { class: 'da-tira', role: 'img' }, mini, cifra, reinas, presas) };
    });
    tiras[abajo].nodo.insertBefore(limite, tiras[abajo].presas);
    const duelo = Duelo.armar(raiz, api, { clase: 'da', tablas: true, centro: tablero, suya: tiras[1 - abajo].nodo, mia: tiras[abajo].nodo });
    const enTurno = () => Boolean(api.meToca && vista?.legal);
    const fichaEn = (i) => casillas[i]?.querySelector('.da-ficha') ?? null;
    const deCasilla = (id) => casillas.findIndex((nodo) => nodo?.querySelector(`[data-pieza="${id}"]`));
    const jugadasDe = (id) => {
      const de = deCasilla(id);
      return (vista?.legal?.moves ?? []).filter(({ path }) => path[0] === de);
    };
    const jugadas = api.jugadas(tablero, {
      puede: enTurno,
      legales: (id) => [...new Set(filtro?.id === id ? filtro.lista.map(({ path }) => path[filtro.paso]) : jugadasDe(id).flatMap(({ path }) => path.slice(1)))],
      alMover: mandar,
      alElegir: guiar,
    });
    const pasos = api.flechas(tablero, '.da-casilla');

    function mandar(id, a) {
      const destino = Number(a);
      const previo = filtro?.id === id ? filtro : null;
      filtro = null;
      borrarGuia();
      const lista = previo ? previo.lista.filter(({ path }) => path[previo.paso] === destino) : jugadasDe(id).filter(({ path }) => path.indexOf(destino, 1) > 0);
      const acaban = lista.filter(({ path }) => path.at(-1) === destino);
      const unica = lista.length === 1 ? lista[0] : !previo && acaban.length === 1 ? acaban[0] : null;
      if (unica) return api.actuar({ type: 'move', path: unica.path });
      if (!lista.length) return false;
      let paso = 1;
      while (lista.every(({ path }) => path[paso] === lista[0].path[paso]) && paso < 40) paso += 1;
      filtro = { id, paso, lista: lista.filter(({ path }) => path[paso] !== undefined) };
      duelo.aviso(texto('damas.caminos'));
      setTimeout(() => filtro && jugadas.elegir(id), 0);
      return false;
    }

    const centro = (i) => {
      const n = vista.size;
      const orden = vista.white === abajo ? i : n * n - 1 - i;
      return [(orden % n) + 0.5, Math.floor(orden / n) + 0.5];
    };

    function guiar(id) {
      borrarGuia();
      const lista = filtro?.id === id ? filtro.lista : jugadasDe(id);
      const finales = new Set(lista.map(({ path }) => path.at(-1)));
      for (const { path, captures } of lista) {
        for (const i of path.slice(1)) if (!finales.has(i)) casillas[i].classList.add('da-medio');
        for (const i of captures) casillas[i].classList.add('da-presa');
        if (captures.length) ruta.append(svg('path', { d: `M${path.map((i) => centro(i).join(' ')).join('L')}` }));
      }
    }

    function borrarGuia() {
      ruta.replaceChildren();
      for (const nodo of tablero.querySelectorAll('.da-medio,.da-presa')) nodo.classList.remove('da-medio', 'da-presa');
    }

    tablero.addEventListener('click', (evento) => {
      if (jugadas.elegida() !== null || filtro) {
        if (filtro && jugadas.elegida() !== null && jugadas.elegida() !== filtro.id) filtro = null;
        return;
      }
      borrarGuia();
      const ficha = evento.target.closest('.da-casilla')?.querySelector('.da-ficha');
      if (!ficha || !enTurno()) return;
      const mia = (ficha.dataset.letra.toLowerCase() === 'w') === (vista.white === api.yo);
      if (!mia || jugadasDe(ficha.dataset.pieza).length) return;
      void fx.sacudir(ficha, 4);
      if (vista.legal.mustCapture) {
        duelo.aviso(texto(`damas.obliga.${vista.variant === 'inglesa' ? 'inglesa' : 'espanola'}`));
        for (const nodo of tablero.querySelectorAll('.da-come .da-ficha')) void fx.latir(nodo, 0.2);
      } else duelo.aviso(texto('damas.quieta'));
    });
    tablero.addEventListener('pointerdown', (evento) => {
      const ficha = evento.target.closest('.da-ficha');
      agarra = Boolean(ficha && enTurno() && jugadasDe(ficha.dataset.pieza).length);
    }, true);

    function construir() {
      const clave = `${vista.variant}|${vista.white}`;
      if (armado === clave) return;
      armado = clave;
      const n = vista.size;
      quitarLupa?.();
      quitarLupa = null;
      tablero.style.setProperty('--n', n);
      ruta.setAttribute('viewBox', `0 0 ${n} ${n}`);
      let numero = 0;
      const nodos = Array.from({ length: n * n }, (_nada, i) => {
        if ((Math.floor(i / n) + i) % 2 !== vista.shade) return el('span', { class: 'da-clara' });
        numero += 1;
        return el('button', { type: 'button', class: 'da-casilla', data: { casilla: i, numero, rotulo: numero } });
      });
      casillas = nodos.map((nodo) => (nodo.matches('.da-casilla') ? nodo : null));
      tablero.replaceChildren(...(vista.white === abajo ? nodos : nodos.toReversed()), ruta);
      if (n > 8 && api.yo !== null) {
        quitarLupa = api.lupa(tablero, {
          casillas: '.da-casilla',
          puede: () => enTurno() && !agarra,
          alElegir: (_casilla, nodo) => setTimeout(() => nodo.click(), 80),
        });
      }
    }

    function poner(ficha, letra) {
      ficha.className = `da-ficha ${claseDe(letra)}`;
      ficha.dataset.letra = letra;
      return ficha;
    }

    function crear(letra) {
      serie += 1;
      return poner(el('span', { data: { pieza: `d${serie}` } }), letra);
    }

    function asentar() {
      const moviles = new Map();
      if (enTurno()) for (const { path, captures } of vista.legal.moves) moviles.set(path[0], captures.length > 0);
      const camino = new Set(vista.last?.path.slice(1) ?? []);
      casillas.forEach((nodo, i) => {
        if (!nodo) return;
        const [ficha, ...sobran] = nodo.querySelectorAll('.da-ficha');
        for (const sobra of sobran) sobra.remove();
        const letra = vista.board[i];
        if (letra === '.') ficha?.remove();
        else if (!ficha) nodo.append(crear(letra));
        else if (ficha.dataset.letra !== letra) poner(ficha, letra);
        nodo.classList.toggle('da-puede', moviles.has(i));
        nodo.classList.toggle('da-come', moviles.get(i) === true);
        nodo.classList.toggle('da-origen', vista.last?.path[0] === i);
        nodo.classList.toggle('da-paso', camino.has(i));
        nodo.setAttribute('aria-label', [texto('damas.casilla', { n: nodo.dataset.numero }), texto(letra === '.' ? 'damas.vacia' : `damas.${letra}`), moviles.has(i) ? texto(moviles.get(i) ? 'damas.come' : 'damas.puede') : ''].filter(Boolean).join(', '));
      });
      pasos.repasar();
    }

    function pintarTiras() {
      const total = vista.size === 10 ? 20 : 12;
      tiras.forEach((tira, i) => {
        const { men, kings } = vista.pieces[i];
        const mia = vista.white === i ? 'w' : 'b';
        const suya = mia === 'w' ? 'b' : 'w';
        const comidas = total - vista.pieces[1 - i].men - vista.pieces[1 - i].kings;
        tira.mini.className = `da-mini ${claseDe(mia)}`;
        tira.cifra.textContent = String(men + kings);
        tira.reinas.replaceChildren(...(kings ? [api.icono('corona', { tam: 15 }), String(kings)] : []));
        const clase = claseDe(suya);
        while (tira.presas.childElementCount > comidas) tira.presas.lastChild.remove();
        while (tira.presas.childElementCount < comidas) tira.presas.append(el('i'));
        for (const presa of tira.presas.children) presa.className = clase;
        tira.nodo.setAttribute('aria-label', texto('damas.quedan', { peones: men, damas: kings, n: comidas }));
      });
      const faltan = vista.quietLimit - vista.quiet;
      limite.hidden = faltan > 20 || Boolean(vista.over);
      limite.textContent = texto('damas.tablas.cerca', { n: faltan });
    }

    function contar(donde, n) {
      const caja = donde.getBoundingClientRect();
      const base = tablero.getBoundingClientRect();
      const cifra = el('span', { class: 'da-cuenta', 'aria-hidden': 'true', style: { left: `${caja.left + caja.width / 2 - base.left}px`, top: `${caja.top - base.top}px` } }, `×${n}`);
      tablero.append(cifra);
      void fx.animar(cifra, [{ opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1.15, offset: 0.3 }, { opacity: 1, scale: 1, offset: 0.65 }, { opacity: 0, scale: 1, translate: '-50% -110%' }], { ms: 700, dejar: true }).then(() => cifra.remove());
    }

    async function animar(eventos) {
      const mueve = eventos.find(({ type }) => type === 'move');
      const ficha = mueve && fichaEn(mueve.from);
      if (!ficha) return;
      const caen = new Map(eventos.filter(({ type }) => type === 'capture').map((evento) => [evento.step, evento.at]));
      for (const nodo of tablero.querySelectorAll('.da-paso,.da-origen,.da-come,.da-puede')) nodo.classList.remove('da-paso', 'da-origen', 'da-come', 'da-puede');
      casillas[mueve.from].classList.add('da-origen');
      const saltos = mueve.path.length - 1;
      const ms = saltos > 1 ? Math.max(190, 360 - saltos * 32) : undefined;
      let comidas = 0;
      for (let paso = 1; paso <= saltos; paso += 1) {
        const destino = casillas[mueve.path[paso]];
        await Duelo.mover(fx, ficha, destino, { arco: caen.has(paso) ? 0.34 : 0.08, alzar: caen.has(paso) ? 0.3 : 0.12, ms });
        destino.classList.add('da-paso');
        const presa = caen.has(paso) ? fichaEn(caen.get(paso)) : null;
        if (!presa) {
          api.sonar('ficha');
          continue;
        }
        comidas += 1;
        api.sonar('comer');
        fx.particulas('chispas', casillas[caen.get(paso)], { cuantas: 16 + comidas * 6, fuerza: 0.8 + comidas * 0.15 });
        const bandeja = tiras[mueve.seat].presas.getBoundingClientRect();
        void fx.volar(presa, presa, { x: bandeja.right - 16, y: bandeja.top + bandeja.height / 2, ancho: 21, alto: 22 }, { arco: 0.3, vueltas: 1, apagar: true });
        presa.remove();
        if (comidas > 1) contar(destino, comidas);
      }
      if (comidas > 2) {
        void fx.sacudir(tablero, 7);
        api.vibrar([20, 25, 40]);
        void api.cinta(texto('damas.cadena', { n: comidas }), { ms: 650 });
      }
      if (eventos.some(({ type }) => type === 'promote')) await coronar(ficha);
    }

    async function coronar(ficha) {
      const casa = ficha.parentElement;
      const caja = casa.getBoundingClientRect();
      const corona = api.dibujo(`<svg viewBox="10 14 80 56" width="${Math.round(caja.width * 1.5)}"><path d="${CORONA}" fill="#ffc93d" stroke="#5b3503" stroke-width="5" stroke-linejoin="round"/><path d="M29 54H71" stroke="#fff3c4" stroke-width="4"/></svg>`);
      const caida = el('span', { style: { position: 'absolute', left: '50%', top: '42%', translate: '-50% -50%', 'z-index': 45, 'pointer-events': 'none' } }, corona);
      casa.append(caida);
      await fx.animar(caida, [{ opacity: 0, translate: '-50% -330%', scale: 1.5, rotate: '-22deg' }, { opacity: 1, translate: '-50% -50%', scale: 0.62, rotate: '0deg' }], { muelle: 'rebote', ms: 520 });
      caida.remove();
      poner(ficha, ficha.dataset.letra.toUpperCase());
      api.sonar('listo');
      api.vibrar([18, 30, 40]);
      fx.particulas('chispas', casa, { cuantas: 50, fuerza: 1.2, colores: ['#fff3c4', '#ffd25e', '#ffb52e'] });
      void fx.brillar(casa);
      void fx.onda(casa, { color: '#ffd668', tam: 130 });
      void fx.latir(ficha, 0.25);
    }

    function desfilar(retraso, cuadros, fichas = tablero.querySelectorAll('.da-ficha')) {
      [...fichas].forEach((ficha) => {
        const [x, y] = centro(Number(ficha.parentElement.dataset.casilla));
        void fx.animar(ficha, cuadros(y), { muelle: 'vivo', retraso: retraso(x, y) });
      });
    }

    async function pintar(foto, eventos, { entrada } = {}) {
      if (!foto.view) return;
      const estreno = entrada || eventos.some(({ type }) => type === 'start');
      const mueve = eventos.some(({ type }) => type === 'move');
      if (mueve || estreno) {
        filtro = null;
        jugadas.soltar();
        if (vista) borrarGuia();
      }
      const antes = vista;
      vista = foto.view;
      construir();
      duelo.pintar(foto, eventos);
      if (antes && mueve && !estreno) await animar(eventos);
      asentar();
      pintarTiras();
      if (estreno) {
        api.sonar('barajar');
        desfilar((x, y) => x * 34 + (y % 3) * 50, (y) => [{ opacity: 0, translate: `0px ${y < vista.size / 2 ? -70 : 70}px` }, { opacity: 1, translate: '0px 0px' }]);
      }
      const { last, over } = vista;
      if (mueve && last && last.seat !== api.yo) {
        const numero = (i) => casillas[i].dataset.numero;
        api.anunciar(`${api.nombre(last.seat)}: ${numero(last.path[0])} ${last.captures.length ? '×' : '-'} ${numero(last.path.at(-1))}${last.promotes ? `. ${texto('damas.corona')}` : ''}`);
      }
      if (over && !over.draw && eventos.some(({ type }) => type === 'end')) {
        const gana = vista.white === over.winners[0] ? 'w' : 'b';
        desfilar((x) => x * 45, () => [{ translate: '0px 0px' }, { translate: '0px -46%' }, { translate: '0px 0px' }], [...tablero.querySelectorAll('.da-ficha')].filter((ficha) => ficha.dataset.letra.toLowerCase() === gana));
        await fx.pausa(500);
      }
    }

    return {
      pintar,
      destruir() {
        quitarLupa?.();
        jugadas.quitar();
        pasos.quitar();
        duelo.quitar();
      },
    };
  }

  Mesa.registrar('damas', {
    reglas: T['damas.reglas'],
    opciones: [
      { id: 'variant', tipo: 'eleccion', etiqueta: T['damas.variante'], ayuda: T['damas.variante.ayuda'], valores: ['espanola', 'inglesa', 'internacional'].map((valor) => ({ valor, etiqueta: T[`damas.${valor}`] })), inicial: 'espanola' },
      Duelo.empieza(),
    ],
    motivos: { ...Duelo.motivos, ...Object.fromEntries(['no_pieces', 'blocked', 'no_progress'].map((motivo) => [motivo, T[`damas.motivo.${motivo}`]])) },
    errores: { must_capture: T['damas.obliga.inglesa'], ambiguous_path: T['damas.caminos'] },
    estado(foto, api) {
      if (foto.status !== 'playing' || !api.meToca) return '';
      if (foto.view?.draw?.by === api.yo) return T['ajedrez.duelo.ahora'];
      return foto.view?.legal?.mustCapture ? T['damas.estado.come'] : '';
    },
    montar,
  });
}
