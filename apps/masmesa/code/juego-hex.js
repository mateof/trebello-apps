{
  const GIRO = 15;
  const ALTO = Math.sqrt(3) / 2;
  const RADIO = 1 / Math.sqrt(3);
  const TONOS = { r: ['#ff8c78', '#e33d2c', '#8c170c'], b: ['#8cc6ff', '#2c74d6', '#0c3277'] };
  const SENA = { r: '<path d="M50 24L70 50L50 76L30 50Z" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>', b: '<circle cx="50" cy="50" r="20" fill="none" stroke="#fff" stroke-width="8"/>' };
  const hexagono = (r) => Array.from({ length: 6 }, (_nada, i) => [Math.sin((i * Math.PI) / 3) * r, -Math.cos((i * Math.PI) / 3) * r]);
  const trazado = (puntos) => `M${puntos.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join('L')}`;
  const ficha = (marca) => {
    const [luz, base, borde] = TONOS[marca];
    const lados = `${trazado(hexagono(44).map(([x, y]) => [x + 50, y + 50]))}Z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="h" x2=".5" y2="1"><stop offset="0" stop-color="${luz}"/><stop offset=".5" stop-color="${base}"/><stop offset="1" stop-color="${borde}"/></linearGradient></defs><path d="${lados}" fill="url(#h)" stroke="${borde}" stroke-width="5" stroke-linejoin="round"/>${SENA[marca]}</svg>`;
  };

  function geometria(lado) {
    const angulo = (GIRO * Math.PI) / 180;
    const medio = ((lado - 1) * 1.5) / 2;
    const alto = ((lado - 1) * ALTO) / 2;
    const girar = ([x, y]) => [x * Math.cos(angulo) - y * Math.sin(angulo), x * Math.sin(angulo) + y * Math.cos(angulo)];
    const plano = (fila, col) => [col + fila / 2 - medio, fila * ALTO - alto];
    const centros = Array.from({ length: lado * lado }, (_nada, at) => girar(plano(Math.floor(at / lado), at % lado)));
    const puntas = hexagono(RADIO).map(girar);
    const extremo = Math.max(...centros.flatMap(([x, y]) => puntas.flatMap(([a, b]) => [Math.abs(x + a), Math.abs(y + b)])));
    return { centros, puntas, total: 2 * (extremo + 0.42) };
  }

  function dibujar(lado, { centros, puntas, total }) {
    const esquina = (at, i, holgura = 1) => [centros[at][0] + puntas[i % 6][0] * holgura, centros[at][1] + puntas[i % 6][1] * holgura];
    const orilla = (casillas, vertices) => trazado(casillas.flatMap((at) => vertices.map((i) => esquina(at, i, 1.35))));
    const hilera = (hacer) => Array.from({ length: lado }, (_nada, i) => hacer(i));
    const bordes = [
      ['r', orilla(hilera((i) => i), [5, 0, 1])],
      ['r', orilla(hilera((i) => (lado - 1) * lado + i), [4, 3, 2])],
      ['b', orilla(hilera((i) => i * lado), [5, 4])],
      ['b', orilla(hilera((i) => i * lado + lado - 1), [1, 2])],
    ];
    const celdas = centros.map((_nada, at) => `${trazado([0, 1, 2, 3, 4, 5].map((i) => esquina(at, i)))}Z`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-total / 2} ${-total / 2} ${total} ${total}"><g fill="none" stroke-linejoin="round" stroke-linecap="round">${bordes.map(([marca, d]) => `<path d="${d}" stroke="#1d1a2b" stroke-width=".62"/><path d="${d}" stroke="${TONOS[marca][1]}" stroke-width=".42"/><path d="${d}" stroke="${TONOS[marca][0]}" stroke-width=".1"/>`).join('')}</g><path d="${celdas.join('')}" fill="#fff4dc" stroke="#7b6446" stroke-width=".07" stroke-linejoin="round"/><path d="${celdas.filter((_nada, at) => (Math.floor(at / lado) + 2 * (at % lado)) % 3 === 0).join('')}" fill="rgb(222 184 120/.38)"/></svg>`;
  }

  Nucleo.estilo('hx-estilo', `
.hx-tabla{position:relative;aspect-ratio:1;user-select:none;-webkit-user-select:none}
.hx-fondo{position:absolute;inset:0;filter:drop-shadow(0 7px 6px rgb(0 0 0/.55));pointer-events:none}
.hx-fondo svg,.hx-tabla .hx-raya{display:block;width:100%;height:100%;overflow:visible}
.hx-tabla .cs-casilla{position:absolute;left:calc(50% + var(--x)*1%);top:calc(50% + var(--y)*1%);width:var(--w);height:var(--h);translate:-50% -50%;rotate:${GIRO}deg;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}
.hx-tabla .cs-casilla:focus-visible{outline:0;background:#ffd668}
.hx-tabla .cs-casilla.fx-encima{background:#fff;box-shadow:inset 0 0 0 3px #ffb300}
.hx-ficha{position:absolute;left:50%;top:50%;width:116%;aspect-ratio:1;translate:-50% -50%;background:center/contain no-repeat;pointer-events:none}
.hx-ficha.hx-corta{width:100%}
.hx-r{background-image:${Duelo.imagen(ficha('r'))}}
.hx-b{background-image:${Duelo.imagen(ficha('b'))}}
.hx-sombra{opacity:.6}
.hx-anillo{position:absolute;left:calc(50% + var(--x)*1%);top:calc(50% + var(--y)*1%);width:calc(var(--w)*.98);aspect-ratio:1;translate:-50% -50%;border-radius:50%;box-shadow:0 0 0 2.5px #fff,0 0 0 4.5px #1d1a2b;pointer-events:none;z-index:3}
.hx-anillo.hx-elige{box-shadow:0 0 0 2.5px #ffd668,0 0 0 4.5px #1d1a2b;animation:hx-elige .7s ease-in-out infinite alternate}
@keyframes hx-elige{to{scale:1.2}}
.hx-anillo[hidden]{display:none}
.hx-tabla .hx-raya{position:absolute;inset:0;z-index:4;pointer-events:none}
.hx-fin .hx-ficha:not(.hx-gana){opacity:.5;filter:saturate(.6)}
.hx-tira .cs-ficha{width:32px;height:32px}
.du .hx-cambio[hidden]{display:none}
@container (min-aspect-ratio:11/10){.du .hx-cambio{width:100%}}
@media (prefers-reduced-motion:reduce){.hx-anillo.hx-elige{animation:none}}
`);

  function portada() {
    const lado = 5;
    const cuerpo = geometria(lado);
    const paso = 252 / cuerpo.total;
    const puestas = { 2: 'b', 3: 'r', 6: 'b', 7: 'r', 8: 'b', 11: 'r', 13: 'b', 16: 'r', 17: 'b', 20: 'r', 15: 'b' };
    const piezas = Object.entries(puestas).map(([at, marca]) => `<g transform="translate(${cuerpo.centros[at].map((n) => (n * paso).toFixed(1)).join(' ')}) rotate(${GIRO}) scale(${(paso * 0.0112).toFixed(3)}) translate(-50 -50)"><path d="${trazado(hexagono(46).map(([x, y]) => [x + 50, y + 50]))}Z" fill="${TONOS[marca][1]}" stroke="#1d1a2b" stroke-width="8" stroke-linejoin="round"/>${SENA[marca]}</g>`).join('');
    const camino = trazado([3, 7, 11, 16, 20].map((at) => cuerpo.centros[at].map((n) => n * paso)));
    return `<circle cx="150" cy="184" r="136" fill="rgb(255 255 255/.1)"/><g transform="translate(150 184)"><g transform="scale(${paso.toFixed(3)})">${dibujar(lado, cuerpo).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>${piezas}<path d="${camino}" fill="none" stroke="#fff6cf" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }

  function montar(raiz, api) {
    const { el, svg, fx, texto } = api;
    const { size: lado } = api.foto.options;
    const abajo = api.yo ?? 0;
    const cuerpo = geometria(lado);
    const parte = (n) => ((n * 100) / cuerpo.total).toFixed(3);
    const lugar = (at) => ({ '--x': parte(cuerpo.centros[at][0]), '--y': parte(cuerpo.centros[at][1]) });
    let vista = null;
    const nodos = cuerpo.centros.map((_nada, at) => el('button', { type: 'button', class: 'cs-casilla', style: lugar(at), data: { casilla: at, rotulo: Casillas.rotulo(at, lado) } }));
    const sombra = el('span', { class: 'hx-ficha hx-sombra' });
    const anillo = el('span', { class: 'hx-anillo', hidden: true, 'aria-hidden': 'true' });
    const elige = el('span', { class: 'hx-anillo hx-elige', hidden: true, 'aria-hidden': 'true' });
    const raya = svg('svg', { class: 'hx-raya', viewBox: `${-cuerpo.total / 2} ${-cuerpo.total / 2} ${cuerpo.total} ${cuerpo.total}`, 'aria-hidden': 'true' });
    const tabla = el('div', { class: 'hx-tabla', role: 'group', 'aria-label': texto('hex.tablero', { n: lado }), style: { '--w': `${parte(1)}%`, '--h': `${parte(2 * RADIO)}%` } }, el('div', { class: 'hx-fondo', 'aria-hidden': 'true' }, api.dibujo(dibujar(lado, cuerpo))), nodos, anillo, elige, raya);
    const tiras = [0, 1].map(() => {
      const color = el('span', { class: 'cs-ficha', 'aria-hidden': 'true' });
      const letrero = el('span');
      return { color, letrero, nodo: el('div', { class: 'cs-tira hx-tira' }, color, letrero) };
    });
    const cambio = el('button', { type: 'button', class: 'du-boton du-oro hx-cambio', hidden: true, onclick: async () => {
      cambio.disabled = true;
      await api.actuar({ type: 'swap' });
      cambio.disabled = false;
    } }, texto('hex.cambiar'));
    const colorDe = (asiento) => (vista.red === asiento ? 'r' : 'b');
    const manos = Casillas.crear(api, {
      tablero: tabla,
      nodos,
      extra: [cambio],
      vale: (at) => Boolean(api.meToca && vista?.legal?.place && vista.board[at] === '.'),
      enviar: (at) => ({ type: 'place', at }),
      prever(at) {
        sombra.remove();
        elige.hidden = at === null;
        cambio.hidden = at !== null || !(api.meToca && vista?.legal?.swap);
        if (at === null) return;
        sombra.className = `hx-ficha hx-sombra hx-${colorDe(api.yo)}`;
        nodos[at].append(sombra);
        for (const [clave, valor] of Object.entries(lugar(at))) elige.style.setProperty(clave, valor);
      },
    });
    const duelo = Duelo.armar(raiz, api, { clase: 'hx', centro: tabla, suya: tiras[1 - abajo].nodo, mia: tiras[abajo].nodo, mando: manos.mando });
    manos.unir(duelo);

    function asentar() {
      const ganan = new Set(vista.path);
      tabla.classList.toggle('hx-fin', ganan.size > 0);
      nodos.forEach((nodo, at) => {
        const marca = vista.board[at];
        let puesta = nodo.querySelector('.hx-ficha:not(.hx-sombra)');
        if (marca === '.') puesta?.remove();
        else if (!puesta?.classList.contains(`hx-${marca}`)) {
          puesta?.remove();
          puesta = el('span', { class: `hx-ficha hx-${marca}` });
          nodo.append(puesta);
        }
        puesta?.classList.toggle('hx-gana', ganan.has(at));
        nodo.setAttribute('aria-label', `${nodo.dataset.rotulo}: ${texto(`hex.c.${marca === '.' ? 'vacia' : marca}`)}`);
      });
      anillo.hidden = !vista.last || ganan.size > 0;
      if (vista.last) for (const [clave, valor] of Object.entries(lugar(vista.last.at))) anillo.style.setProperty(clave, valor);
      cambio.hidden = !(api.meToca && vista.legal?.swap);
      manos.repasar();
    }

    function pintarTiras() {
      tiras.forEach(({ color, letrero }, i) => {
        color.className = `cs-ficha hx-${colorDe(i)}`;
        letrero.textContent = texto(`hex.t.${colorDe(i)}`);
      });
    }

    function trazar() {
      if (!vista.path.length) {
        raya.replaceChildren();
        return [];
      }
      const d = trazado(vista.path.map((at) => cuerpo.centros[at]));
      const trazos = [['#1d1a2b', 0.34], ['#fff6cf', 0.18]].map(([stroke, grosor]) => svg('path', { d, fill: 'none', stroke, 'stroke-width': grosor, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': 99 }));
      raya.replaceChildren(...trazos);
      return trazos;
    }

    async function celebrar() {
      for (const trazo of trazar()) void fx.animar(trazo, [{ strokeDashoffset: 99 }, { strokeDashoffset: 99 - vista.path.length }], { ms: 700, curva: 'linear' });
      api.sonar('listo');
      api.vibrar([30, 40, 30, 40, 80]);
      const ritmo = Math.min(70, 900 / vista.path.length);
      vista.path.forEach((at, i) => void fx.pausa(i * ritmo).then(() => fx.particulas('chispas', nodos[at], { cuantas: 9, colores: ['#fff', '#ffe08a'] })));
      await api.cinta(texto('hex.k.unido'), { ms: 850 });
    }

    return {
      async pintar(foto, eventos, { entrada } = {}) {
        if (!foto.view) return;
        const primera = !vista;
        const nueva = eventos.some(({ type }) => type === 'start');
        const cambioDeFoto = !primera && !nueva && eventos.length > 0;
        const colores = vista && [colorDe(0), colorDe(1)].join('');
        vista = foto.view;
        if (!primera && eventos.length) manos.limpiar();
        duelo.pintar(foto, eventos);
        for (const { at, mark, seat } of cambioDeFoto ? eventos.filter(({ type }) => type === 'place') : []) {
          if (nodos[at].querySelector('.hx-ficha')) continue;
          const puesta = el('span', { class: `hx-ficha hx-${mark}` });
          nodos[at].append(puesta);
          await Casillas.posar(api, puesta);
          if (seat !== api.yo) api.anunciar(texto('hex.a.pone', { nombre: api.nombre(seat), casilla: nodos[at].dataset.rotulo }));
        }
        pintarTiras();
        asentar();
        const canje = eventos.find(({ type }) => type === 'swap');
        if (cambioDeFoto && canje && colores !== [colorDe(0), colorDe(1)].join('')) {
          for (const { color } of tiras) void fx.animar(color, [{ rotate: '-360deg', scale: 0.4 }, { rotate: '0deg', scale: 1 }], { muelle: 'vivo' });
          api.sonar('voltear');
          duelo.aviso(texto(canje.seat === api.yo ? 'hex.n.cambias' : 'hex.n.cambia', { nombre: api.nombre(canje.seat) }));
          await api.cinta(texto('hex.k.cambio'), { ms: 600 });
        }
        if (api.meToca && vista.legal?.swap && cambioDeFoto) duelo.aviso(texto('hex.n.puedes'));
        if (vista.path.length && cambioDeFoto && eventos.some(({ type }) => type === 'joined')) await celebrar();
        else trazar();
        if (entrada || nueva) void fx.animar(tabla, [{ opacity: 0, scale: 0.85, rotate: '-12deg' }, { opacity: 1, scale: 1, rotate: '0deg' }], { muelle: 'vivo' });
      },
      destruir: () => manos.quitar(),
    };
  }

  Mesa.registrar('hex', {
    color: '#5b4a9e',
    portada,
    opciones: [
      Duelo.empieza(),
      { id: 'size', tipo: 'eleccion', etiqueta: T['hex.o.lado'], valores: [7, 9, 11].map((valor) => ({ valor, etiqueta: `${valor} × ${valor}` })), inicial: 11 },
      { id: 'swap', tipo: 'interruptor', etiqueta: T['hex.o.cambio'], ayuda: T['hex.o.cambio.ayuda'], inicial: true },
    ],
    motivos: { ...Duelo.motivos, joined: T['hex.fin.unido'] },
    errores: { occupied: T['casillas.ocupada'], no_swap: T['hex.error.cambio'] },
    estado: (foto, api) => (api.meToca && foto.view?.legal?.swap ? api.texto('hex.e.cambio') : ''),
    montar,
  });
}
