const Duelo = (() => {
  Nucleo.estilo('du-estilo', `
.du{--tiras:88px;--lado:min(100cqw,100cqh - var(--tiras));position:absolute;inset:0;display:grid;grid-template:"suya" auto "centro" auto "fila" auto/minmax(0,100cqw);gap:4px;justify-items:center;place-content:center;color:#fff8e8;font-family:var(--t-font)}
.du-centro{grid-area:centro;position:relative;width:var(--ancho,var(--lado));z-index:2}
.du-tira{display:flex;align-items:center;gap:7px;min-height:36px;min-width:0;padding:3px 4px 3px 7px;border-radius:13px;background:rgb(22 14 26/.5);box-shadow:inset 0 1px 0 rgb(255 255 255/.12),0 0 0 1px rgb(0 0 0/.2);transition:box-shadow .25s,background .25s}
.du-suya{grid-area:suya;width:100%}
.du-fila{grid-area:fila;display:flex;gap:5px;width:100%;min-width:0}
.du-mia{flex:1}
.du-tira.du-activa{background:rgb(22 14 26/.74);box-shadow:inset 0 0 0 1.5px #ffd668,0 0 18px rgb(255 214 104/.28)}
.du-libre{flex:1;min-width:0}
.du-mando{display:flex;align-items:center;gap:5px;min-height:44px}
.du-mando:empty{display:none}
.du .du-boton{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:44px;height:44px;min-height:0;padding:0 10px;border:0;border-radius:14px;color:#fff8e8;font:700 .92rem/1.1 var(--t-font);background:linear-gradient(rgb(255 255 255/.16),rgb(255 255 255/.05)),rgb(22 14 26/.62);box-shadow:inset 0 1px 0 rgb(255 255 255/.24),0 3px 6px -1px rgb(0 0 0/.45);touch-action:manipulation}
.du .du-boton:active:not(:disabled){translate:0 1px;box-shadow:inset 0 1px 3px rgb(0 0 0/.5)}
.du .du-boton:disabled{opacity:.4}
.du .du-boton:focus-visible,.du [data-casilla]:focus-visible{outline:3px solid #ffd668;outline-offset:-3px;z-index:4}
.du .du-boton.du-oro{background:linear-gradient(#ffe39a,#f0b336);color:#2b1a05}
.du-nota{flex:1;min-width:0;font-size:.85rem;font-weight:650;line-height:1.2;text-wrap:balance;text-shadow:0 1px 2px rgb(0 0 0/.5)}
.du-aviso{position:absolute;left:50%;bottom:calc(100% - 13px);translate:-50% 0;width:max-content;max-width:calc(100% - 20px);padding:.55rem .95rem;border-radius:16px;background:rgb(24 15 28/.94);color:#fff8e8;font-weight:700;font-size:.88rem;line-height:1.22;text-align:center;text-wrap:balance;box-shadow:0 0 0 1.5px #ffd668,0 12px 24px -6px rgb(0 0 0/.7);z-index:50;pointer-events:none}
.du-oferta{position:absolute;inset:auto 0 0;z-index:52;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 12px;border-radius:18px;background:rgb(24 15 28/.96);box-shadow:0 0 0 1.5px #ffd668,0 14px 26px -6px rgb(0 0 0/.75)}
.du-oferta p{flex:1 1 130px;margin:0;font-weight:700;font-size:.95rem;line-height:1.25}
.du-tablas{padding:.12rem .5rem;border-radius:99px;background:#ffd668;color:#2b1a05;font-size:.74rem;font-weight:800;white-space:nowrap}
@container (min-aspect-ratio:11/10){
.du{--lado:min(100cqh - 6px,100cqw - 116px);grid-template:"centro suya" auto "centro fila" minmax(0,1fr)/minmax(0,var(--ancho,var(--lado))) minmax(108px,min(270px,100cqw - var(--ancho,var(--lado)) - 8px));gap:8px;place-content:center;height:100%}
.du-centro{align-self:center}
.du-aviso{bottom:auto;top:8px}
.du-fila{flex-direction:column-reverse}
.du-mia{flex:none}
.du-mando{flex:1;flex-wrap:wrap;align-content:center;justify-content:center}
.du-nota{flex:1 1 100%;text-align:center}
}
@container (max-width:460px) and (min-aspect-ratio:11/10){.du-tira{flex-wrap:wrap;justify-content:center;padding:4px}}
`);

  function armar(raiz, api, { clase, tablas = false, centro, suya, mia, mando = [] }) {
    const { el, fx, texto } = api;
    const abajo = api.yo ?? 0;
    const arriba = 1 - abajo;
    const etiquetas = [0, 1].map(() => el('span', { class: 'du-tablas', hidden: true }, texto('ajedrez.duelo.pide')));
    const tiras = [];
    tiras[arriba] = el('div', { class: 'du-tira du-suya' }, suya, etiquetas[arriba]);
    tiras[abajo] = el('div', { class: 'du-tira du-mia' }, mia, etiquetas[abajo]);
    const bandera = api.yo === null ? null : el('button', { type: 'button', class: 'du-boton', 'aria-label': texto(tablas ? 'ajedrez.duelo.opciones' : 'ajedrez.duelo.rendirse'), onclick: () => void opciones() }, api.icono('bandera'));
    const hueco = el('div', { class: 'du-centro' }, centro);
    const nodo = el('div', { class: `du ${clase}` }, tiras[arriba], hueco, el('div', { class: 'du-fila' }, tiras[abajo], el('div', { class: 'du-mando' }, mando, bandera)));
    raiz.append(nodo);
    let oferta = null;
    let pildora = null;
    let reloj = 0;

    async function rendirse() {
      if (await api.confirmar({ titulo: texto('ajedrez.duelo.rendirse.titulo'), detalle: texto('ajedrez.duelo.rendirse.detalle'), aceptar: texto('ajedrez.duelo.rendirse'), peligro: true })) await api.actuar({ type: 'resign' });
    }

    async function opciones() {
      if (!api.meToca) {
        aviso(texto(tablas ? 'ajedrez.duelo.espera' : 'ajedrez.duelo.espera.rendirse'));
        return;
      }
      if (!tablas) {
        await rendirse();
        return;
      }
      const puede = api.foto.view?.draw?.canOffer;
      const elegida = await api.elegir({
        titulo: texto('ajedrez.duelo.opciones'),
        opciones: [
          { valor: 'tablas', etiqueta: texto('ajedrez.duelo.ofrecer'), detalle: texto(puede ? 'ajedrez.duelo.ofrecer.detalle' : 'ajedrez.duelo.ofrecer.no'), dibujo: api.icono('gente', { tam: 26 }), inactiva: !puede },
          { valor: 'rendirse', etiqueta: texto('ajedrez.duelo.rendirse'), detalle: texto('ajedrez.duelo.rendirse.gana'), dibujo: api.icono('bandera', { tam: 26 }) },
        ],
      });
      if (elegida === 'tablas' && (await api.actuar({ type: 'offer_draw' }))) aviso(texto('ajedrez.duelo.ofrecidas'));
      if (elegida === 'rendirse') await rendirse();
    }

    function aviso(mensaje) {
      clearTimeout(reloj);
      pildora?.remove();
      const nueva = el('div', { class: 'du-aviso', 'aria-hidden': 'true' }, mensaje);
      pildora = nueva;
      hueco.append(nueva);
      api.anunciar(mensaje);
      void fx.animar(nueva, [{ opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1 }], { muelle: 'vivo' });
      reloj = setTimeout(() => {
        void fx.animar(nueva, [{ opacity: 1 }, { opacity: 0 }], { ms: 200, dejar: true }).then(() => nueva.remove());
      }, 2600);
    }

    function pintarOferta(foto) {
      const responde = foto.status === 'playing' && api.yo !== null && foto.view.draw?.canAnswer;
      if (!responde) {
        oferta?.remove();
        oferta = null;
        return;
      }
      if (oferta) return;
      oferta = el(
        'div',
        { class: 'du-oferta', role: 'group', 'aria-label': texto('ajedrez.duelo.oferta', { nombre: api.nombre(arriba) }) },
        el('p', {}, texto('ajedrez.duelo.oferta', { nombre: api.nombre(arriba) })),
        el('button', { type: 'button', class: 'du-boton', onclick: () => void api.actuar({ type: 'decline_draw' }) }, texto('ajedrez.duelo.rechazar')),
        el('button', { type: 'button', class: 'du-boton du-oro', onclick: () => void api.actuar({ type: 'accept_draw' }) }, texto('ajedrez.duelo.aceptar')),
      );
      nodo.append(oferta);
      void fx.animar(oferta, [{ opacity: 0, translate: '0px 30px' }, { opacity: 1, translate: '0px 0px' }], { muelle: 'vivo' });
    }

    return {
      nodo,
      fila: nodo.querySelector('.du-fila'),
      abajo,
      arriba,
      aviso,
      tira: (asiento) => tiras[asiento],
      pintar(foto, eventos = []) {
        if (eventos.length && !eventos.every(({ type }) => type.startsWith('draw-'))) pildora?.remove();
        const jugando = foto.status === 'playing';
        tiras.forEach((tira, i) => tira.classList.toggle('du-activa', jugando && foto.turn.includes(i)));
        etiquetas.forEach((etiqueta, i) => (etiqueta.hidden = !jugando || foto.view.draw?.by !== i));
        if (bandera) bandera.hidden = !jugando;
        for (const { type, seat } of eventos) {
          if (type === 'draw-offer') api.globo(seat, texto('ajedrez.duelo.globo.ofrece'));
          if (type === 'draw-declined') api.globo(seat, texto('ajedrez.duelo.globo.no'));
        }
        pintarOferta(foto);
      },
      quitar() {
        clearTimeout(reloj);
      },
    };
  }

  async function mover(fx, ficha, destino, opciones = {}) {
    const desde = fx.centro(ficha);
    ficha.style.translate = '';
    ficha.classList.remove('fx-cogida');
    destino.append(ficha);
    await fx.llevar(ficha, desde, { muelle: 'firme', arco: 0.12, alzar: 0.14, ...opciones });
  }

  function dosToques(preparar, confirmar) {
    let elegido = null;
    let cuando = 0;
    const limpiar = () => {
      elegido = null;
      preparar(null, false);
    };
    return {
      limpiar,
      elegido: () => elegido,
      elegir(id) {
        if (elegido === id) return;
        elegido = id;
        cuando = performance.now();
        preparar(id, true);
      },
      mirar(evento, id) {
        if (evento.pointerType === 'mouse' && elegido === null) preparar(id, false);
      },
      tocar(evento, id) {
        if (evento.detail === 0 || evento.pointerType === 'mouse' || (elegido === id && performance.now() - cuando > 260)) {
          limpiar();
          return confirmar(id);
        }
        this.elegir(id);
        return false;
      },
    };
  }

  const empieza = (clave = 'ajedrez.duelo.empieza') => ({
    id: 'starts',
    tipo: 'eleccion',
    etiqueta: T[clave],
    valores: [{ valor: 'random', etiqueta: T['ajedrez.duelo.azar'] }, { valor: 'seat0', etiqueta: T['ajedrez.duelo.asiento1'] }, { valor: 'seat1', etiqueta: T['ajedrez.duelo.asiento2'] }],
    inicial: 'random',
  });

  const imagen = (marcado) => `url("data:image/svg+xml,${encodeURIComponent(marcado)}")`;
  const comunes = { resign: T['ajedrez.motivo.resign'], agreement: T['ajedrez.motivo.agreement'], threefold: T['ajedrez.motivo.threefold'], abandon: T['ajedrez.motivo.abandon'], timeout: T['ajedrez.motivo.timeout'] };

  return { armar, mover, dosToques, empieza, imagen, motivos: comunes };
})();

