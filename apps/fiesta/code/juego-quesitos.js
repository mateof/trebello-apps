var QuesitosDibujos = (() => {
  const TINTA = '#1d1a2b';
  const CREMA = '#fff6e3';
  const ORO = '#ffd668';
  const NOCHE = '#2a2540';
  const COLOR = '#b3491a';
  const CATEGORIAS = {
    g: { color: '#1d6b38', tinta: '#fff', icono: 'geo' },
    d: { color: '#8fd6ea', tinta: TINTA, icono: 'dep' },
    h: { color: '#4f2b9e', tinta: '#fff', icono: 'his' },
    e: { color: '#f5c02e', tinta: TINTA, icono: 'cin' },
    c: { color: '#2468c9', tinta: '#fff', icono: 'nat' },
    a: { color: '#c13070', tinta: '#fff', icono: 'art' },
  };
  const LADOS = QuesitosTablero.ORDEN.length;
  const NUCLEO = 112;
  const LARGO = 70;
  const ANCHO = 84;
  const DENTRO = 392;
  const FUERA = 490;
  const HONDO = 14;
  const ARCO = 9.375;
  const ARCO_QUESITO = 13.125;
  const RUEDA = 281;
  const SITIOS = { 2: [210, 30], 3: [210, 330, 90], 4: [210, 270, 330, 90], 5: [210, 270, 330, 30, 90], 6: [210, 270, 330, 30, 90, 150] };
  const PINTAS = [[-12, -12], [12, -12], [0, 0], [-12, 12], [12, 12]];

  Nucleo.estilo('qs-estilo', `
.qs{position:absolute;inset:0;border-radius:inherit;display:grid;grid-template:minmax(0,1fr) auto/minmax(0,1fr);place-items:center;gap:6px}
.qs-tablero{position:relative;width:min(100cqw,100cqh - 62px);aspect-ratio:1;container-type:size;touch-action:manipulation}
.qs-tablero svg,.qs-quien svg{display:block;width:100%;height:100%;overflow:visible}
.qs-tablero .t-face,.qs-quien .t-face{position:absolute;inset:0;margin:auto;width:37%;height:37%}.qs-ficha .t-face{width:52%;height:52%}
.qs-casilla{transition:opacity .2s}
.qs-tablero[data-elige] .qs-casilla:not([data-va]){opacity:.5}
.qs-rueda,.qs-ficha,.qs-destino,.qs-huella{position:absolute;translate:-50% -50%;aspect-ratio:1}
.qs-rueda{width:20cqw}
.qs-rueda[data-fuera]>svg{opacity:.35}
.qs-rueda small{position:absolute;inset:64% 0 auto;text-align:center;font:800 max(10px,2.4cqw)/1 var(--t-font);color:#fff}
.qs-ficha{width:calc(10.8cqw*var(--e,1));z-index:2;filter:drop-shadow(0 1cqw .6cqw rgb(0 0 0/.45))}
.qs-ficha[data-turno]{z-index:3}
.qs-tablero[data-elige] .qs-ficha[data-turno]{z-index:5;pointer-events:none}
.qs-tablero[data-pegados] .qs-ficha[data-turno]{scale:.74}
.qs-ficha.qs-salta{z-index:6}
.qs-huella{width:9cqw;border:3px dotted ${CREMA};border-radius:50%;z-index:1}
.qs .qs-destino{min-width:24px;width:12.4cqw;padding:0;border:1.3cqw solid #fff;border-radius:50%;background:none;box-shadow:0 0 0 .7cqw ${TINTA},inset 0 0 0 .7cqw ${TINTA};z-index:4}
.qs .qs-destino[data-elegido]{border-color:${ORO};background:rgb(255 214 104/.3)}
.qs .qs-destino:focus-visible{outline:3px solid #fff;outline-offset:1.4cqw;box-shadow:0 0 0 1.4cqw ${TINTA},inset 0 0 0 .7cqw ${TINTA}}
.qs-bandeja{display:flex;align-items:center;justify-content:center;gap:14px;width:100%;height:56px;padding:0 8px 0 68px;color:#fff8e8}
.qs .qs-dado{display:grid;place-items:center;flex:none;width:56px;height:56px;padding:0;border:0;border-radius:16px;background:none}
.qs .qs-dado:disabled{opacity:1;cursor:default}
.qs .qs-dado:enabled{background:rgb(255 214 104/.22);box-shadow:inset 0 0 0 3px ${ORO}}
.qs .qs-dado:focus-visible{outline:3px solid #fff;outline-offset:2px}
.qs-cuento{margin:0;font:750 .95rem/1.25 var(--t-font);text-wrap:balance;text-shadow:0 1px 3px rgb(0 0 0/.6)}
.qs-mando:empty{display:none}
.qs-mando .mz-boton{min-height:44px;padding:.35rem .9rem}
.qs-capa{z-index:8;background:rgb(18 10 30/.6);border-radius:inherit}
.qs-capa .tv-opcion[data-es=fuera]{opacity:1;filter:saturate(.45) brightness(.6)}
.qs-capa .tv-juego{width:100%;max-width:640px;justify-self:center}
.qs-capa .tv-tema{grid-column:1}.qs-capa .tv-reloj{grid-column:3}
.qs-quien{grid-column:2;display:flex;align-items:center;justify-content:center;gap:7px;min-width:0;color:#fff;font:750 .82rem/1.1 var(--t-font)}
.qs-quien>i{position:relative;flex:none;font-style:normal;width:44px;height:44px}
.qs-nombre{display:none;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.qs-capa[data-panel] .qs-quien span{display:none}
.qs-dicho{margin:0;font:750 .95rem/1.25 var(--t-font);text-wrap:balance}
.qs-dicho:empty{display:none}
.qs-capa[data-panel] .tv-juego{grid-template:auto auto auto/minmax(0,1fr);align-content:center}
.qs-capa[data-panel] .tv-cinta{grid-column:auto}
.qs-capa[data-panel] .tv-opciones{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.qs .qs-categoria{position:relative;display:grid;justify-items:center;align-content:center;gap:3px;min-height:58px;padding:5px 2px;border:0;border-radius:15px;background:var(--c);color:var(--t);font:800 13px/1.1 var(--t-font);box-shadow:0 0 0 2px ${CREMA},0 4px 9px rgb(0 0 0/.3)}
.qs .qs-categoria:disabled{opacity:1;cursor:default}
.qs .qs-categoria:disabled:not([aria-pressed=true]){background:color-mix(in oklab,var(--c) 32%,#211a33);color:#fff;box-shadow:inset 0 0 0 1px rgb(255 255 255/.22)}
.qs .qs-categoria:focus-visible{outline:3px solid #fff;outline-offset:4px}
.qs .qs-categoria[aria-pressed=true]{box-shadow:0 0 0 4px #fff,0 0 0 7px ${TINTA}}
.qs-categoria>svg{width:24px;height:24px}
.qs-categoria .tv-quienes{position:absolute;inset:-7px 2px auto auto}
@container (max-width:479px){.qs-capa .tv-tema{width:min-content}.qs-capa .qs-responde{display:none}.qs-capa:not([data-panel]) .qs-nombre{display:block}}
@container (max-width:719px){.qs-capa[data-resuelta] .tv-pregunta{font-size:min(var(--tv-letra),1.05rem)}}
@container (max-aspect-ratio:6/5) and (max-height:420px){.qs-capa .tv-tarjeta{gap:3px;padding-block:15px 6px}.qs-capa .tv-pregunta{font-size:min(var(--tv-letra),1.1rem)}.qs-capa[data-resuelta] .tv-pregunta{font-size:min(var(--tv-letra),.86rem)}.qs-dicho{font-size:.86rem}}
@container (min-width:400px){.qs-capa[data-panel] .tv-opciones{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container (max-height:300px){.qs-capa[data-panel] .qs-dicho{display:none}.qs .qs-categoria{min-height:50px}}
@container (min-aspect-ratio:17/20){
.qs-tablero{width:min(100cqw,100cqh)}
.qs{grid-template:minmax(0,1fr)/minmax(0,1fr)}
.qs-bandeja{position:absolute;inset:auto 0 0 auto;width:auto;padding:0}
.qs-cuento{display:none}
}
@container (min-aspect-ratio:6/5){
.qs{grid-template:minmax(0,1fr)/auto minmax(86px,300px);justify-content:center;gap:10px}
.qs-tablero{width:min(100cqh,100cqw - 96px)}
.qs-bandeja{position:static;flex-direction:column;width:100%;height:auto;text-align:center}
.qs-cuento{display:block;font-size:.84rem}
}
@container (min-aspect-ratio:6/5) and (min-width:700px){.qs-cuento{font-size:1.15rem}.qs-bandeja{gap:24px}}
@container (min-width:720px) and (min-height:380px){.qs-capa .tv-juego{max-width:860px}.qs-capa[data-panel] .tv-juego{max-width:640px}.qs .qs-categoria{min-height:76px;font-size:16px}.qs-categoria>svg{width:32px;height:32px}}
@media (prefers-reduced-motion:no-preference){
@keyframes qs-late{50%{scale:1.14}}
.qs-destino{animation:qs-late 1.1s ease-in-out infinite}
.qs-dado:enabled .fx-dado{animation:qs-mece 1.4s ease-in-out infinite}
@keyframes qs-mece{50%{transform:translateY(-4px) rotate(6deg)}}
}
`);

  const fijo = (n) => n.toFixed(1);
  const polar = (radio, grados) => [radio * Math.sin((grados * Math.PI) / 180), -radio * Math.cos((grados * Math.PI) / 180)];

  function sector(dentro, fuera, centro, abre) {
    const punto = (radio, lado) => polar(radio, centro + (lado * abre) / 2).map(fijo).join(' ');
    return `M${punto(dentro, -1)}L${punto(fuera, -1)}A${fuera} ${fuera} 0 0 1 ${punto(fuera, 1)}L${punto(dentro, 1)}A${dentro} ${dentro} 0 0 0 ${punto(dentro, -1)}Z`;
  }

  function trazos(categoria, [x, y], lado, grosor = 4.6) {
    const { icono, tinta } = CATEGORIAS[categoria];
    return `<g transform="translate(${fijo(x - lado / 2)} ${fijo(y - lado / 2)}) scale(${(lado / 48).toFixed(3)})" fill="none" stroke="${tinta}" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round">${TrivialDibujos.CATEGORIAS[icono].trazos}</g>`;
  }

  const gajo = (categoria, dentro, fuera, grosor) => `<path d="${sector(dentro, fuera, QuesitosTablero.ORDEN.indexOf(categoria) * (360 / LADOS), 360 / LADOS)}" fill="${CATEGORIAS[categoria].color}" stroke="${CREMA}" stroke-width="${grosor}" stroke-linejoin="round"/>`;

  function rueda({ tiene = '', color = NOCHE, iniciales = '', disco = 0.44, iconos = true, activa = false }) {
    const R = 86;
    const r = R * disco;
    const vacio = (_letra, i) => `<path d="${sector(r, R, i * (360 / LADOS), 360 / LADOS)}" fill="${NOCHE}" stroke="#6a6482" stroke-width="4"/>`;
    const llenos = [...tiene].map((categoria) => gajo(categoria, r, R, 5) + (iconos ? trazos(categoria, polar((r + R) / 2, QuesitosTablero.ORDEN.indexOf(categoria) * (360 / LADOS)), 36, 5) : ''));
    return `<svg viewBox="-100 -100 200 200" aria-hidden="true" font-family="Avenir Next,Avenir,Trebuchet MS,sans-serif"><circle r="${activa ? 100 : 92}" fill="${activa ? ORO : CREMA}"/><circle r="91" fill="${activa ? TINTA : CREMA}"/>${[...QuesitosTablero.ORDEN].map(vacio).join('')}${llenos.join('')}<circle r="${r}" fill="${color}" stroke="${CREMA}" stroke-width="5"/><text y="${fijo(r * 0.36)}" text-anchor="middle" font-size="${fijo(r)}" font-weight="800" fill="#fff">${iniciales.replaceAll('<', '&lt;')}</text></svg>`;
  }

  function lugar(casilla) {
    if (QuesitosTablero.tipo(casilla) === 'centro') return { x: 0, y: 0, angulo: 0, radio: false, lado: 0, puesto: 0 };
    const enRadio = casilla <= LADOS * 4;
    const [lado, puesto] = enRadio ? [Math.floor((casilla - 1) / 4), (casilla - 1) % 4] : [Math.floor((casilla - 25) / 6), (casilla - 25) % 6];
    const angulo = lado * 60 + (enRadio || !puesto ? 0 : ARCO_QUESITO / 2 + (puesto - 0.5) * ARCO);
    const distancia = enRadio ? NUCLEO + (puesto + 0.5) * LARGO : (DENTRO - (puesto ? 0 : HONDO) + FUERA) / 2;
    const [x, y] = polar(distancia, angulo);
    return { x, y, angulo, radio: enRadio, lado, puesto };
  }

  function dibujarCasilla(casilla) {
    const tipo = QuesitosTablero.tipo(casilla);
    const categoria = QuesitosTablero.categoria(casilla);
    const { x, y, angulo, radio, puesto } = lugar(casilla);
    const fondo = categoria ? CATEGORIAS[categoria].color : CREMA;
    if (tipo === 'centro') return `<circle r="${NUCLEO}" fill="${CREMA}" stroke="${ORO}" stroke-width="9"/>${[...QuesitosTablero.ORDEN].map((letra, i) => `<path d="${sector(62, 98, i * 60, 54)}" fill="${CATEGORIAS[letra].color}"/>`).join('')}<path d="M0-44L12-15L43-13L19 7L27 38L0 21L-27 38L-19 7L-43-13L-12-15Z" fill="${TINTA}"/>`;
    if (radio) return `<rect transform="rotate(${angulo})" x="${-ANCHO / 2}" y="${-NUCLEO - (puesto + 1) * LARGO}" width="${ANCHO}" height="${LARGO}" rx="6" fill="${fondo}" stroke="${CREMA}" stroke-width="5"/>${trazos(categoria, [x, y], 52)}`;
    if (tipo === 'quesito') return `<path d="${sector(DENTRO - HONDO, FUERA, angulo, ARCO_QUESITO)}" fill="${fondo}" stroke="${ORO}" stroke-width="8" stroke-linejoin="round"/>${trazos(categoria, [x, y], 74)}`;
    const dado = `<g transform="translate(${fijo(x)} ${fijo(y)})"><rect x="-25" y="-25" width="50" height="50" rx="12" fill="${TINTA}"/>${PINTAS.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="5.5" fill="${CREMA}"/>`).join('')}</g>`;
    return `<path d="${sector(DENTRO, FUERA, angulo, ARCO)}" fill="${fondo}" stroke="${CREMA}" stroke-width="5" stroke-linejoin="round"/>${categoria ? trazos(categoria, [x, y], 52) : dado}`;
  }

  const casillas = Array.from({ length: QuesitosTablero.CASILLAS }, (_nada, casilla) => casilla);
  const ordenadas = [...casillas].sort((a, b) => (QuesitosTablero.tipo(a) === 'quesito') - (QuesitosTablero.tipo(b) === 'quesito'));
  const tablero = () => `<svg viewBox="-500 -500 1000 1000" aria-hidden="true"><circle r="498" fill="#7a4a26" stroke="${TINTA}" stroke-width="4"/><circle r="386" fill="#2c2748"/>${ordenadas.map((casilla) => `<g class="qs-casilla" data-casilla="${casilla}">${dibujarCasilla(casilla)}</g>`).join('')}</svg>`;

  const portada = () => `<defs><linearGradient id="qs-f" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#e0783a"/><stop offset="1" stop-color="#8a2f10"/></linearGradient></defs><rect width="300" height="400" fill="url(#qs-f)"/><g fill="#fff" opacity=".09"><circle cx="40" cy="60" r="70"/><circle cx="276" cy="190" r="92"/><circle cx="60" cy="330" r="84"/></g><g transform="translate(150 146)"><ellipse cx="6" cy="14" rx="116" ry="114" fill="#3d1205" opacity=".45"/><circle r="112" fill="${TINTA}"/><circle r="106" fill="#4a4560" stroke="${CREMA}" stroke-width="5"/>${[...QuesitosTablero.ORDEN].map((letra, i) => `<g${letra === 'd' ? ' transform="translate(29 -17)"' : ''}>${gajo(letra, 1, 92, 5)}${trazos(letra, polar(60, i * 60), 38, 3.6)}</g>`).join('')}</g><g transform="translate(66 232) rotate(-12)"><rect x="-27" y="-27" width="54" height="54" rx="13" fill="#fffaf0" stroke="${TINTA}" stroke-width="4"/>${PINTAS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${TINTA}"/>`).join('')}</g>`;

  const nombreDe = (categoria) => T[`quesitos.c.${categoria}`];
  const conNombre = (clave) => (valor) => ({ valor, etiqueta: T[`${clave}.${valor}`] });

  Mesa.registrar('quesitos', {
    color: COLOR,
    portada,
    opciones: [
      { id: 'length', tipo: 'eleccion', etiqueta: T['quesitos.o.duracion'], valores: ['full', 'short'].map(conNombre('quesitos.duracion')), inicial: 'full', ayuda: T['quesitos.o.duracion.ayuda'] },
      { id: 'level', tipo: 'eleccion', etiqueta: T['trivial.o.nivel'], valores: ['kids', 'easy', 'mixed', 'hard'].map(conNombre('trivial.nivel')), inicial: 'mixed' },
      { id: 'seconds', tipo: 'eleccion', etiqueta: T['trivial.o.tiempo'], valores: [10, 20, 30, 45].map((valor) => ({ valor, etiqueta: Nucleo.texto('trivial.segundos', { n: valor }) })), inicial: 30 },
      { id: 'family', tipo: 'interruptor', etiqueta: T['trivial.o.familia'], ayuda: T['trivial.o.familia.ayuda'], inicial: false },
    ],
    motivos: { won: ({ view }) => T[view?.over.winners.includes(view.me) ? 'quesitos.fin.final.tu' : 'quesitos.fin.final'], abandon: T['m.motivo.abandono'] },
    errores: { bad_move: T['quesitos.error.destino'], too_late: T['trivial.error.too_late'] },
    reloj: () => true,
    estado(foto, api) {
      const { view } = foto;
      if (!view || view.over) return '';
      if (view.phase === 'intro') return api.texto('trivial.e.preparando');
      if (view.phase === 'reveal') return api.texto('trivial.e.resultado');
      if (view.phase === 'question' && !view.legal) return api.texto('quesitos.n.responde', { nombre: foto.seats[view.current].name });
      if (view.phase === 'vote' && !view.legal) return api.texto('quesitos.p.final');
      return view.legal ? api.texto(`quesitos.e.${view.phase}`) : '';
    },
    montar,
  });

  const CERCA = 33;
  const DUDA = 12;
  const FINAL_MS = 1600;
  const ELEGIR_MS = 20000;

  function montar(raiz, api) {
    const { el, fx, texto } = api;
    const tablero_ = el('div', { class: 'qs-tablero', role: 'group' }, api.dibujo(tablero()));
    const cubo = fx.dado({ tam: 40, etiqueta: (n) => texto('quesitos.a.dado', { n }) });
    const dado = el('button', { type: 'button', class: 'qs-dado', onclick: () => tirar() }, cubo.nodo);
    const cuento = el('p', { class: 'qs-cuento' });
    const mando = el('div', { class: 'qs-mando' });
    const bandeja = el('div', { class: 'qs-bandeja' }, dado, cuento);
    const tema = el('span', { class: 'tv-tema' });
    const quien = el('div', { class: 'qs-quien' });
    const reloj = TrivialDibujos.crearReloj(api);
    const nota = el('p', { class: 'tv-nota' });
    const pregunta = el('h3', { class: 'tv-pregunta' });
    const dicho = el('p', { class: 'qs-dicho' });
    const tarjeta = el('div', { class: 'tv-tarjeta' }, nota, pregunta, dicho);
    const opciones = el('div', { class: 'tv-opciones', role: 'group' });
    const capa = el('div', { class: 'tv qs-capa', hidden: true }, el('div', { class: 'tv-juego' }, el('div', { class: 'tv-cinta' }, tema, quien, reloj.nodo), tarjeta, opciones));
    raiz.append(el('div', { class: 'qs' }, tablero_, bandeja, capa));
    const casilla = (i) => tablero_.querySelector(`[data-casilla="${i}"]`);
    const memoria = TrivialDibujos.crearMemoria();
    const flechas = api.flechas(tablero_, '.qs-destino');

    let vista = null;
    let puestos = [];
    let gajos = [];
    let fichas = [];
    let ruedas = [];
    let botones = [];
    let ordenes = [];
    let elegida = null;
    let pintados = null;
    let pintada = null;
    let recordada = null;
    let preparada = false;
    let ocupado = false;
    let enviando = false;
    let conFoco = false;
    let huellaDedo = null;

    const segun = (asiento, clave, datos) => texto(`quesitos.n.${clave}${asiento === vista.me ? '.tu' : ''}`, { nombre: api.nombre(asiento), ...datos });
    const juegoYo = () => vista.current === vista.me;
    const ruedaDe = (asiento, mas) => api.dibujo(rueda({ tiene: gajos[asiento], color: api.color(asiento), activa: asiento === vista.current, ...mas }));

    function ruedaConCara(asiento, sitio, mas) {
      const cara = api.cara(asiento, { plain: sitio === 'ficha', sitio });
      if (cara.nodeType === Node.TEXT_NODE) return [ruedaDe(asiento, { iniciales: cara.data, ...mas })];
      cara.style.setProperty('--a', api.color(asiento));
      return [ruedaDe(asiento, mas), cara];
    }

    function nombreCasilla(i) {
      const tipo = QuesitosTablero.tipo(i);
      return tipo === 'centro' ? texto('quesitos.a.centro') : tipo === 'dado' ? texto('quesitos.l.dado') : nombreDe(QuesitosTablero.categoria(i));
    }

    function rotulo(i) {
      const tipo = QuesitosTablero.tipo(i);
      const { lado, puesto, radio } = lugar(i);
      const de = (vecino) => nombreDe(QuesitosTablero.ORDEN[vecino % LADOS]);
      if (tipo === 'centro') return nombreCasilla(i);
      return texto(`quesitos.a.${tipo === 'quesito' ? 'quesito' : radio ? 'radio' : 'anillo'}`, { casilla: nombreCasilla(i), a: de(lado), b: de(lado + 1), n: puesto + 1 });
    }

    function decir(mensaje, urgente) {
      cuento.textContent = mensaje;
      api.anunciar(mensaje, urgente);
    }

    function mandar(lista) {
      ordenes = lista;
      const bajo = window.innerHeight <= 480 && window.innerWidth >= 560;
      api.acciones(bajo ? [] : lista);
      const firma = JSON.stringify([bajo, capa.hidden, lista]);
      if (mando.dataset.firma === firma) return;
      mando.dataset.firma = firma;
      (capa.hidden ? bandeja : tarjeta).append(mando);
      mando.replaceChildren(...(bajo ? lista.map((orden, i) => el('button', { type: 'button', class: 'mz-boton mz-oro', disabled: orden.inactiva, data: { accion: orden.id }, onclick: () => ordenes[i].alPulsar() }, orden.etiqueta)) : []));
    }

    const enJuego = (nodo) => raiz.contains(nodo) || Boolean(nodo?.dataset.accion);
    const guardarFoco = () => (conFoco ||= enJuego(document.activeElement));

    function enfocar(preferida) {
      const activo = document.activeElement;
      if (activo !== document.body && enJuego(activo) && !activo.disabled && activo.checkVisibility() && !activo.closest('[inert]')) {
        conFoco = false;
        return;
      }
      const nodo = tablero_.querySelector('.qs-destino[tabindex="0"]') ?? [preferida, ...opciones.children].find((boton) => boton?.disabled === false && !capa.hidden) ?? document.querySelector('[data-accion]:enabled');
      if (!conFoco || !nodo || !vista.legal || (document.activeElement !== document.body && !enJuego(document.activeElement))) return;
      conFoco = false;
      nodo.focus({ preventScroll: true });
    }

    async function enviar(accion) {
      if (enviando || ocupado || !vista.legal) return false;
      enviando = true;
      guardarFoco();
      const vale = await api.actuar(accion);
      enviando = false;
      if (!vale && !ocupado) asentar();
      return vale;
    }

    const tirar = () => vista.phase === 'roll' && void enviar({ type: 'roll' });
    const mover = (to) => void enviar({ type: 'move', to });

    function enPunto(nodo, { x, y }) {
      Object.assign(nodo.style, { left: `${(x + 500) / 10}%`, top: `${(y + 500) / 10}%` });
      return nodo;
    }

    function reparto(i, orden, total) {
      const { x, y, angulo, radio } = lugar(i);
      if (total === 1) return { x, y, e: 1 };
      if (!i) {
        const [dx, dy] = polar(66, (orden * 360) / total);
        return { x: dx, y: dy, e: 0.74 };
      }
      const [fila, columna] = total === 2 ? [orden * 68 - 34, 0] : [(Math.floor(orden / 2) - (Math.ceil(total / 2) - 1) / 2) * 50, orden % 2 ? 28 : -28];
      const [lx, ly] = polar(total === 2 || !radio ? fila : columna, angulo + (radio ? 90 : 0));
      const [tx, ty] = polar(radio ? fila : columna, angulo + (radio ? 0 : 90));
      return total === 2 ? { x: x + lx, y: y + ly, e: 0.8 } : { x: x + lx + tx, y: y + ly + ty, e: 0.62 };
    }

    function colocar() {
      fichas.forEach((ficha, asiento) => {
        const juntas = puestos.flatMap((puesto, otro) => (puesto === puestos[asiento] && vista.players[otro].active ? [otro] : []));
        const sitio = reparto(puestos[asiento], juntas.indexOf(asiento), juntas.length);
        enPunto(ficha, sitio).style.setProperty('--e', asiento === vista.current ? 1 : sitio.e);
        ficha.toggleAttribute('data-turno', asiento === vista.current);
        ficha.hidden = !vista.players[asiento].active;
      });
    }

    function pintarRuedas() {
      vista.players.forEach(({ active }, asiento) => {
        fichas[asiento].replaceChildren(...ruedaConCara(asiento, 'ficha', { disco: 0.62, iconos: false }));
        ruedas[asiento].replaceChildren(...ruedaConCara(asiento, 'rueda'), ...(active ? [] : [el('small', {}, texto('quesitos.fuera'))]));
        ruedas[asiento].toggleAttribute('data-fuera', !active);
        const pequena = ruedaDe(asiento, { iconos: false, activa: false });
        Object.assign(pequena.style, { width: '18px', height: '18px' });
        if (active) api.marcas(asiento, { nodo: el('span', {}, pequena, String(gajos[asiento].length)) });
      });
      if (vista.current !== null) quien.replaceChildren(el('i', {}, ruedaConCara(vista.current, 'turno', { activa: false })), ...(juegoYo() ? [] : [el('span', { class: 'qs-responde' }, texto('quesitos.n.responde', { nombre: api.nombre(vista.current) })), el('span', { class: 'qs-nombre', 'aria-hidden': 'true' }, api.nombre(vista.current))]));
    }

    function montarPiezas() {
      const total = vista.players.length;
      fichas = vista.players.map((_jugador, asiento) => el('div', { class: 'qs-ficha', data: { ficha: asiento } }));
      ruedas = vista.players.map((_jugador, asiento) => {
        const [x, y] = polar(RUEDA, SITIOS[total][api.relativo(asiento)]);
        return enPunto(el('div', { class: 'qs-rueda', data: { rueda: asiento } }), { x, y });
      });
      tablero_.append(...ruedas, ...fichas);
    }

    async function saltar(asiento, camino) {
      const ficha = fichas[asiento];
      const lado = tablero_.clientWidth / 1000;
      const desde = { x: parseFloat(ficha.style.left) * 10 - 500, y: parseFloat(ficha.style.top) * 10 - 500 };
      puestos[asiento] = camino.at(-1);
      colocar();
      const fin = { x: parseFloat(ficha.style.left) * 10 - 500, y: parseFloat(ficha.style.top) * 10 - 500 };
      const puntos = [desde, ...camino.slice(0, -1).map(lugar), fin];
      const paso = Math.min(150, 950 / camino.length);
      const cuadros = puntos.flatMap(({ x, y }, i) => {
        const aqui = { translate: `calc(-50% + ${(x - fin.x) * lado}px) calc(-50% + ${(y - fin.y) * lado}px)`, scale: 1, easing: 'ease-out' };
        const otro = puntos[i + 1];
        return otro ? [aqui, { translate: `calc(-50% + ${((x + otro.x) / 2 - fin.x) * lado}px) calc(-50% + ${((y + otro.y) / 2 - fin.y - 45) * lado}px)`, scale: 1.18, easing: 'ease-in' }] : [aqui];
      });
      ficha.classList.add('qs-salta');
      const sonar = async () => {
        for (const _paso of camino) {
          await fx.pausa(paso);
          api.sonar('ficha');
        }
      };
      await Promise.all([fx.animar(ficha, cuadros, { ms: paso * camino.length, curva: 'linear' }), sonar()]);
      ficha.classList.remove('qs-salta');
      fx.particulas('polvo', ficha);
    }

    function quitarDestinos() {
      elegida = null;
      pintados = null;
      tablero_.removeAttribute('data-elige');
      tablero_.removeAttribute('data-pegados');
      for (const nodo of tablero_.querySelectorAll('.qs-destino,.qs-huella')) nodo.remove();
      for (const nodo of tablero_.querySelectorAll('[data-va]')) nodo.removeAttribute('data-va');
    }

    const claveTurno = () => vista && JSON.stringify([vista.phase, vista.current, vista.players[vista.current]?.at, vista.targets, vista.until, Boolean(vista.legal)]);
    const siguenDestinos = () => pintados !== null && pintados === claveTurno();

    function pintarDestinos() {
      if (siguenDestinos()) return;
      pintados = claveTurno();
      tablero_.setAttribute('data-elige', '');
      tablero_.toggleAttribute('data-pegados', vista.targets.some((i) => QuesitosTablero.vecinos(vista.players[vista.current].at).includes(i)));
      tablero_.append(...vista.targets.map((i) => {
        casilla(i).setAttribute('data-va', '');
        const datos = { class: 'qs-destino', data: { destino: i } };
        return enPunto(vista.legal ? el('button', { type: 'button', 'aria-label': rotulo(i), ...datos }) : el('i', datos), lugar(i));
      }));
      flechas.repasar();
    }

    function preelegir(i) {
      elegida = i;
      for (const nodo of tablero_.querySelectorAll('.qs-destino')) nodo.toggleAttribute('data-elegido', Number(nodo.dataset.destino) === i);
      api.sonar('coger');
      mandar([{ id: 'ir', etiqueta: texto('quesitos.b.ir', { casilla: nombreCasilla(i) }), primaria: true, alPulsar: () => mover(i) }]);
    }

    function alTocar(evento) {
      const { clientX, clientY } = huellaDedo ?? evento;
      huellaDedo = null;
      if (vista?.phase !== 'move' || !vista.legal || ocupado) return;
      const pulsado = evento.target.closest('.qs-destino');
      if (pulsado && evento.detail === 0) {
        mover(Number(pulsado.dataset.destino));
        return;
      }
      const caja = tablero_.getBoundingClientRect();
      const dedo = { x: clientX - caja.left, y: clientY - caja.top };
      const centros = vista.targets.map((i) => ({ x: ((lugar(i).x + 500) / 1000) * caja.width, y: ((lugar(i).y + 500) / 1000) * caja.height }));
      const cerca = Nucleo.masCerca(dedo, centros, CERCA);
      if (cerca === null) return;
      const [primera, segunda = Infinity] = centros.map(({ x, y }) => Math.hypot(x - dedo.x, y - dedo.y)).sort((a, b) => a - b);
      const destino = vista.targets[cerca];
      if (segunda - primera < DUDA && elegida !== destino) preelegir(destino);
      else mover(destino);
    }
    const apuntarDedo = (evento) => (huellaDedo = evento);
    tablero_.addEventListener('pointerdown', apuntarDedo);
    tablero_.addEventListener('click', alTocar);

    function abrirCapa(panel) {
      const nueva = capa.hidden;
      capa.hidden = false;
      capa.toggleAttribute('data-panel', panel);
      tablero_.inert = true;
      bandeja.inert = true;
      return nueva;
    }

    function cerrarCapa() {
      capa.hidden = true;
      tablero_.inert = false;
      bandeja.inert = false;
      pintada = null;
    }

    function resultado() {
      const { reveal, question, current, over } = vista;
      if (over) return texto(over.reason === 'abandon' ? 'm.motivo.abandono' : juegoYo() ? 'quesitos.fin.final.tu' : 'quesitos.fin.final');
      if (reveal.won && question.stake === 'wedge') return juegoYo() && gajos[current].length === LADOS ? texto('quesitos.n.seis.tu') : segun(current, 'quesito', { categoria: nombreDe(question.category) });
      if (reveal.won) return segun(current, 'bien');
      if (reveal.pick === null) return texto('quesitos.n.tiempo');
      return question.stake === 'final' && juegoYo() ? texto('quesitos.n.final.mal.tu') : segun(current, 'mal');
    }

    function pintarRespuestas() {
      const { reveal, legal, phase } = vista;
      const marcada = reveal ? reveal.pick : pintada?.pick ?? null;
      const estado = (i) => (reveal && i === reveal.correct ? 'correcta' : i === marcada ? (reveal ? 'fallada' : 'elegida') : reveal || marcada !== null ? 'fuera' : 'libre');
      botones.forEach((boton, i) => TrivialDibujos.marcarRespuesta(api, boton, i, estado(i), legal && phase === 'question'));
      dicho.textContent = reveal ? resultado() : '';
      capa.toggleAttribute('data-resuelta', Boolean(reveal));
    }

    function abrirPregunta(conEntrada) {
      const { category, text, options, stake, family } = vista.question;
      if (pintada?.n !== vista.n) {
        pintada = { n: vista.n, pick: null };
        capa.style.setProperty('--tv-c', CATEGORIAS[category].color);
        capa.style.setProperty('--tv-t', CATEGORIAS[category].tinta);
        tema.hidden = false;
        tema.replaceChildren(TrivialDibujos.dibujar(CATEGORIAS[category].icono), nombreDe(category));
        pregunta.textContent = text;
        tarjeta.style.setProperty('--tv-letra', `${TrivialDibujos.letra(text)}rem`);
        nota.hidden = stake === 'none' && !family;
        nota.textContent = texto(stake === 'final' ? 'quesitos.p.final' : stake === 'wedge' ? 'quesitos.p.quesito' : 'trivial.familia');
        opciones.setAttribute('aria-label', texto('trivial.a.respuestas'));
        botones = TrivialDibujos.crearRespuestas(api, opciones, options, responder);
        reloj.olvidar();
        abrirCapa(false);
        if (conEntrada) {
          api.sonar('voltear');
          void fx.aparecer(tarjeta);
          botones.forEach((boton, i) => void fx.animar(boton, [{ opacity: 0, translate: '0px 26px' }, { opacity: 1, translate: '0px 0px' }], { muelle: 'vivo', retraso: 90 + i * 70 }));
          api.anunciar(`${text} ${options.map((opcion, i) => `${TrivialDibujos.LETRAS[i]}: ${opcion}`).join('. ')}`, Boolean(vista.legal));
        }
      }
      pintarRespuestas();
    }

    async function responder(i) {
      if (vista.phase !== 'question' || !vista.legal || pintada?.pick !== null || enviando) return;
      const esta = pintada;
      esta.pick = i;
      pintarRespuestas();
      api.sonar('ficha');
      api.vibrar(12);
      void fx.latir(botones[i]);
      if ((await enviar({ type: 'answer', pick: i, n: vista.n })) || pintada !== esta) return;
      esta.pick = null;
      pintarRespuestas();
      enfocar(botones[i]);
    }

    function crearCategorias() {
      opciones.setAttribute('aria-label', texto('quesitos.v.titulo'));
      botones = [...QuesitosTablero.ORDEN].map((category) => {
        const { color, tinta, icono } = CATEGORIAS[category];
        return el('button', { type: 'button', class: 'qs-categoria', style: { '--c': color, '--t': tinta }, data: { categoria: category }, onclick: () => void enviar({ type: vista.phase, category }) }, TrivialDibujos.dibujar(icono), nombreDe(category), el('span', { class: 'tv-quienes' }));
      });
      opciones.replaceChildren(...botones);
    }

    function abrirPanel() {
      const { phase, legal, votes, turn, current } = vista;
      const vota = phase === 'vote';
      const miVoto = votes[vista.me];
      const esperan = vota && turn.length ? api.cuantos('quesitos.v.faltan', turn.length) : '';
      const nuevo = pintada?.panel !== phase;
      pintada = { panel: phase };
      tema.hidden = true;
      nota.hidden = true;
      capa.style.setProperty('--tv-c', COLOR);
      tarjeta.style.setProperty('--tv-letra', '1.15rem');
      pregunta.textContent = vota ? texto(juegoYo() ? 'quesitos.v.espera' : vista.me === null ? 'quesitos.p.final' : 'quesitos.e.vote') : juegoYo() ? texto('quesitos.v.titulo') : texto('quesitos.n.elige', { nombre: api.nombre(current) });
      dicho.textContent = vota ? (legal ? texto('quesitos.v.final', { nombre: api.nombre(current) }) : esperan) : juegoYo() ? texto('quesitos.v.centro') : '';
      if (nuevo) crearCategorias();
      for (const boton of botones) {
        const { categoria } = boton.dataset;
        boton.disabled = !legal;
        if (vota) boton.setAttribute('aria-pressed', String(miVoto === categoria));
        boton.lastChild.replaceChildren(...votes.flatMap((voto, asiento) => (voto === categoria ? [el('i', { class: 'tv-quien', style: { '--a': api.color(asiento) }, title: api.nombre(asiento) }, api.cara(asiento, { tam: 24, sitio: 'voto' }))] : [])));
      }
      if (abrirCapa(true)) api.anunciar(pregunta.textContent, Boolean(legal));
    }

    async function preparar() {
      if (preparada || !vista.legal) return;
      preparada = true;
      const [seen, family] = await Promise.all([memoria.leer(vista.bank), api.foto.options.family ? TrivialDibujos.leerFamilia() : []]);
      if (vista.phase === 'intro') await api.actuar({ type: 'ready', seen, ...(family.length && { family }) });
    }

    function recordar() {
      if (!vista.reveal || recordada === vista.n) return;
      recordada = vista.n;
      if (vista.reveal.id !== null && vista.me !== null) memoria.recordar(vista.reveal.id, vista.bank);
    }

    function celebrar() {
      const { correct, pick, won } = vista.reveal;
      void fx.latir(botones[correct]);
      api.sonar(won ? 'moneda' : 'error');
      if (won) fx.particulas('chispas', botones[correct], { cuantas: 26 });
      else if (pick !== null) void fx.sacudir(botones[pick]);
      if (juegoYo()) api.vibrar(won ? [14, 40, 14] : 30);
      decir(`${resultado()} ${texto('trivial.n.era', { respuesta: vista.question.options[correct] })}`, juegoYo());
    }

    async function ganarQuesito({ seat, category }) {
      const pieza = api.dibujo(`<svg viewBox="-60 -60 120 120" aria-hidden="true"><g transform="rotate(${QuesitosTablero.ORDEN.indexOf(category) * -60}) ">${gajo(category, 4, 100, 6)}</g></svg>`);
      const vuelo = el('div', { data: { ancho: 56 }, style: { width: '56px', height: '56px' } }, pieza);
      await fx.volar(vuelo, fichas[seat], quien.firstChild, { arco: 0.3 });
      gajos[seat] = vista.players[seat].wedges;
      pintarRuedas();
      api.sonar('listo');
      void fx.latir(quien.firstChild, 0.3);
      fx.particulas('confeti', quien.firstChild, { colores: [CATEGORIAS[category].color, CREMA, ORO], cuantas: 30, fuerza: 0.5 });
      pintarRespuestas();
    }

    const animaciones = {
      turn({ seat }) {
        cerrarCapa();
        pintarRuedas();
        colocar();
        decir(seat === vista.me ? texto('quesitos.e.roll') : segun(seat, 'tira'));
      },
      async roll({ seat, die }) {
        cerrarCapa();
        await cubo.tirar(die);
        decir(segun(seat, 'saco', { n: die }));
      },
      move: ({ seat, path }) => saltar(seat, path),
      again: () => api.cinta(texto('quesitos.g.otra'), { ms: 450 }),
      vote: () => api.sonar('ficha'),
      reveal() {
        abrirPregunta(false);
        celebrar();
      },
      wedge: ganarQuesito,
    };

    function describir() {
      const personas = vista.players.flatMap(({ active, at, wedges }, asiento) => (active ? [texto('quesitos.a.jugador', { nombre: api.nombre(asiento), casilla: rotulo(at), n: wedges.length, lista: [...wedges].map(nombreDe).join(', ') || texto('quesitos.a.ninguno') })] : []));
      tablero_.setAttribute('aria-label', `${texto('quesitos.a.tablero')}. ${personas.join('. ')}`);
    }

    function narrar() {
      const { phase, current, die } = vista;
      if (phase === 'intro') return texto('trivial.e.preparando');
      if (phase === 'move') return segun(current, 'saco', { n: die });
      if (phase === 'roll') return juegoYo() ? texto(tocaOtra() ? 'quesitos.e.otra' : 'quesitos.e.roll') : segun(current, 'tira');
      return '';
    }

    const tocaOtra = () => vista.last?.seat === vista.current && QuesitosTablero.tipo(vista.last.to) === 'dado';

    const fases = {
      intro: () => void preparar(),
      roll() {
        if (vista.legal) mandar([{ id: 'tirar', etiqueta: texto('quesitos.b.tirar'), primaria: true, alPulsar: tirar }]);
      },
      move: pintarDestinos,
      pick: abrirPanel,
      vote: abrirPanel,
      question: (conEntrada) => abrirPregunta(conEntrada),
      reveal() {
        abrirPregunta(false);
        if (!juegoYo()) return;
        mandar([{ id: 'seguir', etiqueta: texto(vista.reveal.won ? 'quesitos.b.otra' : 'quesitos.b.seguir'), primaria: true, inactiva: !vista.legal, alPulsar: () => void enviar({ type: 'next' }) }]);
      },
      over() {
        if (vista.reveal) abrirPregunta(false);
        else cerrarCapa();
      },
    };

    function asentar(conEntrada = false) {
      const { phase, last, die, players, legal } = vista;
      puestos = players.map(({ at }) => at);
      gajos = players.map(({ wedges }) => wedges);
      if (die) cubo.fijar(die);
      const siguen = siguenDestinos();
      if (!siguen) quitarDestinos();
      if (['intro', 'roll', 'move'].includes(phase)) cerrarCapa();
      pintarRuedas();
      colocar();
      describir();
      if (last && phase !== 'move') tablero_.append(enPunto(el('i', { class: 'qs-huella' }), lugar(last.from)));
      dado.disabled = phase !== 'roll' || !legal;
      dado.setAttribute('aria-label', texto(dado.disabled ? 'quesitos.a.dado' : 'quesitos.b.tirar', { n: die ?? '-' }));
      cuento.textContent = narrar();
      if (!siguen && (!['roll', 'reveal'].includes(phase) || !legal)) mandar([]);
      fases[phase](conEntrada);
      andarReloj();
      recordar();
      enfocar();
    }

    function andarReloj() {
      if (!vista || capa.hidden) return;
      const { phase, from, until } = vista;
      const ahora = api.ahora();
      if (phase === 'question') reloj.andar(Math.max(0, until - Math.max(ahora, from)), until - from, false);
      else if (phase === 'pick' || phase === 'vote') reloj.andar(Math.max(0, until - ahora), ELEGIR_MS, false);
      else reloj.andar(0, 1, false);
    }

    const compas = setInterval(andarReloj, 200);
    const callarTeclas = TrivialDibujos.escucharTeclas(() => !capa.hidden && vista?.phase === 'question' && Boolean(vista.legal), responder);

    return {
      async pintar(foto, eventos, { salto }) {
        if (!foto.view) return;
        const primera = !vista;
        const turno = claveTurno();
        vista = foto.view;
        ocupado = true;
        guardarFoco();
        const siguen = siguenDestinos();
        if (!siguen) quitarDestinos();
        dado.disabled = true;
        if (primera) montarPiezas();
        if (!primera && !salto) {
          if (!vista.reveal && !siguen && turno !== claveTurno()) mandar([]);
          for (const evento of eventos) await animaciones[evento.type]?.(evento);
        }
        if (vista !== foto.view) return;
        ocupado = false;
        asentar(!primera && !salto);
        if (vista.over?.reason === 'won' && !salto && !primera) await fx.pausa(FINAL_MS);
      },
      redimensionar: () => mandar(ordenes),
      destruir() {
        clearInterval(compas);
        callarTeclas();
        flechas.quitar();
        tablero_.removeEventListener('pointerdown', apuntarDedo);
        tablero_.removeEventListener('click', alTocar);
      },
    };
  }

  return { CATEGORIAS, rueda, tablero, gajo, lugar, nombreDe };
})();
