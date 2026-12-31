{
  const { el, dibujo, texto } = Nucleo;
  const M = MotorDosmil;

  const ESTILO = `
.dm{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;gap:8px;touch-action:none;user-select:none;-webkit-user-select:none}
.dm-cifras{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(100%,var(--lado))}
.dm-cifra{position:relative;display:flex;flex-direction:column;align-items:center;padding:.35rem .3rem .4rem;border-radius:14px;background:var(--hoja);border:1.5px solid var(--filo);line-height:1.1}
.dm-cifra span{font-size:.76rem;font-weight:650;color:var(--tinta-2)}
.dm-cifra b{font:800 1.3rem/1.15 var(--display);font-variant-numeric:tabular-nums}
.dm-cifra.dm-hecha{background:var(--marca);border-color:transparent}.dm-cifra.dm-hecha b,.dm-cifra.dm-hecha span{color:#2a2100}
.dm-suma{position:absolute;right:8px;top:4px;font:800 1rem/1 var(--display);color:var(--bien);pointer-events:none}
.dm-tablero{--lado:min(100cqw,calc(100cqh - 150px),470px);--hueco:calc(var(--lado)*.024);--c:calc((var(--lado) - var(--hueco)*(var(--n) + 1))/var(--n));position:relative;flex:none;width:var(--lado);height:var(--lado);border-radius:calc(var(--lado)*.045);background:light-dark(#3c2a63,#120c22);box-shadow:inset 0 3px 0 rgb(0 0 0/.25)}
.dm{--lado:min(100cqw,calc(100cqh - 150px),470px)}
.dm-hueco,.dm-ficha{position:absolute;left:var(--hueco);top:var(--hueco);width:var(--c);height:var(--c);border-radius:calc(var(--c)*.17);translate:calc((var(--c) + var(--hueco))*var(--x)) calc((var(--c) + var(--hueco))*var(--y))}
.dm-hueco{background:rgb(255 255 255/.09)}
.dm-ficha{transition:translate .13s cubic-bezier(.3,.75,.35,1);z-index:1}
.dm-ficha.dm-debajo{z-index:0}
.dm-ficha i{position:absolute;inset:0;display:grid;place-items:center;border-radius:inherit;font:800 calc(var(--c)*var(--letra))/1 var(--display);font-style:normal;letter-spacing:-.02em;background:var(--fondo);color:var(--sobre);box-shadow:inset 0 calc(var(--c)*-.055) 0 rgb(0 0 0/.17),inset 0 calc(var(--c)*.035) 0 rgb(255 255 255/.4)}
.dm-ficha.dm-meta i{box-shadow:inset 0 calc(var(--c)*-.055) 0 rgb(0 0 0/.17),0 0 0 3px #fff,0 0 22px 4px #ffd25e}
.dm-flechas{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:min(100%,var(--lado))}
.dm .dm-flecha{display:grid;place-items:center;min-height:50px;padding:0;border-radius:14px;border:1.5px solid var(--filo);background:var(--hoja);color:var(--j-tinta)}
.dm .dm-flecha:hover{background:var(--hoja-2)}
.dm .dm-flecha.dm-consejo{background:var(--marca);color:#2a2100}
@container (min-aspect-ratio:1/1){.dm,.dm-tablero{--lado:min(100cqh,calc(100cqw - 92px))}.dm{display:grid;grid-template:1fr auto/auto 80px;justify-content:center;gap:8px 12px}.dm-tablero{grid-row:1/3}.dm-cifras{grid-area:1/2;grid-template-columns:1fr;width:auto;align-self:start}.dm-cifra{padding:.2rem}.dm-cifra b{font-size:1.1rem}.dm-flechas{grid-area:2/2;grid-template-columns:1fr 1fr;width:auto;gap:5px}.dm .dm-flecha{min-height:46px}}
@media (prefers-reduced-motion:reduce){.dm-ficha{transition:none}}
`;

  const COLORES = [
    ['#e9e3f7', '#3c2a63'],
    ['#cfe6fb', '#173a66'],
    ['#8fd3f4', '#0f3557'],
    ['#4fb8e8', '#08243d'],
    ['#2f7fe0', '#fff'],
    ['#5a55d6', '#fff'],
    ['#8b45cf', '#fff'],
    ['#c23bb0', '#fff'],
    ['#e0407c', '#fff'],
    ['#ff8a4c', '#3d1500'],
    ['#ffcf3f', '#3d2a00'],
    ['#7be08c', '#0b3517'],
    ['#26304a', '#ffd93b'],
  ];
  const colorDe = (valor) => COLORES[Math.min(valor, COLORES.length) - 1];
  const TRAZOS = { izquierda: 'M15 5 8 12l7 7', arriba: 'm5 15 7-7 7 7', abajo: 'm5 9 7 7 7-7', derecha: 'm9 5 7 7-7 7' };
  const TECLAS = { ArrowLeft: 'izquierda', ArrowUp: 'arriba', ArrowRight: 'derecha', ArrowDown: 'abajo', a: 'izquierda', w: 'arriba', d: 'derecha', s: 'abajo' };
  const RECORRIDO_MINIMO = 22;
  const DESLIZAR = 130;

  const fichaSuelta = (x, y, lado, valor) => `<g transform="translate(${x} ${y})"><rect width="${lado}" height="${lado}" rx="${lado * 0.17}" fill="${colorDe(valor)[0]}"/><path d="M${lado * 0.17} ${lado * 0.05}h${lado * 0.66}" stroke="#fff" stroke-opacity=".5" stroke-width="${lado * 0.05}" stroke-linecap="round"/><text x="${lado / 2}" y="${lado * 0.66}" font-size="${lado * (valor > 6 ? 0.38 : 0.48)}" font-weight="800" text-anchor="middle" fill="${colorDe(valor)[1]}">${2 ** valor}</text></g>`;
  const figura = (interior) => () => dibujo(`<svg viewBox="0 0 112 112"><g font-family="var(--display)">${interior}</g></svg>`);
  const flechaDibujada = (x, y) => `<path d="M${x} ${y}h16m-6-6 6 6-6 6" fill="none" stroke="var(--tinta)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;

  Pasatiempos.registrar('dosmil', {
    color: '#a8328f',
    portada: () =>
      `<g font-family="Avenir Next, Roboto, Helvetica, Arial, sans-serif"><rect width="320" height="240" fill="#a8328f"/><g fill="#fff" opacity=".09"><rect x="-20" y="150" width="120" height="120" rx="22" transform="rotate(-14 40 210)"/><rect x="232" y="-34" width="130" height="130" rx="22" transform="rotate(16 300 30)"/></g><g transform="translate(58 22) rotate(-5 100 100)"><rect x="-8" y="-1" width="212" height="212" rx="22" fill="#24163f"/><rect x="-8" y="-8" width="212" height="212" rx="22" fill="#3c2a63"/>${[[0, 0, 1], [1, 0, 2], [0, 1, 4], [1, 1, 5], [2, 0, 0], [2, 1, 7], [0, 2, 0], [1, 2, 9], [2, 2, 0]].map(([x, y, valor]) => (valor ? fichaSuelta(x * 66 + 2, y * 66 + 2, 60, valor) : `<rect x="${x * 66 + 2}" y="${y * 66 + 2}" width="60" height="60" rx="10" fill="#fff" fill-opacity=".09"/>`)).join('')}</g><g transform="translate(196 122) rotate(9 45 45)"><rect x="-5" y="-5" width="100" height="100" rx="20" fill="#fff"/>${fichaSuelta(0, 0, 90, 11).replace('2048', '×2')}</g></g>`,
    niveles: Object.entries(M.NIVELES).map(([id, { lado, meta }]) => ({ id, etiqueta: texto(`p.nivel.${id}`), detalle: texto('dosmil.n.detalle', { tamano: `${lado} × ${lado}`, meta: 2 ** meta }) })),
    nivelInicial: 'facil',
    diario: (_dia, semana) => ['facil', 'facil', 'normal', 'facil', 'facil', 'normal', 'normal'][semana],
    medida: { por: 'puntos', mayorEsMejor: true },
    relojAlJugar: true,
    ayuda: [
      { titulo: texto('dosmil.ayuda.1.titulo'), texto: texto('dosmil.ayuda.1'), figura: figura(`${fichaSuelta(8, 34, 42, 2)}${fichaSuelta(62, 34, 42, 5)}<path d="M84 92H30m8-8-8 8 8 8" fill="none" stroke="var(--tinta)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`) },
      { titulo: texto('dosmil.ayuda.2.titulo'), texto: texto('dosmil.ayuda.2'), figura: figura(`${fichaSuelta(6, 14, 34, 3)}${fichaSuelta(44, 14, 34, 3)}${flechaDibujada(86, 31)}${fichaSuelta(34, 58, 46, 4)}`) },
      { titulo: texto('dosmil.ayuda.3.titulo'), texto: texto('dosmil.ayuda.3'), figura: figura(`${fichaSuelta(18, 18, 76, 9)}`) },
      { titulo: texto('dosmil.ayuda.4.titulo'), texto: texto('dosmil.ayuda.4'), figura: figura(`${fichaSuelta(6, 6, 32, 1)}${fichaSuelta(40, 6, 32, 3)}${fichaSuelta(74, 6, 32, 5)}${fichaSuelta(6, 40, 32, 2)}${fichaSuelta(40, 40, 32, 4)}${fichaSuelta(74, 40, 32, 7)}${fichaSuelta(6, 74, 32, 3)}${fichaSuelta(40, 74, 32, 6)}${fichaSuelta(74, 74, 32, 9)}`) },
    ],
    async montar(raiz, api) {
      Nucleo.estilo('dm-estilo', ESTILO);
      const { lado, meta, deshacer: limite } = M.NIVELES[api.nivel];
      const claveMejor = `mejor-${api.nivel}`;
      let estado = api.estado ? M.leer(api.estado) : M.empezar(api.semilla, lado);
      let mejor = api.ajuste(claveMejor) ?? 0;
      let fichas = new Map();
      let pendiente = null;
      let gesto = null;
      let acabada = Boolean(estado.cerrada);
      let preguntando = false;
      if (!api.estado) api.guardar(M.escribir(estado));

      const cifra = (rotulo) => {
        const valor = el('b', {}, '0');
        return { valor, nodo: el('div', { class: 'dm-cifra' }, el('span', {}, texto(rotulo)), valor) };
      };
      const puntos = cifra('dosmil.puntos');
      const record = cifra('dosmil.mejor');
      const objetivo = cifra('dosmil.meta');
      const tablero = el('div', { class: 'dm-tablero', role: 'img', style: { '--n': lado } }, estado.tablero.map((_valor, celda) => el('div', { class: 'dm-hueco', style: { '--x': celda % lado, '--y': Math.floor(celda / lado) } })));
      const flechas = Object.fromEntries(['izquierda', 'arriba', 'abajo', 'derecha'].map((rumbo) => [rumbo, el('button', { type: 'button', class: 'dm-flecha', data: { rumbo }, 'aria-label': texto(`dosmil.${rumbo}`), onclick: () => jugada(rumbo) }, dibujo(`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${TRAZOS[rumbo]}"/></svg>`))]));
      const caja = el('div', { class: 'dm' }, el('div', { class: 'dm-cifras' }, puntos.nodo, record.nodo, objetivo.nodo), tablero, el('div', { class: 'dm-flechas', role: 'group', 'aria-label': texto('dosmil.flechas') }, Object.values(flechas)));
      raiz.replaceChildren(caja);

      const situar = (nodo, celda) => {
        nodo.style.setProperty('--x', celda % lado);
        nodo.style.setProperty('--y', Math.floor(celda / lado));
      };
      const vestir = (nodo, valor) => {
        const [fondo, sobre] = colorDe(valor);
        const cifras = String(2 ** valor).length;
        for (const [clave, dato] of Object.entries({ '--fondo': fondo, '--sobre': sobre, '--letra': [0.54, 0.5, 0.4, 0.31, 0.25, 0.21][cifras - 1] })) nodo.style.setProperty(clave, dato);
        nodo.firstChild.textContent = String(2 ** valor);
        nodo.classList.toggle('dm-meta', valor >= meta);
      };
      const crearFicha = (celda, valor) => {
        const nodo = el('div', { class: 'dm-ficha', 'aria-hidden': 'true' }, el('i'));
        situar(nodo, celda);
        vestir(nodo, valor);
        return nodo;
      };

      function colocarTodo() {
        for (const nodo of tablero.querySelectorAll('.dm-ficha')) nodo.remove();
        fichas = new Map(estado.tablero.flatMap((valor, celda) => (valor ? [[celda, crearFicha(celda, valor)]] : [])));
        tablero.append(...fichas.values());
      }

      function pintar() {
        puntos.valor.textContent = estado.puntos.toLocaleString();
        record.valor.textContent = Math.max(mejor, estado.puntos).toLocaleString();
        objetivo.valor.textContent = String(2 ** meta);
        objetivo.nodo.classList.toggle('dm-hecha', estado.lograda);
        const filas = Array.from({ length: lado }, (_nada, fila) => estado.tablero.slice(fila * lado, (fila + 1) * lado).map((valor) => (valor ? 2 ** valor : texto('dosmil.hueco'))).join(', '));
        tablero.setAttribute('aria-label', `${texto('dosmil.tablero')}: ${filas.join('; ')}`);
        for (const flecha of Object.values(flechas)) flecha.classList.remove('dm-consejo');
        const quedan = limite - estado.deshechos;
        api.herramientas([
          { id: 'deshacer', icono: 'deshacer', etiqueta: texto('p.deshacer'), cuenta: String(quedan), inactiva: !quedan || !api.puedeDeshacer(), alPulsar: deshacer },
          { id: 'pista', icono: 'idea', etiqueta: texto('p.pista'), cuenta: api.pistas || null, alPulsar: aconsejar },
          ...(estado.lograda ? [{ id: 'acabar', icono: 'bandera', etiqueta: texto('dosmil.acabar'), primaria: true, alPulsar: () => void acabar() }] : []),
        ]);
      }

      function rematar() {
        if (!pendiente) return;
        const { reloj, hacer } = pendiente;
        clearTimeout(reloj);
        pendiente = null;
        hacer();
      }

      function jugada(rumbo) {
        if (acabada || preguntando) return;
        rematar();
        if (acabada || preguntando) return;
        const salida = M.mover(estado.tablero, lado, rumbo);
        if (!salida.cambia) {
          void Efectos.animar(tablero, [{ translate: '0 0' }, { translate: { izquierda: '-6px 0', derecha: '6px 0', arriba: '0 -6px', abajo: '0 6px' }[rumbo] }, { translate: '0 0' }], { ms: 160 });
          return;
        }
        api.reloj.arrancar();
        const brote = M.brotar(salida.tablero, api.semilla, estado.turno);
        const recienLograda = !estado.lograda && salida.tablero.some((valor) => valor >= meta);
        estado = { ...estado, tablero: brote.tablero, puntos: estado.puntos + salida.puntos, turno: estado.turno + 1, lograda: estado.lograda || recienLograda };
        api.apuntar(M.escribir(estado), { progreso: Math.min(1, Math.max(...estado.tablero) / meta) });
        const quedan = new Map();
        const sobran = [];
        const fundidas = [];
        for (const { de, a, funde } of salida.pasos) {
          const nodo = fichas.get(de);
          situar(nodo, a);
          if (funde) {
            nodo.classList.add('dm-debajo');
            sobran.push(nodo);
            fundidas.push(a);
          } else quedan.set(a, nodo);
        }
        fichas = quedan;
        api.sonar(fundidas.length ? 'ficha' : 'tic');
        if (fundidas.length) api.vibrar(12);
        const hacer = () => {
          for (const nodo of sobran) nodo.remove();
          for (const celda of fundidas) {
            vestir(fichas.get(celda), salida.tablero[celda]);
            void Efectos.animar(fichas.get(celda).firstChild, [{ scale: 0.9 }, { scale: 1.17, offset: 0.45 }, { scale: 1 }], { ms: 210 });
          }
          const nueva = crearFicha(brote.celda, brote.valor);
          fichas.set(brote.celda, nueva);
          tablero.append(nueva);
          void Efectos.animar(nueva.firstChild, [{ scale: 0, opacity: 0 }, { scale: 1.06, opacity: 1, offset: 0.75 }, { scale: 1 }], { ms: 190 });
          if (salida.puntos) flotar(salida.puntos);
          pintar();
          api.anunciar(texto('dosmil.jugada', { puntos: estado.puntos }));
          if (recienLograda) void celebrar();
          else if (!M.puedeMover(estado.tablero, lado)) void atascar();
        };
        pendiente = { hacer, reloj: setTimeout(rematar, DESLIZAR) };
      }

      function flotar(cuantos) {
        const nodo = el('span', { class: 'dm-suma', 'aria-hidden': 'true' }, `+${cuantos}`);
        puntos.nodo.append(nodo);
        void Efectos.animar(nodo, [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -26px' }], { ms: 620 }).then(() => nodo.remove());
      }

      const fichaMayor = () => fichas.get(estado.tablero.indexOf(Math.max(...estado.tablero)));

      async function celebrar() {
        preguntando = true;
        api.sonar('listo');
        Efectos.brillar(fichaMayor());
        Efectos.particulas('chispas', fichaMayor(), { cuantas: 34 });
        await Efectos.pausa(650);
        const sigue = await api.confirmar({ titulo: texto('dosmil.lograda', { meta: 2 ** meta }), detalle: texto('dosmil.lograda.d'), aceptar: texto('dosmil.acabar'), cancelar: texto('dosmil.sumar') });
        preguntando = false;
        if (sigue) void acabar();
        else if (!M.puedeMover(estado.tablero, lado)) void atascar();
      }

      async function atascar() {
        const quedan = limite - estado.deshechos;
        if (quedan > 0 && api.puedeDeshacer()) {
          preguntando = true;
          api.sonar('error');
          await Efectos.pausa(350);
          const vuelve = await api.confirmar({ titulo: texto('dosmil.sinhueco'), detalle: Nucleo.cuantos('dosmil.sinhueco.d', quedan), aceptar: texto('p.deshacer'), cancelar: texto('dosmil.acabar') });
          preguntando = false;
          if (vuelve) {
            deshacer();
            return;
          }
        }
        void acabar();
      }

      async function acabar() {
        if (acabada) return;
        rematar();
        acabada = true;
        api.reloj.parar();
        estado = { ...estado, cerrada: true };
        api.guardar(M.escribir(estado));
        api.decidir(resultado());
        mejor = Math.max(mejor, estado.puntos);
        api.ponerAjuste(claveMejor, mejor);
        const orden = [...fichas].sort(([a], [b]) => estado.tablero[b] - estado.tablero[a]);
        await Promise.all(orden.map(([, nodo], i) => Efectos.animar(nodo.firstChild, estado.lograda ? [{ scale: 1 }, { scale: 1.14, filter: 'brightness(1.25)' }, { scale: 1 }] : [{ filter: 'saturate(1)' }, { filter: 'saturate(.25)' }], { ms: 380, retraso: i * 45, dejar: !estado.lograda })));
        cerrar();
      }

      const resultado = () => ({ ganada: estado.lograda, puntos: estado.puntos });

      function cerrar() {
        void api.terminar({ ...resultado(), titular: estado.lograda ? undefined : texto('dosmil.sinhueco'), mensaje: estado.lograda ? undefined : texto('dosmil.casi', { meta: 2 ** meta }), detalles: [[texto('dosmil.mayor'), String(2 ** Math.max(...estado.tablero))]] });
      }

      function deshacer() {
        rematar();
        if (acabada || preguntando) return;
        const { deshechos } = estado;
        if (deshechos >= limite) return;
        const previo = api.deshacer();
        if (!previo) return;
        estado = { ...M.leer(previo), deshechos: deshechos + 1 };
        api.guardar(M.escribir(estado));
        api.sonar('coger');
        colocarTodo();
        pintar();
      }

      function aconsejar() {
        rematar();
        if (acabada || preguntando) return;
        const rumbo = M.consejo(estado.tablero, lado);
        if (!rumbo) return;
        api.pista({ coste: 0 });
        pintar();
        flechas[rumbo].classList.add('dm-consejo');
        void Efectos.latir(flechas[rumbo], 0.16);
        api.mensaje(texto(`dosmil.pista.${rumbo}`), { evita: tablero });
      }

      caja.addEventListener('pointerdown', (evento) => {
        if (evento.target.closest('button') || evento.button !== 0) return;
        gesto = { x: evento.clientX, y: evento.clientY };
        caja.setPointerCapture(evento.pointerId);
      });
      caja.addEventListener('pointermove', (evento) => {
        if (!gesto) return;
        const dx = evento.clientX - gesto.x;
        const dy = evento.clientY - gesto.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < RECORRIDO_MINIMO) return;
        gesto = null;
        jugada(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'derecha' : 'izquierda') : dy > 0 ? 'abajo' : 'arriba');
      });
      const soltar = () => (gesto = null);
      caja.addEventListener('pointerup', soltar);
      caja.addEventListener('pointercancel', soltar);
      const alTeclear = (evento) => {
        const rumbo = TECLAS[evento.key] ?? TECLAS[evento.key.toLowerCase()];
        if (!rumbo || evento.ctrlKey || evento.metaKey || document.querySelector('.mz-hoja[open]') || raiz.inert) return;
        evento.preventDefault();
        jugada(rumbo);
      };
      document.addEventListener('keydown', alTeclear);

      colocarTodo();
      pintar();
      void Efectos.animar(tablero, [{ opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1 }], { muelle: 'vivo' });
      if (estado.cerrada) cerrar();
      else if (!M.puedeMover(estado.tablero, lado)) void atascar();
      return {
        destruir() {
          if (pendiente) clearTimeout(pendiente.reloj);
          pendiente = null;
          if (estado.puntos > mejor) api.ponerAjuste(claveMejor, estado.puntos);
          document.removeEventListener('keydown', alTeclear);
        },
      };
    },
  });
}
