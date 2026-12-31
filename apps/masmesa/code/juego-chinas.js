{
  const ALTURA = Math.sqrt(3) / 2;
  const ANCHO = 13.3;
  const ALTO = 15.2;
  const TINTES = Mesa.colores.slice(0, 6);
  const SIGNOS = [
    '<circle cx="50" cy="50" r="15"/>',
    '<path d="M50 32 69 64H31z"/>',
    '<rect x="35" y="35" width="30" height="30" rx="3"/>',
    '<path d="M50 29 68 50 50 71 32 50z"/>',
    '<path d="M50 28 56 43 72 44 60 54 64 70 50 61 36 70 40 54 28 44 44 43z"/>',
    '<path d="M43 31H57V43H69V57H57V69H43V57H31V43H43z"/>',
  ];

  const mezcla = (color, con, parte) => `#${[1, 3, 5].map((i) => Math.round(parseInt(color.slice(i, i + 2), 16) * (1 - parte) + con * parte).toString(16).padStart(2, '0')).join('')}`;
  const canica = (i, clave) => {
    const tinte = TINTES[i];
    return `<defs><radialGradient id="${clave}" cx=".36" cy=".28" r=".82"><stop offset="0" stop-color="${mezcla(tinte, 255, 0.62)}"/><stop offset=".42" stop-color="${tinte}"/><stop offset="1" stop-color="${mezcla(tinte, 0, 0.52)}"/></radialGradient></defs><ellipse cx="54" cy="61" rx="40" ry="36" fill="rgb(0 0 0/.34)"/><circle cx="50" cy="50" r="43" fill="url(#${clave})" stroke="${mezcla(tinte, 0, 0.7)}" stroke-width="3.5"/><g fill="#fff" stroke="${mezcla(tinte, 0, 0.6)}" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${SIGNOS[i]}</g><path d="M20 38C25 22 40 14 56 16 44 20 32 27 26 41 23 47 18 45 20 38z" fill="#fff" opacity=".72"/>`;
  };
  const enCaja = (i) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="3 3 94 96">${canica(i, `ch-n${i}`)}</svg>`;

  const girado = ([q, r], punta) => {
    const angulo = (-punta * Math.PI) / 3;
    const [x, y] = [q + r / 2, r * ALTURA];
    return [x * Math.cos(angulo) - y * Math.sin(angulo), x * Math.sin(angulo) + y * Math.cos(angulo)];
  };
  const polar = (radio, grados) => [radio * Math.cos((grados * Math.PI) / 180), radio * Math.sin((grados * Math.PI) / 180)];
  const vertice = (punta) => polar(8 * ALTURA, 90 + 60 * punta);
  const rincon = (punta) => polar(4, 120 + 60 * punta);
  const trazo = (puntos) => `M${puntos.map((punto) => punto.map((n) => n.toFixed(3)).join(' ')).join('L')}`;
  const CONTORNO = `${trazo([0, 1, 2, 3, 4, 5].flatMap((punta) => [vertice(punta), rincon(punta)]))}Z`;
  const gajo = (punta) => `${trazo([rincon(punta + 5), vertice(punta), rincon(punta)])}Z`;
  const RED = Estrella.NEXT.flatMap((vecinas, i) => vecinas.slice(0, 3).filter((otra) => otra >= 0).map((otra) => trazo([girado(Estrella.CELLS[i], 0), girado(Estrella.CELLS[otra], 0)]))).join('');

  Estrella.dibujar = (i) => Nucleo.dibujo(enCaja(i));
  Estrella.tintes = TINTES;

  Nucleo.estilo('ch-estilo', `
.ch{position:absolute;inset:0;display:grid;place-items:center;font-family:var(--t-font)}
.ch-tablero{--u:calc(100%/${ANCHO});position:relative;width:min(100cqw,100cqh*${(ANCHO / ALTO).toFixed(4)});aspect-ratio:${ANCHO}/${ALTO};user-select:none;touch-action:manipulation;filter:drop-shadow(0 12px 12px rgb(0 0 0/.45))}
.ch-base,.ch-rastro{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.ch-rastro{z-index:2}
.ch-tablero .ch-hoyo{position:absolute;width:${(100 / ANCHO).toFixed(3)}%;height:${(100 / ALTO).toFixed(3)}%;min-width:0;min-height:0;padding:0;border:0;border-radius:50%;translate:-50% -50%;background:none;box-shadow:none;cursor:default}
.ch-hoyo::before{content:"";position:absolute;inset:25%;border-radius:50%;background:radial-gradient(circle at 42% 30%,#3d2210,#8a5a30);box-shadow:inset 0 1.5px 2px rgb(0 0 0/.6),0 1px 0 rgb(255 250 226/.85)}
.ch-hoyo.ch-meta::before{background:radial-gradient(circle at 42% 30%,color-mix(in srgb,var(--mio) 60%,#000),var(--mio));box-shadow:inset 0 1.5px 2px rgb(0 0 0/.5),0 0 0 1.5px #fffaf0}
.ch-canica{position:absolute;inset:2%;z-index:3;background-position:center;background-size:contain;background-repeat:no-repeat}
${TINTES.map((_tinte, i) => `.ch-j${i}{background-image:${Duelo.imagen(enCaja(i))}}`).join('\n')}
.ch-hoyo:has(.ch-canica){z-index:3}
.ch-movil{cursor:pointer}
.ch-movil .ch-canica{cursor:grab}
.ch-turno .ch-movil::after{content:"";position:absolute;inset:-5%;z-index:2;border-radius:50%;box-shadow:0 0 0 2px #fff7d6,0 0 7px 1px rgb(255 200 60/.9);pointer-events:none}
.ch-tablero:has(.fx-elegida) .ch-movil:not(:has(.fx-elegida))::after{opacity:.25}
.ch-canica.fx-elegida:not(.fx-cogida){scale:1.3;translate:0 -14%;z-index:6}
.ch-hoyo:has(.fx-elegida){z-index:5}
.ch-hoyo.fx-destino{cursor:pointer;z-index:4}
.ch-hoyo.fx-destino::before{inset:12%;background:radial-gradient(circle at 40% 32%,#fff,#ffe07a);box-shadow:0 0 0 2px #7a4a05,0 0 9px 2px rgb(255 214 90/.95)}
.ch-hoyo.fx-destino:has(.ch-canica)::before{inset:-12%;background:#ffe07a}
.ch-hoyo.fx-encima::before,.ch-hoyo.fx-destino:focus-visible::before{inset:0;box-shadow:0 0 0 3px #fff,0 0 0 5.5px #7a4a05}
.ch-tablero .ch-hoyo:focus-visible{outline:3px solid #ffd668;outline-offset:1px;z-index:7}
.ch-ficha{display:inline-flex;align-items:center;gap:4px!important}
.ch-ficha i{width:17px;height:17px;background-position:center;background-size:contain;background-repeat:no-repeat}
.ch-ficha b{font-variant-numeric:tabular-nums;font-weight:800}
.ch-ficha svg{color:#ffd668}
@media (prefers-reduced-motion:no-preference){
.ch-hoyo.fx-destino::before{animation:ch-late 1s ease-in-out infinite alternate}
@keyframes ch-late{to{scale:1.16}}
}
`);

  const portada = () => {
    const mundo = (punto) => [150 + punto[0] * 19.5, 158 + punto[1] * 19.5];
    const bola = (celda, i) => {
      const [x, y] = mundo(girado(celda, 0));
      return `<g transform="translate(${(x - 10.5).toFixed(1)} ${(y - 10.5).toFixed(1)}) scale(.21)"><use href="#ch-b${i}"/></g>`;
    };
    const casas = [0, 1, 2, 3, 4, 5].map((punta) => Estrella.zone(punta, 10).map((i) => bola(Estrella.CELLS[i], punta)).join('')).join('');
    const huecos = Estrella.CELLS.filter((_celda, i) => Estrella.tipOf[i] < 0).map((celda) => mundo(girado(celda, 0))).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.6" fill="#7d4c22"/>`).join('');
    const salto = [[-2, 3], [0, 1], [2, -1], [2, -3]].map((celda) => mundo(girado(celda, 0)));
    const arcos = salto.slice(1).map(([x, y], i) => `M${salto[i].map((n) => n.toFixed(1)).join(' ')}Q${((salto[i][0] + x) / 2 - 12).toFixed(1)} ${((salto[i][1] + y) / 2 - 34).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`).join('');
    const [fx, fy] = salto.at(-1);
    return `<defs>${TINTES.map((_tinte, i) => `<g id="ch-b${i}">${canica(i, `ch-g${i}`)}</g>`).join('')}</defs><circle cx="150" cy="158" r="172" fill="rgb(255 226 150/.16)"/><g transform="translate(150 158) scale(19.5)"><path d="${CONTORNO}" transform="translate(0 .42)" fill="#4a2a12" stroke="#4a2a12" stroke-width="1.5" stroke-linejoin="round"/><path d="${CONTORNO}" fill="#f0d3a0" stroke="#f0d3a0" stroke-width="1.3" stroke-linejoin="round"/>${TINTES.map((tinte, i) => `<path d="${gajo(i)}" fill="${tinte}" opacity=".38"/>`).join('')}</g>${huecos}${casas}<path d="${arcos}" fill="none" stroke="#1d1a2b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="${arcos}" fill="none" stroke="#ffd668" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(${(fx - 21).toFixed(1)} ${(fy - 24).toFixed(1)}) scale(.42)"><use href="#ch-b0"/></g>`;
  };

  function montar(raiz, api) {
    const { el, svg, fx, texto } = api;
    const asiento = api.yo ?? 0;
    let vista = null;
    let serie = 0;
    let orientada = false;
    let sitios = [];
    let filas = [];
    let lados = [];

    const suelo = svg('g');
    const base = svg(
      'svg',
      { class: 'ch-base', viewBox: `${-ANCHO / 2} ${-ALTO / 2} ${ANCHO} ${ALTO}`, 'aria-hidden': 'true' },
      svg('path', { d: CONTORNO, transform: 'translate(0 .16)', fill: '#5b3417', stroke: '#5b3417', 'stroke-width': 1.24, 'stroke-linejoin': 'round' }),
      svg('path', { d: CONTORNO, fill: '#efd2a0', stroke: '#c08c50', 'stroke-width': 1.24, 'stroke-linejoin': 'round' }),
      svg('path', { d: CONTORNO, fill: '#efd2a0', stroke: '#efd2a0', 'stroke-width': 1.04, 'stroke-linejoin': 'round' }),
      suelo,
    );
    const rastro = svg('svg', { class: 'ch-rastro', viewBox: `${-ANCHO / 2} ${-ALTO / 2} ${ANCHO} ${ALTO}`, 'aria-hidden': 'true' });
    const hoyos = Estrella.CELLS.map((_celda, i) => el('button', { type: 'button', class: 'ch-hoyo', data: { casilla: i } }));
    const tablero = el('div', { class: 'ch-tablero', role: 'group', 'aria-label': texto('chinas.a.tablero'), style: { '--mio': TINTES[asiento] } }, base, rastro, hoyos);
    const caja = el('div', { class: 'ch' }, tablero);
    raiz.append(caja);

    const canicaEn = (i) => hoyos[i].querySelector('.ch-canica');
    const deCanica = (id) => Number(tablero.querySelector(`[data-pieza="${id}"]`)?.parentElement.dataset.casilla ?? -1);
    const salidas = () => (api.meToca && vista?.legal && !vista.over ? vista.legal.moves : []);
    const caminos = (id) => {
      const de = deCanica(id);
      return salidas().filter(({ from }) => from === de);
    };
    const crear = (i) => el('span', { class: `ch-canica ch-j${i}`, data: { pieza: `c${(serie += 1)}`, de: i } });

    function orientar() {
      orientada = true;
      lados = Estrella.plan(vista.players.length, vista.pieces);
      const punta = lados[asiento].tip;
      sitios = Estrella.CELLS.map((celda) => girado(celda, punta));
      const alturas = [...new Set(sitios.map(([, y]) => y.toFixed(2)))].sort((una, otra) => una - otra);
      filas = sitios.map(([x, y]) => {
        const fila = y.toFixed(2);
        return { fila: alturas.indexOf(fila) + 1, sitio: sitios.filter(([otra, suya]) => suya.toFixed(2) === fila && otra < x - 0.01).length + 1 };
      });
      hoyos.forEach((nodo, i) => {
        nodo.style.left = `${((sitios[i][0] / ANCHO + 0.5) * 100).toFixed(3)}%`;
        nodo.style.top = `${((sitios[i][1] / ALTO + 0.5) * 100).toFixed(3)}%`;
        nodo.classList.toggle('ch-meta', api.yo !== null && lados[asiento].inside.has(i));
      });
      suelo.setAttribute('transform', `rotate(${-60 * punta})`);
      suelo.replaceChildren(
        ...lados.map(({ tip }, i) => svg('path', { d: gajo(tip), fill: TINTES[i], opacity: 0.42, stroke: TINTES[i], 'stroke-width': 0.5, 'stroke-linejoin': 'round' })),
        svg('path', { d: RED, fill: 'none', stroke: '#8b5726', 'stroke-width': 0.055, opacity: 0.6 }),
      );
    }

    const puntoDe = (i) => sitios[i].map((n) => n.toFixed(3)).join(' ');
    const rutaDe = (camino) => `M${camino.map(puntoDe).join('L')}`;

    function trazar(camino, dueno, previo = false) {
      if (!camino) {
        rastro.replaceChildren();
        return null;
      }
      const d = rutaDe(camino);
      const linea = svg('path', { d, fill: 'none', stroke: previo ? '#fff7d6' : TINTES[dueno], 'stroke-width': 0.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': previo ? '.05 .36' : 'none' });
      const [x, y] = sitios[camino[0]];
      rastro.replaceChildren(
        svg('path', { d, fill: 'none', stroke: previo ? '#3b2110' : '#fffaf0', 'stroke-width': 0.36, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: previo ? 0.55 : 0.95 }),
        linea,
        svg('circle', { cx: x, cy: y, r: 0.36, fill: 'none', stroke: previo ? '#fff7d6' : TINTES[dueno], 'stroke-width': 0.13 }),
        ...camino.slice(1, -1).map((i) => svg('circle', { cx: sitios[i][0], cy: sitios[i][1], r: 0.19, fill: '#fffaf0', stroke: TINTES[dueno], 'stroke-width': 0.1 })),
      );
      return linea;
    }

    const enReposo = () => trazar(vista?.last?.path, vista?.last?.seat);
    let ensayado = -1;
    function ensayar(i) {
      if (i === ensayado) return;
      ensayado = i;
      const elegida = jugadas.elegida();
      const jugada = i < 0 || elegida === null ? null : caminos(elegida).find(({ to }) => to === i);
      if (jugada) trazar(jugada.path, asiento, true);
      else enReposo();
    }

    const jugadas = api.jugadas(tablero, {
      puede: (id) => caminos(id).length > 0,
      legales: (id) => caminos(id).map(({ to }) => to),
      alElegir: () => {
        ensayado = -1;
        trazar(null);
      },
      alMover: (id, a) => {
        const de = deCanica(id);
        ensayado = -1;
        return api.actuar({ type: 'move', from: de, to: Number(a) });
      },
    });
    const pasos = api.flechas(tablero, '.ch-hoyo');
    const bajoElDedo = (evento) => tablero.querySelector('.fx-encima') ?? evento.target.closest('.fx-destino');
    tablero.addEventListener('pointermove', (evento) => {
      if (jugadas.elegida() !== null) ensayar(Number(bajoElDedo(evento)?.dataset.casilla ?? -1));
    });
    tablero.addEventListener('focusin', (evento) => {
      if (jugadas.elegida() !== null) ensayar(Number(evento.target.closest('.fx-destino')?.dataset.casilla ?? -1));
    });
    tablero.addEventListener('click', (evento) => {
      if (jugadas.elegida() !== null || !salidas().length) return;
      enReposo();
      const nodo = evento.target.closest('.ch-hoyo');
      const pieza = nodo?.querySelector('.ch-canica');
      if (Number(pieza?.dataset.de ?? -1) !== api.yo || caminos(pieza.dataset.pieza).length) return;
      void fx.sacudir(pieza, 3);
      api.sonar('error');
      api.anunciar(texto('chinas.n.quieta'));
    });

    function asentar() {
      const moviles = new Set(salidas().map(({ from }) => from));
      tablero.classList.toggle('ch-turno', moviles.size > 0);
      hoyos.forEach((nodo, i) => {
        const dueno = vista.board[i];
        const actual = canicaEn(i);
        if (dueno === '.') actual?.remove();
        else if (actual?.dataset.de !== dueno) {
          actual?.remove();
          nodo.append(crear(Number(dueno)));
        }
        nodo.classList.toggle('ch-movil', moviles.has(i));
        const quien = dueno === '.' ? texto('chinas.a.vacia') : Number(dueno) === api.yo ? texto('chinas.a.tuya') : texto('chinas.a.suya', { nombre: api.nombre(Number(dueno)) });
        const zona = api.yo !== null && lados[asiento].inside.has(i) ? texto('chinas.a.meta') : '';
        nodo.setAttribute('aria-label', [texto('chinas.a.sitio', filas[i]), quien, zona].filter(Boolean).join(', '));
      });
      pasos.repasar();
    }

    function marcadores() {
      vista.players.forEach(({ home, active }, i) => {
        const puesto = vista.order.indexOf(i);
        if (!active && puesto < 0) {
          api.marcas(i, {});
          return;
        }
        const cuenta = puesto < 0 ? `${home}/${vista.pieces}` : texto('chinas.puesto', { n: puesto + 1 });
        api.marcas(i, {
          nodo: el('span', { class: 'ch-ficha', role: 'img', 'aria-label': puesto < 0 ? texto('chinas.a.cuenta', { n: home, total: vista.pieces }) : cuenta }, el('i', { class: `ch-j${i}` }), puesto < 0 ? null : api.icono('corona', { tam: 14 }), el('b', {}, cuenta)),
        });
      });
    }

    async function saltar({ seat, from, dest, path, swapped }) {
      const pieza = canicaEn(from);
      if (!pieza) return;
      const otra = swapped === null ? null : canicaEn(dest);
      const lado = tablero.clientWidth / ANCHO;
      const saltos = path.length - 1;
      const paso = Math.max(130, Math.min(250, 1500 / saltos));
      const lejos = (i, alza = 0) => `${((sitios[i][0] - sitios[dest][0]) * lado).toFixed(1)}px ${((sitios[i][1] - sitios[dest][1]) * lado - alza).toFixed(1)}px`;
      const medio = (uno, dos) => `${(((sitios[uno][0] + sitios[dos][0]) / 2 - sitios[dest][0]) * lado).toFixed(1)}px ${(((sitios[uno][1] + sitios[dos][1]) / 2 - sitios[dest][1]) * lado - lado * 0.75).toFixed(1)}px`;
      const cuadros = [{ translate: lejos(from), scale: 1, offset: 0, easing: 'cubic-bezier(.3,.6,.6,1)' }];
      for (let k = 1; k <= saltos; k += 1) cuadros.push(
        { translate: medio(path[k - 1], path[k]), scale: 1.42, offset: (k - 0.5) / saltos, easing: 'cubic-bezier(.5,0,.8,.5)' },
        { translate: lejos(path[k]), scale: 1, offset: k / saltos, easing: 'cubic-bezier(.3,.6,.6,1)' },
      );
      hoyos[dest].append(pieza);
      hoyos[dest].style.zIndex = '9';
      const linea = trazar(path, seat);
      const largo = path.slice(1).reduce((suma, i, k) => suma + Math.hypot(sitios[i][0] - sitios[path[k]][0], sitios[i][1] - sitios[path[k]][1]), 0);
      void fx.animar(linea, [{ strokeDasharray: `0 ${largo + 1}` }, { strokeDasharray: `${largo} ${largo + 1}` }], { ms: paso * saltos, curva: 'linear' });
      for (let k = 1; k <= saltos; k += 1) void fx.pausa(paso * k - 20).then(() => {
        api.sonar('ficha');
        if (saltos > 1) fx.particulas('polvo', hoyos[path[k]], { cuantas: 4 });
      });
      if (otra) {
        hoyos[from].append(otra);
        void fx.llevar(otra, hoyos[dest], { arco: 0.3 });
      }
      await fx.animar(pieza, cuadros, { ms: paso * saltos, curva: 'linear' });
      hoyos[dest].style.zIndex = '';
      if (seat === api.yo) api.vibrar(8);
      if (saltos >= 4) {
        api.globo(seat, texto('chinas.g.cadena', { n: saltos }), 1400);
        fx.particulas('chispas', hoyos[dest], { cuantas: 26 });
      }
    }

    async function animar(eventos) {
      for (const evento of eventos) {
        const { type, seat } = evento;
        if (type === 'move') {
          await saltar(evento);
          if (seat !== api.yo) api.anunciar(texto(evento.path.length > 2 ? 'chinas.n.salto' : 'chinas.n.paso', { nombre: api.nombre(seat), ...filas[evento.dest], n: evento.path.length - 1 }));
          if (evento.swapped !== null) api.globo(seat, texto('chinas.g.cambio'), 1500);
        } else if (type === 'home') {
          api.sonar('moneda');
          const casa = hoyos[vista.last?.path.at(vista.last.seat === seat ? -1 : 0) ?? 0];
          void fx.onda(casa, { color: TINTES[seat], tam: 90 });
          fx.particulas('chispas', casa, { cuantas: 14, colores: [TINTES[seat], '#ffd668', '#fff'] });
        } else if (type === 'arrive') {
          api.sonar('listo');
          api.vibrar([20, 30, 50]);
          lados[seat].target.forEach((i, k) => {
            const pieza = canicaEn(i);
            if (!pieza) return;
            void fx.animar(pieza, [{ translate: '0 0', scale: 1 }, { translate: '0 -60%', scale: 1.25 }, { translate: '0 0', scale: 1 }], { ms: 420, retraso: k * 45 });
          });
          fx.particulas('confeti', hoyos[lados[seat].target[4]], { cuantas: 60 });
          await api.cinta(texto(seat === api.yo ? 'chinas.g.llegas' : 'chinas.g.llega', { nombre: api.nombre(seat), n: evento.place }), { ms: 900 });
        } else if (type === 'pass') {
          api.globo(seat, texto('chinas.g.paso'), 1300);
          await fx.pausa(300);
        } else if (type === 'leave') {
          for (const pieza of tablero.querySelectorAll(`.ch-j${seat}[data-pieza]`)) if (vista.board[deCanica(pieza.dataset.pieza)] === '.') void fx.animar(pieza, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.3 }], { ms: 380, dejar: true });
          await fx.pausa(380);
        }
      }
    }

    function colocar() {
      api.sonar('barajar');
      lados.forEach(({ home }, i) => home.forEach((donde, k) => {
        void fx.animar(canicaEn(donde), [{ opacity: 0, translate: '0 -70px', scale: 1.5 }, { opacity: 1, translate: '0 0', scale: 1 }], { muelle: 'rebote', retraso: i * 90 + k * 34 });
      }));
      if (api.yo !== null) for (const [k, i] of lados[asiento].target.entries()) void fx.animar(hoyos[i], [{ scale: 1 }, { scale: 1.35 }, { scale: 1 }], { ms: 500, retraso: 700 + k * 40 });
      return fx.pausa(700);
    }

    async function pintar(foto, eventos, { entrada } = {}) {
      if (!foto.view) return;
      const antes = vista;
      const mueve = eventos.some(({ type }) => type === 'move' || type === 'leave');
      vista = foto.view;
      if (!orientada) orientar();
      if (antes && (mueve || entrada)) jugadas.soltar();
      if (antes && !entrada) {
        tablero.classList.remove('ch-turno');
        for (const nodo of hoyos) nodo.classList.remove('ch-movil');
        await animar(eventos);
      }
      asentar();
      if (jugadas.elegida() === null) enReposo();
      marcadores();
      if (entrada || (antes && eventos.some(({ type }) => type === 'start'))) await colocar();
    }

    return {
      pintar,
      destruir() {
        jugadas.quitar();
        pasos.quitar();
      },
    };
  }

  const deDos = (_opciones, asientos) => asientos === 2;

  Mesa.registrar('chinas', {
    color: '#8a4b7d',
    portada,
    menosEsMejor: true,
    opciones: [
      { id: 'pieces', tipo: 'eleccion', etiqueta: T['chinas.o.fichas'], ayuda: T['chinas.o.fichas.ayuda'], valores: [10, 15].map((valor) => ({ valor, etiqueta: String(valor) })), inicial: 10, si: deDos },
      { id: 'race', tipo: 'eleccion', etiqueta: T['chinas.o.final'], ayuda: T['chinas.o.final.ayuda'], valores: [{ valor: 'all', etiqueta: T['chinas.o.todos'] }, { valor: 'first', etiqueta: T['chinas.o.primero'] }], inicial: 'all', si: (_opciones, asientos) => asientos > 2 },
      { ...Duelo.empieza(), si: deDos },
    ],
    motivos: { arrived: T['chinas.fin.arrived'], limit: T['chinas.fin.limit'], abandon: T['duelo.motivo.abandon'], resign: T['duelo.motivo.resign'] },
    errores: Object.fromEntries(['not_your_piece', 'stay_home', 'foreign_tip', 'illegal_move'].map((codigo) => [codigo, T[`chinas.error.${codigo}`]])),
    menu: (api) => (api.asientos === 2 ? Duelo.menuRendirse(api) : []),
    estado(foto, api) {
      if (foto.status !== 'playing' || !api.meToca || !foto.view?.legal) return '';
      return api.texto(foto.view.legal.moves.some(({ swap }) => swap) ? 'chinas.e.cambio' : 'chinas.e.mueve');
    },
    montar,
  });
}
