{
  const MARGENES = [8, 22.5, 37];
  const PUNTOS = MARGENES.flatMap((m) => [[m, m], [50, m], [100 - m, m], [100 - m, 50], [100 - m, 100 - m], [50, 100 - m], [m, 100 - m], [m, 50]]);
  const SURCOS = `${MARGENES.map((m) => `M${m} ${m}H${100 - m}V${100 - m}H${m}Z`).join('')}M50 8V37M50 63V92M8 50H37M63 50H92`;

  function ficha(asiento) {
    const [luz, base, honda, borde, surco] = asiento ? ['#7d7694', '#383248', '#191522', '#08060d', '#a39cc0'] : ['#fffefa', '#fbeccd', '#d9b981', '#43291a', '#b98d52'];
    const relieve = asiento ? `<path d="M34 31L66 63M66 31L34 63" stroke="${surco}" stroke-width="6" stroke-linecap="round"/>` : `<circle cx="50" cy="47" r="17" fill="none" stroke="${surco}" stroke-width="5"/><circle cx="50" cy="47" r="5" fill="${surco}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 2 96 98"><defs><radialGradient id="a" cx=".36" cy=".26" r=".85"><stop offset="0" stop-color="${luz}"/><stop offset=".5" stop-color="${base}"/><stop offset="1" stop-color="${honda}"/></radialGradient></defs><ellipse cx="53" cy="63" rx="43" ry="34" fill="rgb(0 0 0/.38)"/><path d="M8 47V56A42 38 0 0 0 92 56V47Z" fill="${honda}" stroke="${borde}" stroke-width="3"/><ellipse cx="50" cy="47" rx="42" ry="40" fill="url(#a)" stroke="${borde}" stroke-width="3"/><ellipse cx="50" cy="47" rx="31" ry="29" fill="none" stroke="${surco}" stroke-width="2.6"/>${relieve}<path d="M17 38A36 34 0 0 1 46 12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="${asiento ? 0.5 : 0.95}"/></svg>`;
  }

  Nucleo.estilo('mo-estilo', `
.mo-tablero{position:relative;aspect-ratio:1;border-radius:20px;background:radial-gradient(80% 70% at 35% 20%,rgb(255 246 216/.55),transparent 70%),repeating-linear-gradient(93deg,rgb(120 74 30/.09) 0 3px,transparent 3px 9px,rgb(120 74 30/.06) 9px 11px,transparent 11px 19px),linear-gradient(150deg,#e9c994,#cf9f63 60%,#b98649);box-shadow:0 18px 24px -10px rgb(0 0 0/.65),inset 0 2px 0 rgb(255 250 230/.7),inset 0 -5px 9px rgb(80 40 10/.45),0 0 0 1px rgb(60 30 8/.6);touch-action:none;user-select:none}
.mo-surcos{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.mo-surcos path,.mo-surcos line{fill:none;stroke-linecap:round;stroke-linejoin:round}
.mo-luz{stroke:rgb(255 250 226/.85);stroke-width:1.5;transform:translate(.25px,.55px)}
.mo-hondo{stroke:#5f3714;stroke-width:1.5}
.mo-fondo{stroke:#8b5726;stroke-width:.7}
.mo-molino{stroke:#ffd247;stroke-width:1.9;filter:drop-shadow(0 0 1.6px #fff3b0) drop-shadow(0 0 3px #ff9d1f)}
.mo-tablero .mo-punto{position:absolute;width:14.4%;height:14.4%;min-height:0;min-width:0;padding:0;border:0;border-radius:50%;translate:-50% -50%;background:none;cursor:default}
.mo-punto::before{content:"";position:absolute;inset:32%;border-radius:50%;background:radial-gradient(circle at 40% 32%,#4a2a0e,#7d4c1f);box-shadow:inset 0 2px 3px rgb(0 0 0/.55),0 1px 0 rgb(255 250 226/.85)}
.mo-ficha,.mo-fantasma{position:absolute;inset:4%;z-index:1;background-position:center;background-size:contain;background-repeat:no-repeat}
.mo-j0{background-image:${Duelo.imagen(ficha(0))}}
.mo-j1{background-image:${Duelo.imagen(ficha(1))}}
.mo-fantasma{opacity:.72;pointer-events:none}
.mo-libre{cursor:pointer}
.mo-libre::before,.mo-punto.fx-destino::before{inset:27%;background:#8ff0b5;box-shadow:0 0 0 2.5px #14502f,0 0 10px rgb(143 240 181/.9)}
.mo-punto.fx-encima::before{inset:12%;box-shadow:0 0 0 3px #fff,0 0 0 6px #14502f}
.mo-movil .mo-ficha{cursor:grab}
.mo-movil::after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 2px rgb(20 80 47/.75);pointer-events:none}
.mo-mira::before,.mo-origen::before{box-shadow:0 0 0 3px #ffd247,0 0 10px 3px rgb(255 190 50/.9)}
.mo-ficha.fx-elegida:not(.fx-cogida){scale:1.14;translate:0 -7%}
.mo-punto:has(.fx-elegida)::after{content:"";position:absolute;inset:-3%;border-radius:50%;box-shadow:0 0 0 3px #14803f}
.mo-ultima::after{content:"";position:absolute;inset:-2%;border-radius:50%;box-shadow:0 0 0 2.5px #fff6cf,0 0 8px 2px rgb(255 190 50/.8);pointer-events:none}
.mo-origen::before{inset:26%}
.mo-diana{cursor:pointer}
.mo-tablero .mo-diana::after{content:"";position:absolute;inset:-7%;z-index:2;border-radius:50%;border:3px solid #ff4a30;box-shadow:0 0 0 1.5px #fff,inset 0 0 0 1.5px #fff;background:linear-gradient(#ff4a30,#ff4a30) center/3px 28% no-repeat,linear-gradient(#ff4a30,#ff4a30) center/28% 3px no-repeat;animation:mo-late .6s ease-in-out infinite alternate;pointer-events:none}
.mo-tablero .mo-diana.mo-mira::after{animation:none;inset:-12%;border-width:5px;background-color:rgb(255 60 36/.35)}
@keyframes mo-late{to{scale:.9}}
.mo-candado{position:absolute;right:-4%;top:-4%;z-index:3;width:44%;aspect-ratio:1;display:grid;place-items:center;border-radius:50%;background:#fff6df;color:#4a2a0e;box-shadow:0 1px 4px rgb(0 0 0/.55)}
.mo-candado svg{width:74%;height:74%}
.mo-fase{position:absolute;left:50%;top:50%;translate:-50% -50%;width:23%;aspect-ratio:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;color:#4d2b0d;font:800 min(.86rem,3.9cqmin)/1.05 var(--t-font);text-align:center;text-shadow:0 1px 0 rgb(255 250 226/.8);pointer-events:none}
.mo-pasos{display:flex;gap:5px}
.mo-pasos i{width:9px;height:9px;border-radius:50%;background:rgb(77 43 13/.3)}
.mo-pasos i.mo-aqui{width:20px;border-radius:9px;background:#4d2b0d}
.mo-fase.mo-quita{color:#a81f0c}
.mo-tira{flex:1;min-width:0;display:flex;align-items:center;gap:7px;min-height:28px}
.mo-mini{flex:none;width:27px;height:28px;background-position:center;background-size:contain;background-repeat:no-repeat}
.mo-tira b{font:800 1.3rem/1 var(--t-font);font-variant-numeric:tabular-nums}
.mo-mano,.mo-presas{display:flex;align-items:center;padding-right:9px;min-width:0}
.mo-mano i,.mo-presas i{flex:none;width:19px;height:20px;margin-right:-9px;background-position:center;background-size:contain;background-repeat:no-repeat}
.mo-mano{flex:1}
.mo-presas:not(:empty)::before{content:"×";margin-right:4px;font-weight:800;opacity:.75}
@container (min-aspect-ratio:11/10){.mo-tira{flex-wrap:wrap}.mo-mano{flex:1 1 60%}}
@media (prefers-reduced-motion:reduce){.mo-tablero .mo-diana::after{animation:none}}
`);

  const lugar = (i) => T[`molino.anillo${Math.floor(i / 8)}`].replace('{lado}', T[`molino.lado${i % 8}`]);

  function montar(raiz, api) {
    const { el, svg, fx, texto } = api;
    const abajo = api.yo ?? 0;
    let vista = null;
    let serie = 0;
    let faseVista = '';
    let avisado = false;
    const surcos = svg('svg', { class: 'mo-surcos', viewBox: '0 0 100 100', 'aria-hidden': 'true' }, ['mo-luz', 'mo-hondo', 'mo-fondo'].map((clase) => svg('path', { class: clase, d: SURCOS })));
    const lineas = svg('g');
    surcos.append(lineas);
    const puntos = PUNTOS.map(([x, y], i) => el('button', { type: 'button', class: 'mo-punto', data: { casilla: i }, style: { left: `${x}%`, top: `${y}%` } }));
    const rotulo = el('span');
    const etapas = [0, 1, 2].map(() => el('i'));
    const fase = el('div', { class: 'mo-fase', 'aria-hidden': 'true' }, el('span', { class: 'mo-pasos' }, etapas), rotulo);
    const tablero = el('div', { class: 'mo-tablero', role: 'group', 'aria-label': texto('molino.tablero') }, surcos, fase, puntos);
    const tiras = [0, 1].map((i) => {
      const cifra = el('b');
      const mano = el('span', { class: 'mo-mano' });
      const presas = el('span', { class: 'mo-presas' });
      return { cifra, mano, presas, nodo: el('div', { class: 'mo-tira', role: 'img' }, el('span', { class: `mo-mini mo-j${i}` }), cifra, mano, presas) };
    });
    const duelo = Duelo.armar(raiz, api, { clase: 'mo', tablas: true, centro: tablero, suya: tiras[1 - abajo].nodo, mia: tiras[abajo].nodo });
    const legal = () => (api.meToca ? (vista?.legal ?? {}) : {});
    const fichaEn = (i) => puntos[i]?.querySelector('.mo-ficha') ?? null;
    const deFicha = (id) => puntos.findIndex((nodo) => nodo.querySelector(`[data-pieza="${id}"]`));
    const destinos = (id) => {
      const de = deFicha(id);
      return (legal().moves ?? []).filter(({ from }) => from === de).map(({ to }) => to);
    };

    const toques = Duelo.dosToques(
      (i, firme) => {
        for (const nodo of tablero.querySelectorAll('.mo-mira')) nodo.classList.remove('mo-mira');
        tablero.querySelector('.mo-fantasma')?.remove();
        if (i === null) return;
        puntos[i].classList.add('mo-mira');
        const quita = Boolean(legal().remove);
        if (!quita) puntos[i].append(el('span', { class: `mo-fantasma mo-j${api.yo}` }));
        if (!firme) return;
        api.sonar('coger');
        if (quita) void fx.sacudir(fichaEn(i), 3);
        if (quita || !avisado) duelo.aviso(texto(quita ? 'molino.otra.quitar' : 'molino.otra.poner'));
        if (!quita) avisado = true;
      },
      (i) => api.actuar({ type: legal().remove ? 'remove' : 'place', at: i }),
    );
    const jugadas = api.jugadas(tablero, {
      puede: () => Boolean(legal().moves),
      legales: destinos,
      alMover: (id, a) => api.actuar({ type: 'move', from: deFicha(id), to: Number(a) }),
    });
    const pasos = api.flechas(tablero, '.mo-punto');

    tablero.addEventListener('pointermove', (evento) => {
      const i = Number(evento.target.closest('.mo-punto')?.dataset.casilla ?? -1);
      if (evento.pointerType !== 'mouse' || i < 0 || puntos[i].classList.contains('mo-mira')) return;
      if ((legal().place ?? legal().remove)?.includes(i)) toques.mirar(evento, i);
    });
    tablero.addEventListener('pointerleave', (evento) => evento.pointerType === 'mouse' && toques.limpiar());
    tablero.addEventListener('click', (evento) => {
      const nodo = evento.target.closest('.mo-punto');
      if (!nodo || !api.meToca || !vista?.legal) return;
      const i = Number(nodo.dataset.casilla);
      const { place, remove, moves } = vista.legal;
      const dueno = vista.board[i];
      if (moves) {
        const pieza = fichaEn(i);
        if (jugadas.elegida() === null && dueno === String(api.yo) && !destinos(pieza.dataset.pieza).length) {
          void fx.sacudir(pieza, 4);
          duelo.aviso(texto('molino.quieta'));
        }
        return;
      }
      if ((place ?? remove).includes(i)) {
        void toques.tocar(evento, i);
        return;
      }
      toques.limpiar();
      if (place) duelo.aviso(texto('molino.ocupado'));
      else duelo.aviso(texto(dueno === String(1 - api.yo) ? 'molino.protegida' : 'molino.quita.rival'));
    });

    function crear(asiento) {
      serie += 1;
      return el('span', { class: `mo-ficha mo-j${asiento}`, data: { pieza: `m${serie}`, de: asiento } });
    }

    function asentar() {
      const { place = [], remove = null, moves = [] } = legal();
      const moviles = new Set(moves.map(({ from }) => from));
      puntos.forEach((nodo, i) => {
        const dueno = vista.board[i];
        const actual = fichaEn(i);
        if (dueno === '.') actual?.remove();
        else if (actual?.dataset.de !== dueno) {
          actual?.remove();
          nodo.append(crear(dueno));
        }
        const diana = Boolean(remove?.includes(i));
        const protegida = Boolean(remove) && dueno === String(1 - api.yo) && !diana;
        nodo.classList.toggle('mo-libre', place.includes(i));
        nodo.classList.toggle('mo-movil', moviles.has(i));
        nodo.classList.toggle('mo-diana', diana);
        nodo.classList.toggle('mo-ultima', vista.last?.to === i && dueno !== '.');
        nodo.classList.toggle('mo-origen', vista.last?.from === i);
        nodo.querySelector('.mo-candado')?.remove();
        if (protegida) nodo.append(el('span', { class: 'mo-candado' }, api.icono('candado', { tam: 14, grosor: 2.6 })));
        nodo.setAttribute('aria-label', [lugar(i), dueno === '.' ? texto('molino.vacio') : texto(`molino.color${dueno}`), diana ? texto('molino.quitable') : protegida ? texto('molino.enmolino') : ''].filter(Boolean).join(', '));
      });
      pasos.repasar();
    }

    function trazar(nuevos = []) {
      const claves = new Set(nuevos.map((linea) => linea.join()));
      lineas.replaceChildren(
        ...vista.mills.map((linea) => {
          const [[x1, y1], , [x2, y2]] = linea.map((i) => PUNTOS[i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
          const largo = Math.hypot(x2 - x1, y2 - y1);
          const trazo = svg('line', { class: 'mo-molino', x1, y1, x2, y2, 'stroke-dasharray': largo.toFixed(1) });
          if (claves.has(linea.join())) void fx.animar(trazo, [{ strokeDashoffset: largo, strokeWidth: 5 }, { strokeDashoffset: 0, strokeWidth: 5, offset: 0.6 }, { strokeDashoffset: 0, strokeWidth: 1.9 }], { ms: 620, curva: 'ease-out' });
          return trazo;
        }),
      );
    }

    function rellenar(caja, cuantas, asiento) {
      while (caja.childElementCount > cuantas) caja.lastChild.remove();
      while (caja.childElementCount < cuantas) caja.append(el('i', { class: `mo-j${asiento}` }));
    }

    const etapaDe = (asiento) => (vista.phase === 'place' || vista.hand[asiento] > 0 ? 0 : vista.flying[asiento] ? 2 : 1);

    function pintarTiras() {
      tiras.forEach((tira, i) => {
        tira.cifra.textContent = String(vista.onBoard[i] + vista.hand[i]);
        rellenar(tira.mano, vista.hand[i], i);
        rellenar(tira.presas, vista.removed[i], 1 - i);
        tira.nodo.setAttribute('aria-label', texto('molino.cuenta', { color: texto(`molino.color${i}`), tablero: vista.onBoard[i], mano: vista.hand[i], quitadas: vista.removed[i] }));
      });
      const actor = vista.turn[0] ?? abajo;
      const etapa = etapaDe(actor);
      const quita = vista.phase === 'remove';
      etapas.forEach((nodo, i) => nodo.classList.toggle('mo-aqui', i === etapa));
      fase.classList.toggle('mo-quita', quita);
      rotulo.textContent = texto(quita ? 'molino.fase.quita' : `molino.fase${etapa}`);
      const mia = api.yo === null ? '' : `${etapaDe(api.yo)}`;
      if (faseVista && mia && mia !== faseVista && !vista.over && mia !== '0') duelo.aviso(texto(`molino.explica${mia}`));
      faseVista = mia;
    }

    async function animar(eventos) {
      for (const evento of eventos) {
        const { type, seat, at } = evento;
        if (type === 'place' && !fichaEn(at)) {
          const desde = tiras[seat].mano.lastElementChild;
          const pieza = crear(seat);
          const origen = desde ? fx.centro(desde) : null;
          desde?.remove();
          puntos[at].append(pieza);
          if (origen) await fx.llevar(pieza, origen, { arco: 0.2, muelle: 'firme', alzar: 0.3 });
          api.sonar('ficha');
          fx.particulas('polvo', puntos[at], { cuantas: 8 });
        }
        if (type === 'move') {
          const pieza = fichaEn(evento.from);
          if (!pieza) continue;
          await Duelo.mover(fx, pieza, puntos[evento.dest], { arco: evento.fly ? 0.4 : 0, alzar: evento.fly ? 0.5 : 0.08 });
          api.sonar('ficha');
          if (evento.fly) fx.particulas('polvo', puntos[evento.dest], { cuantas: 14 });
        }
        if (type === 'mill') await moler(evento);
        if (type === 'capture') {
          const pieza = fichaEn(at);
          if (!pieza) continue;
          api.sonar('comer');
          fx.particulas('chispas', puntos[at], { cuantas: 30 });
          void fx.sacudir(tablero, 5);
          const caja = tiras[seat].presas.getBoundingClientRect();
          void fx.volar(pieza, pieza, { x: caja.right - 12, y: caja.top + caja.height / 2, ancho: 19, alto: 20 }, { arco: 0.3, vueltas: 1, apagar: true });
          pieza.remove();
        }
      }
    }

    async function moler({ seat, lines }) {
      trazar(lines);
      api.sonar('listo');
      api.vibrar([22, 30, 50]);
      const fichas = [...new Set(lines.flat())];
      fichas.forEach((i, j) => {
        void fx.animar(fichaEn(i), [{ scale: 1 }, { scale: 1.28 }, { scale: 1 }], { ms: 360, retraso: j * 90 });
        void fx.pausa(j * 90).then(() => fx.particulas('chispas', puntos[i], { cuantas: 20, colores: ['#fff6cf', '#ffd247', '#ff9d1f'] }));
      });
      void fx.onda(puntos[fichas[1]], { color: '#ffd247', tam: 240, ms: 800 });
      api.globo(seat, texto('molino.globo'), 1600);
      await fx.pausa(520);
    }

    function levantar() {
      const pierde = 1 - vista.over.winners[0];
      puntos.forEach((_nodo, i) => {
        if (vista.board[i] === String(pierde)) void fx.animar(fichaEn(i), [{ rotate: '0deg', scale: 1, filter: 'none' }, { rotate: '18deg', scale: 0.86, filter: 'grayscale(1)', offset: 0.5 }, { rotate: '0deg', scale: 1, filter: 'none' }], { ms: 800 });
        if (vista.board[i] === String(1 - pierde)) void fx.animar(fichaEn(i), [{ translate: '0 0' }, { translate: '0 -34%' }, { translate: '0 0' }], { ms: 420, retraso: (i % 8) * 50 });
      });
      return fx.pausa(700);
    }

    async function pintar(foto, eventos, { entrada } = {}) {
      if (!foto.view) return;
      const estreno = entrada || eventos.some(({ type }) => type === 'start');
      const cambia = eventos.some(({ type }) => ['place', 'move', 'capture'].includes(type));
      if (vista && (cambia || estreno)) {
        toques.limpiar();
        jugadas.soltar();
      }
      const antes = vista;
      vista = foto.view;
      duelo.pintar(foto, eventos);
      if (antes && cambia && !estreno) {
        for (const nodo of puntos) nodo.classList.remove('mo-libre', 'mo-diana', 'mo-movil', 'mo-ultima', 'mo-origen');
        for (const candado of tablero.querySelectorAll('.mo-candado')) candado.remove();
        await animar(eventos);
      }
      asentar();
      trazar();
      pintarTiras();
      if (estreno) {
        faseVista = '';
        api.sonar('barajar');
        const surco = surcos.querySelector('.mo-hondo');
        void fx.animar(surco, [{ strokeDasharray: '0 300' }, { strokeDasharray: '300 0' }], { ms: 800, curva: 'ease-out' });
        for (const { mano } of tiras) [...mano.children].forEach((pieza, i) => void fx.animar(pieza, [{ opacity: 0, translate: '-40px 0' }, { opacity: 1, translate: '0 0' }], { muelle: 'vivo', retraso: i * 45 }));
      }
      const { last } = vista;
      if (cambia && last && last.seat !== api.yo) api.anunciar(`${api.nombre(last.seat)}: ${lugar(last.to)}`);
      const molino = eventos.find(({ type }) => type === 'mill');
      if (molino && molino.seat === api.yo && legal().remove) duelo.aviso(texto('molino.quita'));
      if (vista.over && !vista.over.draw && eventos.some(({ type }) => type === 'end')) await levantar();
    }

    return {
      pintar,
      destruir() {
        jugadas.quitar();
        pasos.quitar();
        duelo.quitar();
      },
    };
  }

  Duelo.dibujos.molino = { PUNTOS, SURCOS };

  Mesa.registrar('molino', {
    opciones: [{ id: 'fly', tipo: 'interruptor', etiqueta: T['molino.volar'], ayuda: T['molino.volar.ayuda'], inicial: true }, Duelo.empieza()],
    motivos: { ...Duelo.motivos, ...Object.fromEntries(['few_pieces', 'blocked', 'no_progress'].map((motivo) => [motivo, T[`molino.motivo.${motivo}`]])) },
    errores: { not_adjacent: T['molino.error.lejos'], occupied: T['molino.ocupado'], not_rival_piece: T['molino.quita.rival'], in_mill: T['molino.protegida'] },
    estado(foto, api) {
      if (foto.status !== 'playing' || !api.meToca || !foto.view) return '';
      if (foto.view.draw?.by === api.yo) return T['ajedrez.duelo.ahora'];
      const { phase, flying } = foto.view;
      return T[phase === 'remove' ? 'molino.estado.quita' : phase === 'place' ? 'molino.estado0' : flying[api.yo] ? 'molino.estado2' : 'molino.estado1'];
    },
    montar,
  });
}
