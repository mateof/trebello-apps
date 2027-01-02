const Ligar = (() => {
  const { el, texto } = Nucleo;
  const PASO_MINIMO = 15;
  const JUNTAS = 64;
  const SALTO = 0.6;
  const porPalo = Ronda.bySuit;
  const porNumero = (a, b) => Ronda.isJoker(a) - Ronda.isJoker(b) || Ronda.rankOf(a) - Ronda.rankOf(b) || porPalo(a, b);

  Nucleo.estilo('li-estilo', `
.li-hueco{position:relative;padding:8px;border-radius:15px;background:linear-gradient(160deg,rgb(0 0 0/.3),rgb(0 0 0/.14));box-shadow:inset 0 3px 9px rgb(0 0 0/.5),0 1px 0 rgb(255 255 255/.18);outline:1.5px solid color-mix(in oklab,var(--laton) 60%,transparent);outline-offset:3px}
.li .li-hueco{border:0;min-height:0;display:block;color:inherit;font:inherit}
.li .li-hueco:hover{background:linear-gradient(160deg,rgb(0 0 0/.3),rgb(0 0 0/.14))}
.li .li-hueco:disabled{opacity:1;cursor:default}
.li-hueco.li-listo{outline:3px solid var(--laton);box-shadow:inset 0 3px 9px rgb(0 0 0/.5),0 0 26px 5px rgb(255 208 110/.5)}
.li-hueco:focus-visible{outline:4px solid #fff}
.li-hueco.fx-encima{outline:3px dashed #fff}
.li-rotulo{position:absolute;left:50%;bottom:-11px;translate:-50% 0;white-space:nowrap;padding:.12rem .6rem;border-radius:99px;font:750 .74rem/1.3 var(--t-font);background:var(--noche);color:#fff3da;box-shadow:0 0 0 1.5px var(--laton);z-index:3}
.li-listo .li-rotulo{background:var(--laton);color:var(--noche)}
.li-monton{position:relative;width:var(--naipe);aspect-ratio:200/308}
.li-monton::before,.li-monton::after{content:"";position:absolute;inset:0;border-radius:7.5%/4.9%;background:#f1e9d8;box-shadow:0 1px 3px rgb(0 0 0/.4);rotate:-7deg;display:none}
.li-monton::after{rotate:5deg}
.li-monton[data-n="2"]::before,.li-monton[data-n="3"]::before,.li-monton[data-n="3"]::after{display:block}
.li-monton .naipe{position:absolute;inset:0;z-index:1;rotate:var(--giro,0deg)}
.li-mazo .naipes-mazo{--naipe:inherit}
.li .li-ordenar{flex:none;min-height:44px;min-width:44px;padding:0 13px;border-radius:13px;border:1.5px solid rgb(255 240 210/.45);background:rgb(12 10 26/.42);color:#fff3da;font:700 .84rem/1 var(--t-font);display:flex;align-items:center;justify-content:center;gap:6px}
.li .li-ordenar:hover{background:rgb(12 10 26/.62)}
.li-pista{margin:0;font:650 .9rem/1.25 var(--t-font);text-align:center;text-wrap:balance}
.li-mano{position:relative;height:calc(var(--naipe)*(1.54 + var(--filas,1)*${SALTO} - ${SALTO}) + 38px);touch-action:none}
.li .li-mano .naipe{position:absolute;top:calc(12px + var(--y,0px));left:0;translate:var(--lleva,var(--x)) var(--sube,0);cursor:grab;touch-action:none;transition:translate .2s cubic-bezier(.2,.9,.3,1),top .2s}
.li .li-mano .naipe.li-alzada{--sube:-13px;transition-timing-function:cubic-bezier(.2,1.4,.4,1);box-shadow:none}
.li-mano .li-alzada:not(.li-llevada)::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;box-shadow:0 0 0 3px #ffd668,0 16px 20px -8px rgb(10 6 26/.7);animation:naipe-aro .2s}
.li .li-mano .naipe.li-llevada{transition:none;z-index:90!important;scale:1.07;cursor:grabbing;box-shadow:0 0 0 3px #fff,0 26px 30px -10px rgb(10 6 26/.75)}
.li .li-mano .naipe.li-nueva{box-shadow:0 0 0 3px #7fe3c2,0 0 16px 3px rgb(127 227 194/.6)}
.li .li-mano .naipe.li-nueva.li-alzada{box-shadow:none}
.li-bandeja{position:absolute;top:calc(12px + var(--y,0px) + var(--naipe)*1.54 + 3px);height:20px;left:var(--x);width:var(--w);display:grid;place-items:center;transition:left .2s cubic-bezier(.2,.9,.3,1),width .2s;font:750 .7rem/1 var(--t-font);color:rgb(255 243 218/.85);pointer-events:none;overflow:hidden;white-space:nowrap}
.li-bandeja::before{content:"";position:absolute;inset:0 0 auto;height:8px;border:2px solid rgb(255 243 218/.45);border-top:0;border-radius:0 0 8px 8px}
.li-bandeja span{padding:5px 5px 0}
.li-bandeja.li-tapada{visibility:hidden}
.li-bandeja.li-juego{color:#2c1c05;border-radius:4px 4px 10px 10px;background:linear-gradient(180deg,#ffe7a0,#eeb23a);box-shadow:0 3px 6px rgb(0 0 0/.35)}
.li-bandeja.li-juego::before{display:none}
.li-bandeja.li-juego span{padding:0 4px;display:flex;align-items:center;gap:3px}
.li-fin{position:absolute;inset:0;z-index:95;display:grid;place-items:center;padding:8px;background:radial-gradient(closest-side,rgb(8 6 24/.8),transparent)}
.li-hoja{width:min(100%,560px);max-height:100%;display:flex;flex-direction:column;padding:10px 12px;color:#251f36;border-radius:18px;background:linear-gradient(180deg,#fffdf6,#f6efdf);box-shadow:0 22px 38px -10px rgb(0 0 0/.7),0 0 0 2px var(--laton),inset 0 0 0 4px rgb(255 255 255/.6)}
.li-hoja h3{margin:0 0 6px;font:800 1.1rem/1.15 var(--display);letter-spacing:-.02em;text-align:center;overflow-wrap:anywhere}
.li-filas{list-style:none;margin:0;padding:0;display:grid;min-height:0}
.li-fila{display:grid;grid-template-columns:72px minmax(0,1fr) auto;align-items:center;gap:7px;padding:5px 0;border-top:1.5px solid rgb(37 31 54/.14);min-width:0;--naipe:clamp(22px,min(7.4cqw,6.4cqh),42px)}
.li-hoja[data-n="2"] .li-fila{padding:9px 0;--naipe:clamp(26px,min(8.6cqw,10cqh),52px)}
.li-fila:first-child{border:0}
.li-quien{min-width:0;line-height:1.2}
.li-quien strong{display:block;font-size:.8rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.li-quien small{font-size:.7rem;color:#5a5170;font-weight:650;white-space:nowrap}
.li-cartas{display:flex;flex-wrap:wrap;align-items:center;gap:3px 7px;min-width:0}
.li-tira{display:flex}
.li-tira .naipe+.naipe{margin-left:calc(var(--naipe)*var(--monta,-.46))}
.li-tira .naipe{box-shadow:-1px 1px 3px rgb(10 6 26/.4)}
.li-tira.li-suelta .naipe{filter:grayscale(.7) brightness(.9)}
.li-tira .naipe.li-puesta{translate:0 -4px;box-shadow:0 0 0 2px var(--a),0 3px 5px rgb(0 0 0/.35)}
.li-suma{min-width:36px;text-align:end;font:800 1.14rem/1 var(--display);font-variant-numeric:tabular-nums;color:#a3261d}
.li-suma.li-bien{color:#1b7549}
.li-hoja .mz-boton{align-self:center;min-width:62%;margin-top:7px;min-height:45px}
.li-sigue{margin:8px 0 2px;text-align:center;font-size:.82rem}
.li-repaso{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:center;gap:12px 14px;--naipe:46px}
.li-cuentas{margin:0;text-align:center;font-weight:700;font-size:1.02rem;text-wrap:balance}
.li-repaso figure{margin:0;display:grid;gap:5px;justify-items:center;font-size:.8rem;font-weight:700}
@container (max-height:380px) and (orientation:landscape){.li-hoja{padding:6px 12px}.li-fila,.li-hoja[data-n="2"] .li-fila{padding:3px 0;--naipe:24px;grid-template-columns:96px minmax(0,1fr) auto}.li-hoja[data-n="2"] .li-fila{--naipe:30px}.li-hoja .mz-boton{margin-top:4px}}
@container (min-width:600px){.li-fila{grid-template-columns:120px minmax(0,1fr) auto}}
`);

  function tira(cartas, clase = '', marcar = () => {}) {
    return el('span', { class: `li-tira ${clase}` }, cartas.map((carta) => {
      const naipe = Baraja.carta(carta, { clave: false });
      marcar(naipe, carta);
      return naipe;
    }));
  }

  function parejas(sueltas) {
    const quedan = sueltas.slice().sort(porPalo);
    const juntas = [];
    const solas = [];
    while (quedan.length) {
      const carta = quedan.shift();
      const cerca = (otra) => !Ronda.isJoker(otra) && !Ronda.isJoker(carta) && (Ronda.rankOf(otra) === Ronda.rankOf(carta) || (otra[0] === carta[0] && Math.abs(Ronda.rankOf(otra) - Ronda.rankOf(carta)) < 3));
      const amiga = quedan.findIndex(cerca);
      if (amiga >= 0) juntas.push([carta, ...quedan.splice(amiga, 1)]);
      else solas.push(carta);
    }
    return [...juntas, ...(solas.length ? [solas.sort(porNumero)] : [])];
  }

  function montones(api, { alRobar }) {
    const pila = Baraja.mazo(el('div', {}));
    const mazo = el('button', { type: 'button', class: 'li-hueco li-mazo', data: { li: 'mazo' }, onclick: () => alRobar('stock') }, pila.nodo, el('span', { class: 'li-rotulo' }, T['ligar.mazo']));
    const monton = el('div', { class: 'li-monton' });
    const descarte = el('button', { type: 'button', class: 'li-hueco li-descarte', data: { li: 'descarte' }, onclick: () => alRobar('discard') }, monton, el('span', { class: 'li-rotulo' }, T['ligar.descarte']));
    let cima = null;

    function ponerCima(carta, cuantas) {
      cima = carta;
      monton.dataset.n = String(Math.min(3, cuantas));
      const actual = monton.querySelector('.naipe');
      if (actual?.dataset.carta === carta) return;
      actual?.remove();
      if (!carta) return;
      const naipe = Baraja.carta(carta);
      naipe.style.setProperty('--giro', `${((Ronda.rankOf(carta) * 5) % 7) - 3}deg`);
      monton.append(naipe);
    }

    function activar(puedeMazo, puedeDescarte, cuantas) {
      mazo.disabled = !puedeMazo;
      descarte.disabled = !puedeDescarte;
      mazo.classList.toggle('li-listo', puedeMazo);
      descarte.classList.toggle('li-listo', puedeDescarte);
      mazo.setAttribute('aria-label', texto('ligar.voz.mazo', { n: cuantas }));
      descarte.setAttribute('aria-label', cima ? texto('ligar.voz.descarte', { carta: Baraja.nombre(cima) }) : T['ligar.descarte']);
    }

    return { pila, mazo, monton, descarte, ponerCima, activar, cima: () => cima };
  }

  function mano(api, nodo, { agrupar, rotular, destinos = () => [], alJugar, alElegir = () => {}, contar = () => '' }) {
    const { fx } = api;
    nodo.classList.add('li-mano');
    nodo.setAttribute('role', 'group');
    nodo.setAttribute('aria-label', T['ligar.mano']);
    let cartas = [];
    let grupos = [];
    let modo = 'juegos';
    let alzada = null;
    let alzadaEn = 0;
    let nueva = null;
    let gesto = null;
    let callar = false;
    const naipeDe = (carta) => [...nodo.querySelectorAll('.naipe')].find((naipe) => naipe.dataset.carta === carta);

    function filasDe(orden) {
      const total = orden.flat().length;
      const naipe = nodo.querySelector('.naipe')?.offsetWidth || 60;
      if (total < 2 || (nodo.clientWidth - naipe - JUNTAS) / (total - 1) >= PASO_MINIMO) return [orden.map((grupo, g) => ({ g, grupo }))];
      const filas = [[], []];
      let puestas = 0;
      orden.forEach((grupo, g) => {
        const caben = Math.max(0, Math.ceil(total / 2) - puestas);
        if (caben) filas[0].push({ g, grupo: grupo.slice(0, caben) });
        if (grupo.length > caben) filas[1].push({ g, grupo: grupo.slice(caben) });
        puestas += grupo.length;
      });
      return filas;
    }

    function posiciones(orden, extra = 0) {
      const ancho = nodo.clientWidth;
      const naipe = nodo.querySelector('.naipe')?.offsetWidth || 60;
      const sitios = [];
      const filas = filasDe(orden);
      let menor = naipe;
      filas.forEach((fila, f) => {
        const total = fila.reduce((suma, { grupo }) => suma + grupo.length, 0);
        const juntas = fila.length > 1 ? Math.min(16 + extra, JUNTAS / (fila.length - 1)) : 0;
        const paso = total > 1 ? Math.min(naipe * 0.74, (ancho - naipe - juntas * (fila.length - 1)) / (total - 1)) : 0;
        menor = Math.min(menor, paso || menor);
        let x = (ancho - (paso * Math.max(0, total - 1) + juntas * (fila.length - 1) + naipe)) / 2;
        fila.forEach(({ g, grupo }, i) => {
          if (i) x += juntas;
          for (const carta of grupo) {
            sitios.push({ carta, grupo: g, fila: f, x, y: f * naipe * SALTO });
            x += paso;
          }
        });
      });
      return { sitios, paso: menor, naipe, filas: filas.length };
    }

    function colocar() {
      const bandejas = [...nodo.querySelectorAll('.li-bandeja')];
      if (!nodo.querySelector('.naipe')) {
        bandejas.forEach((bandeja) => bandeja.remove());
        return;
      }
      const { sitios, paso, naipe, filas } = posiciones(grupos);
      const borde = nodo.getBoundingClientRect().left;
      nodo.style.setProperty('--filas', String(filas));
      sitios.forEach(({ carta, x, y }, i) => {
        const suyo = naipeDe(carta);
        if (!suyo) return;
        if (!suyo.style.getPropertyValue('--x')) nodo.insertBefore(suyo, suyo.nextSibling);
        suyo.style.setProperty('--x', `${(Math.round((borde + x) * devicePixelRatio) / devicePixelRatio - borde).toFixed(3)}px`);
        suyo.style.setProperty('--y', `${y.toFixed(1)}px`);
        suyo.style.zIndex = String(i + 1);
      });
      while (bandejas.length > grupos.length) bandejas.pop().remove();
      grupos.forEach((grupo, g) => {
        const suyas = sitios.filter((sitio) => sitio.grupo === g);
        const fila = suyas.at(-1).fila;
        const visibles = suyas.filter((sitio) => sitio.fila === fila);
        const ultima = sitios.filter((sitio) => sitio.fila === fila).at(-1).carta === visibles.at(-1).carta;
        let bandeja = bandejas[g];
        if (!bandeja) {
          bandeja = el('div', { 'aria-hidden': 'true' });
          nodo.append(bandeja);
        }
        const nombre = rotular(grupo);
        bandeja.style.setProperty('--x', `${visibles[0].x.toFixed(1)}px`);
        bandeja.style.setProperty('--y', `${visibles[0].y.toFixed(1)}px`);
        bandeja.style.setProperty('--w', `${(visibles.at(-1).x - visibles[0].x + (ultima ? naipe : Math.min(naipe, paso + 10))).toFixed(1)}px`);
        bandeja.className = `li-bandeja ${nombre ? 'li-juego' : ''} ${fila < filas - 1 ? 'li-tapada' : ''}`;
        bandeja.replaceChildren(el('span', {}, nombre ? [Nucleo.icono('visto', { tam: 12, grosor: 3.4 }), nombre] : contar(grupo)));
      });
    }

    function ordenadas() {
      if (modo === 'palo') return Object.values(Object.groupBy(cartas.slice().sort(porPalo), (carta) => carta[0]));
      if (modo === 'numero') return Object.values(Object.groupBy(cartas.slice().sort(porNumero), (carta) => (Ronda.isJoker(carta) ? 99 : Ronda.rankOf(carta)))).reduce((lista, grupo) => {
        const previo = lista.at(-1);
        if (grupo.length === 1 && previo?.sola) previo.cartas.push(...grupo);
        else lista.push({ cartas: grupo, sola: grupo.length === 1 });
        return lista;
      }, []).map((grupo) => grupo.cartas);
      return agrupar(cartas);
    }

    function componer() {
      if (modo !== 'propio' && !gesto) grupos = ordenadas().filter((grupo) => grupo.length);
      const faltan = cartas.filter((carta) => !grupos.flat().includes(carta));
      grupos = grupos.map((grupo) => grupo.filter((carta) => cartas.includes(carta))).filter((grupo) => grupo.length);
      if (faltan.length) grupos.push(faltan.slice().sort(porPalo));
      const orden = grupos.flat();
      const viejas = new Map([...nodo.querySelectorAll('.naipe')].map((naipe) => [naipe.dataset.carta, naipe]));
      const actuales = [...viejas.keys()];
      const foco = nodo.contains(document.activeElement) ? document.activeElement.dataset.carta : null;
      if (gesto?.activo && !orden.includes(gesto.carta)) gesto = null;
      if (!gesto?.activo && (actuales.length !== orden.length || actuales.some((carta, i) => carta !== orden[i]))) {
        const naipes = orden.map((carta) => viejas.get(carta) ?? Baraja.carta(carta, { boton: true }));
        viejas.forEach((naipe, carta) => orden.includes(carta) || naipe.remove());
        naipes.forEach((naipe, i) => nodo.insertBefore(naipe, nodo.children[i] ?? null));
      }
      if (alzada && !cartas.includes(alzada)) alzada = null;
      marcar();
      colocar();
      pasos.repasar();
      if (foco && document.activeElement?.dataset?.carta !== foco) naipeDe(foco)?.focus({ preventScroll: true });
    }

    function marcar() {
      for (const naipe of nodo.querySelectorAll('.naipe')) {
        const { carta } = naipe.dataset;
        const juego = rotular(grupos.find((grupo) => grupo.includes(carta)) ?? []);
        naipe.classList.toggle('li-alzada', carta === alzada);
        naipe.classList.toggle('li-nueva', carta === nueva);
        naipe.setAttribute('aria-pressed', String(carta === alzada));
        naipe.setAttribute('aria-label', juego ? texto('ligar.voz.ligada', { carta: Baraja.nombre(carta), juego }) : Baraja.nombre(carta));
      }
    }

    function alzar(carta) {
      alzada = carta;
      alzadaEn = performance.now();
      if (carta) api.sonar('coger');
      marcar();
      alElegir(carta);
    }

    nodo.addEventListener('click', (evento) => {
      const naipe = evento.target.closest('.naipe');
      if (callar || !naipe) return;
      const { carta } = naipe.dataset;
      if (carta !== alzada) alzar(carta);
      else if (evento.detail === 0 || performance.now() - alzadaEn > 260) if (alJugar(carta) === false) alzar(null);
    });

    const sinCarta = (carta) => grupos.map((grupo) => grupo.filter((otra) => otra !== carta)).filter((grupo) => grupo.length);

    function hueco(x, y, carta) {
      const otras = sinCarta(carta);
      const { sitios, paso, naipe } = posiciones(otras, 24);
      const lista = [];
      sitios.forEach((sitio, n) => {
        const previa = sitios[n - 1];
        const i = otras[sitio.grupo].indexOf(sitio.carta);
        const junta = previa && previa.fila === sitio.fila;
        if (i === 0) lista.push({ x: junta ? (previa.x + sitio.x) / 2 : sitio.x - paso, y: sitio.y, g: sitio.grupo, aparte: true });
        lista.push({ x: i === 0 || !junta ? sitio.x - paso * 0.3 : (previa.x + sitio.x) / 2, y: sitio.y, g: sitio.grupo, i });
        if (i === otras[sitio.grupo].length - 1) lista.push({ x: sitio.x + paso * 0.45, y: sitio.y, g: sitio.grupo, i: i + 1 });
      });
      if (sitios.length) lista.push({ x: sitios.at(-1).x + paso * 1.25, y: sitios.at(-1).y, g: otras.length, aparte: true });
      const lejos = (uno) => Math.abs(uno.x - x) + (Math.abs(uno.y - y) > naipe * SALTO * 0.5 ? 400 : 0);
      if (!lista.length) return [[carta]];
      const { g, i, aparte } = lista.reduce((mejor, uno) => (lejos(uno) < lejos(mejor) ? uno : mejor));
      const salida = otras.map((grupo) => grupo.slice());
      if (aparte) salida.splice(g, 0, [carta]);
      else salida[g].splice(i, 0, carta);
      return salida;
    }

    const debajo = (evento, carta) => destinos(carta).find(({ nodo: sitio, margen = 10 }) => {
      const caja = sitio.getBoundingClientRect();
      return evento.clientX > caja.left - margen && evento.clientX < caja.right + margen && evento.clientY > caja.top - margen && evento.clientY < caja.bottom + margen;
    });
    const resaltar = (destino) => {
      document.querySelectorAll('.li .fx-encima').forEach((viejo) => viejo.classList.toggle('fx-encima', viejo === destino?.nodo));
      destino?.nodo.classList.add('fx-encima');
    };

    const alBajar = (evento) => {
      const naipe = evento.target.closest('.naipe');
      if (!naipe || evento.button || gesto) return;
      gesto = { id: evento.pointerId, carta: naipe.dataset.carta, naipe, x: evento.clientX, y: evento.clientY, izquierda: parseFloat(naipe.style.getPropertyValue('--x')), arriba: naipe.offsetTop, activo: false };
    };
    const alMover = (evento) => {
      if (!gesto || evento.pointerId !== gesto.id) return;
      const dx = evento.clientX - gesto.x;
      const dy = evento.clientY - gesto.y;
      if (!gesto.activo) {
        if (Math.hypot(dx, dy) < 8) return;
        Object.assign(gesto, { activo: true, antes: grupos });
        gesto.naipe.classList.add('li-llevada');
        alzar(gesto.carta);
      }
      gesto.naipe.style.setProperty('--lleva', `${gesto.izquierda + dx}px`);
      gesto.naipe.style.top = `${gesto.arriba + dy}px`;
      const destino = debajo(evento, gesto.carta);
      resaltar(destino);
      if (destino || evento.clientY < nodo.getBoundingClientRect().top - 40) return;
      const propuesta = hueco(gesto.izquierda + dx, gesto.arriba + dy - 12, gesto.carta);
      if (JSON.stringify(propuesta) === JSON.stringify(grupos)) return;
      grupos = propuesta;
      gesto.movida = true;
      colocar();
    };
    const alSubir = (evento) => {
      if (!gesto || evento.pointerId !== gesto.id) return;
      const { naipe, activo, carta, movida, antes } = gesto;
      const destino = activo && evento.type === 'pointerup' ? debajo(evento, carta) : null;
      if (activo && (evento.type === 'pointercancel' || (destino && movida))) grupos = antes;
      else if (movida) modo = 'propio';
      gesto = null;
      resaltar(null);
      if (!activo) return;
      callar = true;
      setTimeout(() => (callar = false), 60);
      const volver = () => fx.flip(nodo, () => {
        naipe.style.removeProperty('--lleva');
        naipe.style.top = '';
        naipe.classList.remove('li-llevada');
        componer();
      }, { muelle: 'vivo' });
      if (destino) {
        void Promise.resolve(destino.alSoltar(carta)).then((vale) => vale || volver());
        return;
      }
      alzar(null);
      void volver();
    };
    const alTeclear = (evento) => {
      if (!evento.shiftKey || !['ArrowLeft', 'ArrowRight'].includes(evento.key)) return;
      const carta = evento.target.closest('.naipe')?.dataset.carta;
      if (!carta) return;
      evento.preventDefault();
      evento.stopPropagation();
      const g = grupos.findIndex((grupo) => grupo.includes(carta));
      const i = grupos[g].indexOf(carta);
      const paso = evento.key === 'ArrowRight' ? 1 : -1;
      const orden = grupos.map((grupo) => grupo.slice());
      orden[g].splice(i, 1);
      if (i + paso >= 0 && i + paso <= orden[g].length) orden[g].splice(i + paso, 0, carta);
      else if (orden[g].length) orden.splice(paso > 0 ? g + 1 : g, 0, [carta]);
      else if (orden[g + paso]) orden[g + paso].splice(paso > 0 ? 0 : orden[g + paso].length, 0, carta);
      else return;
      grupos = orden.filter((grupo) => grupo.length);
      modo = 'propio';
      void fx.flip(nodo, componer);
      alElegir(alzada);
      api.anunciar(texto('ligar.voz.lugar', { carta: Baraja.nombre(carta), i: grupos.flat().indexOf(carta) + 1, n: cartas.length }));
    };
    nodo.addEventListener('pointerdown', alBajar);
    nodo.addEventListener('keydown', alTeclear, true);
    window.addEventListener('pointermove', alMover);
    window.addEventListener('pointerup', alSubir);
    window.addEventListener('pointercancel', alSubir);
    const pasos = api.flechas(nodo, '.naipe');

    return {
      naipeDe,
      colocar,
      alzada: () => alzada,
      alzar,
      grupos: () => grupos.map((grupo) => grupo.slice()),
      modo: () => modo,
      ordenar(nuevo) {
        modo = nuevo;
        api.sonar('barajar');
        return fx.flip(nodo, componer);
      },
      pintar(nuevas, { reciente = null } = {}) {
        cartas = nuevas.slice();
        nueva = reciente;
        componer();
      },
      nueva() {
        cartas = [];
        grupos = [];
        modo = 'juegos';
        nodo.querySelectorAll('.naipe').forEach((naipe) => naipe.remove());
        colocar();
      },
      quitar() {
        window.removeEventListener('pointermove', alMover);
        window.removeEventListener('pointerup', alSubir);
        window.removeEventListener('pointercancel', alSubir);
        pasos.quitar();
      },
    };
  }

  function movimientos(api, raiz, { pilas, mazo, abajo, vista, marcarCima = (carta, n) => pilas.ponerCima(carta, n) }) {
    const { fx } = api;
    const { pila, monton } = pilas;
    let recibidas = [];
    const dejar = (naipe) => (monton.contains(naipe) ? naipe : null);

    async function repartir(cartas, primera) {
      api.sonar('barajar');
      abajo.nueva();
      const rivales = vista().order.filter((i) => i !== api.yo);
      const vuelos = rivales.flatMap((i, orden) => [0, 1, 2].map((n) => fx.volar(Baraja.dorso(), pila.nodo, api.avatar(i), { retraso: (n * rivales.length + orden) * 40, apagar: true, arco: 0.12 })));
      pilas.ponerCima(null, 0);
      recibidas = cartas.slice();
      await Promise.all([fx.flip(raiz, () => abajo.pintar(recibidas), { entra: pila.nodo, escalonado: 45, arco: 0.16 }), ...vuelos]);
      if (!primera) return;
      api.sonar('voltear');
      await fx.flip(monton, () => marcarCima(primera, 1), { entra: pila.nodo });
    }

    async function robar(evento, eventos) {
      const abierta = evento.from === 'discard';
      api.sonar(abierta ? 'coger' : 'voltear');
      if (evento.seat === api.yo) {
        const propia = eventos.slice(eventos.indexOf(evento)).find((otro) => otro.type === 'hand' && otro.seat === api.yo)?.cards[0];
        if (propia && !recibidas.includes(propia)) recibidas.push(propia);
        await fx.flip(raiz, () => {
          if (abierta) monton.querySelector('.naipe')?.remove();
          else pila.pintar(vista().stock);
          abajo.pintar(recibidas, { reciente: propia });
        }, { entra: pila.nodo, arco: 0.2, muelle: 'vivo' });
      } else if (abierta) {
        await fx.flip(monton, () => pilas.ponerCima(null, 0), { sale: api.avatar(evento.seat), arco: 0.14 });
      } else await fx.volar(Baraja.dorso(), pila.nodo, api.avatar(evento.seat), { apagar: true, muelle: 'vivo' });
      if (abierta) pilas.ponerCima(vista().top, vista().discards);
    }

    const soltar = (cartas) => {
      recibidas = recibidas.filter((carta) => !cartas.includes(carta));
      cartas.forEach((carta) => abajo.naipeDe(carta)?.remove());
    };

    async function tirar(evento) {
      api.sonar('carta');
      await fx.flip(raiz, () => {
        soltar([evento.card]);
        marcarCima(evento.card, vista().discards);
        if (evento.seat === api.yo) abajo.pintar(recibidas);
      }, { entra: api.avatar(evento.seat), sale: dejar, arco: 0.16, muelle: 'vivo' });
      if (evento.seat !== api.yo) api.anunciar(texto('ligar.voz.tira', { quien: api.nombre(evento.seat), carta: Baraja.nombre(evento.card) }));
    }

    function rehacer(evento) {
      api.sonar('barajar');
      void fx.sacudir(mazo, 8);
      pila.pintar(evento.count);
      api.anunciar(T['ligar.rebarajado']);
    }

    return { repartir, robar, tirar, rehacer, soltar, dejar, tengo: (cartas) => (recibidas = cartas.slice()), recibidas: () => recibidas.slice() };
  }

  async function repaso(api, { titulo, figuras, cuentas, aceptar, seguir = T['ligar.no'] }) {
    const contenido = el('div', { class: 'mz-pila' },
      el('div', { class: 'li-repaso' }, figuras.filter(({ cartas }) => cartas.length).map(({ cartas, pie: rotulo, suelta }) => el('figure', {}, tira(cartas, suelta ? 'li-suelta' : ''), el('figcaption', {}, rotulo)))),
      cuentas ? el('p', { class: 'li-cuentas' }, cuentas) : null);
    return api.hoja({ titulo, clase: 'mz-hoja-corta', contenido, acciones: [{ etiqueta: seguir, valor: false, foco: true }, { etiqueta: aceptar, valor: true, primaria: true }] }).respuesta;
  }

  const portada = {
    naipe(que, x, y, ancho, giro = 0) {
      const alto = ancho * 1.54;
      const dentro = Baraja.marcado(que).replace(/width="400" height="616"/, `width="${ancho}" height="${alto}"`);
      return `<g transform="translate(${x} ${y}) rotate(${giro})"><rect x="${-ancho / 2 + 3}" y="${-alto / 2 + 7}" width="${ancho}" height="${alto}" rx="${ancho * 0.075}" fill="#000" opacity=".28"/><g transform="translate(${-ancho / 2} ${-alto / 2})">${dentro}</g></g>`;
    },
    rayos: (x, y, color, n = 16) => Array.from({ length: n }, (_nada, i) => `<path d="M0 0L-42 -420H42Z" fill="${color}" transform="translate(${x} ${y}) rotate(${(360 / n) * i})"/>`).join(''),
  };

  const puedeSeguir = (api) => Boolean(api.foto.view?.legal.some(({ type }) => type === 'continue'));

  function pie(api, vista) {
    if (vista.phase !== 'between') return null;
    if (api.yo !== null && puedeSeguir(api)) {
      const boton = el('button', { type: 'button', class: 'mz-boton mz-oro', data: { li: 'seguir' }, onclick: async () => {
        if (!puedeSeguir(api)) return;
        boton.disabled = true;
        if (!(await api.actuar({ type: 'continue' }))) boton.disabled = false;
      } }, T['ligar.seguir']);
      return boton;
    }
    const faltan = vista.players.filter(({ seat, left, out }) => !left && !out && !vista.ready.includes(seat) && !api.foto.seats[seat]?.bot).map(({ seat }) => api.nombre(seat));
    const mensaje = !faltan.length ? T['ligar.sigue'] : faltan.length > 3 ? texto('ligar.esperan', { n: faltan.length }) : texto('ligar.esperando', { quienes: new Intl.ListFormat(document.documentElement.lang || 'es').format(faltan) });
    return el('p', { class: 'li-sigue', role: 'status', tabindex: '-1', data: { li: 'esperando' } }, mensaje);
  }

  function repasarPie(raiz, api, vista) {
    const viejo = raiz.querySelector('[data-li=seguir],[data-li=esperando]');
    const nuevo = pie(api, vista);
    if (!viejo || !nuevo || (viejo.tagName === nuevo.tagName && viejo.textContent === nuevo.textContent)) return;
    const enfocado = viejo === document.activeElement || document.activeElement === document.body;
    viejo.replaceWith(nuevo);
    if (enfocado && nuevo.tagName === 'P') nuevo.focus({ preventScroll: true });
  }

  function hoja(raiz, api, vista, { titulo, detalle, filas, animada }) {
    raiz.querySelector('.li-fin')?.remove();
    const lista = filas.map(({ seat, nota, cartas, suma, bien }) => el('li', { class: 'li-fila' },
      el('div', { class: 'li-quien' }, el('strong', { style: { color: `color-mix(in oklab, ${api.color(seat)} 66%, #14101f)` } }, seat === api.yo ? T['ligar.tu'] : api.nombre(seat)), el('small', {}, nota)),
      el('div', { class: 'li-cartas' }, cartas),
      el('b', { class: `li-suma ${bien ? 'li-bien' : ''}` }, suma)));
    const caja = el('div', { class: 'li-hoja', role: 'region', 'aria-label': titulo, data: { n: filas.length } }, el('h3', {}, titulo), detalle, el('ol', { class: 'li-filas' }, lista), pie(api, vista));
    raiz.append(el('div', { class: 'li-fin' }, caja));
    if (!animada) return Promise.resolve();
    api.anunciar(`${titulo}. ${filas.map(({ seat, suma }) => `${api.nombre(seat)}: ${suma}`).join('. ')}`);
    void api.fx.animar(caja, [{ opacity: 0, translate: '0px 50px' }, { opacity: 1, translate: '0px 0px' }], { muelle: 'vivo' });
    lista.forEach((fila, i) => {
      fila.querySelectorAll('.naipe').forEach((naipe, n) => void api.fx.animar(naipe, [{ opacity: 0, transform: 'translateY(-14px) rotateY(90deg)' }, { opacity: 1, transform: 'none' }], { ms: 220, retraso: 160 + i * 170 + n * 20 }));
      void api.fx.animar(fila.querySelector('.li-suma'), [{ opacity: 0, scale: 2 }, { opacity: 1, scale: 1 }], { muelle: 'vivo', retraso: 380 + i * 170 });
    });
    return api.fx.pausa(600 + filas.length * 170);
  }

  const sello = (api, vista, seat) => (vista.ready.includes(seat) ? el('span', { data: { li: 'listo' } }, Nucleo.icono('visto', { tam: 12, grosor: 3.4, etiqueta: T['ligar.listo'] })) : null);
  const firmar = (n) => (n < 0 ? `−${-n}` : `+${n}`);

  return { tira, parejas, montones, mano, movimientos, repaso, portada, pie, repasarPie, hoja, sello, firmar, porPalo };
})();
