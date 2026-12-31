const Bazas = (() => {
  const { el, texto, cuantos, icono, dibujo } = Nucleo;
  const ORDEN = [2, 4, 5, 6, 7, 10, 11, 12, 3, 1];
  const VALOR = { 1: 11, 3: 10, 12: 4, 11: 3, 10: 2 };
  const PALOS = { o: 'oros', c: 'copas', e: 'espadas', b: 'bastos' };
  const SITIOS = {
    2: [[0.72, 0.13], [-0.4, -0.04]],
    3: [[0, 0.5], [1.08, -0.22], [-1.08, -0.22]],
    4: [[0, 0.53], [1.14, 0], [0, -0.53], [-1.14, 0]],
    5: [[0, 0.53], [1.36, 0.42], [0.68, -0.58], [-0.68, -0.58], [-1.36, 0.42]],
    6: [[0, 0.53], [1.3, 0.46], [1.3, -0.6], [0, -0.53], [-1.3, -0.6], [-1.3, 0.46]],
  };

  const paloDe = (carta) => carta[0];
  const numeroDe = (carta) => Number(carta.slice(1));
  const fuerza = (carta) => ORDEN.indexOf(numeroDe(carta));
  const valor = (carta) => VALOR[numeroDe(carta)] ?? 0;
  const nombrePalo = (palo) => texto(`b.${PALOS[palo]}`);
  const simbolo = (palo, tam) => Baraja.simbolo(PALOS[palo], tam);
  const corto = (nombre) => nombre.split(' ')[0];

  function gana(baza, triunfo) {
    return baza.reduce((mejor, jugada) => {
      if (!mejor) return jugada;
      if (paloDe(jugada.card) === paloDe(mejor.card)) return fuerza(jugada.card) > fuerza(mejor.card) ? jugada : mejor;
      return paloDe(jugada.card) === triunfo ? jugada : mejor;
    }, null);
  }

  function ordenar(cartas, triunfo) {
    const palos = ['o', 'c', 'e', 'b'].filter((palo) => palo !== triunfo).concat(triunfo ?? []);
    return cartas.slice().sort((a, b) => palos.indexOf(paloDe(a)) - palos.indexOf(paloDe(b)) || fuerza(a) - fuerza(b));
  }

  function norma(vista, estricta) {
    if (!vista.trick.length) return { clave: 'sales' };
    if (estricta === null) return { clave: 'libre' };
    const palo = paloDe(vista.trick[0].card);
    const triunfo = vista.trump.suit;
    const mejor = gana(vista.trick, triunfo).card;
    const mayores = vista.hand.filter((carta) => paloDe(carta) === paloDe(mejor) && fuerza(carta) > fuerza(mejor));
    const datos = { palo: nombrePalo(palo), triunfo: nombrePalo(triunfo), carta: Baraja.nombre(mejor).toLowerCase() };
    if (vista.hand.some((carta) => paloDe(carta) === palo)) return { clave: estricta && paloDe(mejor) === palo && mayores.length ? 'supera' : 'sigue', datos };
    if (!estricta || !vista.hand.some((carta) => paloDe(carta) === triunfo)) return { clave: 'nada', datos };
    if (paloDe(mejor) !== triunfo) return { clave: 'falla', datos };
    return { clave: mayores.length ? 'pisa' : 'baja', datos };
  }

  function bandos(vista, api) {
    const miBando = api.yo === null ? null : vista.players[api.yo].side;
    const lista = vista.sides.map((asientos, side) => ({
      side,
      asientos,
      mio: side === miBando,
      nombre: !vista.teams ? corto(api.nombre(asientos[0])) : miBando === null ? texto('m.equipo', { n: 'AB'[side] }) : texto(side === miBando ? 'brisca.c.nosotros' : 'brisca.c.ellos'),
      color: api.color(asientos[0]),
    }));
    const orden = miBando === null ? lista : lista.slice(miBando).concat(lista.slice(0, miBando));
    return orden.length > 2 ? orden : orden.map((lado, i) => ({ ...lado, color: ['#f2b632', '#79b8f5'][i] }));
  }

  function chapa(api, i) {
    const amigo = api.bando(i) === null || i === api.yo || api.esPareja(i);
    return el('span', { class: 'bz-chapa', style: { '--a': api.color(i) }, data: { bando: amigo ? 'mio' : 'suyo' }, 'aria-hidden': 'true' }, api.foto.seats[i]?.initials || Nucleo.iniciales(api.nombre(i)));
  }

  function chuleta(conValor = true) {
    return el('div', { class: 'bz-chuleta' }, el('h3', {}, texto(conValor ? 'brisca.c.valen' : 'brisca.c.orden')), el('ol', {}, [1, 3, 12, 11, 10, 7, 6, 5, 4, 2].map((n) => el('li', {}, Baraja.carta(`o${n}`, { clave: false }), conValor ? el('b', {}, String(VALOR[n] ?? 0)) : null))), el('p', {}, texto(conValor ? 'brisca.c.valen.pie' : 'brisca.c.orden.pie')));
  }

  const pips = (hechas, total) => el('span', { class: 'bz-pips', role: 'img', 'aria-label': texto('brisca.c.juegos', { n: hechas, total }) }, Array.from({ length: total }, (_nada, i) => el('i', { class: i < hechas ? 'bz-si' : '' })));

  function hoja(titulo, partes, pie) {
    return el('div', { class: 'bz-papel' }, el('h2', {}, titulo), partes, pie ? el('p', { class: 'bz-papel-pie' }, pie) : null);
  }

  function contador(n) {
    const nodo = el('b', {}, String(n));
    nodo.dataset.cuenta = String(n);
    return nodo;
  }

  function opcion(id, valores, inicial, si) {
    const [juego, clave] = id.split('.');
    return { id: clave, tipo: 'eleccion', etiqueta: texto(id), ayuda: Nucleo.hay(`${id}.a`) ? texto(`${id}.a`) : undefined, valores: valores.map((dato) => ({ valor: dato, etiqueta: Nucleo.hay(`${id}.${dato}`) ? texto(`${id}.${dato}`) : String(dato) })), inicial, si, juego };
  }

  const interruptor = (id, inicial, si) => ({ id: id.split('.')[1], tipo: 'interruptor', etiqueta: texto(id), ayuda: Nucleo.hay(`${id}.a`) ? texto(`${id}.a`) : undefined, inicial, si });

  function selector({ min, max, paso = 1, valor: inicial, etiqueta, atajos = [], alCambiar }) {
    let actual = inicial;
    const cifra = el('output', { class: 'bz-cifra', 'aria-live': 'polite' });
    const boton = (signo, dibujado, rotulo) => el('button', { type: 'button', class: 'bz-paso', 'aria-label': rotulo, onclick: () => poner(actual + signo * paso) }, icono(dibujado, { tam: 24, grosor: 3 }));
    const menos = boton(-1, 'menos', texto('brisca.c.menos'));
    const mas = boton(1, 'mas', texto('brisca.c.mas'));
    const rapidos = atajos.map((suma) => el('button', { type: 'button', class: 'bz-atajo', onclick: () => poner(actual + suma) }, `+${suma}`));
    function poner(nuevo) {
      const limpio = Math.max(min, Math.min(max, nuevo));
      const cambia = limpio !== actual;
      actual = min + Math.floor((limpio - min) / paso) * paso;
      cifra.textContent = String(actual);
      menos.disabled = actual <= min;
      mas.disabled = actual + paso > max;
      rapidos.forEach((rapido, i) => (rapido.disabled = actual + atajos[i] > max));
      if (cambia) {
        Sonido.tocar('coger');
        void Efectos.latir(cifra, 0.14);
      }
      alCambiar?.(actual);
    }
    poner(inicial);
    return { nodo: el('div', { class: 'bz-selector', role: 'group', 'aria-label': etiqueta }, menos, cifra, mas, rapidos), valor: () => actual };
  }

  function esperados(foto, yo) {
    const nombres = foto.turn.filter((i) => i !== yo && !foto.seats[i]?.bot).map((i) => foto.seats[i]?.name).filter(Boolean).map(corto);
    const visibles = nombres.length > 3 ? nombres.slice(0, 2).concat(texto('brisca.c.otros', { n: nombres.length - 2 })) : nombres;
    return new Intl.ListFormat([document.documentElement.lang || 'es', 'pt']).format(visibles);
  }

  function aQuienEspera(foto, yo) {
    if (foto.view.phase !== 'between' || !foto.turn.length || foto.turn.includes(yo)) return '';
    const nombres = esperados(foto, yo);
    return nombres ? texto('brisca.c.esperando', { nombres }) : texto('brisca.c.enseguida');
  }

  const pausa = (foto, api) => (api.yo === null && aQuienEspera(foto, null)) || texto('brisca.c.pausa');

  function marcaPausa(vista, i) {
    const listo = vista.ready.includes(i);
    if (!listo && !vista.turn.includes(i)) return {};
    return { nodo: el('span', { class: listo ? 'bz-listo' : 'bz-falta' }, listo ? icono('visto', { tam: 13, grosor: 3.4 }) : '…', el('span', { class: 'mz-voz', style: { padding: 0 } }, texto(listo ? 'brisca.c.listo' : 'brisca.c.falta'))) };
  }

  function montar(raiz, api, juego) {
    const { fx } = api;
    Baraja.tintar(juego.tinta ?? 'rojo');
    const pila = Baraja.mazo(el('div', { class: 'bz-mazo' }));
    const muestra = el('div', { class: 'bz-muestra' });
    const triunfo = el('div', { class: 'bz-triunfo' });
    const monton = el('div', { class: 'bz-monton' }, muestra, pila.nodo, triunfo);
    const tabla = el('button', { type: 'button', class: 'bz-tabla', onclick: () => abrirDetalle() });
    const ultima = el('button', { type: 'button', class: 'bz-ultima', 'aria-expanded': 'false', onclick: () => alternarRepaso() });
    const corro = el('div', { class: 'bz-corro', role: 'group', 'aria-label': texto('brisca.c.baza') });
    const pozo = el('div', { class: 'bz-pozo', hidden: true });
    const repaso = el('button', { type: 'button', class: 'bz-repaso', hidden: true, onclick: () => cerrarRepaso() });
    const mandos = el('div', { class: 'bz-mandos', hidden: true });
    const baza = el('div', { class: 'bz-baza' }, corro, pozo, repaso);
    const aviso = el('div', { class: 'bz-aviso', hidden: true, 'aria-hidden': 'true' });
    const abajo = el('div', {});
    const descanso = el('p', { class: 'bz-descanso', hidden: true });
    const cuenta = el('section', { class: 'bz-cuenta', hidden: true, 'aria-label': texto('brisca.c.cuenta') });
    const nodo = el('div', { class: `bz ${juego.clase}`, data: { mira: api.yo === null ? 'si' : 'no', gente: api.asientos } }, el('div', { class: 'bz-fondo', 'aria-hidden': 'true' }, juego.fondo ? dibujo(juego.fondo) : null), monton, tabla, ultima, baza, mandos, el('div', { class: 'bz-mano' }, api.yo === null ? null : abajo, descanso), aviso, cuenta);
    raiz.append(nodo);
    const mano = api.yo === null ? null : Baraja.mano(abajo, juego.mano ?? { destinos: () => baza, alJugar: (carta) => api.actuar({ type: 'play', card: carta }) });
    let actual = null;
    let cartas = [];
    let firmaCuenta = null;
    let acabada = false;
    let relojAviso = null;
    let seguida = null;
    let avisada = '';

    const palo = () => actual?.trump?.suit ?? null;
    const legales = (vista) => vista.legal.filter(({ type }) => type === 'play').map(({ card }) => card);

    abajo.addEventListener('click', (evento) => {
      const naipe = evento.target.closest('.naipe');
      if (!naipe || !actual) return;
      if (naipe.classList.contains('naipe-vetado') && legales(actual).length) avisar(explicar(actual));
      else if (!api.meToca && actual.trump) avisar(texto('brisca.c.espera'));
    }, true);

    function explicar(vista) {
      const { clave, datos } = norma(vista, juego.estricta?.(vista) ?? null);
      return texto(`brisca.c.${clave}.largo`, datos);
    }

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
      api.hoja({ titulo: texto('brisca.c.marcador'), contenido: el('div', { class: `bz-detalle ${juego.clase}` }, juego.detalle?.(actual)) });
    }

    function sitio(i) {
      const puesto = api.relativo(i);
      return SITIOS[api.asientos][puesto];
    }

    function poner({ seat, card }) {
      const naipe = Baraja.carta(card);
      const [x, y] = sitio(seat);
      naipe.style.setProperty('--x', x.toFixed(3));
      naipe.style.setProperty('--y', y.toFixed(3));
      naipe.style.rotate = `${((seat * 37 + numeroDe(card) * 5) % 9) - 4}deg`;
      naipe.dataset.de = String(seat);
      naipe.setAttribute('aria-label', texto('brisca.c.echa', { nombre: api.nombre(seat), carta: Baraja.nombre(card) }));
      naipe.append(chapa(api, seat));
      corro.append(naipe);
      return naipe;
    }

    function senalar(baza2, triunfoDe) {
      const mejor = baza2.length ? gana(baza2, triunfoDe) : null;
      for (const naipe of corro.children) naipe.classList.toggle('bz-manda', baza2.length > 1 && Number(naipe.dataset.de) === mejor.seat);
      const puntos = baza2.reduce((suma, { card }) => suma + valor(card), 0);
      pozo.hidden = !juego.puntos || !puntos;
      pozo.replaceChildren(moneda(), el('b', {}, String(puntos)), el('span', { class: 'mz-voz' }, texto('brisca.c.enjuego')));
    }

    const enMesa = () => [...corro.children].map((naipe) => ({ seat: Number(naipe.dataset.de), card: naipe.dataset.carta }));

    function pintarCorro(vista) {
      if (enMesa().map(({ card }) => card).join() !== (vista.trick ?? []).map(({ card }) => card).join()) {
        corro.replaceChildren();
        vista.trick.forEach(poner);
      }
      senalar(vista.trick ?? [], vista.trump?.suit);
    }

    function pintarMonton(vista, { conMuestra = true } = {}) {
      const quedan = vista.stock ?? 0;
      const carta = conMuestra && quedan ? vista.trump?.card : null;
      monton.dataset.mazo = quedan > 1 ? 'si' : quedan === 1 ? 'una' : 'no';
      pila.pintar(quedan > 1 ? quedan : 0);
      if (muestra.firstChild?.dataset.carta !== (carta ?? undefined)) muestra.replaceChildren(...(carta ? [Baraja.carta(carta)] : []));
      const suit = conMuestra ? vista.trump?.suit : null;
      triunfo.hidden = !suit;
      if (triunfo.dataset.palo !== (suit ?? '')) {
        triunfo.dataset.palo = suit ?? '';
        triunfo.replaceChildren(...(suit ? [el('i', {}, simbolo(suit, 30)), el('span', {}, el('small', {}, texto('brisca.c.triunfo')), nombrePalo(suit))] : []));
      }
    }

    function pintarMano({ activa = false, permitidas = null } = {}) {
      mano?.pintar(cartas, { activa, legales: activa ? permitidas : null });
      if (!mano) return;
      const marcadas = activa ? (juego.marcar?.(actual) ?? []) : [];
      for (const naipe of abajo.children) naipe.classList.toggle('bz-canta', marcadas.includes(naipe.dataset.carta));
      juego.vestir?.([...abajo.children], actual);
    }

    function pintarUltima(vista) {
      const dato = vista.lastTrick;
      ultima.hidden = !dato;
      if (!dato) return cerrarRepaso();
      const firma = dato.cards.map(({ card }) => card).join();
      if (ultima.dataset.firma === firma) return undefined;
      ultima.dataset.firma = firma;
      ultima.setAttribute('aria-label', texto('brisca.c.ultima.ver', { nombre: api.nombre(dato.winner) }));
      ultima.replaceChildren(el('span', { class: 'bz-abanico' }, dato.cards.map(({ card }, i) => {
        const naipe = Baraja.carta(card, { clave: false });
        naipe.style.setProperty('--i', String(i - (dato.cards.length - 1) / 2));
        return naipe;
      })), el('small', {}, texto('brisca.c.ultima')));
      return undefined;
    }

    function alternarRepaso() {
      if (!repaso.hidden) return cerrarRepaso();
      const { winner, cards, points } = actual.lastTrick;
      repaso.replaceChildren(
        el('strong', {}, texto(winner === api.yo ? 'brisca.c.ultima.tuya' : 'brisca.c.ultima.de', { nombre: api.nombre(winner) }), juego.puntos ? ` · ${cuantos('brisca.c.puntos', points)}` : ''),
        el('span', { class: 'bz-repaso-cartas' }, cards.map(({ seat, card }) => {
          const naipe = Baraja.carta(card, { clave: false });
          naipe.classList.toggle('bz-manda', seat === winner);
          naipe.append(chapa(api, seat));
          return el('span', {}, naipe, el('small', {}, corto(api.nombre(seat))));
        })),
      );
      repaso.hidden = false;
      ultima.setAttribute('aria-expanded', 'true');
      void fx.animar(repaso, [{ opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1 }], { muelle: 'vivo' });
      return undefined;
    }

    function cerrarRepaso() {
      repaso.hidden = true;
      ultima.setAttribute('aria-expanded', 'false');
    }

    function pintarCuenta(vista) {
      const { last } = vista;
      const toca = last && last.round === vista.round && ['between', 'over'].includes(vista.phase) && !['abandoned'].includes(vista.result?.reason);
      if (!toca) {
        cuenta.hidden = true;
        firmaCuenta = null;
        return;
      }
      if (firmaCuenta === last.round) return;
      firmaCuenta = last.round;
      cerrarRepaso();
      const papel = juego.cuenta(vista, last);
      cuenta.replaceChildren(papel);
      cuenta.hidden = false;
      api.anunciar(papel.querySelector('h2').textContent);
      void fx.animar(cuenta, [{ opacity: 0 }, { opacity: 1 }], { ms: 200 });
      void fx.animar(papel, [{ translate: '0px 40px', scale: 0.94 }, { translate: '0px 0px', scale: 1 }], { muelle: 'vivo' });
      papel.querySelectorAll('[data-paso]').forEach((parte, i) => void fx.animar(parte, [{ opacity: 0, translate: '-14px 0px' }, { opacity: 1, translate: '0px 0px' }], { muelle: 'vivo', retraso: 160 + i * (juego.pausaCuenta ?? 110) }));
      papel.querySelectorAll('[data-cuenta]').forEach((cifra) => void fx.contar(cifra, 0, Number(cifra.dataset.cuenta), { ms: 650 }));
    }

    function asentar(vista) {
      actual = vista;
      pintarMonton(vista);
      pintarCorro(vista);
      cartas = juego.ordenar ? juego.ordenar(vista.hand, vista) : ordenar(vista.hand, palo());
      pintarMano(juego.activa ? { activa: juego.activa(vista) } : { activa: api.meToca && legales(vista).length > 0, permitidas: legales(vista) });
      pintarUltima(vista);
      const descansa = api.yo !== null && vista.resting === api.yo && vista.phase !== 'between';
      descanso.hidden = !descansa;
      if (descansa) descanso.textContent = texto('subastado.descansas');
      vista.players.forEach((jugador, i) => api.marcas(i, vista.phase === 'between' ? marcaPausa(vista, i) : juego.marcas ? juego.marcas(jugador, vista) : { cartas: jugador.cards, nodo: bazasDe(jugador.tricks) }));
      const { contenido, rotulo } = juego.marcador(vista);
      tabla.replaceChildren(...[contenido].flat().filter(Boolean));
      tabla.setAttribute('aria-label', `${rotulo}. ${texto('brisca.c.marcador.ver')}`);
      pintarCuenta(vista);
      juego.asentar?.(vista);
      const sigue = vista.legal.some(({ type }) => type === 'continue');
      const espera = api.yo === null ? '' : aQuienEspera(api.foto, api.yo);
      if (espera && espera !== avisada) api.anunciar(espera);
      avisada = espera;
      if (!acabada) api.acciones(espera ? [{ id: 'esperando', etiqueta: espera, inactiva: true }] : sigue ? [{ id: 'continuar', etiqueta: texto('brisca.c.siguiente'), icono: 'flecha', primaria: true, alPulsar: () => seguir(vista.round) }] : api.meToca ? (juego.acciones?.(vista) ?? []) : []);
    }

    async function seguir(ronda) {
      if (seguida === ronda) return;
      seguida = ronda;
      if (!(await api.actuar({ type: 'continue' }))) seguida = null;
    }

    async function jugar({ seat, card }) {
      const mia = seat === api.yo;
      cerrarRepaso();
      const vuelo = fx.flip([corro, abajo], () => {
        if (mia) {
          cartas = cartas.filter((carta) => carta !== card);
          pintarMano();
        }
        poner({ seat, card });
      }, { entra: mia ? null : api.avatar(seat), arco: 0.2, muelle: 'vivo' });
      api.sonar('carta');
      await Promise.race([vuelo, fx.pausa(340)]);
      senalar(enMesa(), palo());
    }

    async function recoger(evento) {
      const { winner, cards, points } = evento;
      if (enMesa().length !== cards.length) {
        corro.replaceChildren();
        cards.forEach(poner);
      }
      senalar(cards, palo());
      const cara = api.avatar(winner);
      const premio = corro.querySelector('.bz-manda');
      void fx.latir(premio, 0.1);
      await fx.pausa(430);
      await juego.alGanar?.(evento, { corro, tabla, premio });
      if (juego.puntos && points) flotar(`+${points}`, corro);
      api.sonar(juego.puntos && points ? 'moneda' : 'coger');
      void fx.flip(corro, () => corro.replaceChildren(), { sale: cara, escalonado: 28 });
      pozo.hidden = true;
      void fx.latir(cara);
      await fx.pausa(170);
    }

    const fuente = () => {
      const visible = pila.nodo.offsetWidth ? pila.nodo : api.avatar(actual.dealer);
      return { ...fx.centro(visible), ancho: 44, alto: 68 };
    };

    async function tirar(quitadas, hasta) {
      const cambia = () => {
        cartas = cartas.filter((carta) => !quitadas.includes(carta));
        pintarMano();
      };
      await Promise.race([fx.flip(abajo, cambia, { sale: hasta, escalonado: 50, arco: 0.2 }), fx.pausa(320)]);
    }

    async function robar(lote) {
      const mias = lote.filter(({ type }) => type === 'hand').flatMap((evento) => evento.cards);
      const robos = lote.filter(({ type }) => type === 'draw');
      robos.forEach(({ seat, card }, i) => {
        if (seat !== api.yo) void fx.volar(card ? Baraja.carta(card, { clave: false }) : Baraja.dorso(), monton.dataset.mazo === 'una' || card ? muestra.firstChild ?? fuente() : fuente(), api.avatar(seat), { retraso: i * 90, apagar: true });
      });
      api.sonar('coger');
      const origen = fuente();
      void fx.flip([abajo, monton], () => {
        pintarMonton(actual);
        cartas = juego.ordenar ? juego.ordenar(cartas.concat(mias), actual) : ordenar(cartas.concat(mias), palo());
        pintarMano();
      }, { entra: origen, arco: 0.12, muelle: 'vivo' });
      await fx.pausa(240);
    }

    async function repartir(vista, mias) {
      cuenta.hidden = true;
      firmaCuenta = null;
      cartas = [];
      mandar(null);
      corro.replaceChildren();
      senalar([], null);
      cerrarRepaso();
      ultima.hidden = true;
      delete ultima.dataset.firma;
      pintarMonton(vista, { conMuestra: false });
      pintarMano();
      const origen = (vista.stock ?? 0) > 1 ? pila.nodo : api.avatar(vista.dealer);
      api.sonar('barajar');
      const otros = vista.order.filter((i) => i !== api.yo);
      for (let vuelta = 0; vuelta < 3; vuelta += 1) otros.forEach((i, k) => void fx.volar(Baraja.dorso(), { ...fx.centro(origen), ancho: 38, alto: 58 }, api.avatar(i), { retraso: vuelta * 110 + k * 50, apagar: true }));
      await fx.flip(abajo, () => {
        cartas = juego.ordenar ? juego.ordenar(mias, vista) : ordenar(mias, null);
        pintarMano();
      }, { entra: origen, escalonado: Math.min(60, 460 / Math.max(1, mias.length)), arco: 0.14 });
    }

    async function ensenarTriunfo(vista) {
      if (!vista.trump) return;
      mandar(null);
      api.sonar('voltear');
      void fx.flip([monton, abajo], () => {
        pintarMonton(vista);
        cartas = juego.ordenar ? juego.ordenar(cartas, vista) : ordenar(cartas, vista.trump.suit);
        pintarMano();
      }, { entra: pila.nodo, muelle: 'vivo' });
      void fx.aparecer(triunfo, { muelle: 'rebote' });
      void fx.brillar(triunfo);
      await fx.pausa(280);
    }

    async function cambiar({ seat, gave, took }) {
      const mia = seat === api.yo;
      api.sonar('voltear');
      api.globo(seat, texto('brisca.c.cambia', { carta: Baraja.nombre(gave).toLowerCase() }));
      const cara = api.avatar(seat);
      const nueva = Baraja.carta(gave);
      await fx.flip([monton, abajo], () => {
        muestra.replaceChildren(nueva);
        if (mia) {
          cartas = ordenar(cartas.filter((carta) => carta !== gave).concat(took), palo());
          pintarMano();
        }
      }, { entra: cara, sale: cara, arco: 0.25 });
      fx.particulas('chispas', muestra);
    }

    function flotar(mensaje, donde, clase = '') {
      const nota = el('span', { class: `bz-flota ${clase}`, 'aria-hidden': 'true' }, mensaje);
      donde.parentElement.append(nota);
      void fx.animar(nota, [{ opacity: 0, translate: '0px 16px', scale: 0.5 }, { opacity: 1, translate: '0px 0px', scale: 1.1, offset: 0.25 }, { opacity: 1, translate: '0px -16px', scale: 1, offset: 0.7 }, { opacity: 0, translate: '0px -44px', scale: 0.9 }], { ms: 950, dejar: true }).then(() => nota.remove());
    }

    async function cartel({ titulo, detalle, quien = null, naipes = [], tono = 'oro', ms = 850, sonido = 'moneda', motas = 'chispas', arriba = null }) {
      const abierto = naipes.map((carta, i) => {
        const naipe = Baraja.carta(carta, { clave: false });
        naipe.style.setProperty('--i', String(i - (naipes.length - 1) / 2));
        return naipe;
      });
      const nota = el('div', { class: 'bz-cartel', data: { tono }, 'aria-hidden': 'true' }, arriba, abierto.length ? el('div', { class: 'bz-cartel-cartas' }, abierto) : null, el('strong', {}, titulo), detalle ? el('span', {}, detalle) : null);
      nodo.append(nota);
      api.anunciar([quien === null ? '' : api.nombre(quien), titulo, detalle].filter(Boolean).join(' '));
      api.sonar(sonido);
      const origen = quien === null ? null : api.avatar(quien);
      if (origen) void fx.latir(origen, 0.2);
      abierto.forEach((naipe, i) => void fx.llevar(naipe, origen ?? corro, { arco: 0.2, muelle: 'vivo', retraso: i * 70 }));
      void fx.animar(nota.querySelector('strong'), [{ opacity: 0, scale: 0.3, rotate: '-8deg' }, { opacity: 1, scale: 1, rotate: '-2deg' }], { muelle: 'rebote', retraso: 120 });
      setTimeout(() => {
        if (motas === 'fuego') {
          const suelo = nodo.getBoundingClientRect();
          for (const x of [0.05, 0.95]) fx.particulas('fuego', { x: suelo.left + suelo.width * x, y: suelo.bottom - 20 }, { cuantas: 46, fuerza: 2.3 });
          return;
        }
        const caja = nota.querySelector('strong').getBoundingClientRect();
        for (const lado of [0, 1]) fx.particulas(motas, { x: lado ? caja.right : caja.left, y: caja.top + caja.height / 2 }, { cuantas: motas === 'confeti' ? 34 : 22, fuerza: 1.1, ...(motas === 'confeti' ? { angulo: lado ? -1.1 : -2 } : {}) });
      }, 180);
      const fuera = async () => {
        await fx.pausa(420);
        await fx.animar(nota, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: 1.12 }], { ms: 220, dejar: true });
        nota.remove();
      };
      if (fx.reducido()) {
        setTimeout(() => nota.remove(), 1600);
        return;
      }
      await fx.pausa(ms);
      void fuera();
    }

    function monedas(cuantas, desde, hasta) {
      const { x, y } = fx.centro(desde);
      for (let i = 0; i < cuantas; i += 1) void fx.volar(moneda(), { x: x + ((i * 29) % 60) - 30, y: y + ((i * 17) % 44) - 22, ancho: 24, alto: 24 }, { ...fx.centro(hasta), ancho: 18, alto: 18 }, { retraso: i * 45, arco: 0.3, vueltas: 0, apagar: true });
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
      if (entrada && !cola.some(({ type }) => type === 'deal')) {
        await repartir(vista, vista.hand);
        await ensenarTriunfo(vista);
      }
      while (cola.length) {
        const evento = cola.shift();
        if (evento.type === 'deal') {
          const mia = cola.findIndex(({ type }) => type === 'hand');
          const mias = mia < 0 ? [] : cola.splice(mia, 1)[0].cards;
          await repartir(vista, mias);
        } else if (evento.type === 'draw' || evento.type === 'hand') {
          const lote = [evento];
          while (cola[0]?.type === 'draw' || cola[0]?.type === 'hand') lote.push(cola.shift());
          await robar(lote);
        } else if (evento.type === 'play') await jugar(evento);
        else if (evento.type === 'trick') await recoger(evento);
        else if (evento.type === 'trump') await ensenarTriunfo(vista);
        else if (evento.type === 'swap') await cambiar(evento);
        await juego.al?.[evento.type]?.(evento, vista, antes);
      }
      asentar(vista);
      if (acabada && !cuenta.hidden && eventos.length) await Promise.race([fx.pausa(juego.pausaFinal ?? 2000), new Promise((listo) => cuenta.addEventListener('click', listo, { once: true }))]);
    }

    return {
      api,
      nodo,
      mandos,
      mano,
      tirar,
      corro,
      tabla,
      triunfo,
      avisar,
      cartel,
      flotar,
      monedas,
      explicar,
      actual: () => actual,
      mandar,
      instancia: {
        pintar,
        destruir() {
          clearTimeout(relojAviso);
          mano?.quitar();
        },
      },
    };
  }

  const bazasDe = (n) => el('span', { class: 'bz-bazas' }, dibujo('<svg viewBox="0 0 16 14" width="15" height="13" aria-hidden="true"><rect x="2" y="2.5" width="7" height="10" rx="1.4" fill="#c9b48c" transform="rotate(-14 5 8)"/><rect x="6.5" y="2" width="7" height="10" rx="1.4" fill="#fff5dc" stroke="#241a2e" stroke-width=".9" transform="rotate(12 10 7)"/></svg>'), String(n), el('span', { class: 'mz-voz' }, ` ${texto('brisca.c.enbazas')}`));

  const moneda = () => dibujo('<svg viewBox="-12 -12 24 24" class="bz-moneda" aria-hidden="true"><circle r="11" fill="#d88a1c"/><circle r="9.6" cy="-.8" fill="#ffd257"/><circle r="6.4" cy="-.8" fill="none" stroke="#c27a14" stroke-width="1.6"/><path d="M-6.5-4.5A8 8 0 0 1-1-8.4" fill="none" stroke="#fff3c4" stroke-width="1.8" stroke-linecap="round"/></svg>');

  function fichaCante({ meld, value }) {
    const cuatro = meld === 'kings' || meld === 'knights';
    return el('span', { class: 'bz-cante', role: 'img', 'aria-label': cuatro ? texto(`tute.canto.${meld}`) : texto('tute.canto.palo', { n: value, palo: nombrePalo(meld) }) }, cuatro ? icono('corona', { tam: 15 }) : simbolo(meld, 17), cuatro ? null : String(value));
  }

  async function cantar(mesa, { seat, meld, value }) {
    const { api } = mesa;
    if (meld === 'last') {
      mesa.monedas(3, mesa.corro, api.avatar(seat));
      await mesa.cartel({ titulo: texto('tute.ultimas'), detalle: texto(seat === api.yo ? 'tute.ultimas.tuyas' : 'tute.ultimas.de', { nombre: api.nombre(seat) }), quien: seat, ms: 420 });
      return;
    }
    if (meld === 'kings' || meld === 'knights') {
      api.vibrar([60, 40, 60, 40, 140]);
      void api.fx.sacudir(mesa.nodo, 10);
      api.fx.fiesta();
      await mesa.cartel({ titulo: texto(`tute.canto.${meld}`), detalle: texto('tute.canto.gana', { nombre: api.nombre(seat) }), quien: seat, naipes: ['o', 'c', 'e', 'b'].map((suit) => suit + (meld === 'kings' ? 12 : 11)), tono: 'rojo', motas: 'fuego', sonido: 'explosion', ms: 1300 });
      return;
    }
    api.globo(seat, texto(value === 40 ? 'tute.voz.40' : 'tute.voz.20', { palo: nombrePalo(meld) }));
    if (value === 40) api.vibrar([20, 30, 50]);
    await mesa.cartel({ titulo: texto(value === 40 ? 'tute.voz.40' : 'tute.voz.20', { palo: nombrePalo(meld) }), detalle: cuantos('brisca.c.puntos', value), quien: seat, naipes: [`${meld}12`, `${meld}11`], sonido: value === 40 ? 'listo' : 'moneda', motas: value === 40 ? 'confeti' : 'chispas', ms: 700 });
  }

  const botonesCante = (vista, api) => vista.legal.filter(({ type }) => type === 'meld').map(({ meld, value }) => ({ id: `cante-${meld}`, etiqueta: value ? texto('tute.cantar', { n: value, palo: nombrePalo(meld) }) : texto('tute.cantar.tute'), icono: 'corona', primaria: true, alPulsar: () => api.actuar({ type: 'meld', meld }) }));

  const cartasCante = (vista) => vista.legal.filter(({ type }) => type === 'meld').flatMap(({ meld }) => (meld === 'kings' || meld === 'knights' ? ['o', 'c', 'e', 'b'].map((suit) => suit + (meld === 'kings' ? 12 : 11)) : [`${meld}12`, `${meld}11`]));

  const botonCambio = (vista, api) => vista.legal.filter(({ type }) => type === 'swap').map(({ card }) => ({ id: 'cambio', etiqueta: texto('brisca.c.cambiar', { carta: numeroDe(card) }), icono: 'repetir', primaria: true, alPulsar: () => api.actuar({ type: 'swap' }) }));

  function desglose(columnas, filas) {
    return el('table', { class: 'bz-lista' }, el('thead', {}, el('tr', {}, el('td', {}), columnas.map((nombre) => el('th', { scope: 'col' }, nombre)))), el('tbody', {}, filas.filter(Boolean).map(({ rotulo, valores, total }) => el('tr', { class: total ? 'bz-total' : '', data: { paso: 1 } }, el('td', {}, rotulo), valores.map((dato) => el('td', {}, String(dato)))))));
  }

  const estado = (estricta) => (foto, api) => {
    const vista = foto.view;
    if (vista?.phase === 'between') return pausa(foto, api);
    if (!vista || !api.meToca || !vista.legal.some(({ type }) => type === 'play')) return '';
    if (vista.legal.some(({ type }) => type === 'meld')) return texto('tute.puedes');
    const { clave, datos } = norma(vista, estricta(vista));
    return texto(`brisca.c.${clave}`, datos);
  };

  Nucleo.estilo('bz-estilo', `
.bz{position:absolute;inset:0;border-radius:inherit;display:grid;grid-template:"monton tabla ultima" auto "baza baza baza" minmax(0,1fr) "mano mano mano" auto/auto minmax(0,1fr) auto;gap:4px 8px;padding:10px 10px 0;--naipe:clamp(56px,min(21cqw,23cqh),118px);--mini:clamp(38px,min(12.5cqw,17cqh),64px)}
.bz[data-mira=si]{padding-bottom:14px}
.bz-fondo{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;color:#fff6dc}
.bz-fondo svg{position:absolute;left:50%;top:46%;translate:-50% -50%;width:min(88cqw,70cqh);opacity:.13}
.bz-monton{grid-area:monton;position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:5px;min-width:calc(var(--mini)*1.9);z-index:2}
.bz-monton[data-mazo=no]{min-width:0;align-self:center}
.bz-monton .naipes-mazo{--naipe:var(--mini);position:relative!important;margin:3px 0 0 4px}
.bz-monton:not([data-mazo=si]) .naipes-mazo{border-color:transparent}
.bz-monton[data-mazo=no] .naipes-mazo,.bz-monton[data-mazo=no] .bz-muestra{display:none}
.bz-monton .naipes-cuenta{right:auto;left:-6px;bottom:-5px;min-width:24px;height:22px;font-size:12px}
.bz-muestra{position:absolute;left:calc(var(--mini)*.62 + 4px);top:3px;--naipe:var(--mini)}
.bz-muestra .naipe{rotate:90deg;transform-origin:50% 50%}
.bz-triunfo{display:flex;align-items:center;gap:6px;padding:3px 11px 3px 3px;border-radius:99px;background:#fdf6e4;color:#241a2e;font:800 .84rem/1 var(--t-font);box-shadow:0 0 0 2px #c9983f,0 5px 10px -3px rgb(0 0 0/.6)}
.bz-triunfo i{width:32px;height:32px;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 40% 30%,#fff,#f0dfb6);box-shadow:inset 0 0 0 1.5px rgb(120 80 20/.35)}
.bz-triunfo i svg{width:26px;height:26px}
.bz-triunfo span{display:flex;flex-direction:column;gap:2px}
.bz-triunfo span::first-letter{text-transform:uppercase}
.bz-triunfo small{font:650 .62rem/1 var(--t-font);color:#6a5230}
.bz .bz-tabla{grid-area:tabla;align-self:start;min-width:0;width:100%;max-width:330px;justify-self:center;padding:0;border:0;background:none;color:inherit;text-align:center;border-radius:14px;z-index:2;display:block;min-height:44px;font-weight:600}
.bz .bz-ultima{grid-area:ultima;align-self:start;min-height:0;width:62px;height:66px;padding:0;border:0;background:rgb(0 0 0/.2);border-radius:14px;color:inherit;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;padding-bottom:5px;z-index:2}
.bz .bz-ultima[hidden]{display:flex!important;visibility:hidden}
.bz-ultima small{font:650 .69rem/1.25 var(--t-font)}
.bz-bazas .mz-voz{padding:0!important}
.bz-abanico{position:relative;width:54px;height:40px;--naipe:25px;pointer-events:none}
.bz-abanico .naipe{position:absolute;left:calc(50% - var(--naipe)/2 + var(--i)*8px);top:3px;rotate:calc(var(--i)*8deg);transform-origin:50% 110%}
.bz-baza{grid-area:baza;position:relative;container-type:size;min-height:0;z-index:3;margin-top:-28px}
.bz-baza.fx-encima::after{content:"";position:absolute;inset:4% 6%;border:3px dashed rgb(255 255 255/.75);border-radius:28px;pointer-events:none}
.bz-corro{position:absolute;inset:0;--naipe:clamp(40px,min(25cqw,30.5cqh),124px)}
.bz[data-gente="2"] .bz-corro{--naipe:clamp(48px,min(30cqw,46cqh),140px)}
.bz:is([data-gente="5"],[data-gente="6"]) .bz-corro{--naipe:clamp(38px,min(18cqw,28cqh),112px)}
.bz-corro .naipe{position:absolute;left:calc(50% + var(--x)*var(--naipe) - var(--naipe)/2);top:calc(50% + (var(--y) - .5)*var(--naipe)*1.54)}
.bz-chapa{position:absolute;left:50%;bottom:-9px;translate:-50% 0;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font:750 .62rem/1 var(--t-font);color:#fff;background:var(--a);box-shadow:0 0 0 2px #fff,0 3px 5px rgb(0 0 0/.5)}
.bz-chapa[data-bando=suyo]{border-radius:30%}
.bz-manda{box-shadow:0 0 0 3px #ffd668,0 0 26px 4px rgb(255 214 104/.65),0 12px 16px -6px rgb(0 0 0/.6)!important;z-index:2}
.bz-manda::after{content:"";position:absolute;left:50%;top:-15px;width:24px;height:17px;translate:-50% 0;background:#ffd668;clip-path:polygon(0 100%,0 18%,26% 52%,50% 0,74% 52%,100% 18%,100% 100%);filter:drop-shadow(0 1px 0 #7d4f0b)}
.bz-pozo{position:absolute;right:2px;bottom:4px;display:flex;align-items:center;gap:5px;padding:4px 10px 4px 5px;border-radius:99px;background:rgb(20 12 26/.62);font:800 1rem/1 var(--t-font);font-variant-numeric:tabular-nums}
.bz-moneda{width:22px;height:22px;flex:none}
.bz .bz-repaso{position:absolute;inset:0;margin:auto;width:fit-content;height:fit-content;max-width:100%;padding:12px 14px 10px;border:0;border-radius:20px;background:#fdf6e4;color:#241a2e;box-shadow:0 0 0 2px #c9983f,0 22px 34px -8px rgb(0 0 0/.75);display:flex;flex-direction:column;gap:10px;align-items:center;z-index:8;font-size:.92rem}
.bz-repaso-cartas{display:flex;gap:9px;--naipe:clamp(40px,min(17cqw,34cqh),86px)}
.bz-repaso-cartas>span{display:flex;flex-direction:column;align-items:center;gap:12px;max-width:var(--naipe)}
.bz-repaso-cartas small{font-size:.72rem;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bz-repaso-cartas .bz-manda::after{display:none}
.bz[data-gente="6"] .bz-repaso-cartas,.bz[data-gente="5"] .bz-repaso-cartas{gap:5px;--naipe:clamp(36px,min(14cqw,34cqh),80px)}
.bz-mano{grid-area:mano;position:relative;min-width:0;margin:-7px -8px 0;z-index:4}
.bz:has(>.bz-monton[data-mazo=no]) .bz-baza{margin-top:-4px}.bz:has(>.bz-cuenta:not([hidden])) .bz-mano{visibility:hidden}
.bz-baza{pointer-events:none}.bz-baza>button{pointer-events:auto}
.bz-mano .bz-canta::before{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 3px #f09a12,inset 0 0 16px 5px rgb(255 190 60/.75);pointer-events:none}
.bz-descanso{margin:0 auto;padding:.9rem 1.2rem 1.4rem;text-align:center;font-weight:650;text-wrap:balance}
.bz-aviso{position:absolute;left:50%;bottom:calc(var(--naipe)*1.84);translate:-50% 0;width:max-content;max-width:92%;padding:.6rem 1rem;border-radius:14px;background:#241a2e;color:#fff8e8;font-weight:650;font-size:.92rem;line-height:1.3;text-align:center;text-wrap:balance;box-shadow:0 0 0 2px #ffd668,0 14px 24px -6px rgb(0 0 0/.7);z-index:9;pointer-events:none}
.bz-mandos{grid-area:baza;align-self:end;justify-self:center;width:min(100%,460px);z-index:6}
.bz-panel{display:flex;flex-direction:column;gap:9px;padding:11px;border-radius:20px;color:#241a2e;background:linear-gradient(180deg,#fffaf0,#f3e6cc);box-shadow:0 0 0 2px #c9983f,0 18px 28px -8px rgb(0 0 0/.7)}
.bz-panel-titulo{margin:0;text-align:center;font-weight:750;font-size:.95rem;line-height:1.25;text-wrap:balance}
.bz-fila{display:flex;gap:8px}
.bz-fila>.mz-boton{flex:1;min-width:0;min-height:50px;padding-inline:.5rem;white-space:nowrap;--filo:rgb(60 35 20/.2);--caja:#fff;--caja-2:#f3e9d7;--letra:#241a2e}
.bz-selector{display:flex;align-items:center;gap:7px}
.bz .bz-paso,.bz .bz-atajo{min-height:48px;border:0;border-radius:14px;background:#241a2e;color:#fff8e8;display:grid;place-items:center;padding:0;font-weight:750;box-shadow:0 3px 0 #0c0714}
.bz .bz-paso{width:54px;flex:none}
.bz .bz-atajo{flex:0 1 46px;min-width:42px;background:#e7d6b2;color:#241a2e;box-shadow:0 3px 0 #b99a60}
.bz-panel button:disabled{opacity:.35}
.bz-cifra{flex:1;text-align:center;font:800 2.1rem/1 var(--display);font-variant-numeric:tabular-nums;min-width:62px}
.bz-flota{position:absolute;left:50%;top:44%;translate:-50% 0;margin-left:-1.2em;width:2.4em;text-align:center;font:800 2.3rem/1 var(--display);color:#ffe28a;-webkit-text-stroke:6px #3a2205;paint-order:stroke fill;z-index:7;pointer-events:none}
.bz-cartel{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;z-index:11;pointer-events:none;text-align:center;background:radial-gradient(60% 40% at 50% 46%,rgb(12 7 20/.72),transparent);--naipe:clamp(64px,min(25cqw,30cqh),150px)}
.bz-cartel-cartas{display:flex;justify-content:center}
.bz-cartel-cartas .naipe{margin-inline:calc(var(--naipe)*-.13);rotate:calc(var(--i)*9deg);translate:0 calc(var(--i)*var(--i)*5px);transform-origin:50% 120%}
.bz-cartel strong{rotate:-2deg;padding:.5rem 1.7rem .55rem;font:800 clamp(1.5rem,8.2cqw,3.2rem)/1.05 var(--display);letter-spacing:-.02em;color:#2b1a05;background:linear-gradient(180deg,#ffe99e,#f3b233);box-shadow:0 0 0 2px #7d4f0b,0 0 0 6px rgb(255 226 138/.35);border-radius:12px;max-width:94%;text-wrap:balance}
.bz-cartel[data-tono=rojo] strong{color:#fff;background:linear-gradient(180deg,#e9583f,#a81f1c);box-shadow:0 0 0 2px #4d0b0b,0 0 0 6px rgb(255 120 90/.35)}
.bz-cartel[data-tono=noche] strong{color:#f3e9ff;background:linear-gradient(180deg,#5a4a78,#2e2342);box-shadow:0 0 0 2px #150d22,0 0 0 6px rgb(190 170 230/.3)}
.bz-cartel>span{padding:.3rem .9rem;border-radius:99px;background:rgb(20 12 26/.86);font-weight:700;max-width:92%}
.bz-cuenta{position:absolute;inset:0;z-index:10;display:flex;align-items:safe center;justify-content:center;padding:10px;overflow:auto;border-radius:inherit;background:rgb(10 6 16/.5);scrollbar-width:none}
.bz-papel{width:min(100%,520px);padding:16px 14px 14px;border-radius:20px;color:#2a1d12;background:linear-gradient(180deg,#fffaf0,#f4e8cf);box-shadow:0 0 0 2px #c9983f,0 24px 40px -10px rgb(0 0 0/.8);display:flex;flex-direction:column;gap:11px}
.bz-papel h2{font:800 clamp(1.3rem,6.4cqw,1.9rem)/1.1 var(--display);letter-spacing:-.02em;text-align:center}
.mz-acciones .mz-boton[data-accion=esperando]{min-height:0;padding:.3rem .6rem;border:0;background:none;box-shadow:none;opacity:1;color:inherit;font:650 .84rem/1.25 var(--t-font);text-align:center;text-wrap:balance;white-space:normal;cursor:default}
.mz-acciones-sobre .mz-boton[data-accion=esperando]{padding:.4rem .9rem;border-radius:99px;background:rgb(10 14 30/.74);color:#fff}
.mz-marcas .bz-listo{background:#1d6b3e}.mz-marcas .bz-falta{background:rgb(20 12 26/.62)}
.bz-papel p{margin:0}
.bz-papel-pie{text-align:center;font-size:.86rem;line-height:1.35;color:#5e4a33;text-wrap:balance}
.bz-duelo{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px;text-align:center}
.bz-duelo>span{display:flex;flex-direction:column;gap:3px;padding:9px 4px;border-radius:14px;background:rgb(90 60 20/.09);font-weight:650;font-size:.88rem;min-width:0;overflow:hidden;text-overflow:ellipsis}
.bz-duelo b{font:800 2.2rem/1 var(--display);font-variant-numeric:tabular-nums}
.bz-duelo small{font-size:.76rem;color:#5e4a33}
.bz-duelo .bz-gana{background:linear-gradient(180deg,#ffe08a,#f6bd45);box-shadow:inset 0 0 0 2px #b97b18}
.bz-duelo .bz-gana small{color:#4b3413}
.bz-lista{width:100%;border-collapse:collapse;font-size:.92rem;font-variant-numeric:tabular-nums}
.bz-lista th{font-weight:650;text-align:right;padding:4px 6px;font-size:.8rem;color:#5e4a33;max-width:78px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bz-lista td{text-align:right;padding:6px 6px;border-top:1px solid rgb(90 60 20/.17)}
.bz-lista :is(th,td):first-child{text-align:left}
.bz-lista .bz-total td{font-weight:800;font-size:1.06rem;border-top:2px solid #2a1d12}
.bz-lista .bz-chapa{position:static;translate:none;display:inline-grid;vertical-align:middle;margin-right:6px}
.bz-pips{display:inline-flex;gap:4px;vertical-align:middle}
.bz-pips i{width:11px;height:11px;border-radius:50%;box-shadow:inset 0 0 0 2px currentColor;opacity:.6}
.bz-pips .bz-si{background:currentColor;opacity:1}
.bz-cante{display:inline-flex;align-items:center;gap:2px;padding:1px 6px 1px 2px;border-radius:99px;background:#fdf6e4;color:#241a2e;font:800 .72rem/1 var(--t-font);height:20px}
.bz-lista thead td{border:0}
.bz-chuleta h3{font-size:1rem;margin:0 0 .5rem}
.bz-chuleta ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,1fr);gap:8px;--naipe:100%}
.bz-chuleta li{display:flex;flex-direction:column;align-items:center;gap:3px;font-variant-numeric:tabular-nums}
.bz-chuleta p{margin:.6rem 0 0;font-size:.88rem;color:var(--letra-2)}
.bz-detalle{display:flex;flex-direction:column;gap:1rem}
.bz-detalle .bz-papel{box-shadow:0 0 0 1px #c9983f;width:100%}
.bz-detalle .bz-papel h2{font-size:1.2rem}
@container (min-aspect-ratio:1/1){
.bz{grid-template:"monton baza tabla" auto "monton baza ultima" minmax(0,1fr) "mano mano mano" auto/minmax(110px,25%) minmax(0,1fr) minmax(110px,25%);gap:4px 6px;padding:8px 14px 0;--naipe:clamp(56px,min(16cqw,24cqh),128px);--mini:clamp(38px,min(9cqw,16cqh),74px)}
.bz-monton[data-mazo=no]{align-self:start}
.bz .bz-ultima{justify-self:end}
.bz .bz-tabla{justify-self:end}
.bz-baza{margin-top:0}
.bz-mano{margin:0 auto;width:min(100%,900px)}
.bz-mandos{grid-column:1/-1;grid-row:1/3}
.bz-papel{width:min(100%,600px)}
.bz-papel h2{font-size:clamp(1.15rem,6cqh,1.9rem)}
}
@container (min-aspect-ratio:1/1) and (max-height:380px){
.bz-papel{padding:9px 14px;gap:6px}.bz-duelo b{font-size:1.6rem}.bz-duelo>span{padding:5px 4px}.bz-lista td{padding:3px 6px}.bz-lista th{padding:2px 6px}.bz-cuenta{padding:5px}
.bz-panel{padding:8px;gap:6px}.bz-fila>.mz-boton{min-height:44px}.bz .bz-paso,.bz .bz-atajo{min-height:44px}
.bz-triunfo{font-size:.78rem}.bz-triunfo i{width:26px;height:26px}.bz-triunfo i svg{width:21px;height:21px}
.bz-papel p{font-size:.72rem;line-height:1.15}
}
@media (min-width:1000px) and (min-height:560px){.bz-cuenta,.mu[data-ordago=si]::before{border-radius:min(24.5vh,168px)}}
@container (min-aspect-ratio:1/1) and (max-width:560px){.bz .br-pizarra{padding-inline:5px}.bz .br-lado{font-size:.68rem}.bz .su-atril{padding-inline:6px}.bz .su-tanteo{font-size:.62rem;gap:2px}.bz .su-tanteo span{gap:2px}}
`);

  return { montar, estado, norma, gana, ordenar, valor, fuerza, paloDe, numeroDe, nombrePalo, simbolo, bandos, chapa, chuleta, pausa, pips, hoja, contador, bazasDe, fichaCante, cantar, botonesCante, cartasCante, botonCambio, desglose, opcion, interruptor, selector, moneda, corto };
})();