const AjedrezPartida = (() => {
  const INICIO = `rnbqkbnrpppppppp${'.'.repeat(32)}PPPPPPPPRNBQKBNR`;
  const SALTOS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const blanca = (letra) => letra !== '.' && letra === letra.toUpperCase();
  const casilla = (nombre) => (8 - Number(nombre[1])) * 8 + nombre.charCodeAt(0) - 97;
  const nombre = (indice) => 'abcdefgh'[indice % 8] + (8 - Math.floor(indice / 8));

  function llega(tablero, de, a) {
    const tipo = tablero[de].toLowerCase();
    const dx = (a % 8) - (de % 8);
    const dy = Math.floor(a / 8) - Math.floor(de / 8);
    if (!dx && !dy) return false;
    if (tipo === 'n') return SALTOS.some(([x, y]) => x === dx && y === dy);
    if (tipo === 'k') return Math.max(Math.abs(dx), Math.abs(dy)) === 1;
    if (tipo === 'p') return Math.abs(dx) === 1 && dy === (blanca(tablero[de]) ? -1 : 1);
    const recta = !dx || !dy;
    if (!recta && Math.abs(dx) !== Math.abs(dy)) return false;
    if ((tipo === 'r' && !recta) || (tipo === 'b' && recta)) return false;
    const paso = Math.sign(dx) + Math.sign(dy) * 8;
    for (let i = de + paso; i !== a; i += paso) if (tablero[i] !== '.') return false;
    return true;
  }

  function enJaque(tablero, bando) {
    const rey = tablero.indexOf(bando ? 'K' : 'k');
    return tablero.some((letra, i) => letra !== '.' && blanca(letra) !== bando && llega(tablero, i, rey));
  }

  function aplicar(tablero, de, a, promocion) {
    const nuevo = [...tablero];
    const tipo = nuevo[de].toLowerCase();
    if (tipo === 'p' && de % 8 !== a % 8 && nuevo[a] === '.') nuevo[Math.floor(de / 8) * 8 + (a % 8)] = '.';
    if (tipo === 'k' && Math.abs(a - de) === 2) {
      const [torre, hueco] = a > de ? [a + 1, a - 1] : [a - 2, a + 1];
      nuevo[hueco] = nuevo[torre];
      nuevo[torre] = '.';
    }
    nuevo[a] = promocion ? (blanca(nuevo[de]) ? promocion : promocion.toLowerCase()) : nuevo[de];
    nuevo[de] = '.';
    return nuevo;
  }

  function leer(tablero, san, bando) {
    const limpia = san.replace(/[+#]/g, '');
    if (limpia.startsWith('O-O')) {
      const rey = bando ? 60 : 4;
      return { from: rey, to: rey + (limpia === 'O-O' ? 2 : -2) };
    }
    const [, letra = 'P', columna, fila, , destino, promocion] = /^([KQRBN])?([a-h])?([1-8])?(x)?([a-h][1-8])(?:=([QRBN]))?$/.exec(limpia) ?? [];
    if (!destino) return null;
    const to = casilla(destino);
    const pieza = bando ? letra : letra.toLowerCase();
    const candidatas = tablero.flatMap((ficha, i) => {
      if (ficha !== pieza || (columna && i % 8 !== columna.charCodeAt(0) - 97) || (fila && Math.floor(i / 8) !== 8 - Number(fila))) return [];
      if (letra !== 'P' || columna) return llega(tablero, i, to) ? [i] : [];
      const paso = bando ? 8 : -8;
      return i === to + paso || (i === to + paso * 2 && tablero[to + paso] === '.') ? [i] : [];
    });
    const from = candidatas.length > 1 ? candidatas.find((i) => !enJaque(aplicar(tablero, i, to), bando)) : candidatas[0];
    return from === undefined ? null : { from, to, promocion };
  }

  function posiciones(historial) {
    const lista = [{ tablero: INICIO, jugada: null }];
    let tablero = [...INICIO];
    for (const [i, san] of historial.entries()) {
      const jugada = leer(tablero, san, i % 2 === 0);
      if (!jugada) return null;
      tablero = aplicar(tablero, jugada.from, jugada.to, jugada.promocion);
      lista.push({ tablero: tablero.join(''), jugada });
    }
    return lista;
  }

  return { posiciones, llega, blanca, nombre };
})();

{
  const SILUETAS = {
    p: ['M50 19C58 19 64 25 64 32.5C64 37.5 61.5 41.5 57.5 44H63V51H57.5C58 61 63 67 69 72C74.5 76.5 77 81 77 88H23C23 81 25.5 76.5 31 72C37 67 42 61 42.5 51H37V44H42.5C38.5 41.5 36 37.5 36 32.5C36 25 42 19 50 19Z', 'M43 51H57M32 76H68', 'M43 30C44 26.5 46.5 25 49 24.5'],
    r: ['M25 18H37V25H44V18H56V25H63V18H75V37L67 43V64L72 72C76 76 78 81 78 88H22C22 81 24 76 28 72L33 64V43L25 37Z', 'M34 43H66M34 64H66M29 76H71', 'M31 24V34M39 48V60'],
    b: ['M50 9C53.3 9 55.5 11.5 55.5 14.3C55.5 16 54.8 17.5 53.6 18.5C63 25 69 34.5 69 44C69 51 65.5 55.5 60 58H64V65H58.5C60 70 64 72.5 69 75C74.5 78 77 82 77 88H23C23 82 25.5 78 31 75C36 72.5 40 70 41.5 65H36V58H40C34.5 55.5 31 51 31 44C31 34.5 37 25 46.4 18.5C45.2 17.5 44.5 16 44.5 14.3C44.5 11.5 46.7 9 50 9Z', 'M57 28L47 43M42 65H58M33 77H67', 'M38 46C37 38 41 31 46 26'],
    n: ['M31 74C32 63 50 58 49.2 46C43.5 50 37.8 53 31.4 54C24 55 19 49 22 43.5C28 37 31 29.5 37.8 23C39 17 42 13 46 9.5L50 17C69 17.5 80 35 77.5 55.5C76.8 63 74 69 73 74C76 77 78 81 78 88H22C22 81 26 77 31 74Z', 'M60 24C70 31 73 42 70 55C69 62 67 68 66.5 73M32 76H71M25.5 47C28 48.5 30 48.5 32 47.5', 'M41 27C37 32 35 38 30 43'],
    q: ['M50 10C53 10 55.3 12.3 55.3 15C55.3 16.8 54.3 18.3 52.8 19.2L59 37L67.5 22.5C66 21.5 65.2 20 65.2 18.3C65.2 15.5 67.5 13.2 70.3 13.2C73.2 13.2 75.5 15.5 75.5 18.3C75.5 21 73.3 23.3 70.6 23.5L70.5 41L82 32.5C81 31.5 80.5 30.3 80.5 29C80.5 26.3 82.7 24.2 85.3 24.2C88 24.2 90 26.3 90 29C90 31.8 87.7 34 84.9 33.8L70 60C68 65 69 70 73 74C76.5 78 78 82 78 88H22C22 82 23.5 78 27 74C31 70 32 65 30 60L15.1 33.8C12.3 34 10 31.8 10 29C10 26.3 12 24.2 14.7 24.2C17.3 24.2 19.5 26.3 19.5 29C19.5 30.3 19 31.5 18 32.5L29.5 41L29.4 23.5C26.7 23.3 24.5 21 24.5 18.3C24.5 15.5 26.8 13.2 29.7 13.2C32.5 13.2 34.8 15.5 34.8 18.3C34.8 20 34 21.5 32.5 22.5L41 37L47.2 19.2C45.7 18.3 44.7 16.8 44.7 15C44.7 12.3 47 10 50 10Z', 'M31 60C43 56.5 57 56.5 69 60M29 75C43 71.5 57 71.5 71 75', 'M24 42L31 54M50 27V34'],
    k: ['M46 6H54V13H61V21H54V29C63 24 79 28 79 43C79 53 71 58 68 65C68 69 70 72 73 75C76.5 78.5 78 82 78 88H22C22 82 23.5 78.5 27 75C30 72 32 69 32 65C29 58 21 53 21 43C21 28 37 24 46 29V21H39V13H46Z', 'M50 34C47 44 47 52 50 60C53 52 53 44 50 34ZM33 65C44 61.5 56 61.5 67 65M29 76C43 72.5 57 72.5 71 76', 'M28 43C28 37 33 34 38 34'],
  };
  function pieza(letra) {
    const tipo = letra.toLowerCase();
    const [luz, base, sombra, borde, detalle, brillo, halo] = letra === tipo ? ['#6a668c', '#35314a', '#1b1828', '#0b0911', '#a6accf', '#d5daf5', 'rgb(255 255 255/.5)'] : ['#fffefa', '#fbf1dc', '#d3b98b', '#2b2033', '#a5814b', '#ffffff', 'rgb(40 26 50/.22)'];
    const [forma, lineas, luces] = SILUETAS[tipo];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="5 3 90 93"><defs><linearGradient id="a"><stop offset=".12" stop-color="${luz}"/><stop offset=".48" stop-color="${base}"/><stop offset=".9" stop-color="${sombra}"/></linearGradient></defs><ellipse cx="52" cy="90" rx="34" ry="7" fill="rgb(0 0 0/.3)"/><g stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${forma}" stroke="${halo}" stroke-width="9"/><path d="${forma}" fill="url(#a)" stroke="${borde}" stroke-width="4.2"/><path d="${lineas}" stroke="${detalle}" stroke-width="3.2"/><path d="${luces}" stroke="${brillo}" stroke-width="3.6" opacity=".85"/>${tipo === 'n' ? `<circle cx="42" cy="32" r="3.2" fill="${letra === 'n' ? '#f2f4ff' : borde}"/>` : ''}</g></svg>`;
  }

  Nucleo.estilo('ax-estilo', `
.ax-tablero{position:relative;display:grid;grid:repeat(8,1fr)/repeat(8,1fr);aspect-ratio:1;padding:4px;border-radius:9px;background:linear-gradient(135deg,#6b4a35,#38231a 60%,#533424);box-shadow:0 18px 24px -10px rgb(0 0 0/.65),0 2px 0 rgb(255 255 255/.22) inset,0 0 0 1px rgb(20 10 5/.6);touch-action:none;user-select:none}
.ax-tablero::before{content:"";position:absolute;inset:3px;border-radius:5px;box-shadow:0 0 0 1px #d7b26c;pointer-events:none}
.ax .ax-casilla{--tono:#efe6d2;position:relative;display:block;min-width:0;min-height:0;padding:0;border:0;border-radius:0;background:linear-gradient(140deg,rgb(255 255 255/.22),transparent 60%),var(--tono);color:#5c6f94;cursor:default}
.ax .ax-casilla.ax-honda{--tono:#7f92b6;color:#eef2fb}
.ax-casilla::before,.ax-casilla::after{content:attr(data-fila);position:absolute;left:3px;top:2px;font:800 min(2.7cqmin,.7rem)/1 var(--t-font);opacity:.9;pointer-events:none}
.ax-casilla::after{content:attr(data-columna);left:auto;top:auto;right:3px;bottom:2px}
.ax-marca{position:absolute;inset:0;pointer-events:none}
.ax-ultima .ax-marca{background:rgb(255 199 64/.52)}
.ax-origen .ax-marca{background:rgb(255 199 64/.34);box-shadow:inset 0 0 0 2px rgb(255 214 110/.95)}
.ax-jaque .ax-marca::before{content:"";position:absolute;inset:0;background:radial-gradient(circle,#ff3a20 20%,rgb(232 40 24/.85) 60%,rgb(214 40 24/.45));animation:ax-late .8s ease-in-out infinite alternate}
.ax-jaque .ax-marca::after{content:"!";position:absolute;right:0;top:0;width:15px;height:15px;border-radius:50%;background:#fff;color:#c4220f;font:900 12px/15px var(--t-font);text-align:center;z-index:3}
@keyframes ax-late{to{opacity:.62}}
.ax-pieza{position:absolute;inset:0;z-index:1;background:center/100% no-repeat;transform-origin:50% 88%}
.ax-mueve{cursor:grab}
.ax-casilla.fx-destino .ax-marca::before{content:"";position:absolute;inset:33%;border-radius:50%;background:rgb(24 74 58/.8);box-shadow:0 0 0 2px rgb(255 255 255/.7)}
.ax-casilla.fx-destino:has(.ax-pieza) .ax-marca::before{inset:3%;background:none;border:4px solid rgb(190 40 24/.92);box-shadow:0 0 0 1.5px rgb(255 255 255/.75),inset 0 0 0 1.5px rgb(255 255 255/.6)}
.ax-casilla.fx-encima .ax-marca{background:rgb(120 220 160/.75);box-shadow:inset 0 0 0 3px #fff}
.ax-casilla:has(.fx-elegida) .ax-marca{background:rgb(108 206 150/.8)}
.ax-pieza.fx-elegida:not(.fx-cogida){scale:1.1;translate:0 -4%}
.ax-pieza.ax-caida{rotate:-82deg;translate:-8% 0;filter:saturate(.7)}
.ax-pasado .ax-casilla{filter:saturate(.55)}
.ax-fin .ax-pieza:not(.ax-caida,.ax-verdugo){filter:brightness(.72) saturate(.5)}
.ax-rayo{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:2;mix-blend-mode:screen}
.ax-tira{flex:1;min-width:0;display:flex;align-items:center;gap:5px;min-height:28px}
.ax-bando{flex:none;width:26px;height:26px;border-radius:8px;background:center/92% no-repeat,#8a9bbd;box-shadow:inset 0 0 0 1px rgb(255 255 255/.35)}
.ax-bandeja{flex:0 1 auto;margin-right:auto;min-width:0;display:flex;align-items:center;flex-wrap:wrap}
.ax-bandeja:not(:empty){padding:2px 12px 2px 3px;border-radius:8px;background:#8a9bbd}
.ax-presa{flex:none;width:20px;height:20px;margin-right:-9px;background:center/100% no-repeat}
.ax-presa.ax-otra{margin-left:6px}
.ax-ventaja{margin:0 -5px 0 13px;font:800 .84rem/1 var(--t-font);color:#1d1830}
.ax-reloj{flex:none;display:inline-flex;align-items:center;gap:5px;min-width:86px;justify-content:center;padding:3px 9px;border-radius:10px;background:rgb(255 255 255/.1);font:800 1.42rem/1.1 var(--t-font);font-variant-numeric:tabular-nums;letter-spacing:-.02em;color:#fff8e8}
.ax-reloj[data-anda]{background:linear-gradient(#ffe7a6,#f3bb45);color:#2b1a05;box-shadow:0 0 0 1px #8b5f10}
.ax-reloj[data-apura]{background:linear-gradient(#ff8066,#d5321c);color:#fff;animation:ax-late .5s ease-in-out infinite alternate}
.ax-reloj .mz-ico{width:15px;height:15px}
.ax .ax-jugada{flex:1;min-width:0;white-space:nowrap;font-variant-numeric:tabular-nums}
.ax .ax-en-repaso .du-mia,.ax .ax-en-repaso .ax-vivo,.ax .du-fila:not(.ax-en-repaso) .ax-solo{display:none}
.ax .ax-en-repaso .du-mando{flex:1}
.ax-lista{display:grid;grid-template-columns:2.4rem 1fr 1fr;gap:4px;align-items:center;font-variant-numeric:tabular-nums}
.ax-lista span{text-align:right;padding-right:.5rem;opacity:.6;font-weight:700}
.ax-lista .ax-ir{min-height:44px;border:0;border-radius:11px;padding:0 .8rem;text-align:start;font:700 1rem/1 var(--t-font);background:var(--caja-2);color:var(--letra)}
.ax-lista .ax-ir[aria-current]{background:#ffd668;color:#2b1a05}
@container (min-aspect-ratio:11/10){.ax-tira{flex-wrap:wrap}.ax-bandeja{max-width:calc(100% - 34px)}.ax .ax-jugada{order:-1;flex:1 1 100%}.ax .ax-en-repaso .du-mia{display:flex}.ax-reloj{flex:1 0 auto;font-size:1.7rem}}
@container (max-width:460px) and (min-aspect-ratio:11/10){.ax-reloj{font-size:1.35rem}.ax-presa{width:17px;height:17px}}
${[...'KQRBNPkqrbnp'].map((letra) => `.ax-f-${letra === letra.toLowerCase() ? 'n' : 'b'}${letra.toLowerCase()}{background-image:${Duelo.imagen(pieza(letra))}}`).join('')}
`);

  const claseDe = (letra) => `ax-f-${AjedrezPartida.blanca(letra) ? 'b' : 'n'}${letra.toLowerCase()}`;
  const nombreDe = (letra) => T[`ajedrez.pieza.${letra.toLowerCase()}`];
  const LETRAS = Object.fromEntries([...'KQRBN'].map((letra, i) => [letra, T['ajedrez.letras'][i]]));
  const escribir = (san) => san.replace(/[KQRBN]/g, (letra) => LETRAS[letra]);
  const VALOR = { q: 0, r: 1, b: 2, n: 3, p: 4 };
  const { nombre } = AjedrezPartida;

  function hora(ms) {
    const total = Math.max(0, ms);
    if (total >= 3600000) return `${Math.floor(total / 3600000)} h ${String(Math.floor((total % 3600000) / 60000)).padStart(2, '0')}`;
    if (total < 20000) return (Math.floor(total / 100) / 10).toFixed(1).replace('.', T['ajedrez.coma']);
    const segundos = Math.ceil(total / 1000);
    return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
  }

  function montar(raiz, api) {
    const { el, svg, fx, texto } = api;
    const abajo = api.yo ?? 0;
    let vista = null;
    let repaso = null;
    let posiciones = null;
    let firma = '';
    let girado = null;
    const casillas = Array.from({ length: 64 }, (_nada, i) => el('button', { type: 'button', class: `ax-casilla ${(Math.floor(i / 8) + i) % 2 ? 'ax-honda' : ''}`, data: { casilla: i } }, el('span', { class: 'ax-marca' })));
    const rayo = svg('svg', { class: 'ax-rayo', viewBox: '0 0 8 8', 'aria-hidden': 'true' });
    const tablero = el('div', { class: 'ax-tablero', role: 'group', 'aria-label': texto('ajedrez.tablero') });
    const tiras = [0, 1].map(() => {
      const bando = el('span', { class: 'ax-bando', role: 'img' });
      const bandeja = el('span', { class: 'ax-bandeja', role: 'img' });
      const cifra = el('span');
      const reloj = el('span', { class: 'ax-reloj', role: 'timer', hidden: true }, api.icono('reloj', { tam: 15 }), cifra);
      return { bando, bandeja, cifra, reloj, nodo: el('div', { class: 'ax-tira' }, bando, bandeja, reloj) };
    });
    const atras = el('button', { type: 'button', class: 'du-boton ax-solo', 'aria-label': texto('ajedrez.anterior'), onclick: () => ir(repaso - 1) }, api.icono('volver'));
    const alante = el('button', { type: 'button', class: 'du-boton ax-solo', 'aria-label': texto('ajedrez.siguiente'), onclick: () => ir(repaso + 1) }, api.icono('flecha'));
    const jugada = el('button', { type: 'button', class: 'du-boton ax-solo ax-jugada', onclick: () => verLista() });
    const libro = el('button', { type: 'button', class: 'du-boton ax-vivo', 'aria-label': texto('ajedrez.repasar'), onclick: () => ir(tope()) }, api.icono('reglas'));
    const vuelta = el('button', { type: 'button', class: 'du-boton du-oro ax-solo', onclick: () => ir(null) }, texto('ajedrez.volver'));
    const duelo = Duelo.armar(raiz, api, { clase: 'ax', tablas: true, centro: tablero, suya: tiras[1 - abajo].nodo, mia: tiras[abajo].nodo, mando: [libro, atras, jugada, alante, vuelta] });
    const enTurno = () => api.meToca && repaso === null && vista?.legal;
    const deCasilla = (id) => Number(casillas.findIndex((nodo) => nodo.querySelector(`[data-pieza="${id}"]`)));
    const legalesDe = (id) => (vista?.legal?.moves ?? []).filter(({ from }) => from === deCasilla(id));
    const jugadas = api.jugadas(tablero, {
      puede: () => Boolean(enTurno()),
      legales: (id) => [...new Set(legalesDe(id).map(({ to }) => to))],
      alMover: mandar,
    });
    const pasos = api.flechas(tablero, '.ax-casilla');
    let serie = 0;

    async function mandar(id, a) {
      const opcion = legalesDe(id).find(({ to }) => to === Number(a));
      if (!opcion) return false;
      const { from, to } = opcion;
      if (!opcion.promotion) return api.actuar({ type: 'move', from, to });
      const blancas = vista.white === api.yo;
      const promotion = await api.elegir({
        titulo: texto('ajedrez.promocion'),
        opciones: [...'qrbn'].map((letra) => ({ valor: letra, etiqueta: nombreDe(letra), dibujo: el('span', { class: claseDe(blancas ? letra.toUpperCase() : letra), style: { display: 'block', width: '56px', height: '56px', 'background-size': '100%' } }) })),
      });
      return promotion ? api.actuar({ type: 'move', from, to, promotion }) : false;
    }

    tablero.addEventListener('click', (evento) => {
      if (!enTurno()) {
        if (repaso !== null) duelo.aviso(texto('ajedrez.repasando'));
        return;
      }
      const ficha = evento.target.closest('.ax-casilla')?.querySelector('.ax-pieza');
      if (!ficha || evento.target.closest('.fx-destino')) return;
      const mia = AjedrezPartida.blanca(ficha.dataset.letra) === (vista.white === api.yo);
      if (!mia || legalesDe(ficha.dataset.pieza).length) return;
      void fx.sacudir(ficha, 4);
      duelo.aviso(texto(vista.check === null ? 'ajedrez.quieta' : 'ajedrez.quieta.jaque'));
    });

    function orientar() {
      const giro = vista.white !== abajo;
      if (giro === girado) return;
      girado = giro;
      const orden = giro ? casillas.toReversed() : casillas;
      tablero.replaceChildren(...orden, rayo);
      orden.forEach((nodo, i) => {
        const indice = Number(nodo.dataset.casilla);
        if (i % 8 === 0) nodo.dataset.fila = String(8 - Math.floor(indice / 8));
        else delete nodo.dataset.fila;
        if (i >= 56) nodo.dataset.columna = 'abcdefgh'[indice % 8];
        else delete nodo.dataset.columna;
      });
    }

    function crear(letra) {
      serie += 1;
      return poner(el('span', { data: { pieza: `x${serie}` } }), letra);
    }

    function poner(ficha, letra) {
      ficha.className = `ax-pieza ${claseDe(letra)}`;
      ficha.dataset.letra = letra;
      return ficha;
    }

    const fichaEn = (i) => casillas[i]?.querySelector('.ax-pieza') ?? null;

    function asentar(letras, ultima, jaque) {
      casillas.forEach((nodo, i) => {
        const [ficha, ...sobran] = nodo.querySelectorAll('.ax-pieza');
        for (const sobra of sobran) sobra.remove();
        const letra = letras[i];
        if (letra === '.') ficha?.remove();
        else if (!ficha) nodo.append(crear(letra));
        else if (ficha.dataset.letra !== letra) poner(ficha, letra);
        nodo.classList.toggle('ax-origen', ultima?.from === i);
        nodo.classList.toggle('ax-ultima', ultima?.to === i);
        nodo.classList.toggle('ax-jaque', jaque === i);
        nodo.setAttribute('aria-label', [nombre(i), letra === '.' ? texto('ajedrez.vacia') : texto(`ajedrez.${AjedrezPartida.blanca(letra) ? 'blanca' : 'negra'}`, { pieza: nombreDe(letra) }), jaque === i ? texto('ajedrez.jaque') : ''].filter(Boolean).join(', '));
      });
      const movibles = new Set(enTurno() ? vista.legal.moves.map(({ from }) => from) : []);
      casillas.forEach((nodo, i) => nodo.classList.toggle('ax-mueve', movibles.has(i)));
      tablero.classList.toggle('ax-pasado', repaso !== null);
      pasos.repasar();
    }

    function rematar() {
      const fin = repaso === null ? vista.over : null;
      const cae = fin && !fin.draw && ['checkmate', 'resign', 'timeout', 'abandon'].includes(fin.reason) ? 1 - fin.winners[0] : null;
      const rey = cae === null ? -1 : vista.board.indexOf(cae === vista.white ? 'K' : 'k');
      tablero.classList.toggle('ax-fin', fin?.reason === 'checkmate');
      for (const ficha of tablero.querySelectorAll('.ax-pieza')) {
        const i = Number(ficha.parentElement.dataset.casilla);
        ficha.classList.toggle('ax-caida', i === rey);
        ficha.classList.toggle('ax-verdugo', fin?.reason === 'checkmate' && AjedrezPartida.blanca(ficha.dataset.letra) !== AjedrezPartida.blanca(vista.board[rey]) && AjedrezPartida.llega([...vista.board], i, rey));
      }
      rayo.replaceChildren();
      return { rey, verdugos: [...tablero.querySelectorAll('.ax-verdugo')] };
    }

    function pintarTiras() {
      const [mejor, peor] = vista.material[0] >= vista.material[1] ? [0, 1] : [1, 0];
      const ventaja = vista.material[mejor] - vista.material[peor];
      tiras.forEach((tira, i) => {
        const blancas = vista.white === i;
        tira.bando.className = `ax-bando ${claseDe(blancas ? 'K' : 'k')}`;
        tira.bando.setAttribute('aria-label', texto(blancas ? 'ajedrez.lleva.blancas' : 'ajedrez.lleva.negras'));
        const presas = [...vista.taken[i]].sort((a, b) => VALOR[a.toLowerCase()] - VALOR[b.toLowerCase()]);
        const nueva = `${presas.join('')}${i === mejor ? ventaja : 0}`;
        if (tira.bandeja.dataset.firma === nueva) return;
        tira.bandeja.dataset.firma = nueva;
        tira.bandeja.replaceChildren(...presas.map((letra, j) => el('span', { class: `ax-presa ${claseDe(letra)} ${j && presas[j - 1] !== letra ? 'ax-otra' : ''}` })), ...(i === mejor && ventaja ? [el('span', { class: 'ax-ventaja' }, `+${ventaja}`)] : []));
        tira.bandeja.setAttribute('aria-label', `${presas.length ? texto('ajedrez.comidas', { lista: presas.map(nombreDe).join(', ') }) : texto('ajedrez.comidas.nada')}${i === mejor && ventaja ? `. ${texto('ajedrez.ventaja', { n: ventaja })}` : ''}`);
      });
    }

    function relojear() {
      const reloj = vista?.clock;
      tiras.forEach((tira, i) => {
        tira.reloj.hidden = !reloj;
        if (!reloj) return;
        const anda = reloj.running === i && api.foto.status === 'playing';
        const queda = reloj.left[i] - (anda ? Math.max(0, api.ahora() - reloj.at) : 0);
        const marca = hora(queda);
        if (tira.cifra.textContent !== marca) tira.cifra.textContent = marca;
        tira.reloj.toggleAttribute('data-anda', anda);
        tira.reloj.toggleAttribute('data-apura', anda && queda < 20000);
      });
    }
    const latido = setInterval(relojear, 100);

    const tope = () => vista?.history.length ?? 0;

    function pintarMando() {
      const total = tope();
      const actual = repaso ?? total;
      const san = vista.history[actual - 1];
      jugada.replaceChildren(san ? `${Math.ceil(actual / 2)}${actual % 2 ? '.' : '…'} ${escribir(san)}` : texto('ajedrez.inicio'));
      jugada.setAttribute('aria-label', `${texto('ajedrez.jugadas')}: ${jugada.textContent}`);
      libro.disabled = total === 0 || vista.plies !== total;
      atras.disabled = actual === 0;
      alante.disabled = actual === total;
      duelo.fila.classList.toggle('ax-en-repaso', repaso !== null);
    }

    function ir(destino) {
      const total = tope();
      const nueva = destino === null ? null : Math.min(total, Math.max(0, destino));
      const entra = repaso === null && nueva !== null;
      const clave = vista.history.join(' ');
      if (nueva !== null && firma !== clave) {
        posiciones = AjedrezPartida.posiciones(vista.history);
        firma = clave;
      }
      if (nueva !== null && !posiciones) return;
      jugadas.soltar();
      repaso = nueva;
      api.sonar('ficha');
      if (nueva === null) {
        asentar(vista.board, vista.last, vista.check);
        rematar();
      } else {
        asentar(posiciones[nueva].tablero, posiciones[nueva].jugada, null);
        api.anunciar(nueva ? escribir(vista.history[nueva - 1]) : texto('ajedrez.inicio'));
      }
      pintarMando();
      if (entra) atras.focus({ preventScroll: true });
      else if (nueva === null) libro.focus({ preventScroll: true });
    }

    function verLista() {
      const filas = [];
      let abierta = null;
      vista.history.forEach((san, i) => {
        if (i % 2 === 0) filas.push(el('span', {}, `${i / 2 + 1}.`));
        filas.push(el('button', { type: 'button', class: 'ax-ir', 'aria-current': i + 1 === repaso ? 'true' : null, onclick: () => { abierta.cerrar(null); ir(i + 1); } }, escribir(san)));
      });
      abierta = api.hoja({ titulo: texto('ajedrez.jugadas'), contenido: el('div', { class: 'ax-lista' }, filas) });
      abierta.nodo.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' });
    }

    async function animarJugada(foto, eventos) {
      const mueve = eventos.find(({ type }) => type === 'move');
      const ficha = mueve && fichaEn(mueve.from);
      if (!ficha) return;
      const captura = eventos.find(({ type }) => type === 'capture');
      const presa = captura ? fichaEn(captura.at) : null;
      const enroque = eventos.find(({ type }) => type === 'castle');
      const torre = enroque ? fichaEn(enroque.from) : null;
      const destino = casillas[mueve.dest];
      casillas.forEach((nodo) => nodo.classList.remove('ax-jaque', 'ax-origen', 'ax-ultima'));
      casillas[mueve.from].classList.add('ax-origen');
      const caballo = ficha.dataset.letra.toLowerCase() === 'n';
      await Promise.all([Duelo.mover(fx, ficha, destino, { arco: caballo ? 0.34 : 0.05, alzar: caballo ? 0.3 : 0.14 }), torre && Duelo.mover(fx, torre, casillas[enroque.dest], { arco: 0.5, alzar: 0.25, retraso: 110 })]);
      destino.classList.add('ax-ultima');
      if (presa) {
        api.sonar('comer');
        fx.particulas('chispas', casillas[captura.at], { colores: ['#fff3c4', '#ffd25e', '#b9c6e4'] });
        void fx.sacudir(tablero, 3);
        const bandeja = tiras[mueve.seat].bandeja;
        void fx.volar(presa, presa, { ...bajar(bandeja), ancho: 20, alto: 20 }, { arco: 0.25, vueltas: 1, apagar: true });
        presa.remove();
      } else {
        api.sonar('ficha');
        fx.particulas('polvo', destino, { cuantas: 6 });
      }
      const corona = eventos.find(({ type }) => type === 'promote');
      if (corona) {
        await fx.voltear(ficha, () => poner(ficha, foto.view.board[corona.at]), { ms: 380 });
        api.sonar('listo');
        fx.particulas('chispas', destino, { cuantas: 46, fuerza: 1.2 });
        void fx.brillar(destino);
        void fx.onda(destino, { color: '#ffd668', tam: 120 });
      }
    }

    const bajar = (nodo) => {
      const caja = nodo.getBoundingClientRect();
      return { x: caja.left + Math.min(caja.width - 14, 14 + nodo.childElementCount * 11), y: caja.top + caja.height / 2 };
    };

    async function mate() {
      const { rey, verdugos } = rematar();
      if (rey < 0) return;
      const ficha = fichaEn(rey);
      const punto = (i) => [((girado ? 63 - i : i) % 8) + 0.5, Math.floor((girado ? 63 - i : i) / 8) + 0.5];
      if (vista.over.reason === 'checkmate') {
        api.sonar('explosion');
        api.vibrar([40, 30, 90]);
        const [xr, yr] = punto(rey);
        rayo.replaceChildren(...verdugos.map((nodo) => {
          const [x, y] = punto(Number(nodo.parentElement.dataset.casilla));
          return svg('line', { x1: x, y1: y, x2: xr, y2: yr, stroke: '#ff5b34', 'stroke-width': 0.26, 'stroke-linecap': 'round' });
        }));
        for (const linea of rayo.children) void fx.animar(linea, [{ opacity: 0, strokeWidth: '.02' }, { opacity: 1, strokeWidth: '.5', offset: 0.3 }, { opacity: 0, strokeWidth: '.06' }], { ms: 900, dejar: true });
        fx.particulas('fuego', casillas[rey], { cuantas: 9 });
        fx.particulas('chispas', casillas[rey], { cuantas: 70, fuerza: 1.7, colores: ['#fff3c4', '#ff9f2e', '#ff5b34'] });
        void fx.onda(casillas[rey], { color: '#ff6a4d', tam: 230, ms: 800 });
        void fx.sacudir(tablero, 9);
        void api.cinta(texto('ajedrez.mate'), { ms: 700 });
      }
      await fx.animar(ficha, [{ rotate: '0deg', translate: '0 0' }, { rotate: '9deg', translate: '0 0', offset: 0.22 }, { rotate: '-90deg', translate: '-8% 0', offset: 0.62 }, { rotate: '-74deg', translate: '-8% 0', offset: 0.78 }, { rotate: '-84deg', translate: '-8% 0', offset: 0.9 }, { rotate: '-82deg', translate: '-8% 0' }], { ms: 760, curva: 'ease-in' });
      fx.particulas('polvo', casillas[rey]);
      api.sonar('ficha');
      await fx.pausa(420);
      rayo.replaceChildren();
    }

    function estrenar() {
      const alto = tablero.offsetHeight / 8;
      casillas.forEach((nodo, i) => {
        const ficha = nodo.querySelector('.ax-pieza');
        const fila = Math.floor((girado ? 63 - i : i) / 8);
        const columna = (girado ? 63 - i : i) % 8;
        if (ficha) void fx.animar(ficha, [{ opacity: 0, translate: `0px ${fila < 4 ? -alto * 1.6 : alto * 1.6}px` }, { opacity: 1, translate: '0px 0px' }], { muelle: 'vivo', retraso: columna * 38 + (fila % 2) * 60 });
      });
      api.sonar('barajar');
    }

    async function pintar(foto, eventos, { entrada } = {}) {
      if (!foto.view) return;
      const estreno = entrada || eventos.some(({ type }) => type === 'start');
      const cambia = eventos.some(({ type }) => type === 'move');
      if (repaso !== null && (cambia || estreno || foto.view.history.length !== tope())) {
        repaso = null;
        asentar(vista.board, vista.last, null);
        rematar();
      }
      const antes = vista;
      vista = foto.view;
      orientar();
      duelo.pintar(foto, eventos);
      if (cambia || estreno) jugadas.soltar();
      if (antes && cambia && !estreno) await animarJugada(foto, eventos);
      if (repaso === null) {
        asentar(vista.board, vista.last, vista.check);
        rematar();
      }
      pintarTiras();
      pintarMando();
      relojear();
      if (estreno) estrenar();
      if (cambia && vista.last && vista.last.seat !== api.yo) api.anunciar(`${api.nombre(vista.last.seat)}: ${nombreDe(vista.last.piece)}, ${nombre(vista.last.to)}`);
      const jaque = eventos.find(({ type }) => type === 'check');
      if (jaque && !vista.over) {
        api.globo(1 - jaque.seat, texto('ajedrez.jaque.globo'), 1600);
        api.anunciar(texto('ajedrez.jaque'), true);
        api.vibrar([20, 30, 20]);
        void fx.onda(casillas[jaque.at], { color: '#ff6a4d', tam: 110 });
        void fx.sacudir(fichaEn(jaque.at), 4);
      }
      if (eventos.some(({ type }) => type === 'end')) await mate();
    }

    return {
      pintar,
      destruir() {
        clearInterval(latido);
        jugadas.quitar();
        pasos.quitar();
        duelo.quitar();
      },
    };
  }

  Mesa.registrar('ajedrez', {
    reglas: T['ajedrez.reglas'],
    opciones: [
      {
        id: 'clock',
        tipo: 'eleccion',
        etiqueta: T['ajedrez.reloj'],
        ayuda: T['ajedrez.reloj.ayuda'],
        valores: [['none', T['ajedrez.reloj.sin']], ['3+2', '3+2'], ['5+0', '5+0'], ['10+5', '10+5'], ['15+10', '15+10'], ['1d', T['ajedrez.reloj.dia']]].map(([valor, etiqueta]) => ({ valor, etiqueta })),
        inicial: 'none',
      },
      Duelo.empieza('ajedrez.blancas'),
    ],
    motivos: { ...Duelo.motivos, ...Object.fromEntries(['checkmate', 'stalemate', 'fifty_moves', 'insufficient_material', 'timeout_draw'].map((motivo) => [motivo, T[`ajedrez.motivo.${motivo}`]])) },
    errores: { in_check: T['ajedrez.error.jaque'], promotion_required: T['ajedrez.promocion'] },
    estado(foto, api) {
      if (foto.status !== 'playing' || !api.meToca) return '';
      if (foto.view?.draw?.by === api.yo) return T['ajedrez.duelo.ahora'];
      return foto.view?.check === null || foto.view?.check === undefined ? '' : T['ajedrez.jaque.estado'];
    },
    montar,
  });
}
