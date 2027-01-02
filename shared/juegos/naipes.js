const Naipes = (() => {
  const ANCHO = 200;
  const ALTO = 308;

  const grupo = (contenido, movimiento) => `<g transform="${movimiento}">${contenido}</g>`;
  const vuelta = (n, trazo) => Array.from({ length: n }, (_nada, i) => grupo(trazo(i), `rotate(${(360 / n) * i})`)).join('');

  function pinceles(tinta) {
    const forma = (d, relleno, grosor = 3, extra = '') => `<path d="${d}" fill="${relleno}" stroke="${tinta}" stroke-width="${grosor}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
    const linea = (d, color = tinta, grosor = 2.4) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const disco = (x, y, r, relleno, grosor = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${relleno}"${grosor ? ` stroke="${tinta}" stroke-width="${grosor}"` : ''}/>`;
    const rama = (d, color, ancho, borde = 3) => `${linea(d, tinta, ancho + borde * 2)}${linea(d, color, ancho)}`;
    return { grupo, vuelta, forma, linea, disco, rama };
  }

  function lienzo(contenido, fondo, borde) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ANCHO} ${ALTO}" width="${ANCHO * 2}" height="${ALTO * 2}"><rect x=".75" y=".75" width="198.5" height="306.5" rx="15" fill="${fondo}" stroke="${borde}" stroke-width="1.5"/>${contenido}</svg>`;
  }

  const limpiar = (marcado) => marcado.replace(/\s{2,}/g, ' ');

  function imagen(fuente) {
    return Nucleo.el('img', { src: fuente, alt: '', draggable: 'false', decoding: 'sync' });
  }

  const giroDe = (total, abierto = 1) => Math.min(4.6, 18 / total) * abierto;
  const vueloDe = (total, naipe, abierto) => Math.sin((giroDe(total, abierto) * (total - 1) * Math.PI) / 360) * naipe * 1.85;
  const huecoDe = (total, ancho, naipe, abierto) => ancho - naipe - 8 - vueloDe(total, naipe, abierto) * 2;
  const filasDe = (total, ancho, naipe) => (total > 1 && huecoDe(total, ancho, naipe) / (total - 1) < 17 ? 2 : 1);

  function abanico(total, ancho, naipe, { abierto = 1, minimo = 22, maximo = 0.86, alzada = -1 } = {}) {
    if (total <= 0) return [];
    const entero = huecoDe(total, ancho, naipe, abierto);
    const justo = total > 1 && entero / (total - 1) < naipe * 0.62;
    const aparte = alzada >= 0 && justo ? naipe * 0.17 : 0;
    const holgura = entero - aparte * 2;
    const paso = total > 1 ? Math.min(naipe * maximo, Math.max(minimo, holgura / (total - 1))) : 0;
    const apretado = total > 1 && paso * (total - 1) > holgura ? holgura / (total - 1) : paso;
    const angulo = giroDe(total, abierto);
    return Array.from({ length: total }, (_nada, i) => {
      const lugar = i - (total - 1) / 2;
      const giro = lugar * angulo;
      return { x: lugar * apretado + (i === alzada ? 0 : Math.sign(i - alzada) * aparte), y: Math.abs(lugar) ** 1.7 * angulo * 0.42, giro };
    });
  }

  function crear({ leer, id, molde = id, nombre, anverso, reverso, tintas }) {
    const guardadas = new Map();
    let tintaActual = tintas[0];

    function direccion(clave, dibujar) {
      if (!guardadas.has(clave)) guardadas.set(clave, `data:image/svg+xml,${encodeURIComponent(limpiar(dibujar()))}`);
      return guardadas.get(clave);
    }

    const fuente = (leida) => direccion(molde(leida), () => anverso(leida));

    function carta(que, { boton = false, clave = true, tapada = false } = {}) {
      const leida = tapada ? null : leer(que);
      if (!leida) return dorso();
      const nodo = Nucleo.el(boton ? 'button' : 'span', { class: 'naipe', ...(boton ? { type: 'button', 'aria-label': nombre(leida) } : { role: 'img', 'aria-label': nombre(leida) }) }, imagen(fuente(leida)));
      nodo.dataset.carta = id(leida);
      if (clave) nodo.dataset.fx = `carta-${id(leida)}`;
      return nodo;
    }

    function dorso({ clave } = {}) {
      const nodo = Nucleo.el('span', { class: 'naipe naipe-dorso', 'aria-hidden': 'true' }, imagen(direccion(`dorso-${tintaActual}`, () => reverso(tintaActual))));
      if (clave) nodo.dataset.fx = clave;
      return nodo;
    }

    async function descubrir(nodo, que) {
      const nueva = carta(que, { boton: nodo.tagName === 'BUTTON' });
      Sonido.tocar('voltear');
      await Efectos.voltear(nodo, () => {
        nodo.classList.remove('naipe-dorso');
        nodo.replaceChildren(...nueva.childNodes);
        nodo.removeAttribute('aria-hidden');
        nodo.setAttribute('aria-label', nueva.getAttribute('aria-label'));
        if (nodo.tagName !== 'BUTTON') nodo.setAttribute('role', 'img');
        nodo.dataset.carta = nueva.dataset.carta;
        nodo.dataset.fx = nueva.dataset.fx;
      });
    }

    async function tapar(nodo) {
      Sonido.tocar('voltear');
      await Efectos.voltear(nodo, () => {
        const vacia = dorso();
        nodo.classList.add('naipe-dorso');
        nodo.replaceChildren(...vacia.childNodes);
        nodo.setAttribute('aria-hidden', 'true');
        nodo.removeAttribute('aria-label');
        delete nodo.dataset.carta;
        delete nodo.dataset.fx;
      });
    }

    function mano(nodo, { alJugar, alCambiar, multiple = false, maximo = Infinity, destinos, nivel = 'grupo' } = {}) {
      nodo.classList.add('naipes-mano');
      nodo.setAttribute('role', nivel === 'grupo' ? 'group' : nivel);
      nodo.setAttribute('aria-label', Nucleo.texto('b.mano'));
      let elegidas = new Set();
      let legales = null;
      let activa = true;
      let cartas = [];
      let alzadaEn = 0;
      let roce = null;
      let callar = false;
      const pasos = Nucleo.flechas(nodo, '.naipe');
      const vale = (id) => activa && (!legales || legales.has(id));
      const avisar = () => {
        for (const naipe of nodo.children) {
          const sube = elegidas.has(naipe.dataset.carta);
          naipe.classList.toggle('naipe-alzado', sube);
          naipe.setAttribute('aria-pressed', String(sube));
        }
        alCambiar?.([...elegidas]);
      };
      const jugar = (id) => {
        elegidas.delete(id);
        return Promise.resolve(alJugar?.(id)).then((vale2) => {
          if (vale2 === false) Efectos.sacudir([...nodo.children].find((naipe) => naipe.dataset.carta === id));
          return vale2;
        });
      };
      nodo.addEventListener('click', (evento) => {
        const naipe = evento.target.closest('.naipe');
        if (!naipe) return;
        const id = naipe.dataset.carta;
        if (callar) return;
        if (!vale(id)) {
          Sonido.tocar('error');
          Efectos.sacudir(naipe, 4);
          return;
        }
        if (multiple) {
          if (elegidas.has(id)) elegidas.delete(id);
          else if (elegidas.size < maximo) elegidas.add(id);
          Sonido.tocar('coger');
          avisar();
          return;
        }
        if (evento.detail === 0 || (elegidas.has(id) && performance.now() - alzadaEn > 260)) {
          void jugar(id);
          return;
        }
        alzar(id);
      });
      const alzar = (id) => {
        if (elegidas.has(id)) return;
        elegidas = new Set([id]);
        alzadaEn = performance.now();
        Sonido.tocar('coger');
        avisar();
        colocar();
      };
      const alBajar = (evento) => {
        if (!multiple && activa && !evento.button) roce = { id: evento.pointerId, x: evento.clientX, y: evento.clientY, pasea: false };
      };
      const alPasear = (evento) => {
        if (!roce || evento.pointerId !== roce.id || nodo.querySelector('.fx-cogida')) return;
        const lado = Math.abs(evento.clientX - roce.x);
        if (evento.pointerType === 'mouse' || lado < (roce.pasea ? 3 : 10) || lado <= roce.y - evento.clientY) return;
        Object.assign(roce, { x: evento.clientX, y: evento.clientY, pasea: true });
        const debajo = document.elementFromPoint(evento.clientX, evento.clientY)?.closest('.naipe');
        if (debajo && nodo.contains(debajo) && vale(debajo.dataset.carta)) alzar(debajo.dataset.carta);
      };
      const alLevantar = (evento) => {
        if (!roce || evento.pointerId !== roce.id) return;
        callar = roce.pasea;
        roce = null;
        if (callar) setTimeout(() => (callar = false), 60);
      };
      nodo.addEventListener('pointerdown', alBajar);
      window.addEventListener('pointermove', alPasear);
      window.addEventListener('pointerup', alLevantar);
      window.addEventListener('pointercancel', alLevantar);
      const quitarArrastre = Nucleo.arrastrar(nodo, {
        selector: '.naipe',
        inicio: (dx, dy, evento, naipe) => {
          if (evento.pointerType === 'mouse') return Math.hypot(dx, dy) < 7 ? null : naipe;
          const sube = roce ? roce.y - evento.clientY : -dy;
          if (sube < 16 || sube < Math.abs(evento.clientX - (roce?.x ?? evento.clientX)) * 0.55) return null;
          return [...nodo.children].find((otro) => elegidas.has(otro.dataset.carta) && roce?.pasea) ?? naipe;
        },
        puede: (naipe) => Boolean(alJugar) && vale(naipe.dataset.carta),
        destinos: () => [destinos?.() ?? []].flat().filter(Boolean),
        alSoltar: (naipe) => jugar(naipe.dataset.carta),
      });
      function colocar() {
        const muestra = nodo.firstElementChild;
        if (!muestra) return;
        const total = nodo.childElementCount;
        const ancho = muestra.offsetWidth;
        const filas = filasDe(total, nodo.clientWidth, ancho);
        const porFila = Math.ceil(total / filas);
        nodo.style.setProperty('--filas', String(filas));
        const subida = multiple ? -1 : [...nodo.children].findIndex((naipe) => elegidas.has(naipe.dataset.carta));
        const sitios = Array.from({ length: filas }, (_nada, fila) => abanico(Math.min(porFila, total - fila * porFila), nodo.clientWidth, ancho, { abierto: filas > 1 ? 0.5 : 1, alzada: Math.floor(subida / porFila) === fila ? subida % porFila : -1 }).map((sitio) => ({ ...sitio, y: sitio.y + fila * ancho * 0.66 }))).flat();
        [...nodo.children].forEach((naipe, i) => {
          naipe.style.left = `calc(50% + ${sitios[i].x.toFixed(1)}px)`;
          naipe.style.top = `${sitios[i].y.toFixed(1)}px`;
          naipe.style.rotate = `${sitios[i].giro.toFixed(2)}deg`;
          naipe.style.zIndex = String(i + 1);
        });
      }
      function pintar(nuevas, { legales: permitidas = null, activa: puede = true } = {}) {
        cartas = nuevas.map(id);
        legales = permitidas ? new Set(permitidas.map(id)) : null;
        activa = puede;
        const viejas = new Map([...nodo.children].map((naipe) => [naipe.dataset.carta, naipe]));
        const orden = cartas.map((id) => viejas.get(id) ?? carta(id, { boton: true }));
        const enfocada = nodo.contains(document.activeElement);
        if (orden.length !== nodo.childElementCount || orden.some((naipe, i) => nodo.children[i] !== naipe)) nodo.replaceChildren(...orden);
        elegidas = new Set([...elegidas].filter((id) => cartas.includes(id)));
        for (const naipe of orden) {
          naipe.classList.toggle('naipe-vetado', puede && !vale(naipe.dataset.carta));
          naipe.classList.toggle('naipe-legal', puede && vale(naipe.dataset.carta));
          naipe.setAttribute('aria-disabled', String(!vale(naipe.dataset.carta)));
        }
        avisar();
        colocar();
        pasos.repasar();
        if (enfocada && !nodo.contains(document.activeElement)) nodo.querySelector('.naipe[tabindex="0"]')?.focus({ preventScroll: true });
      }
      const vigia = new ResizeObserver(colocar);
      vigia.observe(nodo);
      return {
        pintar,
        elegidas: () => [...elegidas],
        limpiar: () => {
          elegidas.clear();
          avisar();
          colocar();
        },
        quitar: () => {
          vigia.disconnect();
          window.removeEventListener('pointermove', alPasear);
          window.removeEventListener('pointerup', alLevantar);
          window.removeEventListener('pointercancel', alLevantar);
          pasos.quitar();
          quitarArrastre();
        },
      };
    }

    function mazo(nodo) {
      nodo.classList.add('naipes-mazo');
      const cuenta = Nucleo.el('span', { class: 'naipes-cuenta' });
      return {
        nodo,
        pintar(cuantas) {
          const capas = cuantas <= 0 ? 0 : Math.min(6, Math.ceil(cuantas / 6));
          while (nodo.querySelectorAll('.naipe').length > capas) nodo.querySelector('.naipe').remove();
          while (nodo.querySelectorAll('.naipe').length < capas) nodo.prepend(dorso());
          nodo.querySelectorAll('.naipe').forEach((naipe, i) => {
            naipe.style.left = `${i * -1.2}px`;
            naipe.style.top = `${i * -1.6}px`;
          });
          cuenta.textContent = String(cuantas);
          nodo.append(cuenta);
          nodo.setAttribute('role', 'img');
          nodo.setAttribute('aria-label', Nucleo.cuantos('b.mazo', cuantas));
          nodo.classList.toggle('naipes-vacio', cuantas <= 0);
        },
      };
    }

    return {
      carta,
      dorso,
      descubrir,
      tapar,
      mano,
      mazo,
      tintar: (tinta) => (tintaActual = tintas.includes(tinta) ? tinta : tintas[0]),
      redibujar: () => {
        for (const naipe of document.querySelectorAll('.naipe[data-carta] > img')) naipe.src = fuente(leer(naipe.parentElement.dataset.carta));
      },
    };
  }

  const CSS = `
.naipe{position:relative;display:inline-block;width:var(--naipe,72px);aspect-ratio:200/308;padding:0;min-height:0;border:0;border-radius:7.5%/4.9%;background:none;box-shadow:0 1px 1px rgb(20 10 0/.28),0 5px 10px -4px rgb(20 10 0/.45);transition:translate .22s cubic-bezier(.2,1.4,.4,1),filter .2s;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;flex:none}
.naipe img{display:block;width:100%;height:100%;pointer-events:none;border-radius:inherit}
.naipe.fx-alto,.naipe.fx-cogida{box-shadow:0 2px 2px rgb(20 10 0/.2),0 24px 30px -10px rgb(20 10 0/.6)}
button.naipe:hover{background:none}
button.naipe:active{transform:none}
button.naipe:focus-visible{outline:3px solid #fff;outline-offset:2px;box-shadow:0 0 0 6px var(--j-honda,#222)}
.naipes-mano{position:relative;width:100%;height:calc(var(--naipe,84px)*(1.72 + (var(--filas,1) - 1)*.66));touch-action:none}
.naipes-mano .naipe{position:absolute;margin-left:calc(var(--naipe,84px)/-2);cursor:pointer;transform-origin:50% 120%}
.naipes-mano .naipe-legal{margin-top:calc(var(--naipe,84px)*.1)}
.naipes-mano .naipe-vetado{filter:brightness(.68) saturate(.7);margin-top:calc(var(--naipe,84px)*.2)}
.naipes-mano .naipe:not(.naipe-legal):not(.naipe-vetado){margin-top:calc(var(--naipe,84px)*.16)}
.naipes-mano .naipe-alzado{translate:0 calc(var(--naipe,84px)*-.26);box-shadow:none}
.naipes-mano .naipe-alzado::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;box-shadow:0 0 0 3px #ffd668,0 18px 24px -8px rgb(20 10 0/.6);animation:naipe-aro .2s}
@keyframes naipe-aro{from{opacity:0}}
@media (hover:hover){.naipes-mano .naipe-legal:not(.naipe-alzado):hover{translate:0 calc(var(--naipe,84px)*-.12)}}
.naipes-mazo{position:relative;width:var(--naipe,72px);aspect-ratio:200/308}
.naipes-mazo .naipe{position:absolute}
.naipes-cuenta{position:absolute;right:-8px;bottom:-8px;min-width:26px;height:26px;padding:0 7px;border-radius:99px;display:grid;place-items:center;background:#241a2e;color:#fff;font:700 13px/1 var(--t-font);font-variant-numeric:tabular-nums;border:2px solid rgb(255 255 255/.85)}
.naipes-vacio{border:2px dashed rgb(255 255 255/.35);border-radius:8px}
.naipes-vacio .naipes-cuenta{display:none}
`;

  return { pinceles, lienzo, limpiar, crear, abanico, filasDe, css: CSS };
})();
