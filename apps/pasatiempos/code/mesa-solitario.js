const MesaSolitario = (() => {
  const { el, texto, estilo } = Nucleo;
  const { valor, palo, partir, juntar, indice } = Solitario;
  const PALOS = ['picas', 'corazones', 'diamantes', 'treboles'];
  const RANGOS = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
  const PROPORCION = 308 / 200;
  const JUGADAS_GUARDADAS = 400;
  const JUGADAS_DE_COLA = 200;
  const UMBRAL = 6;
  const LETRA = "'Avenir Next Condensed','Roboto Condensed','Helvetica Neue','Arial Narrow',system-ui,sans-serif";

  const CSS = `${Baraja.css}
.sl-mesa{position:absolute;inset:0;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;border-radius:20px;overflow:hidden;background:radial-gradient(120% 90% at 50% 0,color-mix(in oklab,var(--j) 82%,#fff) 0,var(--j) 46%,color-mix(in oklab,var(--j) 62%,#06121c) 100%);box-shadow:inset 0 0 0 1px rgb(255 255 255/.16),inset 0 0 40px rgb(0 0 0/.22)}
.sl-mesa::before{content:'';position:absolute;inset:0;opacity:.1;background:radial-gradient(circle,#fff 1px,transparent 1.4px) 0 0/9px 9px;mask:linear-gradient(#000,transparent 80%);-webkit-mask:linear-gradient(#000,transparent 80%);pointer-events:none}
.sl-mesa .sl-carta,.sl-mesa .sl-hueco{position:absolute;left:0;top:0;width:var(--an);height:var(--al);min-height:0;min-width:0;padding:0;margin:0;border:0;border-radius:calc(var(--an)*.1);-webkit-tap-highlight-color:transparent;transform:none}
.sl-mesa .sl-carta{background:none;translate:var(--x) var(--y);transition:translate .26s cubic-bezier(.22,1.12,.36,1),scale .16s;transition-delay:var(--espera,0s);box-shadow:0 1px 1px rgb(8 12 24/.34),0 3px 6px -2px rgb(8 12 24/.4);cursor:grab}
.sl-mesa .sl-carta:hover,.sl-mesa .sl-hueco:hover{background-color:transparent}
.sl-mesa .sl-carta img{display:block;width:100%;height:100%;pointer-events:none;border-radius:inherit}
.sl-mesa .sl-tapada{cursor:default}
.sl-mesa .sl-viva{transition:scale .16s;scale:1.07;cursor:grabbing;box-shadow:none}
.sl-viva::before{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:0 3px 4px rgb(8 12 24/.25),0 20px 26px -8px rgb(8 12 24/.65);pointer-events:none;animation:sl-sombra .2s}
@keyframes sl-sombra{from{opacity:0}}
.sl-voltea img{animation:sl-voltea .26s ease-out}
@keyframes sl-voltea{from{transform:rotateY(88deg) scale(1.06)}to{transform:none}}
.sl-mesa .sl-hueco{translate:var(--x) var(--y);display:grid;place-items:center;background:rgb(0 0 0/.13);box-shadow:inset 0 0 0 2px rgb(255 255 255/.26);color:rgb(255 255 255/.45)}
.sl-mesa .sl-hueco svg{width:54%;height:auto;opacity:.75}
.sl-mesa .sl-hueco .naipe-palo{color:rgb(255 255 255/.5)}
.sl-mesa .sl-columna{background:rgb(0 0 0/.07);box-shadow:inset 0 0 0 1.5px rgb(255 255 255/.14)}
.sl-mesa .sl-destino::after,.sl-mesa .sl-pista::after{content:'';position:absolute;inset:-2px;border-radius:inherit;box-shadow:0 0 0 3px #ffd93b,0 0 14px 3px rgb(255 217 59/.75);pointer-events:none}
.sl-mesa .sl-pista::after{animation:sl-late .55s ease-in-out infinite alternate}
.sl-mesa .sl-sube{z-index:900!important;animation:sl-salta .55s ease-in-out infinite alternate}
@keyframes sl-late{from{opacity:.35}to{opacity:1}}
@keyframes sl-salta{from{transform:none}to{transform:translateY(-4px)}}
.sl-mesa .sl-niega{animation:sl-niega .3s}
@keyframes sl-niega{25%{transform:translateX(-4px)}60%{transform:translateX(4px)}}
.sl-mesa :is(.sl-carta,.sl-hueco):focus-visible{outline:3px solid #fff;outline-offset:1px;box-shadow:0 0 0 6px #10162b}
.sl-rotulo{position:absolute;left:0;top:0;translate:var(--x) var(--y);color:#fff;font:800 12px/20px var(--t-font);min-width:22px;padding:0 6px;border-radius:99px;background:#10162b;box-shadow:0 0 0 1.5px rgb(255 255 255/.5);text-align:center;font-variant-numeric:tabular-nums;pointer-events:none;z-index:950}
.sl-puntos{position:absolute;left:10px;bottom:8px;color:#fff;font:700 13px/22px var(--t-font);padding:0 10px;border-radius:99px;background:rgb(8 14 28/.55);font-variant-numeric:tabular-nums;pointer-events:none;z-index:1}
.sl-cascada{position:absolute;inset:0;width:100%;height:100%;z-index:2000;border-radius:20px}
@media (prefers-reduced-motion:reduce){.sl-mesa .sl-carta{transition:none}.sl-voltea img,.sl-mesa .sl-sube,.sl-mesa .sl-pista::after,.sl-viva::before{animation:none}}
`;

  const caras = new Map();

  function marcadoDe(carta) {
    const cual = PALOS[palo(carta)];
    const numero = valor(carta);
    const rango = RANGOS[numero] ?? String(numero);
    const color = Baraja.tintaDe(cual);
    const { pieza, colores } = Baraja;
    const ancho = rango === '10' ? 'textLength="86" lengthAdjust="spacingAndGlyphs"' : '';
    const cuerpo =
      numero > 10
        ? `<svg x="32" y="104" width="136" height="188" viewBox="48 18 104 144" preserveAspectRatio="xMidYMin slice">${pieza.figura(cual, rango)}</svg><rect x="32" y="104" width="136" height="188" rx="8" fill="none" stroke="${color}" stroke-opacity=".35" stroke-width="4"/>`
        : pieza.palo(cual, 100, 198, numero === 1 ? 1.75 : 1.45, color);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 308" width="400" height="616"><rect x="1.5" y="1.5" width="197" height="305" rx="19" fill="${colores.papel}" stroke="#b9b2a6" stroke-width="3"/><text x="${rango === '10' ? 10 : 16}" y="88" font-family="${LETRA}" font-size="104" font-weight="800" letter-spacing="-3" fill="${color}" ${ancho}>${rango}</text>${pieza.palo(cual, 148, 52, 0.84, color, false)}${cuerpo}</svg>`;
  }

  function caraDe(carta) {
    const clave = `${Baraja.cuantosColores()}-${carta % 52}`;
    if (!caras.has(clave)) caras.set(clave, `data:image/svg+xml,${encodeURIComponent(marcadoDe(carta))}`);
    return caras.get(clave);
  }

  let reverso = null;
  const dorso = () => (reverso ??= `data:image/svg+xml,${encodeURIComponent(Baraja.marcado('dorso', 'azul'))}`);
  const nombreDe = (carta) => Baraja.nombre(Solitario.nombre(carta));
  const menosMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function plano({ ancho, alto, columnas, izquierda, derecha }) {
    const tumbada = ancho > alto * 1.05;
    const margen = 6;
    const hueco = ancho / columnas < 40 ? 3 : 5;
    const calles = tumbada ? columnas + Number(izquierda.length > 0) + Number(derecha.length > 0) : columnas;
    const porAlto = tumbada ? (alto - margen * 2 - hueco * 3) / 4 / PROPORCION : alto * 0.17;
    const an = Math.floor(Math.min((ancho - margen * 2 - hueco * (calles - 1)) / calles, porAlto, 92));
    const al = Math.round(an * PROPORCION);
    const paso = calles > 1 ? Math.min(an * 1.35, (ancho - margen * 2 - an) / (calles - 1)) : 0;
    const inicio = (ancho - paso * (calles - 1) - an) / 2;
    const x = (calle) => Math.round(inicio + paso * calle);
    const sitios = {};
    if (tumbada) {
      izquierda.forEach((id, puesto) => (sitios[id] = { x: x(0), y: margen + puesto * (al + hueco) }));
      derecha.forEach((id, puesto) => (sitios[id] = { x: x(calles - 1), y: alto - margen - al - (derecha.length - 1 - puesto) * (al + hueco) * (derecha.length > 3 ? 1 : 1.35) }));
    } else {
      izquierda.forEach((id, puesto) => (sitios[id] = { x: x(puesto), y: margen + 2 }));
      derecha.forEach((id, puesto) => (sitios[id] = { x: x(columnas - derecha.length + puesto), y: margen + 2 }));
    }
    const techo = tumbada ? margen : margen * 2 + al + 8;
    for (let cual = 0; cual < columnas; cual += 1) sitios[`c${cual}`] = { x: x(cual + Number(tumbada && izquierda.length > 0)), y: techo };
    return { an, al, tumbada, sitios, suelo: alto - margen - (tumbada ? 0 : 22) };
  }

  function escalones(cartas, tapadas, { an, al }, largo) {
    const vistas = Math.max(0, cartas - tapadas - 1);
    const libre = largo - al;
    let oculta = an * 0.24;
    let vista = an * 0.72;
    if (tapadas * oculta + vistas * vista > libre) oculta = Math.max(3, Math.min(oculta, (libre - vistas * an * 0.42) / Math.max(1, tapadas)));
    if (vistas && tapadas * oculta + vistas * vista > libre) vista = Math.max(6, (libre - tapadas * oculta) / vistas);
    return { oculta, vista };
  }

  function montar(raiz, api, juego) {
    const { motor } = juego;
    estilo('sl-estilo', CSS);
    Baraja.pintarDe(api.ajuste('colores') ? 4 : 2);
    const mesa = el('div', { class: 'sl-mesa', role: 'group', 'aria-label': texto('sl.mesa') });
    const nodos = new Map();
    const huecos = new Map();
    const donde = new Map();
    const partida = { semilla: 0, base: null, jugadas: [], estados: [] };
    let medidas = null;
    let ocupada = true;
    let viva = true;
    let turno = 0;
    let elegida = null;
    let gesto = null;
    let relojPista = null;
    let plan = [];

    const estado = () => partida.estados.at(-1);
    const opciones = () => ({ semilla: partida.semilla, ...juego.opciones });
    const sinPrisa = (ms) => (menosMovimiento() ? Promise.resolve() : Efectos.pausa(ms));

    function guardar() {
      const { semilla, jugadas } = partida;
      if (jugadas.length > JUGADAS_GUARDADAS) {
        const corte = jugadas.length - JUGADAS_DE_COLA;
        partida.base = partida.estados[corte];
        partida.jugadas = jugadas.slice(corte);
        partida.estados = partida.estados.slice(corte);
      }
      const escritas = partida.jugadas.map(({ jugada, sola }) => Solitario.escribir(motor.montones, jugada, sola)).join('');
      api.guardar({ s: semilla, ...(partida.base ? { b: partida.base } : {}), j: escritas }, { progreso: juego.progreso(estado()) });
    }

    function abrir() {
      const previa = api.estado;
      partida.semilla = previa?.s ?? juego.semilla();
      partida.base = previa?.b ?? null;
      partida.jugadas = previa ? Solitario.leer(motor.montones, previa.j) : [];
      partida.estados = [partida.base ?? motor.empezar(opciones())];
      for (const { jugada } of partida.jugadas) partida.estados.push(motor.mover(estado(), jugada));
      if (!previa) guardar();
      return !previa;
    }

    function rotuloDe(monton) {
      const cual = indice(monton);
      if (monton[0] === 'c' && monton !== 'cc') return texto('sl.columna', { n: cual + 1 });
      if (monton[0] === 'b') return texto('sl.base', { palo: texto(`b.${PALOS[cual]}`) });
      if (monton[0] === 'l') return texto('sl.celda', { n: cual + 1 });
      return texto(`sl.${monton}`);
    }

    function montonesDe(actual) {
      const lista = [];
      const meter = (monton, cartas, tapadas = 0) => lista.push({ monton, cartas, tapadas });
      if (actual.mazo) meter('mz', actual.mazo, actual.mazo.length);
      if (actual.descarte) meter('ds', actual.descarte);
      actual.bases?.forEach((cuantas, cual) => meter(`b${cual}`, Array.from({ length: cuantas }, (_nada, i) => cual * 13 + i)));
      actual.celdas?.forEach((carta, cual) => meter(`l${cual}`, carta === null ? [] : [carta]));
      if (actual.completas) meter('cc', actual.completas.flat());
      actual.columnas.forEach((cartas, cual) => meter(`c${cual}`, cartas, actual.tapadas?.[cual] ?? 0));
      return lista;
    }

    function posiciones({ monton, cartas, tapadas }) {
      const { an, al, sitios, suelo, tumbada } = medidas;
      const sitio = sitios[monton];
      if (monton[0] === 'c' && monton !== 'cc') {
        const { oculta, vista } = escalones(cartas.length, tapadas, medidas, suelo - sitio.y);
        return cartas.map((_carta, i) => ({ x: sitio.x, y: sitio.y + Math.min(i, tapadas) * oculta + Math.max(0, i - tapadas) * vista }));
      }
      if (monton === 'ds') {
        const abiertas = Math.min(estado().robar === 3 ? 3 : 2, cartas.length);
        return cartas.map((_carta, i) => {
          const atras = Math.min(abiertas - 1, cartas.length - 1 - i);
          return tumbada ? { x: sitio.x, y: sitio.y - atras * al * 0.3 } : { x: sitio.x - atras * an * 0.46, y: sitio.y };
        });
      }
      if (monton === 'cc') return cartas.map((_carta, i) => (tumbada ? { x: sitio.x, y: sitio.y - Math.floor(i / 13) * al * 0.3 } : { x: sitio.x + Math.floor(i / 13) * an * 0.55, y: sitio.y }));
      if (monton === 'mz' && juego.reparte) return cartas.map((_carta, i) => (tumbada ? { x: sitio.x, y: sitio.y - Math.floor(i / juego.reparte) * 6 } : { x: sitio.x - Math.floor(i / juego.reparte) * 6, y: sitio.y }));
      return cartas.map((_carta, i) => ({ x: sitio.x, y: sitio.y - Math.min(3, Math.floor(i / 8)) }));
    }

    function crearCarta(carta) {
      const nodo = el('button', { type: 'button', class: 'sl-carta', tabindex: -1, 'data-carta': Solitario.nombre(carta) }, el('img', { alt: '', draggable: 'false', decoding: 'sync' }));
      nodos.set(carta, nodo);
      mesa.append(nodo);
      return nodo;
    }

    function vestir(nodo, carta, tapada, aLaVista) {
      const fuente = tapada ? dorso() : caraDe(carta);
      const imagen = nodo.firstChild;
      if (imagen.getAttribute('src') !== fuente) {
        const daVuelta = imagen.hasAttribute('src') && nodo.classList.contains('sl-tapada') !== tapada;
        imagen.src = fuente;
        nodo.classList.toggle('sl-tapada', tapada);
        if (daVuelta) {
          nodo.classList.remove('sl-voltea');
          void nodo.offsetWidth;
          nodo.classList.add('sl-voltea');
        }
      }
      if (tapada && !aLaVista) {
        nodo.setAttribute('aria-hidden', 'true');
        nodo.removeAttribute('aria-label');
      } else {
        nodo.removeAttribute('aria-hidden');
        nodo.setAttribute('aria-label', tapada ? texto('sl.mz.cuantas', { n: juego.reparte ? estado().mazo.length / juego.reparte : estado().mazo.length }) : nombreDe(carta));
      }
    }

    function pintar({ reparto = false } = {}) {
      if (!medidas) return;
      turno += 1;
      const suyo = turno;
      const movidas = [];
      const actual = estado();
      for (const grupo of montonesDe(actual)) {
        const lugares = posiciones(grupo);
        const { monton, cartas, tapadas } = grupo;
        cartas.forEach((carta, i) => {
          const nodo = nodos.get(carta) ?? crearCarta(carta);
          const tapada = i < tapadas;
          const ultima = i === cartas.length - 1;
          vestir(nodo, carta, tapada, monton === 'mz' && ultima);
          nodo.style.setProperty('--x', `${lugares[i].x}px`);
          nodo.style.setProperty('--y', `${lugares[i].y}px`);
          const previo = donde.get(carta);
          const cambia = previo && previo.monton !== monton;
          donde.set(carta, { monton, i, n: cartas.length - i, tapada });
          nodo.style.zIndex = String(cambia ? 500 + i : i + 1);
          if (cambia) movidas.push([nodo, i + 1]);
          nodo.style.setProperty('--espera', reparto && monton !== 'mz' ? `${i * 38 + (indice(monton) || 0) * 12}ms` : '0s');
        });
      }
      if (movidas.length) setTimeout(() => suyo === turno && movidas.forEach(([nodo, z]) => (nodo.style.zIndex = String(z))), 280);
      juego.rotular?.({ actual, medidas, rotulo });
      const enFoco = document.activeElement;
      if (!mesa.contains(enFoco) || enFoco.getAttribute('aria-hidden')) for (const nodo of mesa.querySelectorAll('[tabindex="0"]')) nodo.tabIndex = -1;
      if (!mesa.querySelector('[tabindex="0"]')) (nodoDe('c0', 1) ?? huecos.get('c0')).tabIndex = 0;
      utiles();
    }

    const rotulos = new Map();
    function rotulo(id, contenido, sitio, clase = 'sl-rotulo') {
      if (!rotulos.has(id)) {
        rotulos.set(id, el('span', { class: clase, 'aria-hidden': 'true' }));
        mesa.append(rotulos.get(id));
      }
      const nodo = rotulos.get(id);
      nodo.hidden = contenido === null;
      if (contenido !== null) nodo.textContent = contenido;
      if (sitio) {
        nodo.style.setProperty('--x', `${sitio.x}px`);
        nodo.style.setProperty('--y', `${sitio.y}px`);
      }
    }

    function cartaDe(monton, n) {
      for (const [carta, sitio] of donde) if (sitio.monton === monton && sitio.n === n) return carta;
      return null;
    }

    const nodoDe = (monton, n) => nodos.get(cartaDe(monton, n)) ?? null;

    const lugarDe = (nodo) => {
      if (nodo.dataset.monton) return { monton: nodo.dataset.monton, n: 0 };
      for (const [carta, otro] of nodos) if (otro === nodo) return donde.get(carta);
      return null;
    };

    function utiles() {
      api.herramientas([
        { id: 'deshacer', icono: 'deshacer', etiqueta: texto('p.deshacer'), inactiva: ocupada || !partida.jugadas.length, alPulsar: deshacer },
        { id: 'pista', icono: 'idea', etiqueta: texto('p.pista'), cuenta: api.pistas || null, inactiva: ocupada, alPulsar: () => void pedirPista() },
      ]);
    }

    function quitarPista() {
      clearTimeout(relojPista);
      for (const nodo of mesa.querySelectorAll('.sl-pista,.sl-sube,.sl-destino')) nodo.classList.remove('sl-pista', 'sl-sube', 'sl-destino');
    }

    function apuntar(jugada, sola) {
      partida.estados.push(motor.mover(estado(), jugada));
      partida.jugadas.push({ jugada, sola });
      plan = plan[0] === jugada ? plan.slice(1) : [];
    }

    function sonidoDe(jugada, antes) {
      const { de, a } = partir(jugada);
      if (de === 'mz') return 'voltear';
      if (a === 'mz') return 'barajar';
      if ((estado().completas?.length ?? 0) > (antes.completas?.length ?? 0)) return 'listo';
      return a[0] === 'b' ? 'ficha' : 'carta';
    }

    function contarCompletas(antes) {
      const cuantas = estado().completas?.length ?? 0;
      if (cuantas > (antes.completas?.length ?? 0)) api.mensaje(texto('sl.completa', { n: cuantas, total: 8 }));
    }

    async function hacer(jugada) {
      if (ocupada || !motor.vale(estado(), jugada)) return false;
      quitarPista();
      soltarElegida();
      ocupada = true;
      const antes = estado();
      apuntar(jugada, false);
      api.sonar(sonidoDe(jugada, antes));
      pintar();
      contarCompletas(antes);
      contar(jugada, antes);
      if (api.ajuste('subir')) {
        for (let sube = motor.automatica(estado()); sube && viva; sube = motor.automatica(estado())) {
          await sinPrisa(150);
          if (!viva) return true;
          apuntar(sube, true);
          api.sonar('ficha');
          pintar();
        }
      }
      guardar();
      if (motor.resuelta(estado())) await rematar();
      if (!viva) return true;
      if (motor.ganada(estado())) {
        await celebrar();
        return true;
      }
      ocupada = false;
      utiles();
      if (!motor.jugadas(estado()).length) api.mensaje(texto('sl.sinjugadas'), { ms: 4200, tono: 'mal' });
      return true;
    }

    function resultado(final) {
      return { ganada: true, ...juego.final(final, { segundos: Math.max(1, Math.round(api.reloj.ms() / 1000)), jugadas: partida.jugadas.filter(({ sola }) => !sola).length }) };
    }

    function decidir() {
      let final = estado();
      while (!motor.ganada(final)) final = motor.mover(final, motor.rematar(final));
      api.decidir(resultado(final));
    }

    async function rematar() {
      api.reloj.parar();
      decidir();
      api.mensaje(texto('sl.remate'));
      await sinPrisa(420);
      while (viva && !motor.ganada(estado())) {
        const jugada = motor.rematar(estado());
        apuntar(jugada, true);
        pintar();
        if (jugada[2] === 'b') {
          api.sonar('ficha');
          await sinPrisa(70);
        }
      }
      if (viva) guardar();
    }

    function contar(jugada, antes) {
      const { de, a, n } = partir(jugada);
      if (de === 'mz' && a === 'ds') api.anunciar(texto('sl.a.robas', { carta: nombreDe(estado().descarte.at(-1)) }));
      else if (de === 'mz' || a === 'mz') api.anunciar(rotuloDe('mz'));
      else {
        const carta = motor.cogidas(antes, de, n)[0];
        const destapada = de[0] === 'c' && antes.tapadas && estado().tapadas[indice(de)] < antes.tapadas[indice(de)] ? estado().columnas[indice(de)].at(-1) : null;
        api.anunciar([texto('sl.a.mueves', { carta: nombreDe(carta), destino: rotuloDe(a) }), destapada === null ? '' : texto('sl.a.destapas', { carta: nombreDe(destapada) })].filter(Boolean).join('. '));
      }
    }

    function deshacer() {
      if (ocupada || !partida.jugadas.length) return;
      quitarPista();
      soltarElegida();
      let sola;
      do {
        ({ sola } = partida.jugadas.pop());
        partida.estados.pop();
      } while (sola && partida.jugadas.length);
      plan = [];
      api.sonar('carta');
      guardar();
      pintar();
      api.anunciar(texto('sl.a.deshecha'));
    }

    async function pedirPista() {
      if (ocupada) return;
      quitarPista();
      ocupada = true;
      utiles();
      const respuesta = plan.length ? { jugada: plan[0], plan } : await juego.pista(estado(), api);
      if (!viva || !respuesta) return;
      ocupada = false;
      if (!respuesta.jugada) {
        api.mensaje(texto(respuesta.motivo ?? 'sl.sinpista'), { ms: 4200, tono: 'mal' });
        utiles();
        return;
      }
      plan = respuesta.plan ?? [];
      api.pista();
      utiles();
      ensenar(respuesta.jugada);
    }

    function ensenar(jugada) {
      const { de, a, n } = partir(jugada);
      const origenes = de === 'mz' || (de === 'ds' && a === 'mz') ? [nodoDe('mz', 1) ?? huecos.get('mz')] : Array.from({ length: n }, (_nada, i) => nodoDe(de, i + 1));
      for (const nodo of origenes) nodo?.classList.add('sl-sube');
      origenes.at(-1)?.classList.add('sl-pista');
      if (de !== 'mz' && a !== 'mz') {
        (nodoDe(a, 1) ?? huecos.get(a)).classList.add('sl-pista');
        api.anunciar(texto('sl.a.pista', { carta: nombreDe(motor.cogidas(estado(), de, n)[0]), destino: rotuloDe(a) }));
      } else api.anunciar(texto(juego.reparte ? 'sl.a.reparte' : 'sl.a.roba'));
      relojPista = setTimeout(quitarPista, 2600);
    }

    async function celebrar() {
      api.reloj.parar();
      decidir();
      ocupada = true;
      await sinPrisa(300);
      if (viva && !menosMovimiento()) await cascada();
      if (viva) await api.terminar(resultado(estado()));
    }

    async function cascada() {
      const { width, height } = mesa.getBoundingClientRect();
      const densidad = Math.min(2, devicePixelRatio || 1);
      const lienzo = el('canvas', { class: 'sl-cascada', width: Math.round(width * densidad), height: Math.round(height * densidad), 'aria-hidden': 'true' });
      const pincel = lienzo.getContext('2d');
      pincel.scale(densidad, densidad);
      const azar = Azar.crear(partida.semilla);
      const { an, al } = medidas;
      const fila = montonesDe(estado()).filter(({ monton }) => monton[0] === 'b' || monton === 'cc');
      const saltan = [];
      for (let alto = 12; alto >= 0; alto -= 1) {
        for (const grupo of fila) {
          const lugares = posiciones(grupo);
          for (let i = 0; i < grupo.cartas.length; i += 1) if (i % 13 === alto && (grupo.monton !== 'cc' || i < 52)) saltan.push({ carta: grupo.cartas[i], ...lugares[i], vx: (azar.siguiente() - 0.5) * 9 || 2, vy: -azar.siguiente() * 7 });
        }
      }
      const imagenes = new Map(await Promise.all(saltan.map(async ({ carta }) => {
        const imagen = new Image();
        imagen.src = caraDe(carta);
        await imagen.decode().catch(() => {});
        return [carta, imagen];
      })));
      if (!viva) return;
      mesa.append(lienzo);
      await new Promise((listo) => {
        let cortada = false;
        const cortar = () => (cortada = true);
        lienzo.addEventListener('pointerdown', cortar);
        const inicio = performance.now();
        let previo = inicio;
        const cuadro = (ahora) => {
          const pasos = Math.min(4, Math.max(1, Math.round((ahora - previo) / 16.7)));
          previo = ahora;
          let quedan = false;
          saltan.forEach((una, orden) => {
            if (una.fuera || ahora - inicio < orden * 45) {
              quedan ||= !una.fuera;
              return;
            }
            if (!una.sale) nodos.get(una.carta).style.visibility = 'hidden';
            una.sale = true;
            for (let paso = 0; paso < pasos; paso += 1) {
              una.vy += 0.62;
              una.x += una.vx;
              una.y += una.vy;
              if (una.y > height - al) {
                una.y = height - al;
                una.vy *= -0.8;
              }
              pincel.drawImage(imagenes.get(una.carta), una.x, una.y, an, al);
            }
            una.fuera = una.x < -an || una.x > width;
            quedan ||= !una.fuera;
          });
          if (viva && quedan && !cortada && ahora - inicio < 4200) requestAnimationFrame(cuadro);
          else listo();
        };
        requestAnimationFrame(cuadro);
      });
    }

    function negar(nodo) {
      nodo.classList.remove('sl-niega');
      void nodo.offsetWidth;
      nodo.classList.add('sl-niega');
      api.sonar('error');
    }

    function tocar(nodo) {
      const lugar = lugarDe(nodo);
      if (!lugar || ocupada) return;
      const { monton, n } = lugar;
      if (monton === 'mz') {
        const robo = juego.robar(estado());
        if (robo) void hacer(robo);
        else {
          negar(nodo);
          if (juego.sinRobo) api.mensaje(texto(juego.sinRobo(estado())), { tono: 'mal' });
        }
        return;
      }
      if (!n || lugar.tapada) return;
      const jugada = motor.cogidas(estado(), monton, n).length ? motor.alTocar(estado(), monton, n) : null;
      if (jugada) void hacer(jugada);
      else negar(nodo);
    }

    function soltarElegida() {
      if (!elegida) return;
      elegida = null;
      for (const nodo of mesa.querySelectorAll('.sl-destino,.sl-sube')) nodo.classList.remove('sl-destino', 'sl-sube');
    }

    const cimaDe = (monton) => nodoDe(monton, 1) ?? huecos.get(monton);

    function enfocar(nodo) {
      for (const otro of mesa.querySelectorAll('[tabindex="0"]')) otro.tabIndex = -1;
      nodo.tabIndex = 0;
      nodo.focus({ preventScroll: true });
    }

    function coger(monton, n, nodo) {
      const cartas = motor.cogidas(estado(), monton, n);
      const destinos = cartas.length ? motor.destinos(estado(), monton, n) : [];
      if (!destinos.length) {
        negar(nodo);
        return;
      }
      elegida = { monton, n, destinos };
      for (let i = 1; i <= n; i += 1) nodoDe(monton, i)?.classList.add('sl-sube');
      for (const destino of destinos) cimaDe(destino).classList.add('sl-destino');
      api.sonar('coger');
      api.anunciar(texto('sl.a.coges', { carta: nombreDe(cartas[0]), destinos: destinos.map(rotuloDe).join(', ') }));
    }

    function alTeclear(evento) {
      const nodo = evento.target.closest('.sl-carta,.sl-hueco');
      const lugar = nodo && lugarDe(nodo);
      if (!lugar) return;
      const { monton, n } = lugar;
      const horizontal = { ArrowLeft: -1, ArrowRight: 1 }[evento.key];
      const vertical = { ArrowUp: 1, ArrowDown: -1 }[evento.key];
      if (evento.key === 'Escape' && elegida) {
        evento.stopPropagation();
        soltarElegida();
      } else if (horizontal || vertical) {
        const enColumna = monton[0] === 'c' && monton !== 'cc';
        const dentro = vertical && !elegida && enColumna ? cartaDe(monton, n + vertical) : null;
        if (dentro !== null && !donde.get(dentro).tapada) enfocar(nodos.get(dentro));
        else {
          const orden = elegida ? [...new Set([elegida.monton, ...elegida.destinos])] : [...huecos.keys()].filter((id) => id !== 'cc');
          const cajas = orden.map((id) => medidas.sitios[id]).map(({ x, y }) => ({ x, y }));
          const actual = orden.indexOf(monton);
          const destino = elegida ? (actual + (horizontal ?? -vertical) + orden.length) % orden.length : Nucleo.vecino(cajas[actual], cajas, evento.key);
          if (destino !== null && destino !== undefined) enfocar(cimaDe(orden[destino]));
        }
      } else if (evento.key === ' ') {
        if (elegida) {
          const { monton: de, n: cuantas, destinos } = elegida;
          if (destinos.includes(monton)) void hacer(juntar(de, monton, cuantas)).then(() => viva && !ocupada && enfocar(cimaDe(monton)));
          else soltarElegida();
        } else if (monton === 'mz' || !n) tocar(nodo);
        else coger(monton, n, nodo);
      } else if (evento.key === 'Enter') {
        if (elegida?.destinos.includes(monton)) void hacer(juntar(elegida.monton, monton, elegida.n)).then(() => viva && !ocupada && enfocar(cimaDe(monton)));
        else {
          soltarElegida();
          tocar(nodo);
          enfocar(cimaDe(monton));
        }
      } else if (evento.key === 'z' && (evento.ctrlKey || evento.metaKey)) deshacer();
      else return;
      evento.preventDefault();
    }

    function alBajar(evento) {
      if (evento.button || gesto || ocupada) return;
      const nodo = evento.target.closest('.sl-carta,.sl-hueco');
      const lugar = nodo && lugarDe(nodo);
      if (!lugar) return;
      quitarPista();
      soltarElegida();
      gesto = { id: evento.pointerId, nodo, lugar, x: evento.clientX, y: evento.clientY, dedo: evento.pointerType === 'touch', cartas: [] };
      if (lugar.monton !== 'mz' && lugar.n && !lugar.tapada && motor.cogidas(estado(), lugar.monton, lugar.n).length) gesto.cartas = Array.from({ length: lugar.n }, (_nada, i) => nodoDe(lugar.monton, lugar.n - i));
      mesa.setPointerCapture(evento.pointerId);
    }

    function alMover(evento) {
      if (!gesto || evento.pointerId !== gesto.id) return;
      const dx = evento.clientX - gesto.x;
      const dy = evento.clientY - gesto.y;
      if (!gesto.activo) {
        if (Math.hypot(dx, dy) < UMBRAL) return;
        gesto.activo = true;
        gesto.origen = gesto.cartas.map((nodo) => ({ x: parseFloat(nodo.style.getPropertyValue('--x')), y: parseFloat(nodo.style.getPropertyValue('--y')) }));
        gesto.destinos = gesto.cartas.length ? motor.destinos(estado(), gesto.lugar.monton, gesto.lugar.n) : [];
        gesto.cartas.forEach((nodo, i) => {
          nodo.classList.add('sl-viva');
          nodo.style.zIndex = String(1000 + i);
        });
        if (gesto.cartas.length) api.sonar('coger');
      }
      const sube = gesto.dedo ? medidas.al * 0.3 : 0;
      const paso = Math.max(medidas.an * 0.5, 14);
      gesto.cartas.forEach((nodo, i) => {
        nodo.style.setProperty('--x', `${gesto.origen[0].x + dx}px`);
        nodo.style.setProperty('--y', `${gesto.origen[0].y + dy - sube + i * paso}px`);
      });
      const cerca = gesto.cartas.length ? masCubierto({ x: gesto.origen[0].x + dx, y: gesto.origen[0].y + dy - sube }) : null;
      if (cerca === gesto.sobre) return;
      gesto.sobre = cerca;
      for (const nodo of mesa.querySelectorAll('.sl-destino')) nodo.classList.remove('sl-destino');
      if (cerca) cimaDe(cerca).classList.add('sl-destino');
    }

    function masCubierto({ x, y }) {
      const { an, al, sitios, suelo } = medidas;
      let mejor = null;
      let mayor = an * al * 0.12;
      for (const monton of gesto.destinos) {
        const sitio = sitios[monton];
        const bajo = monton[0] === 'c' ? suelo : sitio.y + al;
        const cubre = Math.max(0, Math.min(x + an, sitio.x + an) - Math.max(x, sitio.x)) * Math.max(0, Math.min(y + al, bajo) - Math.max(y, sitio.y));
        if (cubre > mayor) {
          mayor = cubre;
          mejor = monton;
        }
      }
      return mejor;
    }

    function alSubir(evento) {
      if (!gesto || evento.pointerId !== gesto.id) return;
      const { nodo, lugar, activo, cartas, sobre } = gesto;
      gesto = null;
      for (const otro of mesa.querySelectorAll('.sl-destino')) otro.classList.remove('sl-destino');
      for (const carta of cartas) carta.classList.remove('sl-viva');
      if (!activo) {
        if (evento.type === 'pointerup') tocar(nodo);
        return;
      }
      if (sobre && evento.type === 'pointerup') void hacer(juntar(lugar.monton, sobre, lugar.n));
      else {
        cartas.forEach((carta) => (carta.style.zIndex = '500'));
        pintar();
      }
    }

    const alPulsar = (evento) => {
      const nodo = evento.target.closest('.sl-carta,.sl-hueco');
      if (nodo && evento.detail === 0 && !evento.pointerType) tocar(nodo);
    };

    function medir() {
      const { clientWidth: ancho, clientHeight: alto } = mesa;
      if (!ancho || !alto) return;
      medidas = plano({ ancho, alto, columnas: estado().columnas.length, izquierda: juego.izquierda, derecha: juego.derecha });
      mesa.style.setProperty('--an', `${medidas.an}px`);
      mesa.style.setProperty('--al', `${medidas.al}px`);
      for (const [monton, sitio] of Object.entries(medidas.sitios)) {
        if (!huecos.has(monton)) {
          const dibujo = monton[0] === 'b' ? Baraja.simbolo(PALOS[indice(monton)], 24) : monton === 'mz' && !juego.reparte ? api.icono('repetir') : null;
          const hueco = el('button', { type: 'button', class: `sl-hueco${monton[0] === 'c' && monton !== 'cc' ? ' sl-columna' : ''}`, tabindex: -1, 'data-monton': monton, 'aria-label': texto('sl.vacio', { sitio: rotuloDe(monton) }) }, dibujo);
          huecos.set(monton, hueco);
          mesa.prepend(hueco);
        }
        const hueco = huecos.get(monton);
        hueco.style.setProperty('--x', `${sitio.x}px`);
        hueco.style.setProperty('--y', `${sitio.y}px`);
      }
    }

    function redimensionar() {
      if (gesto?.activo) return;
      medir();
      pintar();
    }

    const nueva = abrir();
    raiz.replaceChildren(mesa);
    mesa.addEventListener('pointerdown', alBajar);
    mesa.addEventListener('pointermove', alMover);
    mesa.addEventListener('pointerup', alSubir);
    mesa.addEventListener('pointercancel', alSubir);
    mesa.addEventListener('click', alPulsar);
    mesa.addEventListener('keydown', alTeclear);
    medir();
    if (nueva && !menosMovimiento()) {
      for (const { cartas } of montonesDe(estado())) for (const carta of cartas) {
        const nodo = crearCarta(carta);
        const { x, y } = medidas.sitios.mz ?? { x: mesa.clientWidth / 2 - medidas.an / 2, y: mesa.clientHeight };
        nodo.style.setProperty('--x', `${x}px`);
        nodo.style.setProperty('--y', `${y}px`);
      }
      void mesa.offsetWidth;
      api.sonar('barajar');
      pintar({ reparto: true });
    } else pintar();
    ocupada = false;
    utiles();
    if (motor.ganada(estado())) void celebrar();
    else if (motor.resuelta(estado())) {
      ocupada = true;
      void rematar().then(() => viva && celebrar());
    }

    return {
      redimensionar,
      alAjustar(id, valorNuevo) {
        if (id !== 'colores') return;
        Baraja.pintarDe(valorNuevo ? 4 : 2);
        pintar();
      },
      destruir() {
        viva = false;
        clearTimeout(relojPista);
      },
    };
  }

  const ajustes = () => [
    { id: 'subir', etiqueta: texto('sl.ajuste.subir'), ayuda: texto('sl.ajuste.subir.ayuda'), inicial: true },
    { id: 'colores', etiqueta: texto('sl.ajuste.colores'), ayuda: texto('sl.ajuste.colores.ayuda'), inicial: false },
  ];

  function deLista(id, api) {
    const lista = Repartos.lista(id);
    return lista[api.azar.entero(lista.length)];
  }

  const suelta = (api) => 1000000 + api.azar.entero(2000000000);

  const portadaDe = (cartas, fondo) =>
    `<rect width="320" height="240" fill="${fondo}"/><circle cx="160" cy="120" r="150" fill="#fff" opacity=".09"/><circle cx="160" cy="120" r="104" fill="#fff" opacity=".08"/>${cartas.map(({ carta, x, y, giro = 0, escala = 0.42 }) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${escala}) translate(-100 -154)"><rect x="6" y="12" width="200" height="308" rx="19" fill="#000" opacity=".22"/>${(carta === null ? Baraja.marcado('dorso', 'azul') : marcadoDe(carta)).replace('width="400" height="616"', 'width="200" height="308"')}</g>`).join('')}`;

  const figura = (cartas) => {
    const cuerpo = cartas.map(([carta, x, y]) => `<g transform="translate(${x} ${y}) scale(.24) translate(-100 -154)">${(carta === null ? Baraja.marcado('dorso', 'azul') : marcadoDe(carta)).replace(/width="400" height="616"/, 'width="200" height="308"')}</g>`).join('');
    return Nucleo.dibujo(`<svg viewBox="0 0 112 112" aria-hidden="true">${cuerpo}</svg>`);
  };

  return { montar, ajustes, figura, deLista, suelta, portadaDe, plano, escalones, marcadoDe, imagenDe: caraDe };
})();
