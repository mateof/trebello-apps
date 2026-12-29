{
  const ORLA = 0.17;
  const ESTRELLA = 'M50 27L56.5 42L72.5 43.5L60.5 54L64 70L50 61.5L36 70L39.5 54L27.5 43.5L43.5 42Z';

  function chapa(asiento) {
    const [luz, base, honda, borde] = asiento ? ['#fff3b0', '#ffcb3c', '#e59a12', '#7c4a04'] : ['#ff9d85', '#f0503c', '#bf2a1c', '#5c0f0a'];
    const relieve = asiento ? `<circle cx="50" cy="50" r="17" fill="${honda}" stroke="${borde}" stroke-width="2.4"/><circle cx="50" cy="51.5" r="9" fill="${luz}"/>` : `<path d="${ESTRELLA}" fill="${honda}" stroke="${borde}" stroke-width="2.4" stroke-linejoin="round"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="a" cx=".36" cy=".28" r=".8"><stop offset="0" stop-color="${luz}"/><stop offset=".45" stop-color="${base}"/><stop offset="1" stop-color="${honda}"/></radialGradient></defs><circle cx="50" cy="50" r="46" fill="${honda}" stroke="${borde}" stroke-width="3"/><circle cx="50" cy="50" r="43" fill="none" stroke="${base}" stroke-width="4" stroke-dasharray="4.5 4.5"/><circle cx="50" cy="50" r="36" fill="url(#a)" stroke="${borde}" stroke-opacity=".45" stroke-width="2.4"/>${relieve}<path d="M21 40A31 31 0 0 1 43 20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/></svg>`;
  }

  function frente() {
    const centros = Array.from({ length: 42 }, (_nada, i) => [67 + (i % 7) * 100, 67 + Math.floor(i / 7) * 100]);
    const huecos = centros.map(([x, y]) => `M${x - 41} ${y}a41 41 0 1 0 82 0a41 41 0 1 0 -82 0Z`).join('');
    const aro = (radio, dy, color, grosor) => centros.map(([x, y]) => `<circle cx="${x}" cy="${y + dy}" r="${radio}" fill="none" stroke="${color}" stroke-width="${grosor}"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 734 634" preserveAspectRatio="none"><defs><linearGradient id="a" x2=".35" y2="1"><stop offset="0" stop-color="#8fa4ff" stop-opacity=".9"/><stop offset=".3" stop-color="#4f68f2" stop-opacity=".86"/><stop offset="1" stop-color="#2b37b8" stop-opacity=".93"/></linearGradient><linearGradient id="b" x2="1" y2=".7"><stop offset=".06" stop-color="#fff" stop-opacity="0"/><stop offset=".16" stop-color="#fff" stop-opacity=".34"/><stop offset=".26" stop-color="#fff" stop-opacity=".05"/><stop offset=".33" stop-color="#fff" stop-opacity=".22"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="c"><path clip-rule="evenodd" d="M0 0H734V634H0Z${huecos}"/></clipPath></defs><g clip-path="url(#c)"><rect x="2" y="2" width="730" height="630" rx="40" fill="url(#a)"/><rect x="2" y="2" width="730" height="630" rx="40" fill="url(#b)"/></g><rect x="4" y="4" width="726" height="626" rx="38" fill="none" stroke="#c9d4ff" stroke-opacity=".75" stroke-width="5"/>${aro(43, 2, '#aebcff', 4)}${aro(42, -1, '#1a2179', 4.5)}</svg>`;
  }

  Nucleo.estilo('cu-estilo', `
.cu{--c:min(100cqw/7.34,(100cqh - 98px)/7.45);--ancho:calc(var(--c)*7.34);--lado:var(--ancho)}
.cu-caja{position:relative;width:100%;height:calc(var(--c)*7.45);touch-action:none;user-select:none;-webkit-user-select:none}
.cu-cuerpo{position:absolute;left:0;right:0;top:var(--c);height:calc(var(--c)*6.34)}
.cu-delante{z-index:2}
.cu-fondo{position:absolute;inset:1.5% 1% 1%;border-radius:calc(var(--c)*.4);translate:3px -4px;background:linear-gradient(160deg,rgb(38 32 120/.8),rgb(14 12 62/.9));box-shadow:0 22px 26px -10px rgb(0 0 0/.6)}
.cu-frente{position:absolute;inset:0;background:${Duelo.imagen(frente())} center/100% 100%;filter:drop-shadow(0 5px 3px rgb(8 6 50/.5));pointer-events:none;z-index:2}
.cu-pies{position:absolute;left:-1%;right:-1%;bottom:0;height:calc(var(--c)*.3);border-radius:8px 8px 12px 12px;background:linear-gradient(#5b6ff2,#28319c);box-shadow:inset 0 2px 0 rgb(255 255 255/.45),0 8px 10px -3px rgb(0 0 0/.6);z-index:3}
.cu-fichas{position:absolute;inset:0;z-index:1}
.cu-ficha{position:absolute;width:var(--c);height:var(--c);left:calc(var(--c)*(${ORLA} + var(--x)));top:calc(var(--c)*(${1 + ORLA} + var(--y)));background:center/98% no-repeat}
.cu-j0{background-image:${Duelo.imagen(chapa(0))}}
.cu-j1{background-image:${Duelo.imagen(chapa(1))}}
.cu-columnas{position:absolute;inset:0 calc(var(--c)*${ORLA}) 0;display:grid;grid-template-columns:repeat(7,1fr);z-index:5}
.cu .cu-columna{position:relative;min-width:0;min-height:0;padding:0;border:0;border-radius:14px;background:none;cursor:pointer}
.cu .cu-columna:disabled{cursor:default}
.cu .cu-columna:focus-visible{outline:3px solid #ffd668;outline-offset:-2px}
.cu-columna.cu-mira{background:linear-gradient(rgb(255 255 255/.26),rgb(255 255 255/.1))}
.cu-ultima::after{content:"";position:absolute;left:50%;top:calc(var(--c)*(1.17 + var(--y)) + var(--c)/2);width:calc(var(--c)*.9);height:calc(var(--c)*.9);translate:-50% -50%;border-radius:50%;box-shadow:0 0 0 2.5px #fff,0 0 10px 2px rgb(255 255 255/.7);pointer-events:none}
.cu-sombra{position:absolute;z-index:4;width:calc(var(--c)*.74);height:calc(var(--c)*.74);margin:calc(var(--c)*.13);left:calc(var(--c)*(${ORLA} + var(--x)));top:calc(var(--c)*(${1 + ORLA} + var(--y)));border-radius:50%;border:3px dashed #fff;background:rgb(255 255 255/.2);pointer-events:none}
.cu-aire{position:absolute;top:0;left:calc(var(--c)*(${ORLA} + var(--x)));width:var(--c);height:var(--c);background:center/94% no-repeat;filter:drop-shadow(0 5px 4px rgb(0 0 0/.45));z-index:4;transition:left .16s cubic-bezier(.2,.8,.2,1);animation:cu-flota 1s ease-in-out infinite alternate;pointer-events:none}
@keyframes cu-flota{from{translate:0 -3px}to{translate:0 2px}}
.cu-rayo{position:absolute;inset:0;width:100%;height:100%;overflow:visible;z-index:4;pointer-events:none}
.cu-rayo line{stroke-linecap:round}
.cu-fin .cu-ficha:not(.cu-gana){filter:brightness(.6) saturate(.6)}
.cu-fin .cu-gana{animation:cu-late .6s ease-in-out infinite alternate}
@keyframes cu-late{to{filter:brightness(1.22)}}
.cu-tira{flex:1;min-width:0;display:flex;align-items:center;gap:8px;min-height:28px;font-size:.88rem;font-weight:700}
.cu-mini{flex:none;width:28px;height:28px;background-position:center;background-size:contain;background-repeat:no-repeat}
.cu-tira b{font:800 1.3rem/1 var(--t-font);font-variant-numeric:tabular-nums}
@container (min-aspect-ratio:11/10){.cu{--c:min((100cqh - 8px)/7.45,(100cqw - 118px)/7.34)}.cu-tira{flex-wrap:wrap}}
@media (prefers-reduced-motion:reduce){.cu-aire,.cu-fin .cu-gana{animation:none}}
`);

  function caida(filas) {
    const GRAVEDAD = 62;
    const REBOTE = 0.34;
    const golpe = Math.sqrt((2 * filas) / GRAVEDAD);
    const tramos = [[0, golpe]];
    let salto = 2 * golpe * REBOTE;
    let inicio = golpe;
    while (salto > 0.05) {
      tramos.push([inicio, salto]);
      inicio += salto;
      salto *= REBOTE;
    }
    const pasos = 44;
    const cuadros = Array.from({ length: pasos + 1 }, (_nada, i) => {
      const t = (i / pasos) * inicio;
      const j = tramos.findLastIndex(([desde]) => t >= desde);
      const local = t - tramos[j][0];
      const altura = j === 0 ? filas - (GRAVEDAD * local * local) / 2 : Math.max(0, (GRAVEDAD * local * (tramos[j][1] - local)) / 2);
      return i === pasos ? 0 : altura;
    });
    return { cuadros, ms: inicio * 1000, golpe: golpe * 1000 };
  }

  function montar(raiz, api) {
    const { el, svg, fx, texto } = api;
    const abajo = api.yo ?? 0;
    let vista = null;
    let avisado = false;
    let deslizado = false;
    let dedo = null;
    const fichas = el('div', { class: 'cu-fichas' });
    const sombra = el('span', { class: 'cu-sombra', hidden: true });
    const aire = el('span', { class: `cu-aire cu-j${api.yo ?? 0}`, hidden: true });
    const rayo = svg('svg', { class: 'cu-rayo', viewBox: '0 0 7.34 6.34', 'aria-hidden': 'true' });
    const columnas = Array.from({ length: 7 }, (_nada, x) => el('button', { type: 'button', class: 'cu-columna', data: { columna: x, casilla: x } }));
    const botones = el('div', { class: 'cu-columnas', role: 'group', 'aria-label': texto('cuatro.tablero') }, columnas);
    const cuerpo = el('div', { class: 'cu-cuerpo cu-delante' }, el('div', { class: 'cu-frente' }), rayo);
    const trasera = el('div', { class: 'cu-cuerpo' }, el('div', { class: 'cu-fondo' }));
    const caja = el('div', { class: 'cu-caja' }, trasera, fichas, cuerpo, el('div', { class: 'cu-pies' }), sombra, aire, botones);
    const tiras = [0, 1].map((i) => {
      const cifra = el('b');
      const linea = el('span', {}, texto('cuatro.quedan'));
      return { cifra, nodo: el('div', { class: 'cu-tira' }, el('span', { class: `cu-mini cu-j${i}`, role: 'img', 'aria-label': texto(`cuatro.color${i}`) }), cifra, linea) };
    });
    const duelo = Duelo.armar(raiz, api, { clase: 'cu', centro: caja, suya: tiras[1 - abajo].nodo, mia: tiras[abajo].nodo });
    const enTurno = () => Boolean(api.meToca && vista?.legal);
    const altura = (x) => Array.from({ length: 6 }, (_nada, y) => y).findLast((y) => vista.board[y * 7 + x] === '.') ?? -1;

    const toques = Duelo.dosToques(
      (x, firme) => {
        columnas.forEach((nodo, i) => nodo.classList.toggle('cu-mira', i === x));
        const y = x === null || !enTurno() ? -1 : altura(x);
        sombra.hidden = y < 0;
        aire.hidden = y < 0;
        if (y < 0) return;
        for (const nodo of [sombra, aire]) nodo.style.setProperty('--x', x);
        sombra.style.setProperty('--y', y);
        if (!firme) return;
        api.sonar('coger');
        if (!avisado) duelo.aviso(texto('cuatro.otra'));
        avisado = true;
      },
      (x) => api.actuar({ type: 'drop', col: x }),
    );
    const pasos = api.flechas(botones, '.cu-columna');

    const columnaEn = (evento) => {
      const marco = botones.getBoundingClientRect();
      return Math.min(6, Math.max(0, Math.floor(((evento.clientX - marco.left) / marco.width) * 7)));
    };
    const alBajar = (evento) => {
      deslizado = false;
      dedo = evento.pointerType === 'mouse' || !enTurno() ? null : { id: evento.pointerId, x: evento.clientX };
    };
    const alMover = (evento) => {
      if (evento.pointerType === 'mouse') {
        if (enTurno()) toques.mirar(evento, columnaEn(evento));
        return;
      }
      if (!dedo || dedo.id !== evento.pointerId || (!deslizado && Math.abs(evento.clientX - dedo.x) < 12)) return;
      deslizado = true;
      const x = columnaEn(evento);
      if (altura(x) >= 0) toques.elegir(x);
    };
    const alSalir = (evento) => evento.pointerType === 'mouse' && toques.limpiar();
    botones.addEventListener('pointerdown', alBajar);
    botones.addEventListener('pointermove', alMover);
    botones.addEventListener('pointerleave', alSalir);
    botones.addEventListener('click', (evento) => {
      const nodo = evento.target.closest('.cu-columna');
      if (deslizado || !nodo || !enTurno()) {
        deslizado = false;
        return;
      }
      const x = Number(nodo.dataset.columna);
      if (altura(x) < 0) {
        duelo.aviso(texto('cuatro.llena'));
        void fx.sacudir(aire.hidden ? nodo : aire, 4);
        return;
      }
      void toques.tocar(evento, x);
    });

    function poner(i, asiento) {
      const ficha = el('span', { class: `cu-ficha cu-j${asiento}`, data: { celda: i, de: asiento }, style: { '--x': i % 7, '--y': Math.floor(i / 7) } });
      fichas.append(ficha);
      return ficha;
    }

    function asentar() {
      const puestas = new Map([...fichas.children].map((ficha) => [Number(ficha.dataset.celda), ficha]));
      [...vista.board].forEach((dueno, i) => {
        const ficha = puestas.get(i);
        if (dueno === '.') ficha?.remove();
        else if (ficha?.dataset.de !== dueno) {
          ficha?.remove();
          poner(i, dueno);
        }
      });
      const ganan = new Set(vista.lines.flat());
      caja.classList.toggle('cu-fin', ganan.size > 0);
      for (const ficha of fichas.children) ficha.classList.toggle('cu-gana', ganan.has(Number(ficha.dataset.celda)));
      columnas.forEach((nodo, x) => {
        const libre = altura(x);
        nodo.classList.toggle('cu-ultima', vista.last?.col === x && !ganan.size);
        if (vista.last?.col === x) nodo.style.setProperty('--y', Math.floor(vista.last.cell / 7));
        const pila = Array.from({ length: 5 - libre }, (_nada, j) => texto(`cuatro.color${vista.board[(5 - j) * 7 + x]}`));
        nodo.setAttribute('aria-label', `${texto('cuatro.columna', { n: x + 1 })}: ${pila.length ? pila.join(', ') : texto('cuatro.vacia')}${libre < 0 ? `. ${texto('cuatro.llena')}` : ''}`);
      });
      pasos.repasar();
    }

    function trazar(animada) {
      const punto = (i) => [(i % 7) + 0.5 + ORLA, Math.floor(i / 7) + 0.5 + ORLA];
      rayo.replaceChildren(
        ...vista.lines.flatMap((linea) => {
          const orden = [...linea].sort((a, b) => a - b);
          const [x1, y1] = punto(orden[0]);
          const [x2, y2] = punto(orden.at(-1));
          return [['#2a1a05', 0.24], ['#fff6cf', 0.13]].map(([stroke, grosor]) => {
            const trazo = svg('line', { x1, y1, x2, y2, stroke, 'stroke-width': grosor, 'stroke-dasharray': 9 });
            if (animada) void fx.animar(trazo, [{ strokeDashoffset: 9 }, { strokeDashoffset: 9 - Math.hypot(x2 - x1, y2 - y1) }], { ms: 420, curva: 'ease-out' });
            return trazo;
          });
        }),
      );
    }

    async function soltar({ at, seat }) {
      const y = Math.floor(at / 7);
      const { cuadros, ms, golpe } = caida(y + 1 + ORLA);
      const ficha = poner(at, seat);
      const lado = ficha.offsetWidth;
      const cae = fx.animar(ficha, cuadros.map((alto) => ({ transform: `translateY(${(-alto * lado).toFixed(1)}px)` })), { ms, curva: 'linear' });
      void fx.pausa(golpe).then(() => {
        api.sonar('ficha');
        api.vibrar(10);
        fx.particulas('polvo', ficha, { cuantas: 7, colores: ['#dfe5ff', '#a9b7ff'] });
        void fx.animar(caja, [{ translate: '0 0' }, { translate: '0 3px' }, { translate: '0 0' }], { ms: 160 });
      });
      await cae;
    }

    async function celebrar() {
      trazar(true);
      const orden = [...new Set(vista.lines.flat())];
      api.sonar('listo');
      api.vibrar([30, 40, 30, 40, 80]);
      orden.forEach((i, j) => {
        const ficha = fichas.querySelector(`[data-celda="${i}"]`);
        void fx.pausa(j * 95).then(() => {
          fx.particulas('chispas', ficha, { cuantas: 26, fuerza: 1.1, colores: ['#fff', '#ffe08a', '#b9c6ff'] });
          void fx.onda(ficha, { color: '#fff3c4', tam: 90 });
          api.sonar('moneda');
        });
        void fx.animar(ficha, [{ scale: 1 }, { scale: 1.2 }, { scale: 1 }], { ms: 340, retraso: j * 95 });
      });
      void api.cinta(texto('cuatro.linea'), { ms: 650 });
      await fx.pausa(1000);
    }

    async function pintar(foto, eventos, { entrada } = {}) {
      if (!foto.view) return;
      const estreno = entrada || eventos.some(({ type }) => type === 'start');
      const puesta = eventos.find(({ type }) => type === 'place');
      if (vista && (puesta || estreno)) toques.limpiar();
      const antes = vista;
      vista = foto.view;
      duelo.pintar(foto, eventos);
      tiras.forEach(({ cifra }, i) => (cifra.textContent = String(21 - [...vista.board].filter((dueno) => dueno === String(i)).length)));
      for (const nodo of columnas) nodo.classList.remove('cu-ultima');
      if (antes && puesta && !estreno && !fichas.querySelector(`[data-celda="${puesta.at}"]`)) await soltar(puesta);
      asentar();
      if (!enTurno()) toques.limpiar();
      if (puesta && puesta.seat !== api.yo) api.anunciar(texto('cuatro.puso', { nombre: api.nombre(puesta.seat), n: puesta.col + 1 }));
      if (estreno) {
        api.sonar('barajar');
        void fx.animar(caja, [{ opacity: 0, translate: '0 40px', scale: 0.94 }, { opacity: 1, translate: '0 0', scale: 1 }], { muelle: 'vivo' });
      }
      if (vista.lines.length && eventos.some(({ type }) => type === 'win-line')) await celebrar();
      else trazar(false);
    }

    return {
      pintar,
      destruir() {
        pasos.quitar();
        duelo.quitar();
      },
    };
  }

  Mesa.registrar('cuatro', {
    reglas: T['cuatro.reglas'],
    opciones: [Duelo.empieza()],
    motivos: { ...Duelo.motivos, line: T['cuatro.linea'], full_board: T['cuatro.motivo.full_board'] },
    errores: { column_full: T['cuatro.llena'] },
    montar,
  });
}
