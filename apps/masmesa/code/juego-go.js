{
  const LETRAS = 'ABCDEFGHJKLMN';
  const PIEDRAS = { b: 'negra', w: 'blanca' };
  const MARCAS = { 9: [[2, 2], [6, 2], [4, 4], [2, 6], [6, 6]], 13: [[3, 3], [9, 3], [6, 6], [3, 9], [9, 9]] };

  const piedra = (negra) => {
    const [luz, base, honda, borde] = negra ? ['#8b869c', '#2f2b3b', '#0d0b13', '#050408'] : ['#ffffff', '#faf5e9', '#cdbfa3', '#6d5b43'];
    const brillo = negra ? '<path d="M24 38C29 22 44 15 58 18 45 22 35 29 30 43 28 48 22 45 24 38z" fill="#fff" opacity=".34"/>' : '<path d="M22 62C34 74 58 78 76 64M19 52C34 64 60 67 80 53" fill="none" stroke="#b7a684" stroke-width="1.6" opacity=".55"/><path d="M24 38C29 22 44 15 58 18 45 22 35 29 30 43 28 48 22 45 24 38z" fill="#fff"/>';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 2 98 100"><defs><radialGradient id="go-${negra ? 'n' : 'b'}" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="${luz}"/><stop offset=".48" stop-color="${base}"/><stop offset="1" stop-color="${honda}"/></radialGradient></defs><ellipse cx="55" cy="60" rx="42" ry="39" fill="rgb(40 18 0/.42)"/><circle cx="50" cy="50" r="45" fill="url(#go-${negra ? 'n' : 'b'})" stroke="${borde}" stroke-width="2.4"/>${brillo}</svg>`;
  };

  Goban.dibujar = (negra) => Nucleo.dibujo(piedra(negra));

  Nucleo.estilo('go-estilo', `
.gb-tablero{position:relative;aspect-ratio:1;border-radius:10px;background:radial-gradient(90% 80% at 30% 15%,rgb(255 244 206/.6),transparent 70%),repeating-linear-gradient(91.5deg,rgb(140 86 30/.1) 0 2px,transparent 2px 8px,rgb(140 86 30/.07) 8px 9.5px,transparent 9.5px 17px),linear-gradient(155deg,#f0cf8f,#dcae66 60%,#c89449);box-shadow:0 18px 24px -10px rgb(0 0 0/.65),inset 0 2px 0 rgb(255 250 228/.75),inset 0 -5px 0 rgb(120 72 22/.55),0 0 0 1px rgb(80 44 10/.7);user-select:none;touch-action:manipulation}
.gb-lineas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.gb-puntos{position:absolute;inset:2.4%;display:grid;grid:repeat(var(--n),minmax(0,1fr))/repeat(var(--n),minmax(0,1fr))}
.gb-tablero .gb-punto{position:relative;min-width:0;min-height:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;cursor:default}
.gb-libre{cursor:pointer}
.gb-piedra,.gb-fantasma,.gb-mini{background-position:center;background-size:contain;background-repeat:no-repeat}
.gb-piedra,.gb-fantasma{position:absolute;inset:1%;z-index:2;pointer-events:none}
.gb-negra{background-image:${Duelo.imagen(piedra(true))}}
.gb-blanca{background-image:${Duelo.imagen(piedra(false))}}
.gb-fantasma{opacity:.74;z-index:3}
.gb-punto.gb-mira::before{content:"";position:absolute;inset:-9%;z-index:1;border-radius:50%;box-shadow:0 0 0 3px #b3261e,0 0 0 5px rgb(255 250 230/.9)}
.gb-ultima .gb-piedra::after{content:"";position:absolute;inset:27%;border-radius:50%;border:2.5px solid #ffcf4d}
.gb-ultima .gb-blanca::after{border-color:#c2271c}
.gb-apuro .gb-piedra::before{content:"";position:absolute;inset:1%;border-radius:50%;box-shadow:0 0 0 2.5px #e8452f}
.gb-vedado::after{content:"";position:absolute;inset:33%;border:2px solid #7c2417;border-radius:3px;background:rgb(255 240 210/.6)}
.gb-muerta .gb-piedra{opacity:.42;scale:.86}
.gb-dueno::after{content:"";position:absolute;inset:32%;z-index:3;border-radius:3px;box-shadow:0 0 0 1.5px rgb(60 30 0/.6)}
.gb-de-b::after{background:#17131f}
.gb-de-w::after{background:#fffdf6}
.gb-marcando .gb-punto:has(.gb-piedra){cursor:pointer}
.gb-tira{flex:1;min-width:0;display:flex;align-items:center;gap:7px;min-height:28px}
.gb-mini{flex:none;width:27px;height:27px}
.gb-tira b{font:800 1.28rem/1 var(--t-font);font-variant-numeric:tabular-nums}
.gb-tira small{min-width:0;font-size:.8rem;font-weight:650;line-height:1.15}
.gb-tira em{flex:none;margin-left:auto;padding:.15rem .45rem;border-radius:99px;background:rgb(255 255 255/.16);font:700 .74rem/1.1 var(--t-font);white-space:nowrap}
.gb-tira em:empty{display:none}
.gb-tira em[data-si]{background:#1c8a55}
.gb .gb-poner{background:linear-gradient(#ffe39a,#f0b336);color:#2b1a05}
.gb .gb-corto{padding:0 11px}
@container (min-aspect-ratio:11/10){.gb-tira{flex-wrap:wrap}.gb-tira em{margin-left:0}.gb .du-mando{gap:6px}}
@media (prefers-reduced-motion:no-preference){
.gb-apuro .gb-piedra::before{animation:gb-late .8s ease-in-out infinite alternate}
@keyframes gb-late{to{opacity:.25}}
}
`);

  const portada = () => {
    const paso = 38;
    const sitio = (x, y) => [-2 + x * paso, 6 + y * paso];
    const lineas = Array.from({ length: 9 }, (_nada, i) => `M-2 ${6 + i * paso}H302M${-2 + i * paso} 6V310`).join('');
    const negras = [[2, 2], [3, 2], [4, 3], [4, 4], [3, 5], [2, 5], [6, 5], [6, 2]];
    const blancas = [[2, 3], [3, 3], [3, 4], [5, 3], [5, 4], [5, 2], [1, 4], [4, 5]];
    const pon = (clave) => ([x, y]) => {
      const [cx, cy] = sitio(x, y);
      return `<g transform="translate(${cx - 19} ${cy - 19}) scale(.38)"><use href="#go-p${clave}"/></g>`;
    };
    const dentro = (negra) => piedra(negra).replace(/^<svg[^>]*>|<\/svg>$/g, '').replaceAll('id="go-', 'id="go-p-').replaceAll('url(#go-', 'url(#go-p-');
    const [gx, gy] = sitio(4, 6);
    return `<defs><linearGradient id="go-madera" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d497"/><stop offset="1" stop-color="#cb974b"/></linearGradient><g id="go-pn">${dentro(true)}</g><g id="go-pb">${dentro(false)}</g></defs><rect width="300" height="400" fill="url(#go-madera)"/><path d="${lineas}" stroke="#5b3712" stroke-width="2.2" fill="none"/>${[[2, 2], [6, 2], [4, 4], [2, 6], [6, 6]].map(([x, y]) => `<circle cx="${sitio(x, y)[0]}" cy="${sitio(x, y)[1]}" r="5" fill="#5b3712"/>`).join('')}${negras.map(pon('n')).join('')}${blancas.map(pon('b')).join('')}<ellipse cx="${gx + 12}" cy="${gy + 26}" rx="44" ry="34" fill="rgb(50 20 0/.34)"/><g transform="translate(${gx - 48} ${gy - 58}) scale(.92)"><use href="#go-pn"/></g>`;
  };

  function montar(raiz, api) {
    const { el, svg, fx, texto } = api;
    const abajo = api.yo ?? 0;
    let vista = null;
    let lado = 0;
    let puntos = [];
    let avisado = false;
    let votando = false;
    let ordenes = [];
    const lineas = svg('svg', { class: 'gb-lineas', 'aria-hidden': 'true' });
    const rejilla = el('div', { class: 'gb-puntos' });
    const tablero = el('div', { class: 'gb-tablero', role: 'group', 'aria-label': texto('go.a.tablero') }, lineas, rejilla);
    const tiras = [0, 1].map(() => {
      const mini = el('span', { class: 'gb-mini', role: 'img' });
      const cifra = el('b', {}, '0');
      const pie = el('small');
      const nota = el('em');
      return { mini, cifra, pie, nota, nodo: el('div', { class: 'gb-tira' }, mini, cifra, pie, nota) };
    });
    const boton = (clase, clave, alPulsar, dentro) => el('button', { type: 'button', class: `du-boton ${clase}`, 'aria-label': texto(clave), hidden: true, onclick: alPulsar }, dentro);
    const poner = boton('gb-poner', 'go.b.poner', () => confirmar(), api.icono('visto'));
    const pasar = boton('gb-corto', 'go.b.pasar', () => void pasarTurno(), texto('go.b.pasar'));
    const votos = el('div', { style: { display: 'contents' } });
    const duelo = Duelo.armar(raiz, api, { clase: 'gb', centro: tablero, suya: tiras[1 - abajo].nodo, mia: tiras[abajo].nodo, mando: api.yo === null ? [] : [poner, pasar, votos] });

    const nombre = (i) => `${LETRAS[i % lado]}${lado - Math.floor(i / lado)}`;
    const letra = (asiento) => (asiento === vista.black ? 'b' : 'w');
    const piedraEn = (i) => puntos[i].querySelector('.gb-piedra');
    const enJuego = () => Boolean(api.meToca && vista?.phase === 'play' && !vista.over && vista.legal);
    const enMarcas = () => Boolean(api.yo !== null && vista?.phase === 'mark' && !vista.over);
    const libre = (i) => enJuego() && vista.legal.points.includes(i);

    function trazar() {
      lado = vista.size;
      tablero.style.setProperty('--n', lado);
      const margen = 100 / (2 * lado);
      const fin = 100 - margen;
      const donde = (k) => margen + (k * 100) / lado;
      lineas.setAttribute('viewBox', '-2.52 -2.52 105.04 105.04');
      lineas.replaceChildren(
        svg('path', { d: Array.from({ length: lado }, (_nada, k) => `M${margen} ${donde(k)}H${fin}M${donde(k)} ${margen}V${fin}`).join(''), fill: 'none', stroke: '#53310e', 'stroke-width': lado > 9 ? 0.34 : 0.42, 'stroke-linecap': 'square' }),
        svg('path', { d: `M${margen} ${margen}H${fin}V${fin}H${margen}Z`, fill: 'none', stroke: '#53310e', 'stroke-width': 0.85 }),
        ...MARCAS[lado].map(([x, y]) => svg('circle', { cx: donde(x), cy: donde(y), r: lado > 9 ? 0.95 : 1.2, fill: '#53310e' })),
      );
      puntos = Array.from({ length: lado * lado }, (_nada, i) => el('button', { type: 'button', class: 'gb-punto', data: { casilla: i, rotulo: nombre(i) } }));
      rejilla.replaceChildren(...puntos);
    }

    const toques = Duelo.dosToques(
      (i, firme) => {
        for (const nodo of rejilla.querySelectorAll('.gb-mira')) nodo.classList.remove('gb-mira');
        rejilla.querySelector('.gb-fantasma')?.remove();
        poner.hidden = i === null || !firme;
        pasar.hidden = !enJuego() || !poner.hidden;
        if (i === null || !libre(i)) return;
        puntos[i].append(el('span', { class: `gb-fantasma gb-${PIEDRAS[letra(api.yo)]}` }));
        if (!firme) return;
        puntos[i].classList.add('gb-mira');
        api.sonar('coger');
        api.anunciar(texto('go.n.elegido', { casilla: nombre(i) }));
        if (!avisado) duelo.aviso(texto('go.n.otra'));
        avisado = true;
      },
      (i) => api.actuar({ type: 'place', at: i }),
    );
    const pasos = api.flechas(rejilla, '.gb-punto');

    function confirmar() {
      const i = toques.elegido();
      if (i === null || !libre(i)) return;
      toques.limpiar();
      void api.actuar({ type: 'place', at: i });
    }

    async function pasarTurno() {
      if (!enJuego()) return;
      const cierra = vista.passes === 1;
      if (!(await api.confirmar({ titulo: texto(cierra ? 'go.c.cierra' : 'go.c.pasar'), detalle: texto(cierra ? 'go.c.cierra.detalle' : 'go.c.pasar.detalle'), aceptar: texto('go.b.pasar') }))) return;
      toques.limpiar();
      await api.actuar({ type: 'pass' });
    }

    async function votar(accion) {
      if (votando) return;
      votando = true;
      await api.actuar(accion);
      votando = false;
    }

    function rechazar(i) {
      toques.limpiar();
      const ocupado = vista.board[i] !== '.';
      duelo.aviso(texto(ocupado ? 'go.error.occupied' : vista.banned.includes(i) ? 'go.error.repeated' : 'go.error.suicide'));
      if (ocupado) void fx.sacudir(piedraEn(i), 3);
    }

    rejilla.addEventListener('pointermove', (evento) => {
      const i = Number(evento.target.closest('.gb-punto')?.dataset.casilla ?? -1);
      if (evento.pointerType !== 'mouse' || i < 0 || toques.elegido() !== null) return;
      if (!libre(i)) toques.limpiar();
      else if (!puntos[i].querySelector('.gb-fantasma')) toques.mirar(evento, i);
    });
    rejilla.addEventListener('pointerleave', (evento) => evento.pointerType === 'mouse' && toques.elegido() === null && toques.limpiar());
    rejilla.addEventListener('click', (evento) => {
      const nodo = evento.target.closest('.gb-punto');
      if (!nodo) return;
      const i = Number(nodo.dataset.casilla);
      if (enMarcas()) {
        if (vista.board[i] !== '.' && api.meToca) void votar({ type: 'mark', at: i });
        else if (!api.meToca) duelo.aviso(texto('go.n.esperas'));
        return;
      }
      if (!enJuego()) return;
      if (libre(i)) void toques.tocar(evento, i);
      else rechazar(i);
    });
    const quitarLupa = api.lupa(rejilla, {
      casillas: '.gb-punto',
      puede: () => lado > 9 && enJuego(),
      alElegir: (casilla) => {
        const i = Number(casilla);
        if (libre(i)) toques.elegir(i);
        else rechazar(i);
      },
    });

    function apurados() {
      if (vista.phase !== 'play' || vista.over || api.yo === null) return new Set();
      const tablero_ = Goban.on(lado);
      tablero_.load([...vista.board].map((signo) => '.bw'.indexOf(signo)));
      return new Set(puntos.flatMap((_nodo, i) => (vista.board[i] === letra(api.yo) && tablero_.trapped(tablero_.at[i]) ? [i] : [])));
    }

    function asentar() {
      const apuro = apurados();
      const contando = Boolean(vista.owners);
      tablero.classList.toggle('gb-marcando', enMarcas());
      puntos.forEach((nodo, i) => {
        const signo = vista.board[i];
        let ficha = piedraEn(i);
        if (signo === '.') ficha?.remove();
        else {
          if (!ficha) nodo.append((ficha = el('span')));
          ficha.className = `gb-piedra gb-${PIEDRAS[signo]}`;
        }
        const muerta = contando && vista.dead.includes(i);
        const dueno = contando && (signo === '.' || muerta) ? vista.owners[i] : '.';
        nodo.classList.toggle('gb-libre', libre(i));
        nodo.classList.toggle('gb-ultima', vista.last?.at === i && signo !== '.' && !contando);
        nodo.classList.toggle('gb-apuro', apuro.has(i));
        nodo.classList.toggle('gb-vedado', enJuego() && vista.banned.includes(i));
        nodo.classList.toggle('gb-muerta', muerta);
        nodo.classList.toggle('gb-dueno', dueno !== '.');
        nodo.classList.toggle('gb-de-b', dueno === 'b');
        nodo.classList.toggle('gb-de-w', dueno === 'w');
        const estados = [muerta && texto('go.a.muerta'), apuro.has(i) && texto('go.a.apuro'), dueno !== '.' && texto(`go.a.zona.${PIEDRAS[dueno]}`), enJuego() && vista.banned.includes(i) && texto('go.a.vedado')];
        nodo.setAttribute('aria-label', [nombre(i), signo === '.' ? texto('go.a.vacio') : texto(`go.a.${PIEDRAS[signo]}`), ...estados].filter(Boolean).join(', '));
      });
      pasos.repasar();
    }

    const conKomi = (asiento) => (asiento !== vista.black && vista.komi ? texto('go.t.komi', { n: vista.komi }) : '');

    function pintarTiras(animado) {
      tiras.forEach((tira, i) => {
        const signo = PIEDRAS[letra(i)];
        tira.mini.className = `gb-mini gb-${signo}`;
        tira.mini.setAttribute('aria-label', texto(`go.a.${signo}`));
        const valor = vista.scores ? vista.scores[i] : vista.captures[i];
        const antes = Number(tira.cifra.textContent);
        if (animado && antes !== valor) {
          void fx.contar(tira.cifra, antes, valor, { ms: 500 });
          void fx.latir(tira.cifra, 0.25);
        } else tira.cifra.textContent = String(valor);
        tira.pie.textContent = vista.scores ? api.cuantos('go.t.puntos', valor) : api.cuantos('go.t.presas', valor);
        const acuerdo = vista.phase === 'mark' && !vista.over && vista.agreed[i];
        tira.nota.textContent = acuerdo ? texto('go.t.acuerdo') : conKomi(i);
        tira.nota.toggleAttribute('data-si', acuerdo);
      });
    }

    function mandos() {
      const marcando = enMarcas() && api.meToca;
      poner.hidden = toques.elegido() === null;
      pasar.hidden = !enJuego() || !poner.hidden;
      ordenes = marcando
        ? [
            { id: 'seguir', etiqueta: texto('go.b.seguir'), inactiva: !vista.resumes, alPulsar: () => void votar({ type: 'resume' }) },
            { id: 'acuerdo', etiqueta: texto('go.b.acuerdo'), primaria: true, alPulsar: () => void votar({ type: 'agree' }) },
          ]
        : [];
      repartir();
    }

    function repartir() {
      const bajo = window.innerHeight <= 480 && window.innerWidth >= 560;
      api.acciones(bajo ? [] : ordenes);
      votos.replaceChildren(...(bajo ? ordenes.map((uno) => el('button', { type: 'button', class: `du-boton ${uno.primaria ? 'du-oro' : ''}`, disabled: uno.inactiva, onclick: uno.alPulsar }, uno.etiqueta)) : []));
    }

    async function colocar({ seat, at }) {
      if (piedraEn(at)) return;
      for (const nodo of rejilla.querySelectorAll('.gb-ultima')) nodo.classList.remove('gb-ultima');
      const ficha = el('span', { class: `gb-piedra gb-${PIEDRAS[letra(seat)]}` });
      puntos[at].append(ficha);
      puntos[at].style.zIndex = '6';
      await fx.animar(ficha, [{ translate: '0 -130%', scale: 1.6, opacity: 0 }, { translate: '0 0', scale: 1, opacity: 1 }], { ms: 190, curva: 'cubic-bezier(.5,0,.9,.7)' });
      puntos[at].style.zIndex = '';
      puntos[at].classList.add('gb-ultima');
      api.sonar('ficha');
      api.vibrar(10);
      void fx.onda(puntos[at], { color: 'rgb(255 246 214/.9)', tam: 84 });
      if (seat !== api.yo) api.anunciar(texto('go.n.puso', { nombre: api.nombre(seat), casilla: nombre(at) }));
    }

    async function comer({ seat, points }) {
      api.sonar('comer');
      api.vibrar([12, 20, 26]);
      const meta = tiras[seat].cifra;
      const vuelos = points.map((i, k) => {
        const ficha = piedraEn(i);
        if (!ficha) return null;
        fx.particulas('polvo', puntos[i], { cuantas: 5 });
        const vuelo = fx.volar(ficha, puntos[i], meta, { arco: 0.25, apagar: true, retraso: k * 45 });
        ficha.remove();
        return vuelo;
      });
      if (points.length > 3) {
        fx.particulas('chispas', puntos[points[0]], { cuantas: 40 });
        void fx.sacudir(tablero, 4);
        api.globo(seat, texto('go.g.come', { n: points.length }), 1500);
      }
      api.anunciar(api.cuantos('go.n.come', points.length, { nombre: api.nombre(seat) }));
      await Promise.race([Promise.all(vuelos), fx.pausa(620)]);
      pintarTiras(true);
    }

    function repasarZonas(base) {
      const lejos = (i) => Math.abs((i % lado) - (base % lado)) + Math.abs(Math.floor(i / lado) - Math.floor(base / lado));
      puntos.forEach((nodo, i) => {
        if (nodo.classList.contains('gb-dueno')) void fx.animar(nodo, [{ opacity: 0.2, scale: 0.4 }, { opacity: 1, scale: 1 }], { muelle: 'vivo', retraso: lejos(i) * 38 });
      });
      for (let k = 0; k < 5; k += 1) void fx.pausa(k * 120).then(() => api.sonar('moneda'));
      return fx.pausa(900);
    }

    async function pintar(foto, eventos, { entrada } = {}) {
      if (!foto.view) return;
      const antes = vista;
      const de = (tipo) => eventos.find(({ type }) => type === tipo);
      vista = foto.view;
      if (lado !== vista.size) trazar();
      if (antes && (eventos.length || entrada || antes.board !== vista.board || antes.phase !== vista.phase)) toques.limpiar();
      puntos.forEach((nodo, i) => nodo.classList.toggle('gb-libre', libre(i)));
      duelo.pintar(foto, eventos);
      if (antes && !entrada) {
        if (de('place')) await colocar(de('place'));
        if (de('capture')) await comer(de('capture'));
      }
      asentar();
      pintarTiras(false);
      mandos();
      const estreno = entrada || Boolean(de('start'));
      if (estreno) {
        api.sonar('barajar');
        void fx.animar(lineas, [{ opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1 }], { muelle: 'vivo' });
        rejilla.querySelectorAll('.gb-piedra').forEach((ficha, k) => void fx.animar(ficha, [{ opacity: 0, translate: '0 -60px' }, { opacity: 1, translate: '0 0' }], { muelle: 'rebote', retraso: 200 + k * 120 }));
      }
      const pase = de('pass');
      if (pase) {
        api.globo(pase.seat, texto('go.g.paso'), 1500);
        api.sonar('voltear');
        if (vista.phase === 'play' && pase.seat !== api.yo && api.yo !== null) duelo.aviso(texto('go.n.paso', { nombre: api.nombre(pase.seat) }));
      }
      if (de('mark')) {
        await repasarZonas(Math.floor((lado * lado) / 2));
        if (api.yo !== null && !vista.over) duelo.aviso(texto('go.n.marca'));
      }
      const toque = de('toggle');
      if (toque) {
        api.sonar(toque.dead ? 'voltear' : 'ficha');
        for (const i of toque.points) void fx.latir(piedraEn(i), 0.2);
        api.anunciar(api.cuantos(toque.dead ? 'go.n.muertas' : 'go.n.vivas', toque.points.length, { nombre: api.nombre(toque.seat) }));
      }
      const acuerdo = de('agree');
      if (acuerdo) {
        api.globo(acuerdo.seat, texto('go.g.acuerdo'), 1300);
        api.sonar('listo');
      }
      const sigue = de('resume');
      if (sigue) {
        api.globo(sigue.seat, texto('go.g.sigue'), 1500);
        duelo.aviso(texto('go.n.sigue', { nombre: api.nombre(vista.turn[0]) }));
      }
      if (vista.over && vista.scores && de('end')) {
        tiras.forEach(({ cifra }, i) => void fx.contar(cifra, 0, vista.scores[i], { ms: 900 }));
        await repasarZonas(0);
      }
    }

    return {
      pintar,
      redimensionar: () => vista && repartir(),
      destruir() {
        quitarLupa();
        pasos.quitar();
        duelo.quitar();
      },
    };
  }

  const recuento = (clave) => ({ view }) => {
    const [negras, blancas] = [view.scores[view.black], view.scores[1 - view.black]];
    return Nucleo.texto(clave, { negras, blancas, komi: view.komi });
  };

  Mesa.registrar('go', {
    color: '#b07a34',
    portada,
    opciones: [
      { id: 'size', tipo: 'eleccion', etiqueta: T['go.o.tablero'], valores: [9, 13].map((valor) => ({ valor, etiqueta: `${valor} × ${valor}` })), inicial: 9 },
      { id: 'handicap', tipo: 'eleccion', etiqueta: T['go.o.ventaja'], ayuda: T['go.o.ventaja.ayuda'], valores: [0, 2, 3, 4, 5].map((valor) => ({ valor, etiqueta: valor ? String(valor) : T['go.o.sin'] })), inicial: 0 },
      { id: 'komi', tipo: 'eleccion', etiqueta: T['go.o.komi'], ayuda: T['go.o.komi.ayuda'], valores: [0, 5, 6, 7].map((valor) => ({ valor, etiqueta: String(valor) })), inicial: 7, si: (opciones) => !opciones.handicap },
      Duelo.empieza('go.o.negras'),
    ],
    motivos: { ...Duelo.motivos, score: recuento('go.fin.score'), even: recuento('go.fin.even') },
    errores: Object.fromEntries(['occupied', 'suicide', 'repeated', 'no_stone', 'wrong_phase'].map((codigo) => [codigo, T[`go.error.${codigo}`]])),
    estado(foto, api) {
      if (foto.status !== 'playing' || !foto.view || api.yo === null) return '';
      if (foto.view.phase === 'mark') return api.texto(api.meToca ? 'go.e.marca' : 'go.e.espera');
      if (!api.meToca) return '';
      return api.texto(foto.view.passes ? 'go.e.responde' : 'go.e.juega');
    },
    montar,
  });
}
