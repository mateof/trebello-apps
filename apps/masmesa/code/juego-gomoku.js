{
  const ESTRELLAS = { 13: [3, 6, 9], 15: [3, 7, 11], 19: [3, 9, 15] };
  const bola = (blanca, medio = false) => {
    const [luz, base, honda, borde] = blanca ? ['#fff', '#f4efe4', '#b9ae9a', '#6b604f'] : ['#8b90a6', '#2b2d3a', '#07080d', '#000'];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="g" cx=".34" cy=".27" r=".82"><stop offset="0" stop-color="${luz}"/><stop offset=".38" stop-color="${base}"/><stop offset="1" stop-color="${honda}"/></radialGradient></defs><circle cx="50" cy="50" r="46" fill="url(#g)" stroke="${borde}" stroke-width="3"/>${medio ? '<path d="M50 4A46 46 0 0 1 50 96Z" fill="#f4efe4"/><circle cx="50" cy="50" r="46" fill="none" stroke="#6b604f" stroke-width="3"/>' : ''}<ellipse cx="35" cy="27" rx="15" ry="9" fill="#fff" opacity="${blanca ? 0.95 : 0.42}" transform="rotate(-32 35 27)"/></svg>`;
  };

  function madera(lado) {
    const lineas = Array.from({ length: lado }, (_nada, i) => `M${i + 0.5} .5V${lado - 0.5}M.5 ${i + 0.5}H${lado - 0.5}`).join('');
    const puntos = ESTRELLAS[lado].flatMap((x) => ESTRELLAS[lado].map((y) => `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".13"/>`)).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}"><path d="${lineas}" stroke="#4a2a0c" stroke-width=".055" opacity=".85" fill="none"/><path d="M.5 .5H${lado - 0.5}V${lado - 0.5}H.5Z" stroke="#4a2a0c" stroke-width=".11" fill="none"/><g fill="#4a2a0c">${puntos}</g></svg>`;
  }

  Nucleo.estilo('gk-estilo', `
.gk-marco{position:relative;padding:5px;border-radius:14px;background:linear-gradient(135deg,#f5cf8a,#c58a43);box-shadow:inset 0 1.5px 0 rgb(255 245 215/.8),0 7px 0 -1px #7b4a1c,0 14px 18px -4px rgb(0 0 0/.65)}
.gk-tabla{position:relative;display:grid;grid-template:repeat(var(--n),minmax(0,1fr))/repeat(var(--n),minmax(0,1fr));aspect-ratio:1;border-radius:8px;background:repeating-linear-gradient(94deg,rgb(140 80 20/.13) 0 2px,transparent 2px 9px,rgb(255 236 190/.22) 9px 11px,transparent 11px 19px),linear-gradient(160deg,#f3c97e,#dfa557);user-select:none;-webkit-user-select:none}
.gk-lineas{position:absolute;inset:0;pointer-events:none}
.gk-lineas svg{display:block;width:100%;height:100%}
.gk-tabla .cs-casilla:focus-visible{outline:3px solid #0f5fd0;outline-offset:-1px;border-radius:50%;z-index:5}
.gk-tabla .fx-encima::before{content:"";position:absolute;inset:-4px;border-radius:50%;background:rgb(255 255 255/.55);box-shadow:0 0 0 2px #0f5fd0}
.gk-piedra{position:absolute;inset:3%;background:center/contain no-repeat;filter:drop-shadow(1.5px 2.5px 1.5px rgb(50 20 0/.6));pointer-events:none;z-index:2}
.gk-b{background-image:${Duelo.imagen(bola(false))}}
.gk-w{background-image:${Duelo.imagen(bola(true))}}
.gk-nadie{background-image:${Duelo.imagen(bola(false, true))}}
.gk-ultima::after{content:"";position:absolute;inset:31%;border-radius:50%;background:#ff4b35;box-shadow:0 0 0 1.5px #fff}
.gk-sombra{opacity:.72;outline:2px dashed #0f5fd0;outline-offset:1px;border-radius:50%}
.gk-raya{position:absolute;inset:0;width:100%;height:100%;overflow:visible;z-index:6;pointer-events:none}
.gk-raya line{stroke-linecap:round}
.gk-fin .gk-piedra:not(.gk-gana){filter:brightness(.85) saturate(.7);opacity:.75}
.gk-pregunta{z-index:53;grid-area:fila;position:absolute;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;padding:9px 8px 8px;border-radius:20px;background:rgb(24 15 28/.95);box-shadow:0 0 0 2px #ffd668,0 -8px 24px -6px rgb(0 0 0/.6);text-align:center}
.gk-pregunta p,.gk-pregunta [data-toma=more]{grid-column:1/-1}
.gk-pregunta p{margin:0;font-weight:700;font-size:.95rem;line-height:1.25;text-wrap:balance}
.du .gk-pregunta .du-boton{justify-content:flex-start;height:auto;min-height:46px;padding:4px 10px;text-align:start;font-size:.92rem}
.gk-pregunta .cs-ficha{width:29px;height:29px}
@container (min-aspect-ratio:11/10){.gk-pregunta{grid-template-columns:minmax(0,1fr)}.du .gk-pregunta .du-boton{padding:3px 6px;font-size:.84rem}.gk-pregunta .cs-ficha{width:24px;height:24px}}
`);

  function portada() {
    const lineas = [0, 1, 2, 3, 4, 5].map((i) => `M${48 + i * 41} 62V${62 + 246}M${28} ${82 + i * 41}H272`).join('');
    const piedra = (x, y, blanca, r = 19) => `<g transform="translate(${48 + x * 41} ${82 + y * 41})"><circle cx="3" cy="5" r="${r}" fill="rgb(40 16 0/.45)"/><circle r="${r}" fill="${blanca ? '#fff8ea' : '#262835'}" stroke="#1d1a2b" stroke-width="4"/><path d="M${-r * 0.55} ${-r * 0.15}Q${-r * 0.4} ${-r * 0.6} ${r * 0.1} ${-r * 0.62}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="${blanca ? 1 : 0.55}"/></g>`;
    return `<rect x="28" y="62" width="258" height="258" rx="22" fill="rgb(0 0 0/.3)"/><rect x="18" y="50" width="264" height="262" rx="22" fill="#efbf70" stroke="#1d1a2b" stroke-width="6"/><path d="${lineas}" stroke="#7a4715" stroke-width="3" stroke-linecap="round"/><path d="M48 287L212 123" stroke="#ff5b3e" stroke-width="13" stroke-linecap="round"/><path d="M48 287L212 123" stroke="#ffe08a" stroke-width="5" stroke-linecap="round"/>${[[0, 5], [1, 4], [2, 3], [3, 2], [4, 1]].map(([x, y]) => piedra(x, y, false)).join('')}${[[5, 0], [1, 3], [3, 3], [2, 1], [3, 4]].map(([x, y]) => piedra(x, y, true)).join('')}`;
  }

  function montar(raiz, api) {
    const { el, svg, fx, texto } = api;
    const { size: lado, opening } = api.foto.options;
    const abajo = api.yo ?? 0;
    let vista = null;
    let pregunta = null;
    const sombra = el('span', { class: 'gk-piedra gk-sombra', 'aria-hidden': 'true' });
    const nodos = Array.from({ length: lado * lado }, (_nada, at) => el('button', { type: 'button', class: 'cs-casilla', data: { casilla: at, rotulo: Casillas.rotulo(at, lado) } }));
    const raya = svg('svg', { class: 'gk-raya', viewBox: `0 0 ${lado} ${lado}`, 'aria-hidden': 'true' });
    const tabla = el('div', { class: 'gk-tabla', role: 'group', 'aria-label': texto('gomoku.tablero', { n: lado }), style: { '--n': lado } }, el('div', { class: 'gk-lineas', 'aria-hidden': 'true' }, api.dibujo(madera(lado))), nodos, raya);
    const tiras = [0, 1].map(() => {
      const ficha = el('span', { class: 'cs-ficha gk-nadie', 'aria-hidden': 'true' });
      const letrero = el('span');
      return { ficha, letrero, nodo: el('div', { class: 'cs-tira' }, ficha, letrero) };
    });
    const enTurno = () => Boolean(api.meToca && vista?.legal?.place);
    const manos = Casillas.crear(api, {
      tablero: tabla,
      nodos,
      vale: (at) => enTurno() && vista.board[at] === '.',
      enviar: (at) => ({ type: 'place', at }),
      prever(at) {
        sombra.remove();
        if (at === null) return;
        sombra.className = `gk-piedra gk-sombra gk-${vista.next}`;
        nodos[at].append(sombra);
      },
    });
    const duelo = Duelo.armar(raiz, api, { clase: 'gk', centro: el('div', { class: 'gk-marco' }, tabla), suya: tiras[1 - abajo].nodo, mia: tiras[abajo].nodo, mando: manos.mando });
    manos.unir(duelo);

    function asentar() {
      [...vista.board].forEach((marca, at) => {
        const nodo = nodos[at];
        const piedra = nodo.querySelector('.gk-piedra:not(.gk-sombra)');
        if (marca === '.') piedra?.remove();
        else if (!piedra?.classList.contains(`gk-${marca}`)) {
          piedra?.remove();
          nodo.append(el('span', { class: `gk-piedra gk-${marca}` }));
        }
        nodo.setAttribute('aria-label', `${nodo.dataset.rotulo}: ${texto(`gomoku.c.${marca === '.' ? 'vacia' : marca}`)}`);
      });
      const ganan = new Set(vista.lines.flat());
      tabla.classList.toggle('gk-fin', ganan.size > 0);
      nodos.forEach((nodo, at) => {
        const piedra = nodo.querySelector('.gk-piedra:not(.gk-sombra)');
        piedra?.classList.toggle('gk-ultima', vista.last?.at === at && !ganan.size);
        piedra?.classList.toggle('gk-gana', ganan.has(at));
      });
      manos.repasar();
    }

    function pintarTiras() {
      tiras.forEach(({ ficha, letrero }, i) => {
        const color = vista.black === null ? null : vista.black === i ? 'b' : 'w';
        ficha.className = `cs-ficha gk-${color ?? 'nadie'}`;
        letrero.textContent = vista.black === null ? texto(vista.phase === 'open' && vista.turn.includes(i) ? 'gomoku.t.abre' : vista.phase === 'choose' && vista.turn.includes(i) ? 'gomoku.t.elige' : 'gomoku.t.espera', { n: vista.left }) : texto(`gomoku.t.${color}`);
      });
    }

    function preguntar() {
      const opciones = api.meToca ? vista.legal?.choose : null;
      if (!opciones) {
        pregunta?.remove();
        pregunta = null;
        return;
      }
      if (pregunta) return;
      const botones = opciones.map((toma) => el('button', { type: 'button', class: 'du-boton', data: { toma }, onclick: async () => {
        for (const boton of botones) boton.disabled = true;
        if (!(await api.actuar({ type: 'choose', take: toma }))) for (const boton of botones) boton.disabled = false;
      } }, el('span', { class: `cs-ficha gk-${{ black: 'b', white: 'w', more: 'nadie' }[toma]}`, 'aria-hidden': 'true' }), texto(`gomoku.elige.${toma}`)));
      pregunta = el('div', { class: 'gk-pregunta', role: 'group', 'aria-label': texto('gomoku.elige') }, el('p', {}, texto('gomoku.elige')), botones);
      duelo.nodo.append(pregunta);
      api.anunciar(texto('gomoku.elige'));
      void fx.animar(pregunta, [{ opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }], { muelle: 'vivo' });
    }

    function trazar(animada) {
      const punto = (at) => [(at % lado) + 0.5, Math.floor(at / lado) + 0.5];
      raya.replaceChildren(...vista.lines.flatMap((linea) => {
        const [x1, y1] = punto(linea[0]);
        const [x2, y2] = punto(linea.at(-1));
        return [['#a51d0c', 0.34], ['#ffe08a', 0.16]].map(([stroke, grosor]) => {
          const trazo = svg('line', { x1, y1, x2, y2, stroke, 'stroke-width': grosor, 'stroke-dasharray': 30 });
          if (animada) void fx.animar(trazo, [{ strokeDashoffset: 30 }, { strokeDashoffset: 30 - Math.hypot(x2 - x1, y2 - y1) }], { ms: 420, curva: 'ease-out' });
          return trazo;
        });
      }));
    }

    async function celebrar() {
      trazar(true);
      api.sonar('listo');
      api.vibrar([30, 40, 30, 40, 80]);
      vista.lines.flat().forEach((at, i) => void fx.pausa(i * 85).then(() => {
        fx.particulas('chispas', nodos[at], { cuantas: 20, colores: ['#fff', '#ffe08a', '#ff7a4d'] });
        void fx.animar(nodos[at].firstChild, [{ scale: 1 }, { scale: 1.3 }, { scale: 1 }], { ms: 340 });
      }));
      await api.cinta(texto('gomoku.linea'), { ms: 800 });
    }

    return {
      async pintar(foto, eventos, { entrada } = {}) {
        if (!foto.view) return;
        const primera = !vista;
        const cambio = !primera && eventos.length > 0;
        vista = foto.view;
        if (cambio) manos.limpiar();
        const nueva = eventos.some(({ type }) => type === 'start');
        duelo.pintar(foto, eventos);
        const elegido = eventos.find(({ type }) => type === 'chosen');
        const puestas = primera || nueva ? [] : eventos.filter(({ type }) => type === 'place');
        for (const { at, mark, seat } of puestas) {
          for (const vieja of tabla.querySelectorAll('.gk-ultima')) vieja.classList.remove('gk-ultima');
          if (nodos[at].querySelector('.gk-piedra')) continue;
          const piedra = el('span', { class: `gk-piedra gk-${mark} gk-ultima` });
          nodos[at].append(piedra);
          await Casillas.posar(api, piedra);
          if (seat !== api.yo) api.anunciar(texto('gomoku.a.pone', { nombre: api.nombre(seat), casilla: nodos[at].dataset.rotulo }));
        }
        pintarTiras();
        asentar();
        if (cambio && elegido && !nueva) {
          tiras.forEach(({ ficha }) => void fx.animar(ficha, [{ scale: 0.4, rotate: '-180deg' }, { scale: 1, rotate: '0deg' }], { muelle: 'vivo' }));
          const frase = texto(`gomoku.k.${elegido.take}`, { nombre: api.nombre(elegido.seat) });
          api.anunciar(frase);
          if (elegido.seat !== api.yo) duelo.aviso(frase);
        }
        preguntar();
        if (vista.lines.length && cambio && eventos.some(({ type }) => type === 'win-line')) await celebrar();
        else trazar(false);
        if (entrada || nueva) {
          void fx.animar(tabla.parentElement, [{ opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1 }], { muelle: 'vivo' });
          if (api.meToca && opening !== 'free') duelo.aviso(texto(opening === 'swap2' ? 'gomoku.n.swap2' : 'gomoku.n.swap'));
        }
      },
      destruir: () => manos.quitar(),
    };
  }

  Mesa.registrar('gomoku', {
    color: '#b9812f',
    portada,
    opciones: [
      Duelo.empieza(),
      { id: 'size', tipo: 'eleccion', etiqueta: T['gomoku.o.lado'], valores: [13, 15, 19].map((valor) => ({ valor, etiqueta: `${valor} × ${valor}` })), inicial: 15 },
      { id: 'opening', tipo: 'eleccion', etiqueta: T['gomoku.o.apertura'], ayuda: T['gomoku.o.apertura.ayuda'], valores: ['free', 'swap', 'swap2'].map((valor) => ({ valor, etiqueta: T[`gomoku.o.${valor}`] })), inicial: 'swap' },
      { id: 'exact', tipo: 'interruptor', etiqueta: T['gomoku.o.exacto'], ayuda: T['gomoku.o.exacto.ayuda'], inicial: false },
    ],
    motivos: { ...Duelo.motivos, line: T['gomoku.linea'], full_board: T['gomoku.fin.lleno'] },
    errores: { occupied: T['casillas.ocupada'], wrong_phase: T['gomoku.error.fase'] },
    estado(foto, api) {
      if (!foto.view || !api.meToca) return '';
      if (foto.view.phase === 'open') return api.texto(foto.view.next === 'b' ? 'gomoku.e.negra' : 'gomoku.e.blanca', { n: foto.view.left });
      return foto.view.phase === 'choose' ? api.texto('gomoku.e.elige') : '';
    },
    montar,
  });
}
