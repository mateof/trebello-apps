{
  const TINTA = '#1d1a2b';
  const BANDOS = [
    { tono: '#fff2d6', luz: '#ffffff', honda: '#b98d4c', raya: '#c99a54', sello: '<circle r="13" fill="none" stroke="#c99a54" stroke-width="6"/>' },
    { tono: '#b3282f', luz: '#f08a80', honda: '#5a0f18', raya: '#ffd9a8', sello: '<path d="M0-15L15 0L0 15L-15 0Z" fill="#ffd9a8"/>' },
  ];
  const BARRA = 1.3;
  const LARGO = 14.35;

  Nucleo.estilo('bg-estilo', `
.bg{position:absolute;inset:0;display:grid;grid-template:minmax(0,1fr) auto/minmax(0,1fr);place-items:center;padding:13px 4px 7px;gap:5px}
.bg-tablero{position:relative;touch-action:none;border-radius:14px;background:repeating-linear-gradient(92deg,rgb(255 220 170/.05) 0 3px,transparent 3px 9px),linear-gradient(150deg,#7b4423,#4b2412);box-shadow:0 0 0 2.5px #1d1a2b,0 0 0 5px #c08a4a,0 0 0 7px #1d1a2b,0 16px 18px 4px rgb(0 0 0/.5)}
.bg-tablero>svg{position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;overflow:clip}
.bg .bg-punto{position:absolute;min-height:0;padding:0;border:0;border-radius:6px;background:none;z-index:1}
.bg .bg-punto:hover{background:none}
.bg-punto.fx-destino,.bg-bandeja.fx-destino{background:radial-gradient(closest-side,rgb(255 214 104/.62),rgb(255 214 104/.2));box-shadow:0 0 0 2px #ffd668,0 0 12px 2px rgb(255 214 104/.6);z-index:7}
.bg .bg-bandeja.fx-destino{z-index:19}
.bg-punto.fx-destino>b,.bg-bandeja.fx-destino>b{position:absolute;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:#1d1a2b;color:#ffd668;font:800 13px/1 var(--display);box-shadow:0 0 0 2px #ffd668;z-index:9;left:var(--bx);top:var(--by);translate:-50% -50%}
.bg-punto.fx-destino[data-come]>b{background:#b3261a;color:#fff}
.bg-punto.fx-encima,.bg-bandeja.fx-encima{background:rgb(255 214 104/.75)}
.bg-ficha{position:absolute;left:var(--x);top:var(--y);width:calc(var(--u)*.96);height:calc(var(--u)*.96);translate:-50% -50%;z-index:3;pointer-events:none;transition:left .22s,top .22s;filter:drop-shadow(0 2px 1px rgb(0 0 0/.55))}
.bg-ficha>svg{display:block;width:100%;height:100%;overflow:visible}
.bg-ficha.bg-salta{transition:none;z-index:20}
.bg-ficha.bg-puede{pointer-events:auto;cursor:grab;z-index:5}
.bg-ficha.bg-puede::before{content:"";position:absolute;inset:-2px;border-radius:50%;border:2.5px solid #ffd668;box-shadow:0 0 0 1.5px #1d1a2b,0 0 10px 3px rgb(255 214 104/.75);z-index:1}
.bg-ficha.fx-elegida{z-index:10}
.bg-ficha.fx-elegida>svg{scale:1.18;translate:0 -9%;transition:scale .16s,translate .16s}
.bg-ficha>em{position:absolute;inset:18%;border-radius:50%;display:grid;place-items:center;background:#1d1a2b;color:#fff;font:800 calc(var(--u)*.42)/1 var(--t-font)}
.bg-ficha.bg-fuera>svg{opacity:0}
.bg-ficha.bg-fuera{width:calc(var(--u)*.24);height:calc(var(--u)*.72);border-radius:3px;background:var(--c);box-shadow:inset 0 0 0 1.5px #1d1a2b;filter:none}
.bg[data-ancho] .bg-ficha.bg-fuera{width:calc(var(--u)*.72);height:calc(var(--u)*.24)}
.bg .bg-bandeja{position:absolute;min-height:0;padding:0;border:0;border-radius:9px;background:rgb(20 8 2/.42);box-shadow:inset 0 2px 5px rgb(0 0 0/.55);z-index:1;font:750 10px/1 var(--t-font);color:#f0d9ae}
.bg-bandeja>span{position:absolute;opacity:.85;inset:0;display:grid;place-items:center}
.bg-bandeja[data-hay]>span{display:none}
.bg-dados{position:absolute;z-index:6;translate:-50% -50%;display:flex;gap:calc(var(--u)*.5);padding:4px 8px;border:0!important;background:none!important;min-height:0!important;border-radius:14px!important}
.bg-dados:disabled{opacity:1!important;cursor:default!important}
.bg-dados [data-gastado]{opacity:.35}
.bg-cubo{position:absolute;z-index:4;width:calc(var(--u)*.92);height:calc(var(--u)*.92);translate:-50% -50%;left:var(--x);top:var(--y);border-radius:22%;display:grid;place-items:center;background:linear-gradient(150deg,#fffdf4,#e4cfa2);color:#7d1b14;box-shadow:0 0 0 2px #1d1a2b,0 4px 0 1.5px #a37c3f,0 8px 8px rgb(0 0 0/.5);font:800 calc(var(--u)*.44)/1 var(--display);transition:left .6s cubic-bezier(.3,1.4,.4,1),top .6s cubic-bezier(.3,1.4,.4,1)}
.bg-panel{position:absolute;inset:auto 8px;top:50%;translate:0 -50%;z-index:30;margin:auto;max-width:360px;display:grid;gap:9px;justify-items:center;padding:16px 16px 14px;border-radius:22px;background:#fff8ea;color:#241a2e;box-shadow:0 0 0 3px #1d1a2b,0 0 0 6px #ffd668,0 22px 38px 6px rgb(0 0 0/.55);text-align:center}
.bg-panel h3{font:800 1.3rem/1.12 var(--display);letter-spacing:-.02em}
.bg-panel p{margin:0;font-weight:600;font-size:.9rem;line-height:1.32;color:#5b4a63;text-wrap:balance}
.bg-panel>.bg-cubo{position:relative;left:auto;top:auto;translate:none;--u:58px}
.bg-metas{width:100%;display:grid;gap:7px}
.bg-metas div{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:3px 8px;align-items:center;font-weight:700;font-size:.92rem;text-align:start}
.bg-metas svg{width:22px;height:22px;display:block}
.bg-metas span{overflow:clip;text-overflow:ellipsis;white-space:nowrap}
.bg-metas i{grid-column:1/-1;height:8px;border-radius:9px;background:#e4d3b0;overflow:clip}
.bg-metas i::before{content:"";display:block;height:100%;width:var(--p);background:linear-gradient(90deg,#d88a4f,#96532c)}
.bg-insignia{position:absolute;left:-13px;bottom:6px;width:21px;height:21px;z-index:3}
.bg-insignia svg{width:100%;height:100%;overflow:visible}
.bg-cuento{margin:0;padding:.42rem .8rem;border-radius:12px;background:rgb(20 8 2/.6);color:#fff8e8;font-weight:650;font-size:.86rem;line-height:1.22;text-align:center;text-wrap:balance}
.bg-mando{position:absolute;z-index:31;left:50%;bottom:10px;translate:-50% 0;display:flex;gap:10px}
.bg-mando:empty{display:none}
.bg:not(:has(.bg-panel)) .bg-mando{bottom:50%;translate:-50% 50%}
.bg[data-ancho] .bg-bandeja>span{writing-mode:vertical-rl;font-size:11px}
@container (max-height:500px){.bg-cuento{display:none}}
@container (min-aspect-ratio:1/1){.bg{padding:9px 11px}}
@media (prefers-reduced-motion:no-preference){
@keyframes bg-late{50%{opacity:.35}}
.bg-ficha.bg-puede:not(.fx-elegida)::before{animation:bg-late 1.2s ease-in-out infinite}
.bg-dados:enabled .fx-dado{animation:bg-mece 1.3s ease-in-out infinite}
@keyframes bg-mece{50%{transform:translateY(-4px) rotate(8deg)}}
}
`);

  const ficha = (asiento) => {
    const { tono, luz, honda, sello, raya } = BANDOS[asiento];
    return `<svg viewBox="-34 -34 68 70" aria-hidden="true"><circle cy="3" r="31" fill="${honda}" stroke="${TINTA}" stroke-width="3.4"/><circle r="31" fill="${tono}" stroke="${TINTA}" stroke-width="3.4"/><circle r="23.5" fill="none" stroke="${raya}" stroke-width="2.6" opacity=".8"/>${sello}<path d="M-21-11A24 24 0 0 1-6-23" fill="none" stroke="${luz}" stroke-width="4" stroke-linecap="round"/></svg>`;
  };

  Duelo.dibujos.backgammon = { BANDOS, ficha };

  Mesa.registrar('backgammon', {
    opciones: [
      { id: 'points', tipo: 'eleccion', etiqueta: T['backgammon.o.puntos'], valores: [1, 3, 5, 7].map((valor) => ({ valor, etiqueta: String(valor) })), inicial: 1, ayuda: T['backgammon.o.puntos.ayuda'] },
      { id: 'cube', tipo: 'interruptor', etiqueta: T['backgammon.o.cubo'], ayuda: T['backgammon.o.cubo.ayuda'], inicial: false },
    ],
    menu: Duelo.menuRendirse,
    motivos: { ...Object.fromEntries(['single', 'gammon', 'backgammon', 'drop', 'points', 'resign'].map((motivo) => [motivo, T[`backgammon.fin.${motivo}`]])), abandon: T['m.motivo.abandono'] },
    errores: Object.fromEntries(['die_not_available', 'must_enter', 'must_use_dice', 'cannot_double', 'illegal_move', 'not_your_piece', 'wrong_phase'].map((codigo) => [codigo, T[`backgammon.error.${codigo}`]])),
    estado(foto, api) {
      const { view } = foto;
      if (!view || view.over) return '';
      if (view.phase === 'summary') return api.texto(view.legal ? 'backgammon.e.recuento' : 'backgammon.e.esperando');
      if (!view.legal) return '';
      if (view.legal.roll) return api.texto(view.legal.double ? 'backgammon.e.tirao' : 'backgammon.e.tira');
      if (view.legal.take) return api.texto('backgammon.e.oferta');
      if (api.yo !== null && view.bar[api.yo]) return api.texto('backgammon.e.barra');
      const [a, b] = view.dice;
      return view.dice.length > 2 || (view.dice.length === 2 && a === b) ? api.texto('backgammon.e.dobles', { n: view.dice.length, d: a }) : api.texto('backgammon.e.mueve', { n: view.dice.length > 1 ? `${a} ${T['backgammon.y']} ${b}` : a });
    },
    montar(raiz, api) {
      const { el, fx, texto } = api;
      const yo = api.yo ?? 0;
      const tablero = el('div', { class: 'bg-tablero', role: 'group' });
      const fondo = el('div', { style: { display: 'contents' } });
      const dados = el('button', { type: 'button', class: 'bg-dados', onclick: () => actuar({ type: 'roll' }) });
      const cubo = el('div', { class: 'bg-cubo', hidden: true });
      const cuento = el('p', { class: 'bg-cuento' });
      const mando = el('div', { class: 'bg-mando' });
      const caja = el('div', { class: 'bg' }, tablero, cuento, mando);
      const bandejas = [0, 1].map((asiento) => el('button', { type: 'button', class: 'bg-bandeja', data: { casilla: `off${asiento}` } }, el('span', {})));
      const puntos = new Map(Array.from({ length: 24 }, (_nada, i) => [i + 1, el('button', { type: 'button', class: 'bg-punto', data: { casilla: i + 1 } })]));
      const cubos = [fx.dado({ tam: 26, valor: 6 }), fx.dado({ tam: 26, valor: 5 })];
      dados.append(...cubos.map(({ nodo }) => nodo));
      tablero.append(fondo, ...puntos.values(), ...bandejas, dados, cubo);
      raiz.append(caja);
      const fichas = [0, 1].map((asiento) => Array.from({ length: 15 }, () => {
        const nodo = el('span', { class: 'bg-ficha', 'aria-hidden': 'true', style: { '--c': BANDOS[asiento].tono } }, api.dibujo(ficha(asiento)));
        tablero.append(nodo);
        return { nodo, asiento, sitio: null };
      }));
      let vista = null;
      let medida = { u: 26, ancho: false, w: 300, h: 380 };
      let elegida = null;
      let ocupado = false;
      let enviando = false;
      let ordenes = [];
      let panel = null;

      const mio = (punto) => (yo === 0 ? punto : 25 - punto);
      const jugadas = () => (api.meToca && !ocupado ? (vista?.legal?.moves ?? []) : []);
      const enSitio = (asiento, sitio) => fichas[asiento].filter((pieza) => pieza.sitio === String(sitio));

      function mandar(lista, { soloAbajo = false } = {}) {
        ordenes = [lista, { soloAbajo }];
        const bajo = window.innerHeight <= 480 && window.innerWidth >= 560;
        api.acciones(bajo ? [] : lista);
        mando.replaceChildren(...(bajo && !soloAbajo ? lista.map((orden) => el('button', { type: 'button', class: `mz-boton ${orden.primaria ? 'mz-oro' : ''} ${orden.peligro ? 'mz-peligro' : ''}`, onclick: orden.alPulsar }, orden.etiqueta)) : []));
      }

      function medir() {
        const ancho = raiz.clientWidth > raiz.clientHeight;
        const tieneCuento = raiz.clientHeight > 500;
        const libreW = raiz.clientWidth - (ancho ? 26 : 22);
        const libreH = raiz.clientHeight - (tieneCuento ? 74 : ancho ? 24 : 27);
        const [largo, grueso] = ancho ? [libreW, libreH] : [libreH, libreW];
        const u = Math.min(largo / LARGO, grueso / 10.5);
        const traves = Math.min(grueso, u * 12.6);
        medida = { u, ancho, largo: u * LARGO, traves };
        const [w, h] = ancho ? [medida.largo, traves] : [traves, medida.largo];
        Object.assign(tablero.style, { width: `${w.toFixed(1)}px`, height: `${h.toFixed(1)}px` });
        caja.toggleAttribute('data-ancho', ancho);
        caja.style.setProperty('--u', `${u.toFixed(2)}px`);
        for (const { nodo } of cubos) nodo.style.setProperty('--d', `${(u * 0.9).toFixed(1)}px`);
      }

      const alPunto = (largo, hondo, lado) => {
        const { ancho, largo: total, traves } = medida;
        const fuera = total - largo;
        const canto = lado === 'mio' ? traves - hondo : hondo;
        return ancho ? { x: fuera, y: canto } : { x: canto, y: fuera };
      };

      function eje(punto) {
        const n = mio(punto);
        const orden = n <= 12 ? n : 25 - n;
        return { lado: n <= 12 ? 'mio' : 'suyo', largo: 1.02 + (orden - 0.5) + (orden > 6 ? BARRA : 0) };
      }

      function lugar({ asiento, sitio }, orden, total) {
        const { u, traves } = medida;
        const propio = asiento === yo;
        if (sitio === 'bar') return alPunto((1.02 + 6 + BARRA / 2) * u, u * (0.62 + orden * Math.min(0.95, 2.2 / Math.max(1, total - 1))), propio ? 'mio' : 'suyo');
        if (sitio === 'off') return alPunto(0.53 * u, traves * 0.03 + u * 0.28 + orden * ((traves * 0.44 - u * 0.5) / 15), propio ? 'mio' : 'suyo');
        const { lado, largo } = eje(Number(sitio));
        const hondura = Math.min(5, traves / 2 / u - 0.25);
        const paso = total > 1 ? Math.min(1, (hondura - 1) / (total - 1)) : 1;
        return alPunto(largo * u, u * (0.56 + orden * paso), lado);
      }

      function rectangulo(largo0, largo1, hondo0, hondo1, lado) {
        const [a, b] = [alPunto(largo0, hondo0, lado), alPunto(largo1, hondo1, lado)];
        return { left: `${Math.min(a.x, b.x)}px`, top: `${Math.min(a.y, b.y)}px`, width: `${Math.abs(a.x - b.x)}px`, height: `${Math.abs(a.y - b.y)}px` };
      }

      function pintarFondo() {
        const { u, traves, largo, ancho } = medida;
        const p = ({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`;
        const partes = [];
        const cuadro = (l0, l1, tono) => {
          const r = rectangulo(l0 * u, l1 * u, 0, traves, 'mio');
          partes.push(`<rect x="${parseFloat(r.left)}" y="${parseFloat(r.top)}" width="${parseFloat(r.width)}" height="${parseFloat(r.height)}" rx="5" fill="${tono}" stroke="${TINTA}" stroke-width="1.6"/>`);
        };
        cuadro(1.02, 7.02, '#2d5a48');
        cuadro(7.02 + BARRA, 13.02 + BARRA, '#2d5a48');
        const casa = rectangulo(1.02 * u, 7.02 * u, 0, traves / 2, 'mio');
        partes.push(`<rect x="${parseFloat(casa.left)}" y="${parseFloat(casa.top)}" width="${parseFloat(casa.width)}" height="${parseFloat(casa.height)}" fill="#ffd668" opacity=".13"/>`);
        for (let n = 1; n <= 24; n += 1) {
          const { lado, largo: l } = eje(n);
          const claro = mio(n) % 2 === 0;
          const punta = Math.min(traves / 2 - (ancho ? u * 0.12 : u * 0.62), u * 5.1);
          partes.push(`<path d="M${p(alPunto((l - 0.47) * u, 0, lado))}L${p(alPunto((l + 0.47) * u, 0, lado))}L${p(alPunto(l * u, punta, lado))}Z" fill="${claro ? '#e8c787' : '#8f3423'}" stroke="${TINTA}" stroke-width="1.3" stroke-linejoin="round"/>`);
          const cifra = alPunto(l * u, punta + u * 0.24, lado);
          if (traves / 2 - punta > u * 0.5) partes.push(`<text x="${cifra.x}" y="${cifra.y + 2.8}" text-anchor="middle" font-size="${Math.max(7.5, u * 0.27)}" font-weight="750" fill="#f3e2bf" opacity=".75">${mio(n)}</text>`);
        }
        const [w, h] = ancho ? [largo, traves] : [traves, largo];
        fondo.replaceChildren(api.dibujo(`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" font-family="Avenir Next,Avenir,Trebuchet MS,sans-serif">${partes.join('')}</svg>`));
        for (const [n, nodo] of puntos) {
          const { lado, largo: l } = eje(n);
          Object.assign(nodo.style, rectangulo((l - 0.5) * u, (l + 0.5) * u, 0, traves / 2 - u * 0.1, lado));
        }
        bandejas.forEach((nodo, asiento) => Object.assign(nodo.style, rectangulo(0.1 * u, 0.93 * u, traves * 0.02, traves * 0.48, asiento === yo ? 'mio' : 'suyo')));
        const centro = alPunto((1.02 + 6 + BARRA / 2) * u, traves / 2, 'mio');
        Object.assign(dados.style, { left: `${centro.x}px`, top: `${centro.y}px` });
      }

      function colocar() {
        for (const lista of fichas) {
          const grupos = new Map();
          for (const pieza of lista) grupos.set(pieza.sitio, [...(grupos.get(pieza.sitio) ?? []), pieza]);
          for (const [sitio, grupo] of grupos) grupo.forEach((pieza, orden) => {
            const { x, y } = lugar(pieza, orden, grupo.length);
            const { nodo } = pieza;
            nodo.style.setProperty('--x', `${x.toFixed(1)}px`);
            nodo.style.setProperty('--y', `${y.toFixed(1)}px`);
            nodo.style.zIndex = nodo.classList.contains('bg-salta') ? '' : String(3 + orden);
            nodo.classList.toggle('bg-fuera', sitio === 'off');
            const tope = orden === grupo.length - 1 && grupo.length > (sitio === 'bar' ? 3 : 5) && sitio !== 'off';
            nodo.querySelector('em')?.remove();
            if (tope) nodo.append(el('em', {}, String(grupo.length)));
          });
        }
        bandejas.forEach((nodo, asiento) => {
          const cuantas = enSitio(asiento, 'off').length;
          nodo.toggleAttribute('data-hay', cuantas > 0);
          nodo.firstChild.textContent = texto('backgammon.pasos', { n: vista.pips[asiento] });
          nodo.setAttribute('aria-label', texto('backgammon.a.fuera', { nombre: api.nombre(asiento), n: cuantas }));
        });
      }

      function repartir() {
        [0, 1].forEach((asiento) => {
          const quieren = new Map();
          vista.board.forEach((n, i) => {
            if (asiento === 0 ? n > 0 : n < 0) quieren.set(String(i + 1), Math.abs(n));
          });
          quieren.set('bar', vista.bar[asiento]);
          quieren.set('off', vista.off[asiento]);
          const sobran = [];
          for (const pieza of fichas[asiento]) {
            const faltan = quieren.get(pieza.sitio) ?? 0;
            if (faltan > 0) quieren.set(pieza.sitio, faltan - 1);
            else sobran.push(pieza);
          }
          for (const [sitio, faltan] of quieren) for (let i = 0; i < faltan; i += 1) if (sobran.length) sobran.pop().sitio = sitio;
        });
      }

      async function mover(asiento, desde, hasta, { golpe = false } = {}) {
        const pieza = enSitio(asiento, desde).at(-1);
        if (!pieza) return null;
        const { nodo } = pieza;
        nodo.style.translate = '';
        nodo.classList.remove('fx-cogida');
        const antes = { x: parseFloat(nodo.style.getPropertyValue('--x')), y: parseFloat(nodo.style.getPropertyValue('--y')) };
        nodo.classList.add('bg-salta');
        const lista = fichas[asiento];
        lista.splice(lista.indexOf(pieza), 1);
        lista.push(pieza);
        pieza.sitio = String(hasta);
        colocar();
        const fin = { x: parseFloat(nodo.style.getPropertyValue('--x')), y: parseFloat(nodo.style.getPropertyValue('--y')) };
        const [dx, dy] = [antes.x - fin.x, antes.y - fin.y];
        const alto = Math.min(54, 14 + Math.hypot(dx, dy) * 0.16) * (golpe ? 1.5 : 1);
        const cuadros = Array.from({ length: 13 }, (_nada, i) => {
          const t = i / 12;
          const p = golpe ? t * t * (3 - 2 * t) : 1 - (1 - t) ** 2.4;
          const bomba = Math.sin(Math.PI * p);
          return { translate: `calc(-50% + ${dx * (1 - p)}px) calc(-50% + ${dy * (1 - p) - alto * bomba}px)`, scale: String(1 + bomba * 0.34), rotate: hasta === 'bar' ? `${360 * p}deg` : '0deg', offset: t };
        });
        await fx.animar(nodo, cuadros, { ms: hasta === 'bar' ? 520 : 360, curva: 'linear' });
        nodo.classList.remove('bg-salta');
        colocar();
        return nodo;
      }

      function limpiar() {
        elegida = null;
        for (const nodo of [...puntos.values(), ...bandejas]) {
          nodo.classList.remove('fx-destino', 'fx-encima');
          nodo.removeAttribute('data-come');
          nodo.querySelector('b')?.remove();
        }
        for (const nodo of tablero.querySelectorAll('.bg-puede,.fx-elegida')) nodo.classList.remove('bg-puede', 'fx-elegida');
      }

      const destinoDe = (hasta) => (hasta === 'off' ? bandejas[yo] : puntos.get(hasta));

      function propias(desde) {
        const porDestino = new Map();
        for (const jugada of jugadas().filter(({ from }) => String(from) === String(desde))) {
          const otra = porDestino.get(jugada.to);
          if (!otra || jugada.die < otra.die) porDestino.set(jugada.to, jugada);
        }
        return [...porDestino.values()];
      }

      function elegir(desde, callado) {
        limpiar();
        const lista = propias(desde);
        marcarPosibles();
        if (!lista.length) return;
        elegida = String(desde);
        if (!callado) api.sonar('coger');
        enSitio(yo, desde).at(-1)?.nodo.classList.add('fx-elegida');
        for (const { to, die, hit } of lista) {
          const nodo = destinoDe(to);
          nodo.classList.add('fx-destino');
          nodo.toggleAttribute('data-come', hit);
          const { u, traves } = medida;
          const { lado } = to === 'off' ? { lado: 'mio' } : eje(to);
          const hondo = to === 'off' ? traves * 0.24 : Math.min(traves / 2 - u * 0.6, u * (0.56 + Math.min(4.1, enSitio(yo, to).length)));
          const largo = to === 'off' ? 0.53 * u : eje(to).largo * u;
          const centro = alPunto(largo, hondo, lado);
          nodo.append(el('b', { style: { '--bx': `${centro.x - parseFloat(nodo.style.left)}px`, '--by': `${centro.y - parseFloat(nodo.style.top)}px` } }, String(die)));
        }
        mandar(lista.map((jugada) => ({ id: `d${jugada.die}`, etiqueta: jugada.to === 'off' ? texto('backgammon.b.sacar') : texto(lista.length > 1 ? 'backgammon.b.con' : 'backgammon.b.mover', { n: jugada.die }), primaria: true, alPulsar: () => jugar(jugada) })), { soloAbajo: true });
      }

      function marcarPosibles() {
        for (const desde of new Set(jugadas().map(({ from }) => String(from)))) {
          const nodo = enSitio(yo, desde).at(-1)?.nodo;
          nodo?.classList.add('bg-puede');
          if (nodo) nodo.dataset.desde = desde;
        }
      }

      async function jugar(jugada) {
        if (!jugada) return false;
        return actuar({ type: 'move', from: jugada.from, die: jugada.die });
      }

      async function actuar(accion) {
        if (enviando || ocupado || !api.meToca) return false;
        if (accion.type === 'roll' && !vista.legal?.roll) return false;
        enviando = true;
        dados.disabled = true;
        const vale = await api.actuar(accion);
        enviando = false;
        if (!ocupado) pintarTurno();
        return vale;
      }

      function pintarDados() {
        const { roll, dice, phase } = vista;
        const doble = roll?.dice[0] === roll?.dice[1];
        const quedan = [...dice];
        cubos.forEach(({ nodo }, i) => {
          let vivo = true;
          if (phase === 'move' && roll) {
            if (doble) vivo = dice.length > i * 2;
            else {
              const donde = quedan.indexOf(roll.dice[i]);
              vivo = donde >= 0;
              if (vivo) quedan.splice(donde, 1);
            }
          }
          nodo.toggleAttribute('data-gastado', !vivo);
        });
      }

      function pintarCubo() {
        const { cube } = vista;
        cubo.hidden = !cube || cube.crawford;
        if (!cube) return;
        cubo.textContent = String(cube.value);
        const { u, traves } = medida;
        const largo = cube.owner === null ? 1.02 + 9 + BARRA : cube.owner === yo ? 1.8 : 1.02 + 11.4 + BARRA;
        const { x, y } = alPunto(largo * u, traves / 2, 'mio');
        cubo.style.setProperty('--x', `${x}px`);
        cubo.style.setProperty('--y', `${y}px`);
        cubo.title = texto(cube.owner === null ? 'backgammon.a.cubo' : 'backgammon.a.cubo.de', { n: cube.value, nombre: cube.owner === null ? '' : api.nombre(cube.owner) });
      }

      function quitarPanel() {
        panel?.remove();
        panel = null;
      }

      function pintarPanel(animado) {
        quitarPanel();
        const { summary, phase, cube } = vista;
        if (phase === 'double' && cube) {
          const responde = vista.turn[0];
          const datos = { nombre: api.nombre(1 - responde), otro: api.nombre(responde), n: cube.value * 2, v: cube.value };
          panel = el('section', { class: 'bg-panel' }, el('div', { class: 'bg-cubo' }, String(cube.value * 2)), el('h3', {}, texto(responde === api.yo ? 'backgammon.c.titulo' : 'backgammon.c.espera', datos)), el('p', {}, texto(responde === api.yo ? 'backgammon.c.detalle' : 'backgammon.c.detalle.otro', datos)));
        } else if (phase === 'summary' && summary) {
          const [gana] = summary.winners;
          panel = el(
            'section',
            { class: 'bg-panel' },
            el('h3', {}, texto(gana === api.yo ? 'backgammon.r.ganas' : 'backgammon.r.gana', { nombre: api.nombre(gana) })),
            el('p', {}, texto(`backgammon.r.${summary.reason}`)),
            el('p', {}, `${Nucleo.cuantos('backgammon.r.puntos', summary.gained)}${summary.cube > 1 ? ` ${texto('backgammon.r.cubo', { n: summary.cube })}` : ''}`),
            vista.points > 1 ? el('div', { class: 'bg-metas' }, [yo, 1 - yo].map((i) => el('div', {}, api.dibujo(ficha(i)), el('span', {}, api.nombre(i)), el('b', {}, `${summary.score[i]} / ${vista.points}`), el('i', { style: { '--p': `${Math.min(100, (summary.score[i] / vista.points) * 100)}%` } })))) : null,
          );
        }
        if (!panel) return;
        caja.append(panel);
        if (animado) void fx.animar(panel, [{ opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1 }], { muelle: 'vivo' });
      }

      function describir() {
        const nombrar = (n, i) => {
          const punto = mio(i + 1);
          const suyo = n === 0 ? null : n > 0 ? 0 : 1;
          return suyo === null ? texto('backgammon.a.vacio', { p: punto }) : texto('backgammon.a.punto', { p: punto, n: Math.abs(n), nombre: api.nombre(suyo) });
        };
        vista.board.forEach((n, i) => puntos.get(i + 1).setAttribute('aria-label', nombrar(n, i)));
        tablero.setAttribute('aria-label', texto('backgammon.a.tablero', { a: vista.pips[yo], b: vista.pips[1 - yo] }));
      }

      function narrar() {
        const { roll, phase, turn } = vista;
        const quien = turn[0] ?? 0;
        if (phase === 'roll') return texto(quien === api.yo ? 'backgammon.n.tira.tu' : 'backgammon.n.tira', { nombre: api.nombre(quien) });
        if (phase === 'move' && roll) return texto(roll.seat === api.yo ? 'backgammon.n.saco.tu' : 'backgammon.n.saco', { nombre: api.nombre(roll.seat), n: roll.dice.join(` ${texto('backgammon.y')} `) });
        return '';
      }

      function pintarTurno() {
        limpiar();
        const { legal } = vista;
        const puede = api.meToca && !ocupado && Boolean(legal);
        dados.disabled = !(puede && legal.roll);
        dados.setAttribute('aria-label', dados.disabled ? texto('backgammon.a.dados', { n: vista.roll?.dice.join(', ') ?? '' }) : texto('backgammon.b.tirar'));
        cuento.textContent = narrar();
        cuento.style.visibility = cuento.textContent ? '' : 'hidden';
        if (!puede) return mandar([]);
        if (legal.roll) return mandar([legal.double ? { id: 'doblar', etiqueta: texto('backgammon.b.doblar'), alPulsar: () => doblar() } : null, { id: 'tirar', etiqueta: texto('backgammon.b.tirar'), primaria: true, alPulsar: () => actuar({ type: 'roll' }) }].filter(Boolean));
        if (legal.take) return mandar([{ id: 'dejar', etiqueta: texto('backgammon.b.dejar'), peligro: true, alPulsar: () => actuar({ type: 'drop' }) }, { id: 'aceptar', etiqueta: texto('backgammon.b.aceptar'), primaria: true, alPulsar: () => actuar({ type: 'take' }) }]);
        if (legal.continue) return mandar([{ id: 'seguir', etiqueta: texto('backgammon.b.seguir'), primaria: true, alPulsar: () => actuar({ type: 'continue' }) }]);
        mandar([]);
        marcarPosibles();
        const salidas = [...new Set(jugadas().map(({ from }) => String(from)))];
        if (salidas.length === 1) elegir(salidas[0], true);
        return undefined;
      }

      async function doblar() {
        if (await api.confirmar({ titulo: texto('backgammon.c.seguro', { n: vista.cube.value * 2 }), detalle: texto('backgammon.c.seguro.detalle'), aceptar: texto('backgammon.b.doblar') })) await actuar({ type: 'double' });
      }

      function alTocar(evento) {
        const lista = jugadas();
        if (!lista.length || evento.target.closest('.bg-dados,.bg-panel,.bg-mando')) return;
        const { u, ancho, traves, largo } = medida;
        const caja_ = tablero.getBoundingClientRect();
        const casilla = evento.target.closest('[data-casilla]')?.dataset.casilla;
        const x = evento.clientX - caja_.left;
        const y = evento.clientY - caja_.top;
        const [a, b] = ancho ? [largo - x, y] : [largo - y, x];
        const lado = b > traves / 2 ? 'mio' : 'suyo';
        const lejos = (sitio) => {
          if (!evento.detail) return String(sitio) === casilla || (sitio === 'off' && casilla === `off${yo}`) ? 0 : Infinity;
          if (sitio === 'bar') return Math.abs(a / u - (7.02 + BARRA / 2)) < BARRA * 0.9 ? Math.abs(a / u - (7.02 + BARRA / 2)) * 0.6 : Infinity;
          if (sitio === 'off') return lado === 'mio' && a < u * 1.25 ? Math.abs(a / u - 0.53) : Infinity;
          const { lado: suyo, largo: centro } = eje(sitio);
          return suyo === lado ? Math.abs(a / u - centro) : Infinity;
        };
        const mejor = (sitios) => sitios.map((sitio) => ({ sitio, d: lejos(sitio) })).filter(({ d }) => d < Math.max(0.55, 23 / u)).sort((p, q) => p.d - q.d)[0];
        const destino = elegida !== null ? mejor(propias(elegida).map(({ to }) => to)) : null;
        const origen = mejor([...new Set(lista.map(({ from }) => from))]);
        if (destino && (!origen || destino.d <= origen.d + 0.15)) {
          void jugar(propias(elegida).find(({ to }) => to === destino.sitio));
          return;
        }
        if (!origen) {
          if (elegida !== null) {
            limpiar();
            marcarPosibles();
            mandar([]);
          }
          return;
        }
        const unicas = propias(origen.sitio);
        if (String(origen.sitio) === elegida && unicas.length === 1) void jugar(unicas[0]);
        else elegir(origen.sitio);
      }
      tablero.addEventListener('click', alTocar);

      const quitarArrastre = api.arrastrar(tablero, {
        selector: '.bg-puede',
        puede: () => !enviando && jugadas().length > 0,
        elevar: 38,
        destinos: (nodo) => {
          elegir(nodo.dataset.desde);
          return [...tablero.querySelectorAll('.fx-destino')];
        },
        alSoltar: (nodo, destino) => {
          const sitio = destino.dataset.casilla.startsWith('off') ? 'off' : Number(destino.dataset.casilla);
          return jugar(propias(nodo.dataset.desde).find(({ to }) => to === sitio));
        },
      });
      const pasos = api.flechas(tablero, '.bg-punto,.bg-bandeja');

      async function animarEvento(evento) {
        const { type, seat } = evento;
        if (type === 'deal') {
          quitarPanel();
          repartir();
          colocar();
          await desplegar();
        } else if (type === 'roll') {
          for (const { nodo } of cubos) nodo.removeAttribute('data-gastado');
          const orden = evento.opening && yo === 1 ? [1, 0] : [0, 1];
          await Promise.all(cubos.map((cubo, i) => cubo.tirar(evento.dice[orden[i]], { retraso: i * 80 })));
          api.anunciar(texto(seat === api.yo ? 'backgammon.n.saco.tu' : 'backgammon.n.saco', { nombre: api.nombre(seat), n: evento.dice.join(` ${texto('backgammon.y')} `) }));
          if (evento.opening) await api.cinta(texto(seat === api.yo ? 'backgammon.g.empiezas' : 'backgammon.g.empieza', { nombre: api.nombre(seat) }), { ms: 500 });
          else if (evento.dice[0] === evento.dice[1]) {
            fx.particulas('chispas', dados, { cuantas: 22 });
            await api.cinta(texto('backgammon.g.dobles'), { ms: 320 });
          }
        } else if (type === 'move' || type === 'enter') {
          const golpe = evento.golpe;
          const nodo = await mover(seat, evento.from, evento.dest, { golpe });
          api.sonar(evento.dest === 'off' ? 'moneda' : 'ficha');
          if (nodo && !golpe) fx.particulas(evento.dest === 'off' ? 'chispas' : 'polvo', nodo, { cuantas: evento.dest === 'off' ? 14 : 7, fuerza: 0.6 });
          const decir = (sitio) => (sitio === 'bar' ? texto('backgammon.l.barra') : sitio === 'off' ? texto('backgammon.l.fuera') : String(mio(sitio)));
          api.anunciar(texto('backgammon.n.movio', { nombre: api.nombre(seat), a: decir(evento.from), b: decir(evento.dest) }));
        } else if (type === 'capture') {
          const donde = enSitio(seat, evento.at).at(-1)?.nodo ?? tablero;
          api.sonar('comer');
          api.vibrar([20, 30, 40]);
          fx.particulas('chispas', donde, { cuantas: 40 });
          void fx.onda(donde, { color: '#ffd668', tam: 110 });
          void fx.sacudir(tablero, 7);
          void api.cinta(texto('backgammon.g.barra'), { ms: 350 });
          await mover(evento.owner, evento.at, 'bar');
          api.sonar('ficha');
        } else if (type === 'pass') {
          api.globo(seat, texto('backgammon.g.pasa'), 1700);
          api.anunciar(texto(seat === api.yo ? 'backgammon.n.pasa.tu' : 'backgammon.n.pasa', { nombre: api.nombre(seat) }));
          await fx.pausa(650);
        } else if (type === 'cube-offered') {
          api.sonar('dado');
          pintarPanel(true);
          await fx.pausa(300);
        } else if (type === 'cube-taken') {
          quitarPanel();
          api.sonar('listo');
          pintarCubo();
          void fx.onda(cubo, { color: '#ffd668', tam: 120 });
          await api.cinta(texto('backgammon.g.acepta', { n: evento.value }), { ms: 450 });
        } else if (type === 'cube-dropped') {
          quitarPanel();
          api.globo(seat, texto('backgammon.g.deja'), 1600);
          await fx.pausa(400);
        } else if (type === 'round') {
          const [gana] = evento.winners;
          fx.particulas('confeti', bandejas[gana], { cuantas: 80 });
          api.sonar('listo');
          if (evento.reason === 'gammon' || evento.reason === 'backgammon') {
            void fx.sacudir(tablero, 9);
            await api.cinta(texto(`backgammon.g.${evento.reason}`), { ms: 800 });
          }
          pintarPanel(true);
          await fx.pausa(vista.over ? 1700 : 500);
        }
      }

      async function desplegar() {
        api.sonar('barajar');
        await Promise.all(fichas.flat().map(({ nodo }, i) => fx.animar(nodo, [{ opacity: 0, translate: '-50% -420%', scale: 1.7 }, { opacity: 1, translate: '-50% -50%', scale: 1 }], { muelle: 'vivo', retraso: i * 22 })));
      }

      function marcadores() {
        [0, 1].forEach((i) => api.marcas(i, { texto: vista.points > 1 ? `${vista.score[i]} / ${vista.points}` : '' }));
      }

      function asentar() {
        repartir();
        colocar();
        pintarDados();
        pintarCubo();
        describir();
        if (vista.phase === 'summary' || vista.phase === 'double') {
          if (!panel) pintarPanel(false);
        } else quitarPanel();
        pintarTurno();
        pasos.repasar();
      }

      async function pintar(foto, eventos, { entrada } = {}) {
        if (!foto.view) return;
        const primera = !vista;
        vista = foto.view;
        ocupado = true;
        limpiar();
        mandar([]);
        dados.disabled = true;
        marcadores();
        if (primera) {
          [0, 1].forEach((i) => {
            api.avatar(i)?.closest('.mz-asiento')?.style.setProperty('--a', i ? '#b3282f' : '#c08a3c');
            api.avatar(i)?.append(el('span', { class: 'bg-insignia' }, api.dibujo(ficha(i))));
          });
          medir();
          pintarFondo();
          repartir();
          colocar();
          pintarCubo();
          vista.roll?.dice.forEach((valor, i) => cubos[i].fijar(valor));
        }
        if (entrada && !eventos.some(({ type }) => type === 'deal')) await desplegar();
        try {
          for (const [i, evento] of eventos.entries()) await animarEvento({ ...evento, golpe: eventos[i + 1]?.type === 'capture' });
        } catch (error) {
          console.error(error);
        }
        if (vista !== foto.view) return;
        ocupado = false;
        vista.roll?.dice.forEach((valor, i) => cubos[i].fijar(valor));
        asentar();
      }

      const mirar = new ResizeObserver(() => {
        if (!vista) return;
        medir();
        pintarFondo();
        colocar();
        pintarCubo();
        if (!ocupado) pintarTurno();
      });
      mirar.observe(raiz);

      return {
        pintar,
        redimensionar: () => mandar(...(ordenes.length ? ordenes : [[]])),
        destruir() {
          mirar.disconnect();
          tablero.removeEventListener('click', alTocar);
          quitarArrastre();
          pasos.quitar();
        },
      };
    },
  });
}