{
  const { el, texto, cuantos } = Nucleo;

  const FONDO = '<svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle r="94" stroke-dasharray="7 6"/><circle r="86"/><circle r="50" stroke-dasharray="4 5"/><g id="r"><circle cy="-68" r="11"/><circle cy="-68" r="5"/><path d="M0-50C8-40 8-26 0-14C-8-26-8-40 0-50Z"/></g><g transform="rotate(90)"><path d="M-10-78H10C11-66 6-61 0-61S-11-66-10-78ZM0-61V-54M-7-53H7"/><path d="M0-50C8-40 8-26 0-14C-8-26-8-40 0-50Z"/></g><g transform="rotate(180)"><path d="M0-82L4-76V-61H-4V-76ZM-10-61H10M0-61V-53"/><path d="M0-50C8-40 8-26 0-14C-8-26-8-40 0-50Z"/></g><g transform="rotate(270)"><path d="M-6-80C-2-84 3-84 7-80L3-54H-3ZM-7-72L-12-75M6-67L11-71"/><path d="M0-50C8-40 8-26 0-14C-8-26-8-40 0-50Z"/></g><path d="M61-61C48-58 40-50 38-38C50-40 58-48 61-61ZM-61-61C-48-58-40-50-38-38C-50-40-58-48-61-61ZM61 61C48 58 40 50 38 38C50 40 58 48 61 61ZM-61 61C-48 58-40 50-38 38C-50 40-58 48-61 61Z"/><circle r="8"/></svg>';

  Nucleo.estilo('br-estilo', `
.br-pizarra{display:grid;gap:5px;padding:8px 9px 8px;border-radius:12px;background:radial-gradient(120% 90% at 30% 0,rgb(255 255 255/.13),transparent 60%),#26322f;box-shadow:0 0 0 4px #8a5a34,0 0 0 5px #4c2d17,0 9px 14px -4px rgb(0 0 0/.65);color:#f4f1e6}
.br-lados{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px}
.br-lado{display:flex;flex-direction:column;gap:2px;min-width:0;font:650 .74rem/1.1 var(--t-font)}
.br-lado span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.br-lado b{font:800 1.45rem/1 var(--display);font-variant-numeric:tabular-nums;color:var(--c)}
.br-barra{position:relative;display:flex;height:9px;border-radius:9px;background:rgb(255 255 255/.14);overflow:hidden}
.br-barra i{background:var(--c);width:var(--w);transition:width .5s cubic-bezier(.2,.8,.2,1)}
.br-barra i:nth-of-type(2){background-image:repeating-linear-gradient(115deg,transparent 0 4px,rgb(0 0 0/.35) 4px 6px)}
.br-barra i:nth-of-type(3){background-image:radial-gradient(circle,rgb(0 0 0/.45) 1.4px,transparent 1.8px);background-size:6px 5px}
.br-barra .br-hueco{flex:1;background:none!important}
.br-barra::after{content:"";position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:#fff}
.br-tres .br-barra::after{display:none}
.br-papel-barra .br-barra{height:14px;background:rgb(90 60 20/.16)}
.br-papel-barra .br-barra::after{background:#2a1d12}
`);

  function barra(lados, puntos) {
    const [primero, segundo, ...resto] = lados;
    const tramo = ({ side, color }) => el('i', { style: { '--c': color, '--w': `${(puntos[side] / 120) * 100}%` } });
    if (resto.length) return el('span', { class: 'br-barra' }, lados.map(tramo));
    return el('span', { class: 'br-barra' }, tramo(primero), el('span', { class: 'br-hueco' }), tramo(segundo));
  }

  Mesa.registrar('brisca', {
    sinRotulo: true,
    opciones: [Bazas.opcion('brisca.wins', [1, 2, 3], 1), Bazas.opcion('brisca.swap', ['seven_two', 'seven', 'none'], 'seven_two')],
    equipos: (i, asientos) => (asientos === 4 ? i % 2 : null),
    motivos: { finished: ({ options }) => (options.wins > 1 ? texto('brisca.motivo.match', { n: options.wins }) : texto('brisca.motivo.finished')), abandoned: texto('brisca.motivo.abandoned') },
    errores: { cannot_swap: texto('brisca.error.cannot_swap'), not_your_card: texto('brisca.error.not_your_card'), not_now: texto('brisca.error.not_now') },
    estado: Bazas.estado(() => null),
    montar(raiz, api) {
      const { fx } = api;
      let pasada = null;

      function cuenta(vista, last) {
        const lados = Bazas.bandos(vista, api);
        const gana = lados.find(({ side }) => side === last.winner);
        const titulo = last.tie ? texto('brisca.fin.empate') : gana.mio ? texto(vista.teams ? 'brisca.fin.ganais' : 'brisca.fin.ganas') : texto(vista.teams && api.yo !== null ? 'brisca.fin.ganan' : 'brisca.fin.gana', { nombre: gana.nombre });
        const manos = vista.options.wins;
        return Bazas.hoja(titulo, [
          el('div', { class: 'bz-duelo', data: { paso: 1 } }, lados.map(({ side, nombre, asientos }) => el('span', { class: side === last.winner ? 'bz-gana' : '' }, nombre, Bazas.contador(last.points[side]), last.round === vista.round ? el('small', {}, cuantos('brisca.c.bazas', asientos.reduce((suma, i) => suma + vista.tricks[i], 0))) : null, manos > 1 ? Bazas.pips(last.wins[side], manos) : null))),
          el('div', { class: 'br-papel-barra', data: { paso: 1 } }, barra(lados, last.points)),
        ], texto(lados.length === 2 ? 'brisca.fin.pie' : 'brisca.fin.pie.tres'));
      }

      const mesa = Bazas.montar(raiz, api, {
        clase: 'br',
        tinta: 'rojo',
        fondo: FONDO,
        puntos: true,
        cuenta,
        marcador(vista) {
          const lados = Bazas.bandos(vista, api);
          return {
            contenido: el('span', { class: `br-pizarra ${lados.length > 2 ? 'br-tres' : ''}` }, el('span', { class: 'br-lados' }, lados.map(({ side, nombre, color }) => el('span', { class: 'br-lado', style: { '--c': `color-mix(in oklab,${color} ${lados.length > 2 ? 45 : 80}%,#fff)` } }, el('span', {}, nombre), el('b', {}, String(vista.points[side])), vista.options.wins > 1 ? Bazas.pips(vista.wins[side], vista.options.wins) : null))), barra(lados, vista.points)),
            rotulo: lados.map(({ side, nombre }) => `${nombre}: ${cuantos('brisca.c.puntos', vista.points[side])}`).join(', '),
          };
        },
        detalle: (vista) => [vista.last ? cuenta(vista, vista.last) : null, Bazas.chuleta()],
        async alGanar({ winner, cards, points }, { corro, tabla, premio }) {
          const vista = mesa.actual();
          if (points >= 20) {
            api.vibrar([20, 30, 40]);
            fx.particulas('chispas', premio ?? corro, { cuantas: 44, fuerza: 1.3 });
            void fx.sacudir(corro, 5);
            mesa.monedas(Math.min(12, Math.round(points / 3)), corro, winner === api.yo ? tabla : api.avatar(winner));
            await mesa.cartel({ titulo: texto(cards.some(({ card }) => Bazas.numeroDe(card) === 1) && cards.some(({ card }) => Bazas.numeroDe(card) === 3) ? 'brisca.golpe.doble' : 'brisca.golpe'), detalle: cuantos('brisca.golpe.puntos', points), quien: winner, ms: 480 });
          } else if (points >= 10) mesa.monedas(4, corro, winner === api.yo ? tabla : api.avatar(winner));
          const lider = vista.sides.length === 2 ? vista.points.findIndex((puntos) => puntos > 60) : -1;
          if (lider >= 0 && pasada !== vista.round && vista.phase === 'play') {
            pasada = vista.round;
            const lado = Bazas.bandos(vista, api).find(({ side }) => side === lider);
            await mesa.cartel({ titulo: texto('brisca.mitad'), detalle: texto(lado.mio ? 'brisca.mitad.tuya' : 'brisca.mitad.de', { nombre: lado.nombre }), tono: lado.mio ? 'oro' : 'noche', motas: lado.mio ? 'confeti' : 'chispas', ms: 520 });
          }
        },
        acciones: (vista) => Bazas.botonCambio(vista, api),
        marcas: (jugador) => ({ nodo: Bazas.bazasDe(jugador.tricks) }),
        marcar: (vista) => vista.legal.filter(({ type }) => type === 'swap').map(({ card }) => card),
      });
      return mesa.instancia;
    },
  });
}
