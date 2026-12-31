const Tapete52 = (() => {
  const { el, texto, cuantos, icono, dibujo } = Nucleo;
  const PALOS = { p: 'picas', h: 'corazones', t: 'treboles', d: 'diamantes' };
  const ORDEN = Object.keys(PALOS);
  const SITIOS = [[0, 0.56], [-1.16, 0], [0, -0.56], [1.16, 0]];

  const paloDe = (carta) => carta[0];
  const numeroDe = (carta) => parseInt(carta.slice(1), 10);
  const altura = (carta) => (numeroDe(carta) === 1 ? 14 : numeroDe(carta));
  const nombrePalo = (palo) => texto(`b.${PALOS[palo]}`);
  const simbolo = (palo, tam) => Baraja.simbolo(PALOS[palo], tam);
  const corto = (nombre) => nombre.split(' ')[0];
  const voz = (mensaje) => el('span', { class: 'mz-voz', style: { padding: 0 } }, mensaje);
  const signo = (n) => (n > 0 ? `+${n}` : String(n).replace('-', '−'));
  const jugables = (vista) => (vista.legal ?? []).filter(({ type }) => type === 'play');
  const quien = (api, i) => (i === api.yo ? texto('corazones.c.tu') : corto(api.nombre(i)));

  function gana(baza, triunfo) {
    return baza.reduce((mejor, jugada) => {
      if (!mejor) return jugada;
      if (paloDe(jugada.card) === paloDe(mejor.card)) return altura(jugada.card) > altura(mejor.card) ? jugada : mejor;
      return paloDe(jugada.card) === triunfo ? jugada : mejor;
    }, null);
  }

  const ordenar = (cartas) => cartas.toSorted((a, b) => ORDEN.indexOf(paloDe(a)) - ORDEN.indexOf(paloDe(b)) || altura(a) - altura(b) || (a < b ? -1 : 1));

  function opcion(id, valores, inicial, si) {
    return { id: id.split('.')[1], tipo: 'eleccion', etiqueta: texto(id), ayuda: Nucleo.hay(`${id}.a`) ? texto(`${id}.a`) : undefined, valores: valores.map((valor) => ({ valor, etiqueta: texto(`${id}.${valor}`) })), inicial, si };
  }

  const interruptor = (id, inicial) => ({ id: id.split('.')[1], tipo: 'interruptor', etiqueta: texto(id), ayuda: Nucleo.hay(`${id}.a`) ? texto(`${id}.a`) : undefined, inicial });

  function chapa(api, i) {
    const amigo = api.bando(i) === null || i === api.yo || api.esPareja(i);
    return el('span', { class: 'f5-chapa', style: { '--a': api.color(i) }, data: { bando: amigo ? 'mio' : 'suyo' }, 'aria-hidden': 'true' }, api.foto.seats[i]?.initials || Nucleo.iniciales(api.nombre(i)));
  }

  function contador(n, formato = signo) {
    const nodo = el('b', {}, formato(n));
    nodo.dataset.cuenta = String(n);
    nodo.formato = formato;
    return nodo;
  }

  function papel(titulo, partes, pie) {
    return el('div', { class: 'f5-papel' }, el('h2', {}, titulo), partes, pie ? el('p', { class: 'f5-pie' }, pie) : null);
  }

  function tabla(columnas, filas) {
    return el('table', { class: 'f5-lista' }, el('thead', {}, el('tr', {}, el('td', {}), columnas.map((nombre) => el('th', { scope: 'col' }, nombre)))), el('tbody', {}, filas.map(({ rotulo, valores, clase }) => el('tr', { class: clase ?? '', data: { paso: 1 } }, el('td', {}, rotulo), valores.map((valor) => el('td', {}, valor))))));
  }

  function aQuienEspera(foto, yo) {
    if (foto.view?.phase !== 'between' || !foto.turn.length || foto.turn.includes(yo)) return '';
    const nombres = foto.turn.filter((i) => !foto.seats[i]?.bot).map((i) => foto.seats[i]?.name).filter(Boolean).map(corto);
    if (!nombres.length) return texto('corazones.c.enseguida');
    const visibles = nombres.length > 3 ? nombres.slice(0, 2).concat(texto('corazones.c.otros', { n: nombres.length - 2 })) : nombres;
    return texto('corazones.c.esperando', { nombres: new Intl.ListFormat([document.documentElement.lang || 'es', 'pt']).format(visibles) });
  }

  function marcaPausa(vista, i) {
    const listo = vista.ready.includes(i);
    if (!listo && !vista.turn.includes(i)) return {};
    return { nodo: el('span', { class: listo ? 'f5-listo' : 'f5-falta' }, listo ? icono('visto', { tam: 13, grosor: 3.4 }) : '…', voz(texto(listo ? 'corazones.c.listo' : 'corazones.c.falta'))) };
  }

  function norma(vista) {
    if (!vista.trick.length) return { clave: 'sales' };
    const palo = paloDe(vista.trick[0].card);
    return { clave: vista.hand.some((carta) => paloDe(carta) === palo) ? 'sigue' : 'libre', datos: { palo: nombrePalo(palo) } };
  }

  const estado = (propio) => (foto, api) => {
    const vista = foto.view;
    if (!vista || vista.phase === 'over') return '';
    if (vista.phase === 'between') return (api.yo === null && aQuienEspera(foto, null)) || texto('corazones.c.pausa');
    const frase = propio?.(vista, api);
    if (frase !== undefined) return frase;
    if (!api.meToca) return '';
    const { clave, datos } = norma(vista);
    return texto(`corazones.c.${clave}`, datos);
  };

  function montar(raiz, api, juego) {
    const { fx } = api;
    Baraja.tintar(juego.tinta ?? 'azul');
    const izquierda = el('div', { class: 'f5-izq' });
    const derecha = el('div', { class: 'f5-der' });
    const pizarra = el('button', { type: 'button', class: 'f5-tabla', onclick: () => abrirDetalle() });
    const centro = el('div', { class: 'f5-centro' });
    const mandos = el('div', { class: 'f5-mandos', hidden: true });
    const abajo = el('div', { class: 'f5-abajo' });
    const manos = el('div', { class: 'f5-mano' }, api.yo === null ? null : abajo);
    const aviso = el('div', { class: 'f5-aviso', hidden: true, 'aria-hidden': 'true' });
    const cuenta = el('section', { class: 'f5-cuenta', hidden: true, 'aria-label': texto('corazones.c.cuenta') });
    const nodo = el('div', { class: `f5 ${juego.clase}`, data: { mira: api.yo === null ? 'si' : 'no', gente: api.asientos } }, el('div', { class: 'f5-fondo', 'aria-hidden': 'true' }, dibujo(juego.fondo)), izquierda, pizarra, derecha, centro, mandos, manos, aviso, cuenta);
    raiz.append(nodo);

    let actual = null;
    let cartas = [];
    let firmaCuenta = null;
    let acabada = false;
    let relojAviso = null;
    let seguida = null;
    let avisada = '';

    const mano = api.yo === null ? null : juego.crearMano ? juego.crearMano(abajo) : Baraja.mano(abajo, { destinos: () => centro, alJugar: (carta) => api.actuar({ type: 'play', card: carta }) });

    abajo.addEventListener('click', (evento) => {
      const naipe = evento.target.closest('.naipe');
      if (!naipe || !actual || !juego.explicar) return;
      if (naipe.classList.contains('naipe-vetado') && jugables(actual).length) avisar(juego.explicar(actual, naipe.dataset.carta));
      else if (!api.meToca && ['play', 'bid'].includes(actual.phase)) avisar(texto('corazones.c.espera'));
    }, true);

    function avisar(mensaje, ms = 2800) {
      clearTimeout(relojAviso);
      aviso.textContent = mensaje;
      aviso.hidden = false;
      api.anunciar(mensaje, true);
      void fx.animar(aviso, [{ opacity: 0, translate: '0px 12px' }, { opacity: 1, translate: '0px 0px' }], { muelle: 'vivo' });
      relojAviso = setTimeout(() => (aviso.hidden = true), ms);
    }

    function abrirDetalle() {
      if (!actual) return;
      api.hoja({ titulo: texto('corazones.c.marcador'), contenido: el('div', { class: `f5-detalle ${juego.clase}` }, juego.detalle(actual)) });
    }

    function pintarMano({ activa = false } = {}) {
      if (!mano) return;
      mano.pintar(cartas, { activa, legales: activa ? jugables(actual).map(({ card }) => card) : null });
      juego.vestir?.([...abajo.querySelectorAll('.naipe')], actual);
    }

    function pintarCuenta(vista) {
      const { summary } = vista;
      const toca = summary && summary.round === vista.round && ['between', 'over'].includes(vista.phase) && vista.over?.reason !== 'abandon';
      if (!toca) {
        cuenta.hidden = true;
        firmaCuenta = null;
        return;
      }
      if (firmaCuenta === summary.round) return;
      firmaCuenta = summary.round;
      const hoja = juego.cuenta(vista, summary);
      cuenta.replaceChildren(hoja);
      cuenta.hidden = false;
      api.anunciar(hoja.querySelector('h2').textContent);
      void fx.animar(cuenta, [{ opacity: 0 }, { opacity: 1 }], { ms: 200 });
      void fx.animar(hoja, [{ translate: '0px 40px', scale: 0.94 }, { translate: '0px 0px', scale: 1 }], { muelle: 'vivo' });
      hoja.querySelectorAll('[data-paso]').forEach((parte, i) => void fx.animar(parte, [{ opacity: 0, translate: '-14px 0px' }, { opacity: 1, translate: '0px 0px' }], { muelle: 'vivo', retraso: 160 + i * 110 }));
      hoja.querySelectorAll('[data-cuenta]').forEach((cifra) => void fx.contar(cifra, 0, Number(cifra.dataset.cuenta), { ms: 650, formato: cifra.formato }));
    }

    async function seguir(ronda) {
      if (seguida === ronda) return;
      seguida = ronda;
      if (!(await api.actuar({ type: 'continue' }))) seguida = null;
    }

    function pintarAcciones(vista) {
      if (acabada) return;
      const espera = api.yo === null ? '' : aQuienEspera(api.foto, api.yo);
      if (espera && espera !== avisada) api.anunciar(espera);
      avisada = espera;
      if (espera) api.acciones([{ id: 'esperando', etiqueta: espera, inactiva: true }]);
      else if (vista.phase === 'between' && api.meToca) api.acciones([{ id: 'continuar', etiqueta: texto('corazones.c.siguiente'), icono: 'flecha', primaria: true, alPulsar: () => seguir(vista.round) }]);
      else api.acciones(api.meToca ? (juego.acciones?.(vista) ?? []) : []);
    }

    function asentar(vista) {
      actual = vista;
      cartas = ordenar(vista.hand);
      baza?.pintar(vista);
      pintarMano({ activa: api.meToca && vista.phase !== 'between' });
      vista.players.forEach((jugador, i) => api.marcas(i, vista.phase === 'between' ? marcaPausa(vista, i) : juego.marcas(jugador, vista, i)));
      const { contenido, rotulo } = juego.marcador(vista);
      pizarra.replaceChildren(...[contenido].flat().filter(Boolean));
      pizarra.setAttribute('aria-label', `${rotulo}. ${texto('corazones.c.marcador.ver')}`);
      juego.asentar?.(vista);
      pintarCuenta(vista);
      pintarAcciones(vista);
    }

    async function repartir(vista, mias) {
      cuenta.hidden = true;
      firmaCuenta = null;
      cartas = [];
      mandar(null);
      baza?.vaciar();
      juego.alRepartir?.(vista);
      pintarMano();
      const origen = api.avatar(vista.dealer);
      api.sonar('barajar');
      const otros = vista.players.map(({ seat }) => seat).filter((i) => i !== api.yo);
      for (let vuelta = 0; vuelta < 3; vuelta += 1) otros.forEach((i, k) => void fx.volar(Baraja.dorso(), { ...fx.centro(origen), ancho: 38, alto: 58 }, api.avatar(i), { retraso: vuelta * 110 + k * 45, apagar: true }));
      await fx.flip(abajo, () => {
        cartas = ordenar(mias);
        pintarMano();
      }, { entra: origen, escalonado: Math.min(55, 460 / Math.max(1, mias.length)), arco: 0.14 });
    }

    function flotar(mensaje, donde, tono = '') {
      const caja = fx.centro(donde);
      const suelo = nodo.getBoundingClientRect();
      const nota = el('span', { class: 'f5-flota', data: { tono }, 'aria-hidden': 'true', style: { left: `${Math.max(36, Math.min(suelo.width - 36, caja.x - suelo.left))}px`, top: `${Math.max(30, caja.y - suelo.top)}px` } }, mensaje);
      nodo.append(nota);
      void fx.animar(nota, [{ opacity: 0, translate: '-50% 16px', scale: 0.5 }, { opacity: 1, translate: '-50% 0px', scale: 1.1, offset: 0.25 }, { opacity: 1, translate: '-50% -16px', scale: 1, offset: 0.7 }, { opacity: 0, translate: '-50% -44px', scale: 0.9 }], { ms: 1000, dejar: true }).then(() => nota.remove());
    }

    async function cartel({ titulo, detalle, asiento = null, naipes = [], tono = 'claro', ms = 800, sonido = 'listo', motas = 'chispas', arriba = null }) {
      const abierto = naipes.map((carta, i) => {
        const naipe = Baraja.carta(carta, { clave: false });
        naipe.style.setProperty('--i', String(i - (naipes.length - 1) / 2));
        return naipe;
      });
      const nota = el('div', { class: 'f5-cartel', data: { tono }, 'aria-hidden': 'true' }, arriba, abierto.length ? el('div', { class: 'f5-cartel-cartas' }, abierto) : null, el('strong', {}, titulo), detalle ? el('span', {}, detalle) : null);
      nodo.append(nota);
      api.anunciar([asiento === null ? '' : api.nombre(asiento), titulo, detalle].filter(Boolean).join('. '));
      if (sonido) api.sonar(sonido);
      const origen = asiento === null ? null : api.avatar(asiento);
      if (origen) void fx.latir(origen, 0.2);
      abierto.forEach((naipe, i) => void fx.llevar(naipe, origen ?? centro, { arco: 0.2, muelle: 'vivo', retraso: i * 70 }));
      void fx.animar(nota.querySelector('strong'), [{ opacity: 0, scale: 0.3, rotate: '6deg' }, { opacity: 1, scale: 1, rotate: '-2deg' }], { muelle: 'rebote', retraso: 100 });
      if (motas) {
        setTimeout(() => {
          if (!nota.isConnected) return;
          const caja = nota.querySelector('strong').getBoundingClientRect();
          for (const lado of [0, 1]) fx.particulas(motas, { x: lado ? caja.right : caja.left, y: caja.top + caja.height / 2 }, { cuantas: motas === 'chispas' ? 20 : 32, fuerza: 1.1, ...(motas === 'confeti' ? { angulo: lado ? -1.1 : -2 } : {}) });
        }, 180);
      }
      if (fx.reducido()) {
        setTimeout(() => nota.remove(), 1600);
        return;
      }
      await fx.pausa(ms);
      void (async () => {
        await fx.pausa(420);
        await fx.animar(nota, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: 1.1 }], { ms: 220, dejar: true });
        nota.remove();
      })();
    }

    function mandar(firma, crear) {
      mandos.inert = !api.meToca;
      if (firma === null) {
        mandos.hidden = true;
        mandos.replaceChildren();
        delete mandos.dataset.firma;
        return;
      }
      if (mandos.dataset.firma === firma) return;
      const nuevo = mandos.hidden;
      mandos.dataset.firma = firma;
      mandos.replaceChildren(crear());
      mandos.hidden = false;
      if (nuevo) void fx.animar(mandos, [{ opacity: 0, translate: '0px 26px' }, { opacity: 1, translate: '0px 0px' }], { muelle: 'vivo' });
    }

    const mesa = {
      api,
      nodo,
      izquierda,
      derecha,
      centro,
      abajo,
      mandos,
      avisar,
      cartel,
      flotar,
      mandar,
      pintarMano,
      actual: () => actual,
      cartas: () => cartas,
      tener(nuevas) {
        cartas = ordenar(nuevas);
        pintarMano();
      },
    };
    const baza = juego.bazas ? crearBaza(mesa, juego) : null;
    mesa.baza = baza;

    async function pintar(foto, eventos, { entrada }) {
      const vista = foto.view;
      if (!vista || (acabada && foto.status === 'finished')) return;
      acabada = foto.status === 'finished';
      const antes = actual;
      actual = vista;
      if (!api.meToca) {
        if (vista.phase !== 'between') api.acciones([]);
        mandos.inert = true;
      }
      const cola = eventos.slice();
      if (entrada && !cola.some(({ type }) => type === 'deal')) await repartir(vista, vista.hand);
      while (cola.length) {
        const evento = cola.shift();
        if (evento.type === 'deal') {
          const mia = cola.findIndex(({ type }) => type === 'hand');
          await repartir(vista, mia < 0 ? [] : cola.splice(mia, 1)[0].cards);
        } else if (baza && evento.type === 'play') await baza.jugar(evento);
        else if (baza && evento.type === 'trick') await baza.recoger(evento);
        await juego.al?.[evento.type]?.(evento, vista, antes, cola);
      }
      asentar(vista);
      if (acabada && !cuenta.hidden && eventos.length) await Promise.race([fx.pausa(2400), new Promise((listo) => cuenta.addEventListener('click', listo, { once: true }))]);
    }

    mesa.instancia = {
      pintar,
      redimensionar: () => juego.redimensionar?.(),
      destruir() {
        clearTimeout(relojAviso);
        mano?.quitar();
        juego.destruir?.();
      },
    };
    return mesa;
  }

  function crearBaza(mesa, juego) {
    const { api, centro, derecha, abajo } = mesa;
    const { fx } = api;
    const corro = el('div', { class: 'f5-corro', role: 'group', 'aria-label': texto('corazones.c.baza') });
    const repaso = el('button', { type: 'button', class: 'f5-repaso', hidden: true, onclick: () => cerrar() });
    const ultima = el('button', { type: 'button', class: 'f5-ultima', 'aria-expanded': 'false', hidden: true, onclick: () => (repaso.hidden ? abrir() : cerrar()) });
    centro.append(corro, repaso);
    derecha.append(ultima);

    function poner({ seat, card }) {
      const naipe = Baraja.carta(card);
      const [x, y] = SITIOS[api.relativo(seat)];
      naipe.style.setProperty('--x', String(x));
      naipe.style.setProperty('--y', String(y));
      naipe.style.rotate = `${((seat * 37 + numeroDe(card) * 5) % 9) - 4}deg`;
      naipe.dataset.de = String(seat);
      naipe.setAttribute('aria-label', texto('corazones.c.echa', { nombre: api.nombre(seat), carta: Baraja.nombre(card) }));
      naipe.append(chapa(api, seat));
      corro.append(naipe);
      return naipe;
    }

    const enMesa = () => [...corro.children].map((naipe) => ({ seat: Number(naipe.dataset.de), card: naipe.dataset.carta }));

    function senalar(jugadas) {
      const mejor = jugadas.length > 1 ? gana(jugadas, juego.triunfo) : null;
      for (const naipe of corro.children) naipe.classList.toggle('f5-manda', mejor !== null && Number(naipe.dataset.de) === mejor.seat);
      juego.alSenalar?.(jugadas);
    }

    function pintar(vista) {
      if (enMesa().map(({ card }) => card).join() !== vista.trick.map(({ card }) => card).join()) corro.replaceChildren();
      if (!corro.childElementCount) vista.trick.forEach(poner);
      senalar(vista.trick);
      const dato = vista.lastTrick;
      ultima.hidden = !dato;
      if (!dato) {
        cerrar();
        return;
      }
      const firma = dato.cards.map(({ card }) => card).join();
      if (ultima.dataset.firma === firma) return;
      ultima.dataset.firma = firma;
      ultima.setAttribute('aria-label', texto('corazones.c.ultima.ver', { nombre: api.nombre(dato.winner) }));
      ultima.replaceChildren(el('span', { class: 'f5-abanico' }, dato.cards.map(({ card }, i) => {
        const naipe = Baraja.carta(card, { clave: false });
        naipe.style.setProperty('--i', String(i - 1.5));
        return naipe;
      })), el('small', {}, texto('corazones.c.ultima')));
    }

    function abrir() {
      const { winner, cards } = mesa.actual().lastTrick;
      repaso.replaceChildren(
        el('strong', {}, texto(winner === api.yo ? 'corazones.c.ultima.tuya' : 'corazones.c.ultima.de', { nombre: api.nombre(winner) })),
        el('span', { class: 'f5-repaso-cartas' }, cards.map(({ seat, card }) => {
          const naipe = Baraja.carta(card, { clave: false });
          naipe.classList.toggle('f5-manda', seat === winner);
          naipe.append(chapa(api, seat));
          return el('span', {}, naipe, el('small', {}, quien(api, seat)));
        })),
      );
      repaso.hidden = false;
      ultima.setAttribute('aria-expanded', 'true');
      void fx.animar(repaso, [{ opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1 }], { muelle: 'vivo' });
    }

    function cerrar() {
      repaso.hidden = true;
      ultima.setAttribute('aria-expanded', 'false');
    }

    async function jugar({ seat, card }) {
      const mia = seat === api.yo;
      cerrar();
      const vuelo = fx.flip([corro, abajo], () => {
        if (mia) mesa.tener(mesa.cartas().filter((carta) => carta !== card));
        poner({ seat, card });
      }, { entra: mia ? null : api.avatar(seat), arco: 0.2, muelle: 'vivo' });
      api.sonar('carta');
      await Promise.race([vuelo, fx.pausa(320)]);
      senalar(enMesa());
    }

    async function recoger(evento) {
      const { winner, cards } = evento;
      if (enMesa().length !== cards.length) {
        corro.replaceChildren();
        cards.forEach(poner);
      }
      senalar(cards);
      const cara = api.avatar(winner);
      void fx.latir(corro.querySelector('.f5-manda'), 0.1);
      await fx.pausa(420);
      await juego.alGanar?.(evento, corro);
      api.sonar('coger');
      void fx.flip(corro, () => corro.replaceChildren(), { sale: cara, escalonado: 28 });
      void fx.latir(cara);
      juego.alSenalar?.([]);
      await fx.pausa(170);
    }

    function vaciar() {
      corro.replaceChildren();
      cerrar();
      ultima.hidden = true;
      delete ultima.dataset.firma;
      juego.alSenalar?.([]);
    }

    return { corro, pintar, jugar, recoger, vaciar };
  }

  Nucleo.estilo('f5-estilo', `
.f5{position:absolute;inset:0;border-radius:inherit;display:grid;grid-template:"izq tabla der" auto "centro centro centro" minmax(0,1fr) "mano mano mano" auto/minmax(58px,auto) minmax(0,1fr) minmax(58px,auto);gap:4px 6px;padding:9px 9px 0;--naipe:clamp(54px,min(20cqw,22.5cqh),116px);--papel:#fffaf1;--letra5:#1d1a2b;--suave5:#5b5470;--oro5:#ffd668}
.f5[data-mira=si]{padding-bottom:14px}
.f5-fondo{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;color:#fff}
.f5-fondo svg{position:absolute;left:50%;top:47%;translate:-50% -50%;width:min(92cqw,74cqh);opacity:.12}
.f5-izq{grid-area:izq;position:relative;z-index:2;display:flex;flex-direction:column;align-items:flex-start;gap:6px}
.f5-der{grid-area:der;position:relative;z-index:2;display:flex;flex-direction:column;align-items:flex-end;gap:6px}
.f5 .f5-tabla{grid-area:tabla;align-self:start;justify-self:center;min-width:0;min-height:44px;width:100%;max-width:340px;padding:0;border:0;background:none;color:inherit;text-align:center;border-radius:14px;z-index:2;display:block;font-weight:600}
.f5-losa{display:grid;gap:5px;padding:8px 10px;border-radius:14px;color:#fff;background:linear-gradient(180deg,rgb(255 255 255/.13),rgb(255 255 255/.04)),rgb(16 12 30/.72);box-shadow:inset 0 0 0 1px rgb(255 255 255/.2),0 8px 16px -6px rgb(0 0 0/.6);font:650 .76rem/1.15 var(--t-font);font-variant-numeric:tabular-nums}
.f5-centro{grid-area:centro;position:relative;container-type:size;min-height:0;z-index:3}
.f5-centro.fx-encima::after{content:"";position:absolute;inset:4% 6%;border:3px dashed rgb(255 255 255/.75);border-radius:28px;pointer-events:none}
.f5-corro{position:absolute;inset:0;--naipe:clamp(40px,min(25cqw,30cqh),124px);pointer-events:none}
.f5-corro .naipe{position:absolute;left:calc(50% + var(--x)*var(--naipe) - var(--naipe)/2);top:calc(50% + (var(--y) - .5)*var(--naipe)*1.54)}
.f5-chapa{position:absolute;left:50%;bottom:-9px;translate:-50% 0;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font:750 .62rem/1 var(--t-font);color:#fff;background:var(--a);box-shadow:0 0 0 2px #fff,0 3px 5px rgb(0 0 0/.5)}
.f5-chapa[data-bando=suyo]{border-radius:30%}
.f5-manda{box-shadow:0 0 0 3px var(--oro5),0 0 26px 4px rgb(255 214 104/.65),0 12px 16px -6px rgb(0 0 0/.6)!important;z-index:2}
.f5-manda::after{content:"";position:absolute;left:50%;top:-15px;width:24px;height:17px;translate:-50% 0;background:var(--oro5);clip-path:polygon(0 100%,0 18%,26% 52%,50% 0,74% 52%,100% 18%,100% 100%)}
.f5 .f5-ultima{min-height:0;width:60px;height:64px;padding:0 0 5px;border:0;background:rgb(0 0 0/.22);border-radius:14px;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px}
.f5 .f5-ultima[hidden]{display:flex!important;visibility:hidden}
.f5-ultima small{font:650 .69rem/1.25 var(--t-font)}
.f5-abanico{position:relative;width:54px;height:40px;--naipe:25px;pointer-events:none}
.f5-abanico .naipe{position:absolute;left:calc(50% - var(--naipe)/2 + var(--i)*8px);top:3px;rotate:calc(var(--i)*8deg);transform-origin:50% 110%}
.f5 .f5-repaso{position:absolute;inset:0;margin:auto;width:fit-content;height:fit-content;max-width:100%;padding:12px 14px 10px;border:0;border-radius:20px;background:var(--papel);color:var(--letra5);box-shadow:0 22px 34px -8px rgb(0 0 0/.75);display:flex;flex-direction:column;gap:10px;align-items:center;z-index:8;font-size:.92rem}
.f5-repaso-cartas{display:flex;gap:9px;--naipe:clamp(40px,min(17cqw,34cqh),86px)}
.f5-repaso-cartas>span{display:flex;flex-direction:column;align-items:center;gap:12px;max-width:var(--naipe)}
.f5-repaso-cartas small{font-size:.72rem;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.f5-repaso-cartas .f5-manda::after{display:none}
.f5-mano{grid-area:mano;position:relative;min-width:0;margin:-6px -8px 0;z-index:4}
.f5:has(>.f5-cuenta:not([hidden])) .f5-mano{visibility:hidden}
.f5-aviso{position:absolute;left:50%;bottom:calc(var(--naipe)*1.86);translate:-50% 0;width:max-content;max-width:92%;padding:.6rem 1rem;border-radius:14px;background:var(--letra5);color:#fff;font-weight:650;font-size:.92rem;line-height:1.3;text-align:center;text-wrap:balance;box-shadow:0 0 0 2px var(--oro5),0 14px 24px -6px rgb(0 0 0/.7);z-index:12;pointer-events:none}
.f5-mandos{grid-area:centro;align-self:end;justify-self:center;width:min(100%,460px);z-index:6}
.f5-panel{display:flex;flex-direction:column;gap:9px;padding:11px;border-radius:20px;color:var(--letra5);background:linear-gradient(180deg,#fffdf8,#f1ebf6);box-shadow:0 0 0 1px rgb(255 255 255/.8),0 18px 28px -8px rgb(0 0 0/.7)}
.f5-panel p{margin:0;text-align:center;font-size:.84rem;line-height:1.3;color:var(--suave5);text-wrap:balance}
.f5-panel .f5-titulo{font-weight:750;font-size:.98rem;line-height:1.25;color:var(--letra5)}
.f5-panel .mz-boton{min-height:48px;--filo:rgb(30 20 60/.22);--caja:#fff;--caja-2:#ece6f4;--letra:var(--letra5)}
.f5-fila{display:flex;gap:8px}
.f5-fila>.mz-boton{flex:1;min-width:0;padding-inline:.5rem}
.f5-panel button:disabled{opacity:.45}
.f5-flota{position:absolute;translate:-50% 0;font:800 2rem/1 var(--display);color:#fff;-webkit-text-stroke:6px #1d1a2b;paint-order:stroke fill;z-index:12;pointer-events:none;white-space:nowrap}
.f5-flota[data-tono=mal]{color:#ff9d8f}.f5-flota[data-tono=bien]{color:#a5f0a0}.f5-flota[data-tono=oro]{color:#ffe28a}
.f5-cartel{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;z-index:11;pointer-events:none;text-align:center;background:radial-gradient(64% 44% at 50% 46%,rgb(10 7 24/.76),transparent);--naipe:clamp(60px,min(24cqw,28cqh),140px)}
.f5-cartel-cartas{display:flex;justify-content:center}
.f5-cartel-cartas .naipe{margin-inline:calc(var(--naipe)*-.13);rotate:calc(var(--i)*9deg);translate:0 calc(var(--i)*var(--i)*5px);transform-origin:50% 120%}
.f5-cartel strong{rotate:-2deg;padding:.5rem 1.5rem .55rem;font:800 clamp(1.45rem,7.8cqw,3rem)/1.05 var(--display);letter-spacing:-.02em;color:var(--letra5);background:linear-gradient(180deg,#fff,#e8e0f4);box-shadow:0 0 0 2px var(--letra5),0 0 0 6px rgb(255 255 255/.26),0 16px 26px -10px rgb(0 0 0/.8);border-radius:14px;max-width:94%;text-wrap:balance}
.f5-cartel[data-tono=oro] strong{background:linear-gradient(180deg,#ffeaa0,#f3b233);box-shadow:0 0 0 2px #6b430a,0 0 0 6px rgb(255 226 138/.35),0 16px 26px -10px rgb(0 0 0/.8)}
.f5-cartel[data-tono=mal] strong{color:#fff;background:linear-gradient(180deg,#ea5a4a,#a01d2c);box-shadow:0 0 0 2px #4b0915,0 0 0 6px rgb(255 120 100/.35),0 16px 26px -10px rgb(0 0 0/.8)}
.f5-cartel[data-tono=noche] strong{color:#f2ecff;background:linear-gradient(180deg,#4b4578,#241f47);box-shadow:0 0 0 2px #100c26,0 0 0 6px rgb(190 180 240/.3),0 16px 26px -10px rgb(0 0 0/.8)}
.f5-cartel[data-tono=bien] strong{color:#fff;background:linear-gradient(180deg,#34a76a,#176b45);box-shadow:0 0 0 2px #07341f,0 0 0 6px rgb(140 240 180/.3),0 16px 26px -10px rgb(0 0 0/.8)}
.f5-cartel>span{padding:.3rem .9rem;border-radius:99px;background:rgb(16 12 30/.88);color:#fff;font-weight:700;max-width:92%;text-wrap:balance}
.f5-cartel>svg{width:clamp(96px,34cqw,170px);max-height:34cqh;overflow:visible}
.f5-cuenta{position:absolute;inset:0;z-index:10;display:flex;align-items:safe center;justify-content:center;padding:10px;overflow:auto;border-radius:inherit;background:rgb(8 6 20/.55);scrollbar-width:none}
.f5-papel{width:min(100%,520px);padding:16px 14px 14px;border-radius:22px;color:var(--letra5);background:linear-gradient(180deg,#fffdf8,#f1ebf6);box-shadow:0 24px 40px -10px rgb(0 0 0/.8);display:flex;flex-direction:column;gap:11px}
.f5-papel h2{margin:0;font:800 clamp(1.3rem,6.4cqw,1.9rem)/1.1 var(--display);letter-spacing:-.02em;text-align:center;text-wrap:balance}
.f5-papel p{margin:0}
.f5-pie{text-align:center;font-size:.86rem;line-height:1.35;color:var(--suave5);text-wrap:balance}
.f5-lista{width:100%;border-collapse:collapse;font-size:.92rem;font-variant-numeric:tabular-nums}
.f5-lista th{font-weight:650;text-align:right;padding:4px 6px;font-size:.8rem;color:var(--suave5)}
.f5-lista td{text-align:right;padding:6px;border-top:1px solid rgb(50 30 90/.15)}
.f5-lista :is(th,td):first-child{text-align:left}
.f5-lista thead td{border:0}
.f5-lista .f5-total td{font-weight:800;font-size:1.06rem;border-top:2px solid currentColor}
.f5-lista .f5-mia td{background:rgb(255 214 104/.34)}
.f5-lista .f5-mia td:first-child{border-radius:9px 0 0 9px}.f5-lista .f5-mia td:last-child{border-radius:0 9px 9px 0}
.f5-lista .f5-chapa{position:static;translate:none;display:inline-grid;vertical-align:middle;margin-right:7px}
.f5-detalle{display:flex;flex-direction:column;gap:1rem;--papel:#fffaf1;--letra5:#1d1a2b;--suave5:#5b5470}
.f5-detalle h3{font-size:1rem;margin:0}
.f5-detalle .f5-lista{--suave5:var(--letra-2)}
.f5-detalle p{margin:0}
.mz-marcas .f5-listo{background:#1d6b3e}.mz-marcas .f5-falta{background:rgb(20 12 26/.62)}
.mz-acciones .mz-boton[data-accion=esperando]{min-height:0;padding:.3rem .6rem;border:0;background:none;box-shadow:none;opacity:1;color:inherit;font:650 .84rem/1.25 var(--t-font);text-align:center;text-wrap:balance;white-space:normal;cursor:default}
.mz-acciones-sobre .mz-boton[data-accion=esperando]{padding:.4rem .9rem;border-radius:99px;background:rgb(10 14 30/.74);color:#fff}
@container (min-aspect-ratio:1/1){
.f5{grid-template:"izq centro tabla" auto "izq centro der" minmax(0,1fr) "mano mano mano" auto/minmax(86px,24%) minmax(0,1fr) minmax(86px,24%);padding:8px 12px 0;--naipe:clamp(54px,min(15.5cqw,24cqh),126px)}
.f5-der{align-items:flex-end}
.f5-centro{margin-bottom:4px}
.f5-mano{margin:0 auto;width:min(100%,900px)}
.f5-mandos{grid-column:1/-1;grid-row:1/3}
.f5-papel{width:min(100%,600px)}
.f5-papel h2{font-size:clamp(1.15rem,6cqh,1.9rem)}
.f5-losa{padding:7px 8px}
}
@container (min-aspect-ratio:1/1) and (max-height:380px){
.f5-papel{padding:9px 14px;gap:6px}.f5-lista td{padding:3px 6px}.f5-lista th{padding:1px 6px}.f5-cuenta{padding:5px}
.f5-panel{padding:8px;gap:6px}.f5-panel .mz-boton{min-height:44px}
.f5-pie{font-size:.74rem;line-height:1.2}
.f5-cartel{gap:8px}
}
@media (min-width:1000px) and (min-height:560px){.f5-cuenta{border-radius:min(24.5vh,168px)}}
`);

  return { PALOS, ORDEN, paloDe, numeroDe, altura, nombrePalo, simbolo, corto, voz, signo, jugables, quien, gana, ordenar, opcion, interruptor, chapa, contador, papel, tabla, norma, estado, montar };
})();
