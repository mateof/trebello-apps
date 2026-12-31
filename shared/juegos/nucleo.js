const Nucleo = (() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function rellenar(plantilla, valores = {}) {
    return String(plantilla).replace(/\{(\w+)\}/g, (_todo, clave) => String(valores[clave] ?? ''));
  }

  function hay(clave) {
    return Object.prototype.hasOwnProperty.call(T, clave);
  }

  function texto(clave, valores) {
    return rellenar(hay(clave) ? T[clave] : clave, valores);
  }

  function cuantos(clave, n, valores = {}) {
    return texto(`${clave}.${n === 1 ? 'uno' : 'varios'}`, { n, ...valores });
  }

  function poner(nodo, atributos) {
    for (const [clave, valor] of Object.entries(atributos || {})) {
      if (valor === undefined || valor === null || valor === false) continue;
      if (clave === 'class') nodo.setAttribute('class', valor);
      else if (clave === 'style' && typeof valor === 'object') for (const [propiedad, dato] of Object.entries(valor)) nodo.style.setProperty(propiedad, String(dato));
      else if (clave === 'data') Object.assign(nodo.dataset, valor);
      else if (clave.startsWith('on') && typeof valor === 'function') nodo.addEventListener(clave.slice(2), valor);
      else nodo.setAttribute(clave, valor === true ? '' : String(valor));
    }
    return nodo;
  }

  function meter(nodo, hijos) {
    for (const hijo of hijos.flat(4)) if (hijo !== null && hijo !== undefined && hijo !== false) nodo.append(hijo instanceof Node ? hijo : String(hijo));
    return nodo;
  }

  function el(etiqueta, atributos, ...hijos) {
    return meter(poner(document.createElement(etiqueta), atributos), hijos);
  }

  function svg(etiqueta, atributos, ...hijos) {
    return meter(poner(document.createElementNS(SVG_NS, etiqueta), atributos), hijos);
  }

  function dibujo(marcado) {
    const molde = document.createElement('template');
    molde.innerHTML = marcado.trim();
    return molde.content.firstElementChild;
  }

  function estilo(id, css) {
    if (document.getElementById(id)) return;
    document.head.append(el('style', { id }, css));
  }

  const TRAZOS = {
    sonido: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a8 8 0 0 1 0 11"/>',
    silencio: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="m16 9.5 5 5"/><path d="m21 9.5-5 5"/>',
    chat: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/><path d="M8.5 8.5h7"/><path d="M8.5 11.5h4"/>',
    cara: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4.2 4.2 0 0 0 7 0"/><path d="M9 9.5v.5"/><path d="M15 9.5v.5"/>',
    bandera: '<path d="M6 21V4"/><path d="M6 5c4-2.5 7 2.5 12 0v9c-5 2.5-8-2.5-12 0"/>',
    salir: '<path d="M10 4H6.5A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20H10"/><path d="M10.5 12H20"/><path d="m16.5 8.5 3.5 3.5-3.5 3.5"/>',
    copiar: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M5.5 15.5A1 1 0 0 1 4.5 14.5V6a1.5 1.5 0 0 1 1.5-1.5h8.5a1 1 0 0 1 1 1"/>',
    compartir: '<path d="M12 14.5V4"/><path d="M8.5 7 12 3.5 15.5 7"/><path d="M6 11.5v7A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5v-7"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.5v2.5"/><path d="M20 14v6h-3"/><path d="M14 20v-.5"/>',
    corona: '<path d="m4 17-1-9.5 5 3.5 4-6.5 4 6.5 5-3.5-1 9.5z"/><path d="M5 20h14"/>',
    visto: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    gente: '<circle cx="9" cy="8.5" r="3.5"/><path d="M3 19.5c.5-3.5 3-5 6-5s5.5 1.5 6 5"/><path d="M15.5 5.5a3.2 3.2 0 0 1 0 6"/><path d="M17.5 14.8c2 .7 3.2 2.2 3.5 4.7"/>',
    ojo: '<path d="M2.5 12C5 7.5 8.3 5.5 12 5.5S19 7.5 21.5 12C19 16.5 15.7 18.5 12 18.5S5 16.5 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    reloj: '<circle cx="12" cy="12.5" r="8"/><path d="M12 8v4.5l3 2"/>',
    jugar: '<path d="M7.5 4.8v14.4L19.5 12z" fill="currentColor"/>',
    mas: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    menos: '<path d="M5 12h14"/>',
    ampliar: '<path d="M4.5 9V4.5H9"/><path d="M15 4.5h4.5V9"/><path d="M19.5 15v4.5H15"/><path d="M9 19.5H4.5V15"/>',
    reglas: '<path d="M12 6.5C10 5 7.5 4.5 4 4.5v13c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2v-13c-3.5 0-6 .5-8 2z"/><path d="M12 6.5v13"/>',
    trofeo: '<path d="M7.5 4h9v6a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 5.5H4.5c0 3 1 4.7 3.2 5"/><path d="M16.5 5.5h3c0 3-1 4.7-3.2 5"/><path d="M12 14.5V18"/><path d="M8.5 20h7"/>',
    candado: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    mundo: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c5 5.5 5 11.5 0 17-5-5.5-5-11.5 0-17z"/>',
    cerrar: '<path d="m6 6 12 12"/><path d="M18 6 6 18"/>',
    enviar: '<path d="m4 11.5 16-7-6.5 16-2.5-6.5z"/><path d="m11 14 4-4.5"/>',
    sinred: '<path d="M4 4l16 16"/><path d="M8.5 15.5a5 5 0 0 1 5-1.2"/><path d="M5.5 12.2a9.5 9.5 0 0 1 4-2.3"/><path d="M14 9.6a9.5 9.5 0 0 1 4.5 2.6"/><path d="M12 19v.2"/>',
    repetir: '<path d="M4.5 12a7.5 7.5 0 0 1 13-5l2 2"/><path d="M19.5 4.5V9H15"/><path d="M19.5 12a7.5 7.5 0 0 1-13 5l-2-2"/><path d="M4.5 19.5V15H9"/>',
    ajustes: '<path d="M4 7.5h9"/><path d="M17.5 7.5H20"/><circle cx="15.3" cy="7.5" r="2.2"/><path d="M4 16.5h2.5"/><path d="M11 16.5h9"/><circle cx="8.7" cy="16.5" r="2.2"/>',
    flecha: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    volver: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
    rayo: '<path d="M13 3 5 13.5h6L10 21l8.5-11h-6z" fill="currentColor"/>',
    llave: '<circle cx="8" cy="15.5" r="4"/><path d="m11 12.5 8.5-8.5"/><path d="m16 7.5 2.5 2.5"/>',
    persona: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c.7-4.5 3.7-6.5 7.5-6.5s6.8 2 7.5 6.5"/>',
    silla: '<path d="M7.5 4v9.5h9V4"/><path d="M7.5 13.5V20"/><path d="M16.5 13.5V20"/><path d="M7.5 7.5h9"/>',
    idea: '<path d="M9.5 17.5h5"/><path d="M10.5 20.5h3"/><path d="M9.5 17.5c0-2.5-3-3.8-3-7.5a5.5 5.5 0 0 1 11 0c0 3.7-3 5-3 7.5"/>',
    mazo: '<path d="m12 3 9 4.8-9 4.8-9-4.8zM3 12.3l9 4.8 9-4.8M3 16.8l9 4.8 9-4.8"/>',
    maquina: '<rect x="4.5" y="8" width="15" height="11.5" rx="3.5"/><path d="M12 8V4.5"/><path d="M9 13v.5"/><path d="M15 13v.5"/><path d="M10 16.5h4"/><path d="M2.5 12.5v3"/><path d="M21.5 12.5v3"/>',
    pausa: '<path d="M8.5 6v12"/><path d="M15.5 6v12"/>',
    puntos: '<path d="M5.5 12h.01"/><path d="M12 12h.01"/><path d="M18.5 12h.01"/>',
  };

  function icono(nombre, { tam = 20, etiqueta, grosor = 2 } = {}) {
    const nodo = dibujo(`<svg viewBox="0 0 24 24" width="${Number(tam)}" height="${Number(tam)}" fill="none" stroke="currentColor" stroke-width="${Number(grosor)}" stroke-linecap="round" stroke-linejoin="round" class="mz-ico">${TRAZOS[nombre] || TRAZOS.puntos}</svg>`);
    if (etiqueta) poner(nodo, { role: 'img', 'aria-label': etiqueta });
    else nodo.setAttribute('aria-hidden', 'true');
    return nodo;
  }

  const voces = {};

  function anunciar(mensaje, urgente = false) {
    const clave = urgente ? 'assertive' : 'polite';
    if (!voces[clave]?.isConnected) {
      voces[clave] = el('div', { class: 'mz-voz', 'aria-live': clave, 'aria-atomic': 'false', role: urgente ? 'alert' : 'status' });
      document.body.append(voces[clave]);
    }
    const linea = el('p', {}, mensaje);
    voces[clave].append(linea);
    while (voces[clave].childElementCount > 4) voces[clave].firstElementChild.remove();
    setTimeout(() => linea.remove(), 6000);
  }

  function teclado() {
    const vista = trebello.viewport?.();
    const tapado = vista?.overlay ? window.innerHeight - vista.viewHeight : 0;
    return tapado > 60 ? Math.round(tapado) : 0;
  }

  function visible() {
    const vista = trebello.viewport?.();
    if (!vista) return { arriba: 0, abajo: 0, alto: window.innerHeight };
    if (vista.overlay) return { arriba: 0, abajo: teclado(), alto: window.innerHeight - teclado() };
    const arriba = Math.max(0, vista.visibleTop);
    const fin = Math.min(window.innerHeight, vista.visibleBottom);
    const alto = Math.max(220, fin - arriba);
    return { arriba, abajo: Math.max(0, window.innerHeight - arriba - alto), alto };
  }

  const CIERRE = { ancho: 116, alto: 'calc(max(12px, env(safe-area-inset-top, 0px)) + 48px)' };

  function encajar(dialogo) {
    const { arriba, abajo, alto } = visible();
    const ancho = dialogo.querySelector('.mz-hoja-caja').offsetWidth;
    const bajoElCierre = trebello.viewport?.()?.overlay ? Math.max(0, (window.innerWidth + ancho) / 2 - (window.innerWidth - CIERRE.ancho)) : 0;
    const baja = bajoElCierre && window.innerHeight >= 480 ? CIERRE.alto : null;
    poner(dialogo, {
      style: {
        '--hoja-arriba': baja ?? `${arriba}px`,
        '--hoja-abajo': `${abajo}px`,
        '--hoja-alto': baja ? `calc(${alto}px - ${baja})` : `${alto}px`,
        '--hoja-tapa': bajoElCierre && !baja ? `calc(${bajoElCierre}px + max(0px, env(safe-area-inset-right, 0px) - 12px))` : '0px',
      },
    });
  }

  const dejaEnfocar = () => document.hasFocus() || navigator.userActivation?.isActive !== false;

  function enfocar(nodo) {
    if (nodo && dejaEnfocar()) nodo.focus({ preventScroll: true });
  }

  let serie = 0;

  function hoja({ titulo, contenido, acciones = [], clase = '', cierre = true, alCerrar } = {}) {
    serie += 1;
    const idTitulo = `mz-hoja-${serie}`;
    const pie = acciones.length ? el('div', { class: 'mz-hoja-pie' }) : null;
    const dialogo = el(
      'dialog',
      { class: `mz-hoja ${clase}`, 'aria-labelledby': idTitulo, closedby: cierre ? 'any' : 'closerequest' },
      el(
        'div',
        { class: 'mz-hoja-caja' },
        el('span', { class: 'mz-hoja-asa', 'aria-hidden': 'true' }),
        el('header', { class: 'mz-hoja-cab' }, el('h2', { id: idTitulo }, titulo), cierre ? el('button', { type: 'button', class: 'mz-redondo', 'aria-label': texto('m.cerrar'), onclick: () => cerrar(null) }, icono('cerrar')) : null),
        el('div', { class: 'mz-hoja-cuerpo' }, contenido),
        pie,
      ),
    );
    let resolver;
    const respuesta = new Promise((listo) => (resolver = listo));
    let cerrada = false;
    let quitarVista = () => {};
    function cerrar(valor) {
      if (cerrada) return;
      cerrada = true;
      quitarVista();
      dialogo.classList.add('mz-se-va');
      dialogo.inert = true;
      if (dialogo.open) dialogo.close();
      setTimeout(() => dialogo.remove(), 170);
      alCerrar?.(valor);
      resolver(valor);
    }
    for (const accion of acciones) {
      pie.append(
        el(
          'button',
          { type: 'button', class: `mz-boton ${accion.primaria ? 'mz-primario' : ''} ${accion.peligro ? 'mz-peligro' : ''}`, 'data-foco': accion.foco ? '' : null, onclick: () => (accion.alPulsar ? accion.alPulsar(cerrar) : cerrar(accion.valor)) },
          accion.icono ? icono(accion.icono) : null,
          accion.etiqueta,
        ),
      );
    }
    dialogo.addEventListener('cancel', (evento) => {
      evento.preventDefault();
      cerrar(null);
    });
    dialogo.addEventListener('close', () => cerrar(null));
    dialogo.addEventListener('click', (evento) => {
      if (cierre && evento.target === dialogo) cerrar(null);
    });
    (document.querySelector('.mz') ?? document.body).append(dialogo);
    quitarVista = trebello.on('viewport', () => encajar(dialogo)) || quitarVista;
    dialogo.inert = !dejaEnfocar();
    dialogo.showModal();
    dialogo.inert = false;
    encajar(dialogo);
    const primero = () => !cerrada && enfocar(dialogo.querySelector('[data-foco]:not(:disabled)'));
    primero();
    if (!document.hasFocus()) window.addEventListener('focus', () => !dialogo.contains(document.activeElement) && primero(), { once: true });
    return { nodo: dialogo, cerrar, respuesta };
  }

  function confirmar({ titulo, detalle, aceptar, cancelar = texto('m.cancelar'), peligro = false }) {
    return hoja({
      titulo,
      clase: 'mz-hoja-corta',
      contenido: detalle ? el('p', {}, detalle) : null,
      acciones: [
        { etiqueta: cancelar, valor: false, foco: true },
        { etiqueta: aceptar, valor: true, primaria: !peligro, peligro },
      ],
    }).respuesta.then(Boolean);
  }

  function elegir({ titulo, opciones, obligatorio = false }) {
    let abierta;
    const lista = el(
      'div',
      { class: 'mz-elegir' },
      opciones.map((opcion) =>
        el(
          'button',
          { type: 'button', class: 'mz-opcion', disabled: opcion.inactiva, onclick: () => abierta.cerrar(opcion.valor) },
          opcion.dibujo ? el('span', { class: 'mz-opcion-dibujo', 'aria-hidden': 'true' }, opcion.dibujo) : null,
          el('span', {}, opcion.etiqueta),
          opcion.detalle ? el('small', {}, opcion.detalle) : null,
        ),
      ),
    );
    abierta = hoja({ titulo, contenido: lista, cierre: !obligatorio, clase: 'mz-hoja-corta' });
    return abierta.respuesta;
  }

  function rico(marcado) {
    const fragmento = document.createDocumentFragment();
    let lista = null;
    for (const bruta of String(marcado).split('\n')) {
      const linea = bruta.trim();
      if (!linea) {
        lista = null;
        continue;
      }
      const partes = (contenido) => contenido.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((trozo) => (trozo.startsWith('**') ? el('strong', {}, trozo.slice(2, -2)) : trozo));
      if (linea.startsWith('- ')) {
        if (!lista) fragmento.append((lista = el('ul')));
        lista.append(el('li', {}, partes(linea.slice(2))));
        continue;
      }
      lista = null;
      fragmento.append(linea.startsWith('## ') ? el('h3', {}, partes(linea.slice(3))) : el('p', {}, partes(linea)));
    }
    return fragmento;
  }

  const DIRECCIONES = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

  function vecino(origen, candidatos, tecla) {
    const rumbo = DIRECCIONES[tecla];
    if (!rumbo) return null;
    let mejor = null;
    let menor = Infinity;
    candidatos.forEach((punto, indice) => {
      const dx = punto.x - origen.x;
      const dy = punto.y - origen.y;
      const avance = dx * rumbo[0] + dy * rumbo[1];
      const desvio = Math.abs(dx * rumbo[1]) + Math.abs(dy * rumbo[0]);
      if (avance <= 1 || desvio > avance * 2.5) return;
      const coste = avance + desvio * 2;
      if (coste < menor) {
        menor = coste;
        mejor = indice;
      }
    });
    return mejor;
  }

  function masCerca(punto, centros, radio) {
    let mejor = null;
    let menor = radio;
    centros.forEach((centro, indice) => {
      const distancia = Math.hypot(centro.x - punto.x, centro.y - punto.y);
      if (distancia > menor) return;
      menor = distancia;
      mejor = indice;
    });
    return mejor;
  }

  function lupa(raiz, { casillas = '[data-casilla]', puede = () => true, alElegir, aumento = 2.1, espera = 200 }) {
    const LADO = 138;
    let gesto = null;
    let callar = false;
    const bajo = (x, y) => {
      const nodos = [...raiz.querySelectorAll(casillas)];
      const indice = masCerca({ x, y }, nodos.map((nodo) => {
        const caja = nodo.getBoundingClientRect();
        return { x: caja.left + caja.width / 2, y: caja.top + caja.height / 2 };
      }), 40);
      return indice === null ? null : { nodo: nodos[indice], indice };
    };
    const abrir = () => {
      if (!gesto || gesto.cristal) return;
      clearTimeout(gesto.reloj);
      const marco = raiz.closest('.mz-escena') ?? raiz.parentElement;
      const copia = raiz.cloneNode(true);
      const caja = raiz.getBoundingClientRect();
      for (const nodo of [copia, ...copia.querySelectorAll('[id]')]) nodo.removeAttribute('id');
      copia.style.cssText += `;position:absolute;inset:0 auto auto 0;margin:0;translate:none;width:${raiz.offsetWidth}px;height:${raiz.offsetHeight}px`;
      const lienzo = el('div', { class: 'fx-lupa-lienzo', style: { width: `${marco.clientWidth}px`, height: `${marco.clientHeight}px` } }, copia);
      const rotulo = el('span', { class: 'fx-lupa-rotulo' });
      gesto.cristal = el('div', { class: 'fx-lupa', 'aria-hidden': 'true' }, el('div', { class: 'fx-lupa-vidrio' }, lienzo), rotulo);
      Object.assign(gesto, { lienzo, rotulo, caja, copias: [...copia.querySelectorAll(casillas)] });
      Efectos.lienzo().append(gesto.cristal);
      void Efectos.animar(gesto.cristal.firstChild, [{ opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1 }], { muelle: 'vivo' });
      seguir();
    };
    const seguir = () => {
      const { x, y, caja, cristal, lienzo, copias } = gesto;
      const alto = y - LADO - 34 < 6;
      const cx = Math.min(window.innerWidth - LADO / 2 - 6, Math.max(LADO / 2 + 6, alto ? x + (x > window.innerWidth / 2 ? -1 : 1) * (LADO / 2 + 40) : x));
      const cy = alto ? Math.max(LADO / 2 + 6, y) : y - LADO / 2 - 34;
      cristal.style.transform = `translate(${(cx - LADO / 2).toFixed(1)}px,${(cy - LADO / 2).toFixed(1)}px)`;
      lienzo.style.transform = `translate(${(LADO / 2 - (x - caja.left) * aumento).toFixed(1)}px,${(LADO / 2 - (y - caja.top) * aumento).toFixed(1)}px) scale(${aumento})`;
      const cerca = bajo(x, y);
      if (cerca?.nodo === gesto.sobre?.nodo) return;
      gesto.sobre?.nodo.classList.remove('fx-encima');
      copias[gesto.sobre?.indice]?.classList.remove('fx-encima');
      gesto.sobre = cerca;
      cerca?.nodo.classList.add('fx-encima');
      copias[cerca?.indice]?.classList.add('fx-encima');
      gesto.rotulo.textContent = cerca?.nodo.dataset.rotulo ?? '';
    };
    const alBajar = (evento) => {
      if (evento.pointerType === 'mouse' || gesto || !evento.target.closest?.(casillas) || !puede()) return;
      gesto = { id: evento.pointerId, x: evento.clientX, y: evento.clientY, x0: evento.clientX, y0: evento.clientY, reloj: setTimeout(abrir, espera) };
    };
    const alMover = (evento) => {
      if (!gesto || evento.pointerId !== gesto.id) return;
      gesto.x = evento.clientX;
      gesto.y = evento.clientY;
      if (!gesto.cristal && Math.hypot(gesto.x - gesto.x0, gesto.y - gesto.y0) > 9) abrir();
      else if (gesto.cristal) seguir();
    };
    const alSubir = (evento) => {
      if (!gesto || evento.pointerId !== gesto.id) return;
      const { reloj, cristal, sobre } = gesto;
      clearTimeout(reloj);
      gesto = null;
      sobre?.nodo.classList.remove('fx-encima');
      if (!cristal) return;
      cristal.remove();
      callar = true;
      setTimeout(() => (callar = false), 60);
      if (sobre && evento.type === 'pointerup') alElegir(sobre.nodo.dataset.casilla, sobre.nodo);
    };
    const alPulsar = (evento) => {
      if (!callar) return;
      evento.preventDefault();
      evento.stopPropagation();
    };
    raiz.classList.add('fx-fijo');
    raiz.addEventListener('pointerdown', alBajar);
    window.addEventListener('pointermove', alMover);
    window.addEventListener('pointerup', alSubir);
    window.addEventListener('pointercancel', alSubir);
    raiz.addEventListener('click', alPulsar, true);
    return () => {
      gesto?.cristal?.remove();
      gesto = null;
      raiz.removeEventListener('pointerdown', alBajar);
      window.removeEventListener('pointermove', alMover);
      window.removeEventListener('pointerup', alSubir);
      window.removeEventListener('pointercancel', alSubir);
      raiz.removeEventListener('click', alPulsar, true);
    };
  }

  function flechas(raiz, selector) {
    const vivos = () => [...raiz.querySelectorAll(selector)].filter((nodo) => !nodo.disabled && nodo.getAttribute('aria-hidden') !== 'true');
    const repasar = () => {
      const lista = vivos();
      const actual = lista.find((nodo) => nodo === document.activeElement) ?? lista.find((nodo) => nodo.tabIndex === 0) ?? lista[0];
      for (const nodo of lista) nodo.tabIndex = nodo === actual ? 0 : -1;
    };
    const alPulsar = (evento) => {
      if (!DIRECCIONES[evento.key] && evento.key !== 'Home' && evento.key !== 'End') return;
      const lista = vivos();
      const actual = lista.indexOf(document.activeElement);
      if (actual < 0) return;
      const centros = lista.map((nodo) => {
        const caja = nodo.getBoundingClientRect();
        return { x: caja.left + caja.width / 2, y: caja.top + caja.height / 2 };
      });
      const destino = evento.key === 'Home' ? 0 : evento.key === 'End' ? lista.length - 1 : vecino(centros[actual], centros, evento.key);
      if (destino === null) return;
      evento.preventDefault();
      for (const nodo of lista) nodo.tabIndex = -1;
      lista[destino].tabIndex = 0;
      lista[destino].focus({ preventScroll: true });
    };
    raiz.addEventListener('keydown', alPulsar);
    repasar();
    return { repasar, quitar: () => raiz.removeEventListener('keydown', alPulsar) };
  }

  const largoDe = (dx, dy, evento, nodo) => (Math.hypot(dx, dy) < 7 ? null : nodo);

  function arrastrar(raiz, { selector, puede = () => true, destinos = () => [], inicio = largoDe, elevar = 0, alEmpezar, alSobre, alSoltar, alTerminar }) {
    let gesto = null;
    let anular = false;
    const bajo = (x, y) => {
      let mejor = null;
      let menor = Infinity;
      for (const { nodo, caja } of gesto.destinos) {
        const holgura = 14;
        if (x < caja.left - holgura || x > caja.right + holgura || y < caja.top - holgura || y > caja.bottom + holgura) continue;
        const distancia = Math.hypot(x - (caja.left + caja.width / 2), y - (caja.top + caja.height / 2));
        if (distancia < menor) {
          menor = distancia;
          mejor = nodo;
        }
      }
      return mejor;
    };
    const devolver = (nodo) => {
      const desde = nodo.style.translate;
      nodo.style.translate = '';
      nodo.classList.remove('fx-cogida');
      if (desde && desde !== 'none') Efectos.animar(nodo, [{ translate: desde }, { translate: '0px 0px' }], { muelle: 'vivo', sumar: true });
    };
    const alBajar = (evento) => {
      if (evento.button || gesto) return;
      const nodo = evento.target.closest?.(selector);
      if (!nodo || !raiz.contains(nodo) || !puede(nodo)) return;
      gesto = { nodo, id: evento.pointerId, x: evento.clientX, y: evento.clientY, activo: false, sobre: null, destinos: [], sube: 0 };
    };
    const alMover = (evento) => {
      if (!gesto || evento.pointerId !== gesto.id) return;
      const dx = evento.clientX - gesto.x;
      const dy = evento.clientY - gesto.y;
      if (!gesto.activo) {
        const nodo = inicio(dx, dy, evento, gesto.nodo);
        if (!nodo || !puede(nodo)) return;
        gesto.nodo = nodo;
        gesto.activo = true;
        gesto.sube = evento.pointerType === 'touch' ? (typeof elevar === 'function' ? elevar(nodo) : elevar) : 0;
        gesto.nodo.setPointerCapture?.(gesto.id);
        gesto.nodo.classList.add('fx-cogida');
        gesto.destinos = destinos(gesto.nodo).map((nodo) => ({ nodo, caja: nodo.getBoundingClientRect() }));
        alEmpezar?.(gesto.nodo);
      }
      gesto.nodo.style.translate = `${dx}px ${dy - gesto.sube}px`;
      const sobre = bajo(evento.clientX, evento.clientY - gesto.sube);
      if (sobre !== gesto.sobre) {
        gesto.sobre?.classList.remove('fx-encima');
        sobre?.classList.add('fx-encima');
        gesto.sobre = sobre;
        alSobre?.(gesto.nodo, sobre);
      }
    };
    const alSubir = (evento) => {
      if (!gesto || evento.pointerId !== gesto.id) return;
      const { nodo, activo, sobre } = gesto;
      sobre?.classList.remove('fx-encima');
      gesto = null;
      if (!activo) return;
      anular = true;
      setTimeout(() => (anular = false), 0);
      alTerminar?.(nodo);
      if (!sobre || evento.type === 'pointercancel') {
        devolver(nodo);
        return;
      }
      const puesto = nodo.style.translate;
      Promise.resolve(alSoltar?.(nodo, sobre)).then(
        (vale) => {
          if (vale === false) devolver(nodo);
          else setTimeout(() => nodo.style.translate === puesto && devolver(nodo), 1600);
        },
        () => devolver(nodo),
      );
    };
    const alPulsar = (evento) => {
      if (!anular) return;
      evento.preventDefault();
      evento.stopPropagation();
    };
    raiz.addEventListener('pointerdown', alBajar);
    window.addEventListener('pointermove', alMover);
    window.addEventListener('pointerup', alSubir);
    window.addEventListener('pointercancel', alSubir);
    raiz.addEventListener('click', alPulsar, true);
    return () => {
      raiz.removeEventListener('pointerdown', alBajar);
      window.removeEventListener('pointermove', alMover);
      window.removeEventListener('pointerup', alSubir);
      window.removeEventListener('pointercancel', alSubir);
      raiz.removeEventListener('click', alPulsar, true);
    };
  }

  function jugadas(raiz, { piezas = '[data-pieza]', casillas = '[data-casilla]', puede = () => true, legales, alMover, alElegir }) {
    let elegida = null;
    const PEQUENA = 44;
    const ladoCasilla = () => raiz.querySelector(casillas)?.getBoundingClientRect().width ?? PEQUENA;
    const cercana = (evento, nodos) => {
      if (!evento.detail || ladoCasilla() >= PEQUENA) return null;
      const centros = nodos.map((nodo) => {
        const caja = nodo.getBoundingClientRect();
        return { x: caja.left + caja.width / 2, y: caja.top + caja.height / 2 };
      });
      const indice = masCerca({ x: evento.clientX, y: evento.clientY }, centros, PEQUENA * 0.75);
      return indice === null ? null : nodos[indice];
    };
    const casillaDe = (id) => [...raiz.querySelectorAll(casillas)].find((nodo) => nodo.dataset.casilla === String(id));
    const piezaDe = (id) => [...raiz.querySelectorAll(piezas)].find((nodo) => nodo.dataset.pieza === String(id));
    const destinosDe = (id) => legales(id).map((casilla) => String(casilla));
    const soltar = () => {
      elegida = null;
      for (const nodo of raiz.querySelectorAll('.fx-elegida,.fx-destino')) nodo.classList.remove('fx-elegida', 'fx-destino');
    };
    const elegir = (id) => {
      soltar();
      if (!puede(id)) return false;
      const posibles = destinosDe(id);
      if (!posibles.length) return false;
      elegida = String(id);
      piezaDe(id)?.classList.add('fx-elegida');
      for (const casilla of posibles) casillaDe(casilla)?.classList.add('fx-destino');
      Sonido.tocar('coger');
      alElegir?.(elegida, posibles);
      return true;
    };
    const mover = (id, casilla) => {
      soltar();
      return alMover(String(id), String(casilla));
    };
    const alPulsar = (evento) => {
      const pieza = evento.target.closest(piezas);
      const casilla = evento.target.closest(casillas) ?? pieza?.closest(casillas);
      if (elegida !== null && casilla && casilla.classList.contains('fx-destino')) {
        void Promise.resolve(mover(elegida, casilla.dataset.casilla)).catch(() => {});
        return;
      }
      const tocada = pieza?.dataset.pieza ?? casilla?.querySelector(piezas)?.dataset.pieza;
      const sirve = (nombre) => nombre !== undefined && puede(nombre) && destinosDe(nombre).length > 0;
      if (!sirve(tocada)) {
        const destino = elegida !== null && cercana(evento, [...raiz.querySelectorAll('.fx-destino')]);
        if (destino) {
          void Promise.resolve(mover(elegida, destino.dataset.casilla)).catch(() => {});
          return;
        }
      }
      const vecina = sirve(tocada) || elegida !== null ? null : cercana(evento, [...raiz.querySelectorAll(piezas)].filter((nodo) => sirve(nodo.dataset.pieza)));
      const id = vecina?.dataset.pieza ?? tocada;
      if (id === undefined || id === elegida) soltar();
      else elegir(id);
    };
    raiz.addEventListener('click', alPulsar);
    const quitarArrastre = arrastrar(raiz, {
      selector: piezas,
      puede: (nodo) => puede(nodo.dataset.pieza) && destinosDe(nodo.dataset.pieza).length > 0,
      destinos: (nodo) => destinosDe(nodo.dataset.pieza).map(casillaDe).filter(Boolean),
      elevar: () => (ladoCasilla() < 56 ? 46 : 18),
      alEmpezar: (nodo) => elegir(nodo.dataset.pieza),
      alSoltar: (nodo, casilla) => mover(nodo.dataset.pieza, casilla.dataset.casilla),
      alTerminar: soltar,
    });
    return {
      elegir,
      soltar,
      elegida: () => elegida,
      quitar: () => {
        raiz.removeEventListener('click', alPulsar);
        quitarArrastre();
      },
    };
  }

  function iniciales(nombre) {
    const partes = String(nombre || '?').trim().split(/\s+/);
    return ((partes[0]?.[0] ?? '?') + (partes.length > 1 ? partes.at(-1)[0] : '')).toUpperCase();
  }

  function puestoRelativo(asiento, yo, asientos) {
    return (asiento - (yo ?? 0) + asientos) % asientos;
  }

  const REPARTO = { 1: [], 2: ['arriba'], 3: ['izquierda', 'derecha'], 4: ['izquierda', 'arriba', 'derecha'], 5: ['izquierda', 'arriba', 'arriba', 'derecha'], 6: ['izquierda', 'arriba', 'arriba', 'arriba', 'derecha'], 7: ['izquierda', 'izquierda', 'arriba', 'arriba', 'derecha', 'derecha'], 8: ['izquierda', 'izquierda', 'arriba', 'arriba', 'arriba', 'derecha', 'derecha'] };

  function lugares(asientos, yo, antihorario) {
    const huecos = REPARTO[asientos] ?? Array.from({ length: asientos - 1 }, () => 'arriba');
    const orden = Array.from({ length: asientos - 1 }, (_nada, indice) => ((yo ?? 0) + indice + 1) % asientos);
    if (antihorario) orden.reverse();
    return orden.map((asiento, indice) => ({ asiento, lado: huecos[indice] }));
  }

  return { rellenar, hay, texto, cuantos, poner, el, svg, dibujo, estilo, icono, anunciar, enfocar, visible, teclado, hoja, confirmar, elegir, rico, vecino, masCerca, flechas, lupa, arrastrar, jugadas, iniciales, puestoRelativo, lugares };
})();
