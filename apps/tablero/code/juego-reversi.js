{
  function disco(negra) {
    const [luz, base, honda, borde, surco] = negra ? ['#7a7396', '#322d44', '#17131f', '#08060d', '#8f88ad'] : ['#ffffff', '#fbf3e0', '#dcc69c', '#4a3524', '#cfae76'];
    const relieve = negra ? `<path d="M50 30L66 47L50 64L34 47Z" fill="none" stroke="${surco}" stroke-width="3.2" stroke-linejoin="round"/>` : `<circle cx="50" cy="47" r="15" fill="none" stroke="${surco}" stroke-width="3.2"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="3 3 94 94"><defs><radialGradient id="a" cx=".36" cy=".26" r=".85"><stop offset="0" stop-color="${luz}"/><stop offset=".5" stop-color="${base}"/><stop offset="1" stop-color="${honda}"/></radialGradient></defs><ellipse cx="52" cy="57" rx="43" ry="38" fill="rgb(0 20 8/.42)"/><circle cx="50" cy="51" r="42" fill="${negra ? '#f5ead2' : '#1d1927'}" stroke="${borde}" stroke-width="2.5"/><circle cx="50" cy="47" r="42" fill="url(#a)" stroke="${borde}" stroke-width="2.5"/><circle cx="50" cy="47" r="32" fill="none" stroke="${surco}" stroke-opacity=".8" stroke-width="2.2"/>${relieve}<path d="M18 37A35 35 0 0 1 45 12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="${negra ? 0.5 : 0.95}"/></svg>`;
  }

  Nucleo.estilo('re-estilo', `
.re-tablero{position:relative;padding:7px;border-radius:14px;background:linear-gradient(135deg,#5c4030,#2a1a12 55%,#48301f);box-shadow:0 18px 24px -10px rgb(0 0 0/.65),0 2px 0 rgb(255 255 255/.22) inset,0 0 0 1px rgb(20 8 4/.6);user-select:none}
.re-pano{position:relative;display:grid;grid:repeat(8,minmax(0,1fr))/repeat(8,minmax(0,1fr));aspect-ratio:1;border-radius:7px;background:radial-gradient(90% 80% at 45% 25%,#3fae76,#1f7f50 60%,#125c38);box-shadow:inset 0 3px 12px rgb(0 20 8/.7),0 0 0 1.5px #d7b26c;touch-action:manipulation}
.re-pano::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 25% 25%,#0c4226 3.5px,transparent 4px),radial-gradient(circle at 75% 25%,#0c4226 3.5px,transparent 4px),radial-gradient(circle at 25% 75%,#0c4226 3.5px,transparent 4px),radial-gradient(circle at 75% 75%,#0c4226 3.5px,transparent 4px)}
.re-tablero .re-casilla{position:relative;display:block;min-width:0;min-height:0;padding:0;border:0;border-radius:0;background:none;box-shadow:inset 1px 1px 0 rgb(170 255 205/.16),inset -1px -1px 0 rgb(0 30 12/.5);cursor:default}
.re-disco{position:absolute;inset:6%;z-index:1;background-position:center;background-size:contain;background-repeat:no-repeat}
.re-negra{background-image:${Duelo.imagen(disco(true))}}
.re-blanca{background-image:${Duelo.imagen(disco(false))}}
.re-ultima::before{content:"";position:absolute;inset:0;background:rgb(255 210 90/.3);box-shadow:inset 0 0 0 2.5px #ffd668}
.re-tablero .re-legal{cursor:pointer}
.re-legal::after{content:attr(data-gana);position:absolute;inset:27%;display:grid;place-items:center;border-radius:50%;border:2px solid rgb(225 255 236/.85);background:rgb(6 60 32/.35);color:#f2fff7;font:800 .78rem/1 var(--t-font)}
.re-pano:not(.re-pistas) .re-legal::after{content:"";inset:39%;background:rgb(225 255 236/.75);border:0}
.re-legal.re-mira::after{content:"";display:none}
.re-fantasma{position:absolute;inset:6%;z-index:1;background-position:center;background-size:contain;background-repeat:no-repeat;opacity:.72;pointer-events:none}
.re-mira{box-shadow:inset 0 0 0 3px #ffd668!important}
.re-vuelca::after{content:"";position:absolute;inset:2%;border-radius:50%;box-shadow:0 0 0 3px #ffd668,0 0 10px 2px rgb(255 214 104/.8);z-index:2;pointer-events:none;animation:re-late .5s ease-in-out infinite alternate}
@keyframes re-late{to{opacity:.4}}
.re-moneda{position:absolute;inset:6%;z-index:6;transform-style:preserve-3d;pointer-events:none}
.re-moneda i{position:absolute;inset:0;border-radius:50%;background-position:center;background-size:contain;background-repeat:no-repeat;backface-visibility:hidden}
.re-moneda .re-canto{inset:4%;background:#1a1624;backface-visibility:visible}
.re-moneda .re-canto+.re-canto{background:#efe2c6}
.re-tira{flex:1;min-width:0;display:flex;align-items:center;gap:8px;min-height:28px}
.re-mini{flex:none;width:28px;height:28px;background-position:center;background-size:contain;background-repeat:no-repeat}
.re-tira b{font:800 1.42rem/1 var(--t-font);font-variant-numeric:tabular-nums;min-width:1.75rem}
.re-barra{height:12px;border-radius:99px;width:calc((100cqw - 205px)*var(--parte));min-width:4px;transition:width .6s cubic-bezier(.2,.8,.2,1);box-shadow:inset 0 1px 0 rgb(255 255 255/.4),0 1px 3px rgb(0 0 0/.5)}
.re-barra-negra{background:linear-gradient(#5d5678,#1d1929);outline:1.5px solid rgb(255 255 255/.45)}
.re-barra-blanca{background:linear-gradient(#fff,#e3d0a8)}
.re .re-ojo[aria-pressed=true]{background:linear-gradient(#ffe39a,#f0b336);color:#2b1a05}
@container (min-aspect-ratio:11/10){.re-tira{flex-wrap:wrap}.re-barra{width:calc(96px*var(--parte))}}
@media (prefers-reduced-motion:reduce){.re-vuelca::after{animation:none}.re-barra{transition:none}}
`);

  const nombre = (i) => 'ABCDEFGH'[i % 8] + (Math.floor(i / 8) + 1);

  function montar(raiz, api) {
    const { el, fx, texto } = api;
    const abajo = api.yo ?? 0;
    let vista = null;
    let avisado = false;
    let pistas = true;
    const casillas = Array.from({ length: 64 }, (_nada, i) => el('button', { type: 'button', class: 're-casilla', data: { casilla: i } }));
    const pano = el('div', { class: 're-pano re-pistas', role: 'group', 'aria-label': texto('reversi.tablero') }, casillas);
    const tablero = el('div', { class: 're-tablero' }, pano);
    const tiras = [0, 1].map(() => {
      const mini = el('span', { class: 're-mini', role: 'img' });
      const cifra = el('b', {}, '2');
      const barra = el('span', { class: 're-barra', 'aria-hidden': 'true' });
      return { mini, cifra, barra, nodo: el('div', { class: 're-tira' }, mini, cifra, barra) };
    });
    const ojo = api.yo === null ? null : el('button', { type: 'button', class: 'du-boton re-ojo', 'aria-pressed': 'true', 'aria-label': texto('reversi.pistas'), onclick: () => ponerPistas(!pistas, true) }, api.icono('ojo'));
    const duelo = Duelo.armar(raiz, api, { clase: 're', centro: tablero, suya: tiras[1 - abajo].nodo, mia: tiras[abajo].nodo, mando: [ojo] });
    const color = (asiento) => (Number(asiento) === vista.black ? 'negra' : 'blanca');
    const legal = (i) => (api.meToca ? vista?.legal?.moves.find(({ at }) => at === i) : undefined);

    function ponerPistas(valor, guardar) {
      pistas = valor;
      pano.classList.toggle('re-pistas', pistas);
      ojo?.setAttribute('aria-pressed', String(pistas));
      if (!guardar) return;
      duelo.aviso(texto(pistas ? 'reversi.pistas.si' : 'reversi.pistas.no'));
      Promise.resolve(trebello.prefs.set('reversi.pistas', pistas)).catch(() => {});
    }
    if (ojo) Promise.resolve(trebello.prefs.get('reversi.pistas')).then((valor) => valor === false && ponerPistas(false), () => {});

    const toques = Duelo.dosToques(
      (i, firme) => {
        for (const nodo of pano.querySelectorAll('.re-mira,.re-vuelca')) nodo.classList.remove('re-mira', 're-vuelca');
        pano.querySelector('.re-fantasma')?.remove();
        const jugada = i === null ? null : legal(i);
        if (!jugada) return;
        casillas[i].classList.add('re-mira');
        casillas[i].append(el('span', { class: `re-fantasma re-${color(api.yo)}` }));
        for (const otra of jugada.flips) casillas[otra].classList.add('re-vuelca');
        if (!firme) return;
        api.sonar('coger');
        if (!avisado) duelo.aviso(texto('reversi.otra'));
        avisado = true;
      },
      (i) => api.actuar({ type: 'place', at: i }),
    );
    const pasos = api.flechas(pano, '.re-casilla');

    pano.addEventListener('pointermove', (evento) => {
      const i = Number(evento.target.closest('.re-casilla')?.dataset.casilla ?? -1);
      if (evento.pointerType === 'mouse' && legal(i) && !casillas[i].classList.contains('re-mira')) toques.mirar(evento, i);
    });
    pano.addEventListener('pointerleave', (evento) => evento.pointerType === 'mouse' && toques.limpiar());
    pano.addEventListener('click', (evento) => {
      const nodo = evento.target.closest('.re-casilla');
      if (!nodo || !api.meToca || !vista?.legal) return;
      let i = Number(nodo.dataset.casilla);
      if (!legal(i) && evento.detail && evento.pointerType !== 'mouse') {
        const posibles = vista.legal.moves.map(({ at }) => at);
        const cerca = Nucleo.masCerca({ x: evento.clientX, y: evento.clientY }, posibles.map((at) => fx.centro(casillas[at])), nodo.offsetWidth * 0.78);
        if (cerca !== null) i = posibles[cerca];
      }
      if (legal(i)) {
        void toques.tocar(evento, i);
        return;
      }
      toques.limpiar();
      duelo.aviso(texto(vista.board[i] === '.' ? 'reversi.nada' : 'reversi.ocupada'));
    });

    function asentar() {
      casillas.forEach((nodo, i) => {
        const dueno = vista.board[i];
        let ficha = nodo.querySelector('.re-disco');
        nodo.querySelector('.re-moneda')?.remove();
        if (dueno === '.') ficha?.remove();
        else {
          if (!ficha) nodo.append((ficha = el('span')));
          ficha.className = `re-disco re-${color(dueno)}`;
          ficha.style.visibility = '';
        }
        const jugada = legal(i);
        nodo.classList.toggle('re-legal', Boolean(jugada));
        if (jugada) nodo.dataset.gana = String(jugada.flips.length);
        else delete nodo.dataset.gana;
        nodo.classList.toggle('re-ultima', vista.last?.at === i);
        nodo.setAttribute('aria-label', `${nombre(i)}, ${dueno === '.' ? (jugada ? api.cuantos('reversi.vuelcas', jugada.flips.length) : texto('reversi.vacia')) : texto(`reversi.${color(dueno)}`)}`);
      });
      pasos.repasar();
    }

    function pintarTiras(animado) {
      tiras.forEach((tira, i) => {
        tira.mini.className = `re-mini re-${color(i)}`;
        tira.mini.setAttribute('aria-label', texto(`reversi.${color(i)}`));
        tira.barra.className = `re-barra re-barra-${color(i)}`;
        tira.barra.style.setProperty('--parte', vista.discs[i] / 64);
        const antes = Number(tira.cifra.textContent);
        if (!animado) tira.cifra.textContent = String(vista.discs[i]);
        else if (antes !== vista.discs[i]) {
          void fx.contar(tira.cifra, antes, vista.discs[i], { ms: 550 });
          void fx.latir(tira.cifra, 0.25);
        }
      });
    }

    async function volcar(i, origen, seat, retraso, total) {
      const nodo = casillas[i];
      const ficha = nodo.querySelector('.re-disco');
      if (!ficha || fx.reducido()) return;
      const dx = Math.sign((i % 8) - (origen % 8));
      const dy = Math.sign(Math.floor(i / 8) - Math.floor(origen / 8));
      const nueva = color(seat);
      const eje = `${-dy},${dx},0`;
      const capa = (clase, z, vuelta = '') => el('i', { class: clase, style: { transform: `${vuelta} translateZ(${z}px)` } });
      const vieja = nueva === 'negra' ? 'blanca' : 'negra';
      const moneda = el('span', { class: 're-moneda' }, capa('re-canto', nueva === 'negra' ? -1.2 : 1.2), capa('re-canto', nueva === 'negra' ? 1.2 : -1.2), capa(`re-${vieja}`, 3), capa(`re-${nueva}`, 3, `rotate3d(${eje},180deg)`));
      nodo.append(moneda);
      ficha.style.visibility = 'hidden';
      const giro = (grados, alto) => ({ transform: `perspective(420px) translateZ(${alto}px) rotate3d(${eje},${grados}deg)` });
      await fx.animar(moneda, [giro(0, 0), { ...giro(95, 58), offset: 0.45 }, { ...giro(188, 14), offset: 0.82 }, giro(180, 0)], { ms: 400, retraso, curva: 'cubic-bezier(.4,.1,.4,1)', dejar: true });
      ficha.className = `re-disco re-${nueva}`;
      ficha.style.visibility = '';
      moneda.remove();
      if (total > 5) fx.particulas('polvo', nodo, { cuantas: 5, colores: ['#eafff2', '#ffe39a'] });
    }

    async function animar(foto, eventos) {
      const puesta = eventos.find(({ type }) => type === 'place');
      if (!puesta || casillas[puesta.at].querySelector('.re-disco')) return;
      for (const nodo of casillas) nodo.classList.remove('re-legal', 're-ultima');
      const nodo = casillas[puesta.at];
      const ficha = el('span', { class: `re-disco re-${color(puesta.seat)}` });
      nodo.append(ficha);
      nodo.classList.add('re-ultima');
      await fx.animar(ficha, [{ translate: '0 -150%', scale: 1.5, opacity: 0 }, { translate: '0 0', scale: 1, opacity: 1 }], { ms: 210, curva: 'cubic-bezier(.5,0,.9,.7)' });
      api.sonar('ficha');
      api.vibrar(10);
      const volcadas = eventos.filter(({ type }) => type === 'flip').flatMap(({ at }) => at);
      const lejos = (i) => Math.max(Math.abs((i % 8) - (puesta.at % 8)), Math.abs(Math.floor(i / 8) - Math.floor(puesta.at / 8)));
      void fx.onda(nodo, { color: 'rgb(255 236 180/.8)', tam: volcadas.length > 5 ? 260 : 110 });
      pintarTiras(true);
      for (const paso of new Set(volcadas.map(lejos))) void fx.pausa((paso - 1) * 75 + 130).then(() => api.sonar('voltear'));
      await Promise.all(volcadas.map((i) => volcar(i, puesta.at, puesta.seat, (lejos(i) - 1) * 75, volcadas.length)));
      const esquina = [0, 7, 56, 63].includes(puesta.at);
      if (esquina || volcadas.length > 7) {
        fx.particulas('chispas', nodo, { cuantas: 46, fuerza: 1.2 });
        api.sonar('listo');
        api.vibrar([16, 26, 40]);
        void fx.sacudir(tablero, 4);
        api.globo(puesta.seat, texto(esquina ? 'reversi.esquina' : 'reversi.volteadas', { n: volcadas.length }), 1500);
      }
      if (puesta.seat !== api.yo) api.anunciar(texto('reversi.puso', { nombre: api.nombre(puesta.seat), casilla: nombre(puesta.at), n: volcadas.length, tuyas: foto.view.discs[abajo] }));
    }

    async function recontar() {
      tiras.forEach(({ cifra }) => (cifra.textContent = '0'));
      const orden = [abajo, 1 - abajo].map((asiento) => casillas.filter((_nodo, i) => vista.board[i] === String(asiento)));
      tiras.forEach(({ cifra }, i) => void fx.contar(cifra, 0, vista.discs[i], { ms: 950 }));
      for (const grupo of orden) grupo.forEach((nodo, j) => void fx.animar(nodo.querySelector('.re-disco'), [{ translate: '0 0', scale: 1 }, { translate: '0 -26%', scale: 1.16 }, { translate: '0 0', scale: 1 }], { ms: 260, retraso: (j / grupo.length) * 700 }));
      for (let i = 0; i < 6; i += 1) void fx.pausa(i * 150).then(() => api.sonar('moneda'));
      await fx.pausa(1000);
    }

    async function pintar(foto, eventos, { entrada } = {}) {
      if (!foto.view) return;
      const estreno = entrada || eventos.some(({ type }) => type === 'start');
      const mueve = eventos.some(({ type }) => type === 'place');
      if (vista && (mueve || estreno)) toques.limpiar();
      const antes = vista;
      vista = foto.view;
      duelo.pintar(foto, eventos);
      if (antes && mueve && !estreno) await animar(foto, eventos);
      asentar();
      if (!mueve || !antes) pintarTiras(false);
      if (estreno) {
        api.sonar('barajar');
        [27, 28, 36, 35].forEach((i, j) => void fx.animar(casillas[i].querySelector('.re-disco'), [{ opacity: 0, translate: '0 -90px', rotate: '-90deg' }, { opacity: 1, translate: '0 0', rotate: '0deg' }], { muelle: 'rebote', retraso: j * 110 }));
      }
      const pasa = eventos.find(({ type }) => type === 'pass');
      if (pasa && !vista.over) {
        if (pasa.seat === api.yo) duelo.aviso(texto('reversi.pasas'));
        else {
          api.globo(pasa.seat, texto('reversi.paso'));
          api.anunciar(texto('reversi.pasa', { nombre: api.nombre(pasa.seat) }));
        }
      }
      if (vista.over && ['most_discs', 'tie'].includes(vista.over.reason) && eventos.some(({ type }) => type === 'end')) await recontar();
    }

    return {
      pintar,
      destruir() {
        pasos.quitar();
        duelo.quitar();
      },
    };
  }

  Mesa.registrar('reversi', {
    reglas: T['reversi.reglas'],
    opciones: [Duelo.empieza('reversi.negras')],
    motivos: { ...Duelo.motivos, most_discs: T['reversi.motivo.most_discs'], tie: T['reversi.motivo.tie'] },
    errores: { no_flips: T['reversi.nada'], occupied: T['reversi.ocupada'] },
    montar,
  });
}
