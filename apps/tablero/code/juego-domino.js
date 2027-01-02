{
  const TINTA = '#1d1a2b';
  const COLORES = ['', '#c5302a', '#1f7f45', '#2563b8', '#7a3aa8', '#c26a08', '#22233c'];
  const SITIOS = { 0: [], 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

  Nucleo.estilo('dm-estilo', `
.dm{position:absolute;inset:0;display:grid;grid-template:minmax(0,1fr) auto auto/minmax(0,1fr);gap:5px;padding:14px 5px 15px}
.dm-mesa{position:relative;min-height:0;border-radius:18px}
.dm-linea{position:absolute;inset:0;filter:drop-shadow(0 3px 1px rgb(20 10 30/.55)) drop-shadow(0 6px 6px rgb(0 0 0/.35))}
.dm-ficha{display:block;position:relative}
.dm-ficha>svg{display:block;width:100%;height:100%;overflow:visible}
.dm-linea .dm-ficha{position:absolute;width:calc(var(--u)*.97);height:calc(var(--u)*1.95);left:var(--x);top:var(--y);margin:calc(var(--u)*-.975) 0 0 calc(var(--u)*-.485);rotate:var(--g);transition:left .4s cubic-bezier(.3,1.2,.4,1),top .4s cubic-bezier(.3,1.2,.4,1),width .35s,height .35s,rotate .35s,margin .35s}
.dm-linea .dm-ficha.dm-llega{transition:none;z-index:5}
.dm-linea .dm-ultima::after{content:"";position:absolute;inset:-3px;border-radius:19%/10%;border:2.5px solid #ffd668}
.dm .dm-hueco{position:absolute;width:calc(var(--u)*1.02);height:calc(var(--u)*2.02);left:var(--x);top:var(--y);translate:-50% -50%;rotate:var(--g);min-height:0;padding:0;border:2.5px dashed #ffe08a;border-radius:20%/10%;background:rgb(255 214 104/.24);z-index:6;color:#fff}
.dm-hueco::before{content:"";position:absolute;inset:-14px}
.dm-hueco>span{position:absolute;left:50%;top:50%;width:26px;height:26px;translate:-50% -50%;rotate:calc(var(--g)*-1);border-radius:50%;display:grid;place-items:center;background:#ffd668;color:#2b1a05;font:800 15px/1 var(--display);box-shadow:0 0 0 2px #1d1a2b}
.dm-hueco.fx-encima{background:rgb(255 214 104/.7)}
.dm-franja{display:flex;align-items:center;gap:7px;min-height:38px;padding:0 3px}
.dm-pozo{position:relative;flex:none;height:36px;padding:0 11px 0 9px;display:flex;align-items:center;gap:7px;border-radius:12px;background:rgb(18 12 26/.62);color:#fff8e8;font:800 .92rem/1 var(--t-font)}
.dm-pozo i{position:relative;width:13px;height:24px;border-radius:3px;background:linear-gradient(150deg,#8674b5,#4e3f78);box-shadow:0 0 0 1.5px #1d1a2b,3px -2px 0 -.2px #6b5a98,3px -2px 0 1.3px #1d1a2b}
.dm-cuento{flex:1;min-width:0;margin:0;padding:.42rem .75rem;border-radius:12px;background:rgb(18 12 26/.62);color:#fff8e8;font-weight:650;font-size:.86rem;line-height:1.22;text-align:center;text-wrap:balance}
.dm-mano{display:grid;grid-template-columns:repeat(var(--cols),var(--t));gap:5px;justify-content:center;min-height:calc(var(--t)*1.94)}
.dm .dm-mano .dm-ficha{width:var(--t);height:calc(var(--t)*1.94);min-height:0;padding:0;border:0;background:none;filter:drop-shadow(0 4px 2px rgb(0 0 0/.45));touch-action:none;cursor:grab;transition:translate .16s,filter .2s,opacity .2s}
.dm-mano[data-activa] .dm-ficha[data-no]{filter:drop-shadow(0 2px 1px rgb(0 0 0/.4)) brightness(.62) saturate(.6)}
.dm-mano[data-activa] .dm-ficha:not([data-no]){translate:0 -3px}
.dm .dm-mano .dm-ficha.dm-elegida{translate:0 -13px;filter:drop-shadow(0 12px 6px rgb(0 0 0/.5));z-index:4}
.dm .dm-mano .dm-ficha.fx-cogida{transition:scale .15s}
.dm-mano .dm-elegida::after{content:"";position:absolute;inset:-4px;border-radius:19%/10%;border:3px solid #ffd668}
.dm-dorso{border-radius:16%/8.5%;background:repeating-linear-gradient(45deg,rgb(255 255 255/.1) 0 4px,transparent 4px 8px),linear-gradient(150deg,#8674b5,#4e3f78);box-shadow:0 0 0 1.6px #1d1a2b,inset 0 0 0 2.5px rgb(255 255 255/.25)}
.dm-marca{display:inline-flex;align-items:center;gap:5px!important}
.dm-marca i{width:7px;height:13px;border-radius:2px;background:#fff6e3;box-shadow:inset 0 -6.4px 0 -5.4px #1d1a2b}
.dm-marca b{font-weight:800;color:#ffd668}
.dm-recuento{position:absolute;inset:14px 5px 11px;z-index:12;display:flex;flex-direction:column;gap:7px;padding:12px 12px 10px;border-radius:22px;background:#fff8ea;color:#241a2e;box-shadow:0 0 0 3px #1d1a2b,0 0 0 6px #ffd668,0 20px 34px rgb(0 0 0/.5);overflow:auto}
.dm-recuento h3{font:800 1.28rem/1.12 var(--display);text-align:center;letter-spacing:-.02em}
.dm-recuento>p{margin:0;text-align:center;font-weight:600;font-size:.86rem;line-height:1.3;color:#5b4a63;text-wrap:balance}
.dm-fila{display:grid;grid-template-columns:minmax(4.2rem,auto) minmax(0,1fr) auto;gap:3px 9px;align-items:center;padding:5px 10px;min-height:38px;border-radius:14px;background:#f3e6cc}
.dm-fila[data-gana]{background:#ffd668;box-shadow:inset 0 0 0 2px #a86c10}
.dm-fila>strong{font-size:.92rem;max-width:7.4rem;min-width:0;overflow:clip;text-overflow:ellipsis;white-space:nowrap}
.dm-fila>b{font:800 1.02rem/1 var(--display);font-variant-numeric:tabular-nums}
.dm-restos{display:flex;flex-wrap:wrap;gap:3px;min-height:26px;align-items:center;font-size:.8rem;font-weight:650;justify-content:flex-end}
.dm-restos .dm-ficha{width:14px;height:27px}
.dm-metas{display:grid;gap:5px;margin-top:auto}
.dm-meta{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 8px;font-weight:700;font-size:.84rem}
.dm-meta span{min-width:0;overflow:clip;text-overflow:ellipsis;white-space:nowrap}
.dm-meta i{grid-column:1/-1;height:8px;border-radius:9px;background:#e4d3b0;overflow:clip}
.dm-meta i::before{content:"";display:block;height:100%;width:var(--p);border-radius:9px;background:linear-gradient(90deg,#8674b5,#5b5470);transition:width .8s cubic-bezier(.2,.8,.2,1)}
.dm-mando{display:flex;gap:6px;flex:none}.dm-mando:empty{display:none}
@container (min-aspect-ratio:1/1){
.dm{padding:8px 8px 8px;gap:4px}
.dm-recuento{inset:8px;padding:8px 14px}
.dm-recuento{display:grid;grid-template-columns:1fr 1fr;align-content:start}.dm-recuento h3,.dm-recuento>p{grid-column:1/-1}.dm-metas{margin:4px 0 0;grid-column:1/-1;grid-template-columns:1fr 1fr;gap:6px 18px}
.dm:has(.dm-recuento) .dm-franja{position:relative;z-index:13;justify-content:flex-end;padding-right:12px;align-self:end;grid-row:3}.dm:has(.dm-recuento) .dm-mano{display:none}
}
@container (min-aspect-ratio:1/1) and (min-width:760px){.dm-recuento{inset:8% 14%;padding:22px;gap:14px}.dm-cuento{font-size:1.02rem}.dm-restos .dm-ficha{width:22px;height:42px}}
@media (prefers-reduced-motion:no-preference){
.dm-hueco:not(.fx-encima)::after{content:"";position:absolute;inset:-2.5px;z-index:-1;border:2.5px dashed #fff;border-radius:inherit;background:rgb(255 214 104/.342);opacity:0;animation:dm-late 1s ease-in-out infinite}
@keyframes dm-late{50%{opacity:1}}
}
`);

  function dibujar(a, b) {
    const puntos = (n, base) => SITIOS[n].map((s) => {
      const [x, y] = [24 + (s % 3) * 26, base + 24 + Math.floor(s / 3) * 26];
      return `<circle cx="${x}" cy="${y}" r="10.4" fill="${COLORES[n]}"/><path d="M${x - 6} ${y - 3}a7 7 0 0 1 6-4.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>`;
    }).join('');
    return `<svg viewBox="0 0 100 196" aria-hidden="true"><rect x="2" y="5" width="96" height="189" rx="17" fill="#b99a63" stroke="${TINTA}" stroke-width="3.6"/><rect x="2" y="2" width="96" height="185" rx="17" fill="#fff8e8" stroke="${TINTA}" stroke-width="3.6"/><path d="M9 20Q9 9 20 9H80" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M13 94.5H87" stroke="#8e7243" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="94.5" r="7" fill="#e6b341" stroke="${TINTA}" stroke-width="2.6"/>${puntos(a, 0)}${puntos(b, 97)}</svg>`;
  }

  const claveDe = ([a, b]) => `${Math.max(a, b)}-${Math.min(a, b)}`;

  function rama(fichas, arranque, medio) {
    const sitios = [];
    let [x, y, sentido, girada] = [arranque, 0, 1, false];
    for (const doble of fichas) {
      const largo = doble ? 1 : 2;
      if (girada && doble) {
        const columna = x - (sentido * -1) * 0.5;
        sitios.push({ x: columna, y, rumbo: sentido > 0 ? 0 : 180 });
        x = columna + sentido;
      } else if (doble || (sentido > 0 ? x + largo <= medio : x - largo >= -medio)) {
        sitios.push({ x: x + (sentido * largo) / 2, y, rumbo: doble ? 90 : sentido > 0 ? 0 : 180 });
        x += sentido * largo;
      } else {
        sitios.push({ x: x + sentido * 0.5, y: y + 0.5, rumbo: 90 });
        x += sentido;
        y += 2;
        sentido = -sentido;
        girada = true;
        continue;
      }
      girada = false;
    }
    return sitios;
  }

  function trazar(linea, origen, medio) {
    const doble = ({ tile: [a, b] }) => a === b;
    const centro = linea[origen];
    const mitad = doble(centro) ? 0.5 : 1;
    const derecha = rama([...linea.slice(origen + 1).map(doble), false], mitad, medio);
    const izquierda = rama([...linea.slice(0, origen).reverse().map(doble), false], mitad, medio).map(({ x, y, rumbo }) => ({ x: -x, y: -y, rumbo: rumbo + 180 }));
    const sitios = [...izquierda.map((sitio) => ({ ...sitio, giro: sitio.rumbo + 90 })).reverse(), { x: 0, y: 0, rumbo: doble(centro) ? 90 : 0, giro: doble(centro) ? 0 : -90 }, ...derecha.map((sitio) => ({ ...sitio, giro: sitio.rumbo - 90 }))];
    const caja = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    for (const { x, y, rumbo } of sitios) {
      const tumbada = rumbo % 180 === 0;
      caja.x0 = Math.min(caja.x0, x - (tumbada ? 1 : 0.5));
      caja.x1 = Math.max(caja.x1, x + (tumbada ? 1 : 0.5));
      caja.y0 = Math.min(caja.y0, y - (tumbada ? 0.5 : 1));
      caja.y1 = Math.max(caja.y1, y + (tumbada ? 0.5 : 1));
    }
    return { sitios, caja };
  }

  function encajar(linea, origen, ancho, alto, anterior) {
    const probar = (medio) => {
      const traza = trazar(linea, origen, medio);
      const { x0, x1, y0, y1 } = traza.caja;
      return { ...traza, medio, u: Math.min(ancho / (x1 - x0 + 0.3), alto / (y1 - y0 + 0.3), Math.max(34, Math.min(54, ancho / 11))) };
    };
    const opciones = Array.from({ length: 27 }, (_nada, i) => probar(15.5 - i * 0.5));
    const mejor = opciones.reduce((alta, opcion) => (opcion.u > alta.u + 0.01 ? opcion : alta));
    const previa = opciones.find(({ medio }) => medio === anterior);
    return previa && previa.u >= mejor.u * 0.92 ? previa : mejor;
  }

  Duelo.dibujos.domino = { dibujar };

  Mesa.registrar('domino', {
    antihorario: true,
    opciones: [
      { id: 'points', tipo: 'eleccion', etiqueta: T['domino.o.puntos'], valores: [{ valor: 100, etiqueta: '100' }, { valor: 150, etiqueta: '150' }, { valor: 200, etiqueta: '200' }, { valor: 0, etiqueta: T['domino.o.una'] }], inicial: 100 },
      { id: 'draw', tipo: 'interruptor', etiqueta: T['domino.o.robar'], ayuda: T['domino.o.robar.ayuda'], inicial: true, si: (_opciones, asientos) => asientos < 4 },
      { id: 'teams', tipo: 'interruptor', etiqueta: T['domino.o.parejas'], ayuda: T['domino.o.parejas.ayuda'], inicial: true, si: (_opciones, asientos) => asientos === 4 },
    ],
    equipos: (asiento, asientos, opciones) => (asientos === 4 && opciones.teams !== false ? asiento % 2 : null),
    motivos: { points: T['domino.fin.puntos'], domino: T['domino.fin.domino'], block: T['domino.fin.cierre'], tie: T['domino.fin.empate'], abandon: T['m.motivo.abandono'] },
    errores: Object.fromEntries(['not_your_tile', 'no_match', 'side_required', 'opening_tile', 'must_play', 'empty_stock', 'wrong_phase'].map((codigo) => [codigo, T[`domino.error.${codigo}`]])),
    estado(foto, api) {
      const { view } = foto;
      if (!view || view.over) return '';
      if (view.phase === 'summary') return api.texto(view.legal ? 'domino.e.recuento' : 'domino.e.esperando');
      if (!view.legal) return '';
      return api.texto(view.legal.plays.length ? 'domino.e.juega' : 'domino.e.roba');
    },
    montar(raiz, api) {
      const { el, fx, texto } = api;
      const linea = el('div', { class: 'dm-linea', role: 'img' });
      const mesa = el('div', { class: 'dm-mesa' }, linea);
      const pozo = el('div', { class: 'dm-pozo' });
      const cuento = el('p', { class: 'dm-cuento' });
      const mando = el('div', { class: 'dm-mando' });
      const mano = el('div', { class: 'dm-mano', role: 'group', 'aria-label': texto('domino.a.mano'), style: { '--cols': 7, '--t': '42px' } });
      const caja = el('div', { class: 'dm' }, mesa, el('div', { class: 'dm-franja' }, pozo, cuento, mando), mano);
      raiz.append(caja);
      const enMesa = new Map();
      let vista = null;
      let medio = null;
      let traza = null;
      let elegida = null;
      let ocupado = false;
      let enviando = false;
      let ordenes = [];
      let puestas = [];
      let recuento = null;

      const dorso = (ancho) => el('div', { class: 'dm-dorso', style: { width: `${ancho}px`, height: `${ancho * 1.94}px` }, data: { ancho } });
      const jugadas = () => (api.meToca && !ocupado && vista?.phase === 'play' ? (vista.legal?.plays ?? []) : []);
      const jugadaDe = (clave) => jugadas().find(({ tile }) => claveDe(tile) === clave);

      function mandar(lista) {
        ordenes = lista;
        const bajo = window.innerHeight <= 480 && window.innerWidth >= 560;
        api.acciones(bajo ? [] : lista);
        mando.replaceChildren(...(bajo ? lista.map((orden) => el('button', { type: 'button', class: `mz-boton ${orden.primaria ? 'mz-oro' : ''}`, onclick: orden.alPulsar }, orden.etiqueta)) : []));
      }

      function colocar() {
        const marco = { ancho: mesa.clientWidth, alto: mesa.clientHeight };
        if (!puestas.length) {
          for (const nodo of enMesa.values()) nodo.remove();
          enMesa.clear();
          traza = null;
          return;
        }
        traza = encajar(puestas, vista.origin, marco.ancho, marco.alto, medio);
        medio = traza.medio;
        const { u, caja: { x0, x1, y0, y1 } } = traza;
        const lugar = ({ x, y, giro }) => ({ '--x': `${(marco.ancho / 2 + (x - (x0 + x1) / 2) * u).toFixed(1)}px`, '--y': `${(marco.alto / 2 + (y - (y0 + y1) / 2) * u).toFixed(1)}px`, '--g': `${((giro + 540) % 360) - 180}deg` });
        linea.style.setProperty('--u', `${u.toFixed(2)}px`);
        const vivas = new Set();
        puestas.forEach(({ tile }, i) => {
          const clave = claveDe(tile);
          vivas.add(clave);
          let nodo = enMesa.get(clave);
          if (!nodo) {
            nodo = el('span', { class: 'dm-ficha dm-llega', data: { clave } }, api.dibujo(dibujar(...tile)));
            enMesa.set(clave, nodo);
            linea.append(nodo);
          }
          Nucleo.poner(nodo, { style: lugar(traza.sitios[i + 1]) });
        });
        for (const [clave, nodo] of enMesa) if (!vivas.has(clave)) {
          nodo.remove();
          enMesa.delete(clave);
        }
        traza.puntas = { left: lugar(traza.sitios[0]), right: lugar(traza.sitios.at(-1)) };
      }

      function pintarMano() {
        const fichas = vista.hand ?? [];
        const activa = jugadas().length > 0 || (api.meToca && !ocupado && vista.phase === 'play');
        const ancho = raiz.clientWidth - 14;
        const tumbado = raiz.clientWidth > raiz.clientHeight;
        const filas = tumbado ? (fichas.length > 14 ? 2 : 1) : Math.max(1, Math.ceil(fichas.length / 7));
        const columnas = Math.max(1, Math.ceil(fichas.length / filas));
        const tope = tumbado ? (raiz.clientHeight > 500 ? 58 : filas > 1 ? 26 : 38) : raiz.clientHeight > 560 ? (filas > 2 ? 40 : 46) : [44, 38, 31][filas - 1] ?? 26;
        mano.style.setProperty('--cols', columnas);
        mano.style.setProperty('--t', `${Math.max(22, Math.min(tope, ancho / columnas - 5)).toFixed(1)}px`);
        mano.toggleAttribute('data-activa', activa);
        mano.hidden = vista.hand === null;
        const previas = new Map([...mano.children].map((nodo) => [nodo.dataset.clave, nodo]));
        mano.replaceChildren(...fichas.map((tile) => {
          const clave = claveDe(tile);
          const nodo = previas.get(clave) ?? el('button', { type: 'button', class: 'dm-ficha', data: { clave }, onclick: () => tocar(clave) }, api.dibujo(dibujar(Math.max(...tile), Math.min(...tile))));
          const vale = Boolean(jugadaDe(clave));
          nodo.toggleAttribute('data-no', !vale);
          nodo.classList.toggle('dm-elegida', clave === elegida);
          nodo.setAttribute('aria-pressed', String(clave === elegida));
          nodo.setAttribute('aria-label', texto(activa && !vale ? 'domino.a.noencaja' : 'domino.a.ficha', { a: tile[0], b: tile[1] }));
          return nodo;
        }));
      }

      function quitarHuecos() {
        for (const nodo of mesa.querySelectorAll('.dm-hueco')) nodo.remove();
      }

      function elegir(clave) {
        elegida = clave;
        quitarHuecos();
        const jugada = clave && jugadaDe(clave);
        if (!jugada) {
          elegida = null;
          if (clave) decirPorQue();
        } else {
          api.sonar('coger');
          const puntas = traza?.puntas;
          const lados = puntas ? jugada.sides : ['right'];
          for (const lado of lados) {
            const sitio = puntas?.[lado] ?? { '--x': '50%', '--y': '50%', '--g': '0deg' };
            const cifra = vista.ends ? vista.ends[lado === 'left' ? 0 : 1] : '';
            mesa.append(el('button', { type: 'button', class: 'dm-hueco', data: { lado }, style: { ...sitio, '--u': `${traza?.u ?? 34}px` }, 'aria-label': texto('domino.a.hueco', { n: cifra }), onclick: () => jugar(clave, lado) }, el('span', {}, cifra === '' ? '+' : String(cifra))));
          }
          mandar(lados.map((lado) => ({ id: lado, etiqueta: vista.ends && lados.length > 1 ? texto('domino.b.enel', { n: vista.ends[lado === 'left' ? 0 : 1] }) : texto('domino.b.poner'), primaria: true, alPulsar: () => jugar(clave, lado) })));
        }
        if (!elegida) mandar(baseOrdenes());
        pintarMano();
      }

      function decirPorQue() {
        const [a, b] = vista.ends ?? [];
        cuento.textContent = vista.line.length ? texto(a === b ? 'domino.n.necesitas1' : 'domino.n.necesitas', { a, b }) : texto('domino.error.opening_tile');
        void fx.sacudir(cuento, 5);
      }

      function tocar(clave) {
        if (!api.meToca || ocupado || enviando || vista.phase !== 'play') return;
        const jugada = jugadaDe(clave);
        const lados = vista.line.length ? jugada?.sides : ['right'];
        if (clave === elegida && lados?.length === 1) void jugar(clave, lados[0]);
        else elegir(clave === elegida ? null : clave);
      }

      async function jugar(clave, lado) {
        if (enviando) return false;
        const jugada = jugadaDe(clave);
        if (!jugada) return false;
        enviando = true;
        const vale = await api.actuar({ type: 'play', tile: jugada.tile, ...(vista.line.length ? { side: lado } : {}) });
        enviando = false;
        if (!vale) elegir(null);
        return vale;
      }

      async function mandarAccion(type) {
        if (enviando) return;
        enviando = true;
        mandar([]);
        await api.actuar({ type });
        enviando = false;
        if (!ocupado) mandar(baseOrdenes());
      }

      function baseOrdenes() {
        if (!api.meToca || ocupado || !vista?.legal) return [];
        if (vista.legal.continue) return [{ id: 'seguir', etiqueta: texto('domino.b.seguir'), primaria: true, alPulsar: () => mandarAccion('continue') }];
        if (vista.legal.draw) return [{ id: 'robar', etiqueta: texto('domino.b.robar'), primaria: true, alPulsar: () => mandarAccion('draw') }];
        return [];
      }

      const de = (i, clave, datos) => texto(i === api.yo ? `domino.n.${clave}.tu` : `domino.n.${clave}`, { nombre: api.nombre(i), ...datos });

      function decir(mensaje) {
        cuento.textContent = mensaje;
        api.anunciar(mensaje);
      }

      function narrar() {
        const { last, ends, legal, line } = vista;
        if (vista.phase === 'summary') return '';
        if (legal?.draw) return texto(ends[0] === ends[1] ? 'domino.n.roba1' : 'domino.n.roba', { a: ends[0], b: ends[1] });
        if (legal?.plays.length && !line.length) return legal.plays.length === 1 ? texto('domino.n.abre.con', { a: legal.plays[0].tile[0], b: legal.plays[0].tile[1] }) : texto('domino.n.abre.tu');
        if (legal?.plays.length) return texto(ends[0] === ends[1] ? 'domino.n.encaja1' : 'domino.n.encaja', { a: ends[0], b: ends[1] });
        if (last) return de(last.seat, 'puso', { a: last.tile[0], b: last.tile[1] });
        return de(vista.turn[0] ?? vista.starter, 'abre');
      }

      function marcadores() {
        vista.players.forEach(({ count, score }, i) => {
          const puntos = vista.points ? el('b', { title: texto('domino.a.puntos', { n: score }) }, texto('domino.puntos', { n: score })) : null;
          api.marcas(i, { nodo: el('span', { class: 'dm-marca' }, i === api.yo ? null : [el('i', { 'aria-hidden': 'true' }), el('span', { style: { padding: 0, background: 'none' }, 'aria-label': texto('domino.a.quedan', { n: count }) }, String(count))], puntos) });
        });
        pozo.replaceChildren(el('i', { 'aria-hidden': 'true' }), String(vista.stock));
        pozo.setAttribute('role', 'img');
        pozo.setAttribute('aria-label', texto('domino.a.pozo', { n: vista.stock }));
        pozo.hidden = api.foto.options?.draw === false || api.asientos === 4;
      }

      function pintarRecuento(animado) {
        recuento?.remove();
        recuento = null;
        const { summary } = vista;
        if (vista.phase !== 'summary' || !summary) return;
        const ganan = summary.winners;
        const titulo = !ganan.length ? texto('domino.r.empate') : ganan.includes(api.yo) ? texto('domino.r.ganas') : texto(ganan.length > 1 ? 'domino.r.ganan' : 'domino.r.gana', { nombres: ganan.map(api.nombre).join(` ${texto('domino.y')} `) });
        const parejas = api.bando(0) !== null;
        const filas = vista.players.map((jugador, i) => (jugador.active ? el(
          'div',
          { class: 'dm-fila', 'data-gana': ganan.includes(i) },
          el('strong', {}, api.nombre(i)),
          el('div', { class: 'dm-restos' }, summary.hands[i].length ? summary.hands[i].map((tile) => el('span', { class: 'dm-ficha' }, api.dibujo(dibujar(...tile)))) : texto('domino.r.sinfichas')),
          el('b', {}, texto('domino.puntos', { n: summary.pips[i] })),
        ) : null));
        const grupos = parejas ? [0, 1].map((equipo) => ({ nombre: vista.players.flatMap((_uno, i) => (i % 2 === equipo ? [api.nombre(i)] : [])).join(` ${texto('domino.y')} `), puntos: summary.score[equipo], gana: ganan.includes(equipo) })) : vista.players.map((_uno, i) => ({ nombre: api.nombre(i), puntos: summary.score[i], gana: ganan.includes(i) }));
        const metas = vista.points ? el('div', { class: 'dm-metas' }, grupos.map(({ nombre, puntos, gana }) => {
          const antes = gana ? puntos - summary.gained : puntos;
          const barra = el('i', { style: { '--p': `${Math.min(100, ((animado ? antes : puntos) / vista.points) * 100)}%` } });
          if (animado) setTimeout(() => barra.style.setProperty('--p', `${Math.min(100, (puntos / vista.points) * 100)}%`), 700);
          return el('div', { class: 'dm-meta' }, el('span', {}, nombre), el('b', {}, `${puntos} / ${vista.points}`), barra);
        })) : null;
        recuento = el('section', { class: 'dm-recuento', tabindex: '0', 'aria-label': texto('domino.a.recuento') }, el('h3', {}, titulo), el('p', {}, texto(`domino.r.${summary.reason}${ganan.length ? '' : '.empate'}`, { n: summary.gained })), filas, metas);
        caja.append(recuento);
        if (!animado) return;
        void fx.animar(recuento, [{ opacity: 0, translate: '0px 60px', scale: 0.92 }, { opacity: 1, translate: '0px 0px', scale: 1 }], { muelle: 'vivo' });
        [...recuento.querySelectorAll('.dm-restos .dm-ficha')].forEach((nodo, i) => void fx.animar(nodo, [{ transform: 'rotateY(90deg)', opacity: 0 }, { transform: 'rotateY(0deg)', opacity: 1 }], { ms: 200, retraso: 200 + i * 35 }));
      }

      async function repartir() {
        api.sonar('barajar');
        const marco = mesa.getBoundingClientRect();
        const centro = { x: marco.left + marco.width / 2, y: marco.top + marco.height / 2, ancho: 24, alto: 46 };
        const vuelos = [...mano.children].map((nodo, i) => fx.llevar(nodo, centro, { arco: 0.15, vueltas: 1, retraso: i * 55 }));
        vista.players.forEach(({ count }, i) => {
          if (i === api.yo) return;
          for (let k = 0; k < Math.min(3, count); k += 1) vuelos.push(fx.volar(dorso(22), { ...centro, x: centro.x + (k - 1) * 8 }, api.avatar(i), { apagar: true, retraso: k * 80 + i * 40 }));
        });
        await Promise.all(vuelos);
      }

      async function poner({ seat, tile, double }) {
        const clave = claveDe(tile);
        const mia = [...mano.children].find((nodo) => nodo.dataset.clave === clave);
        const desde = mia ? fx.centro(mia) : fx.centro(api.avatar(seat));
        if (mia) {
          const caja_ = mia.getBoundingClientRect();
          desde.x = caja_.left + caja_.width / 2;
          desde.y = caja_.top + caja_.height / 2;
          mia.style.translate = '';
          mia.classList.remove('fx-cogida');
          mia.style.visibility = 'hidden';
        } else Object.assign(desde, { ancho: 20, alto: 40 });
        puestas = vista.line.slice(0);
        colocar();
        const nodo = enMesa.get(clave);
        if (!nodo) return;
        await fx.llevar(nodo, desde, { arco: 0.22, alzar: 0.35, ms: 380 });
        nodo.classList.remove('dm-llega');
        api.sonar('ficha');
        fx.particulas('polvo', nodo, { cuantas: double ? 22 : 12, fuerza: double ? 1.5 : 1 });
        if (double) {
          api.sonar('comer');
          void fx.sacudir(mesa, 5);
          await fx.latir(nodo, 0.18);
        }
        decir(de(seat, 'puso', { a: tile[0], b: tile[1] }));
      }

      async function ola() {
        const orden = puestas.map(({ tile }) => enMesa.get(claveDe(tile))).filter(Boolean);
        const paso = Math.min(48, 700 / Math.max(1, orden.length));
        await Promise.all(orden.map((nodo, i) => {
          if (i % 2 === 0) setTimeout(() => !fx.reducido() && api.sonar('ficha'), i * paso);
          return fx.animar(nodo, [{ translate: '0px 0px', scale: 1 }, { translate: '0px -15px', scale: 1.24 }, { translate: '0px 0px', scale: 1 }], { ms: 330, retraso: i * paso, curva: 'ease-in-out', sumar: false });
        }));
      }

      async function animarEvento(evento) {
        const { type, seat } = evento;
        if (type === 'place') await poner(evento);
        else if (type === 'deal') {
          recuento?.remove();
          recuento = null;
          puestas = [];
          medio = null;
          colocar();
          pintarMano();
          await repartir();
        } else if (type === 'draw' && seat !== api.yo) {
          api.sonar('carta');
          await fx.volar(dorso(20), pozo, api.avatar(seat), { apagar: true });
          decir(texto('domino.n.robo', { nombre: api.nombre(seat) }));
        } else if (type === 'drawn') {
          pintarMano();
          const nodo = [...mano.children].find((uno) => uno.dataset.clave === claveDe(evento.tile));
          api.sonar('carta');
          if (nodo) await fx.llevar(nodo, pozo, { arco: 0.3, vueltas: 1 });
          api.anunciar(texto('domino.n.robaste', { a: evento.tile[0], b: evento.tile[1] }));
        } else if (type === 'pass') {
          api.sonar('ficha');
          api.globo(seat, texto('domino.g.paso'), 1500);
          api.anunciar(de(seat, 'pasa'));
          await fx.pausa(420);
        } else if (type === 'block') {
          api.sonar('explosion');
          void fx.sacudir(mesa, 9);
          await api.cinta(texto('domino.g.cierre'), { ms: 700 });
        } else if (type === 'round') {
          if (evento.reason === 'domino') {
            const ultima = enMesa.get(claveDe(vista.last?.tile ?? [0, 0]));
            api.sonar('listo');
            fx.particulas('chispas', ultima ?? mesa, { cuantas: 50 });
            void fx.onda(ultima ?? mesa, { color: '#ffd668', tam: 170 });
            void api.cinta(texto('domino.g.domino'), { ms: 650 });
            await ola();
          }
          await fx.pausa(350);
          pintarRecuento(true);
          api.sonar('moneda');
          await fx.pausa(vista.over ? 2000 : 700);
        }
      }

      function asentar() {
        puestas = vista.line;
        colocar();
        for (const nodo of enMesa.values()) nodo.classList.remove('dm-llega', 'dm-ultima');
        if (vista.last && vista.phase === 'play') enMesa.get(claveDe(vista.last.tile))?.classList.add('dm-ultima');
        for (const nodo of mano.children) nodo.style.visibility = '';
        pintarMano();
        cuento.textContent = narrar();
        cuento.hidden = !cuento.textContent;
        if (vista.phase === 'summary') pozo.hidden = true;
        linea.setAttribute('aria-label', vista.line.length ? texto('domino.a.linea', { a: vista.ends[0], b: vista.ends[1], n: vista.line.length }) : texto('domino.a.vacia'));
        if (vista.phase === 'summary' ? !recuento : recuento) pintarRecuento(false);
        mandar(baseOrdenes());
        const lista = jugadas();
        if (lista.length === 1 && !vista.line.length) elegir(claveDe(lista[0].tile));
      }

      const quitarArrastre = api.arrastrar(mano, {
        selector: '.dm-ficha',
        puede: (nodo) => !enviando && Boolean(jugadaDe(nodo.dataset.clave)),
        elevar: 46,
        destinos: (nodo) => {
          elegir(nodo.dataset.clave);
          return [...mesa.querySelectorAll('.dm-hueco')];
        },
        alSoltar: (nodo, hueco) => jugar(nodo.dataset.clave, hueco.dataset.lado),
      });
      const pasos = api.flechas(mano, '.dm-ficha');

      async function pintar(foto, eventos, { entrada } = {}) {
        if (!foto.view) return;
        const antes = vista;
        vista = foto.view;
        ocupado = true;
        elegida = null;
        quitarHuecos();
        mandar([]);
        marcadores();
        cuento.hidden = false;
        if (!antes) {
          puestas = eventos.some(({ type }) => type === 'place') ? puestas : vista.line;
          pintarMano();
          colocar();
        }
        if (entrada && !eventos.some(({ type }) => type === 'deal')) await repartir();
        try {
          for (const evento of eventos) await animarEvento(evento);
        } catch (error) {
          console.error(error);
        }
        if (vista !== foto.view) return;
        ocupado = false;
        asentar();
        pasos.repasar();
      }

      const mirar = new ResizeObserver(() => {
        if (!vista || ocupado) return;
        pintarMano();
        colocar();
        if (elegida) elegir(elegida);
      });
      mirar.observe(raiz);
      mirar.observe(mesa);

      return {
        pintar,
        redimensionar: () => mandar(ordenes),
        destruir() {
          mirar.disconnect();
          quitarArrastre();
          pasos.quitar();
        },
      };
    },
  });
}
