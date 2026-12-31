{
  const { el, svg, texto, estilo } = Nucleo;
  const COLOR = '#2a7f8f';
  const TINTAS = ['#e8590c', '#1c7ed6', '#2b8a3e', '#c2255c', '#7048e8', '#b08900', '#0b7285', '#d6336c', '#5c940d', '#4263eb', '#ae3ec9', '#c92a2a'];
  const FLECHAS = { peques: '→ ↓', facil: '→ ↓', normal: '→ ↓ ↘ ↗', dificil: '→ ↓ ↘ ↗ ← ↑ ↖ ↙' };

  const CSS = `
.sp{position:absolute;inset:0;display:grid;grid-template-rows:auto auto minmax(0,1fr);gap:8px;justify-items:center;--t:min(100cqw,calc(100cqh - 150px))}
.sp-tema{margin:0;display:flex;align-items:center;gap:8px;font:800 17px/1.2 var(--display,var(--t-font));color:var(--j-tinta,var(--tinta))}
.sp-tema small{font:700 12.5px/22px var(--t-font);padding:0 9px;border-radius:99px;background:var(--j-clara);color:var(--j-tinta,var(--tinta));font-variant-numeric:tabular-nums}
.sp-caja{position:relative;width:var(--t);height:var(--t);border-radius:18px;background:var(--hoja);box-shadow:0 0 0 1.5px var(--filo),0 10px 24px -14px var(--sombra);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.sp-rejilla{position:absolute;inset:1.6%;display:grid;grid-template-columns:repeat(var(--n),1fr);grid-template-rows:repeat(var(--n),1fr)}
.sp-rejilla .sp-letra{min-width:0;min-height:0;padding:0;border:0;background:none;color:var(--tinta);font:700 calc(var(--t)/var(--n)*.56)/1 var(--t-font);text-transform:uppercase;border-radius:50%;-webkit-tap-highlight-color:transparent;cursor:pointer;transform:none;transition:scale .14s}
.sp-rejilla .sp-letra:hover{background:none}
.sp-rejilla .sp-letra:focus-visible{outline:3px solid var(--j-tinta,var(--j));outline-offset:-3px}
.sp-rejilla .sp-letra.sp-en{scale:1.16}
.sp-rejilla .sp-letra.sp-guia{animation:sp-guia .6s ease-in-out infinite alternate;background:#ffd93b;color:#2c2200}
@keyframes sp-guia{from{scale:.86}to{scale:1.12}}
.sp-trazos{position:absolute;inset:1.6%;width:96.8%;height:96.8%;pointer-events:none;overflow:visible}
.sp-trazos line{stroke-linecap:round;stroke-width:.78;opacity:.34}
.sp-trazos .sp-vivo{stroke:var(--j);opacity:.42}
.sp-trazos .sp-mal{stroke:var(--mal);opacity:.35}
.sp-lista{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:5px 6px;justify-content:center;align-content:start;width:100%}
.sp-lista li{position:relative;padding:0 10px;border-radius:99px;background:var(--hoja);box-shadow:0 0 0 1.5px var(--filo);color:var(--tinta);font:650 14px/25px var(--t-font);transition:opacity .3s}
.sp-lista li.sp-guia{background:#ffd93b;color:#2c2200;box-shadow:0 0 0 2px #ffd93b}
.sp-lista li.sp-hallada{background:color-mix(in oklab,var(--c) 24%,var(--hoja));box-shadow:0 0 0 1.5px var(--c);text-decoration:line-through;text-decoration-thickness:2px;opacity:.8}
@container (min-aspect-ratio:1.05){.sp{grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);gap:6px 12px;--t:min(100cqh,68cqw)}.sp-caja{grid-row:1/3;grid-column:1}.sp-tema{grid-column:2;flex-direction:column;gap:4px;text-align:center}.sp-lista{grid-column:2}.sp-lista li{font-size:13px;line-height:22px;padding:0 8px}}
@media (prefers-reduced-motion:reduce){.sp-rejilla .sp-letra.sp-guia{animation:none}}
`;

  const portada = () => {
    const letras = ['SOPAL', 'TLEDU', 'RIOTN', 'AMNRA'];
    const trazo = (x1, y1, x2, y2, tinta) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${tinta}" stroke-width="42" stroke-linecap="round"/>`;
    return `<rect width="320" height="240" fill="${COLOR}"/><rect x="14" y="10" width="292" height="220" rx="24" fill="#fff"/>${trazo(48, 41, 216, 41, '#ffd166')}${trazo(272, 41, 272, 198, '#9be3c4')}${trazo(48, 146, 160, 146, '#ffb3a1')}${letras.map((fila, f) => [...fila].map((letra, i) => `<text x="${48 + i * 56}" y="${53 + f * 52.5}" font-size="34" font-weight="800" font-family="system-ui,sans-serif" text-anchor="middle" fill="#17323a">${letra}</text>`).join('')).join('')}`;
  };

  Pasatiempos.registrar('sopa', {
    color: COLOR,
    portada,
    niveles: Object.entries(MotorSopa.NIVELES).map(([id, { lado, cuantas }]) => ({ id, etiqueta: texto(`sopa.n.${id}`), detalle: texto('sopa.n.detalle', { lado, n: cuantas, flechas: FLECHAS[id] }) })),
    porIdioma: true,
    nivelInicial: 'facil',
    diario: (_dia, semana) => (semana > 4 ? 'dificil' : 'normal'),
    ayuda: [
      { titulo: texto('sopa.ayuda.1.titulo'), texto: texto('sopa.ayuda.1'), figura: () => Nucleo.dibujo('<svg viewBox="0 0 112 112" aria-hidden="true"><line x1="22" y1="56" x2="90" y2="56" stroke="#ffd166" stroke-width="30" stroke-linecap="round"/><g font-size="26" font-weight="800" font-family="system-ui,sans-serif" text-anchor="middle" fill="#17323a"><text x="22" y="65">S</text><text x="56" y="65">O</text><text x="90" y="65">L</text></g></svg>') },
      { titulo: texto('sopa.ayuda.2.titulo'), texto: texto('sopa.ayuda.2') },
      { titulo: texto('sopa.ayuda.3.titulo'), texto: texto('sopa.ayuda.3') },
      { titulo: texto('sopa.ayuda.4.titulo'), texto: texto('sopa.ayuda.4') },
    ],
    async montar(raiz, api) {
      if (!api.fijo) {
        const creada = await api.trabajar(MotorSopa.crear(api.azar, api.nivel, Temas));
        if (!creada) return {};
        api.fijar(MotorSopa.escribirFijo(creada));
      }
      const sopa = MotorSopa.leerFijo(api.fijo);
      const { lado, palabras, rejilla } = sopa;
      const halladas = String(api.estado?.h ?? '').split(',').filter(Boolean).map(Number);
      if (halladas.some((cual) => !palabras[cual])) throw new Error('word_search_damaged');
      let gesto = null;
      let ancla = null;
      let relojGuia = null;
      let acabada = false;
      estilo('sp-estilo', CSS);

      const letras = rejilla.map((letra, celda) => el('button', { type: 'button', class: 'sp-letra', 'data-celda': celda, 'aria-label': texto('sopa.celda', { letra: letra.toUpperCase(), fila: Math.floor(celda / lado) + 1, columna: (celda % lado) + 1 }) }, letra));
      const tablero = el('div', { class: 'sp-rejilla', role: 'group', 'aria-label': texto('sopa.tablero') }, letras);
      const trazos = svg('svg', { class: 'sp-trazos', viewBox: `0 0 ${lado} ${lado}`, 'aria-hidden': 'true' });
      const vivo = svg('line', { class: 'sp-vivo', visibility: 'hidden' });
      const cuenta = el('small', {});
      const fichas = palabras.map(({ palabra }, i) => el('li', { 'data-palabra': i, style: { '--c': TINTAS[i] } }, palabra));
      const caja = el('div', { class: 'sp-caja' }, trazos, tablero);
      trazos.append(vivo);
      raiz.replaceChildren(el('div', { class: 'sp', style: { '--n': lado } }, el('h2', { class: 'sp-tema' }, sopa.tema, cuenta), caja, el('ul', { class: 'sp-lista', 'aria-label': texto('sopa.lista') }, fichas)));
      const pasos = Nucleo.flechas(tablero, '.sp-letra');

      const punto = (celda) => ({ x: (celda % lado) + 0.5, y: Math.floor(celda / lado) + 0.5 });
      function estirar(linea, celdas) {
        const inicio = punto(celdas[0]);
        const fin = punto(celdas.at(-1));
        for (const [clave, valor] of [['x1', inicio.x], ['y1', inicio.y], ['x2', fin.x + (celdas.length === 1 ? 0.001 : 0)], ['y2', fin.y]]) linea.setAttribute(clave, valor);
      }

      function subrayar(cual) {
        const linea = svg('line', { stroke: TINTAS[cual] });
        estirar(linea, palabras[cual].celdas);
        trazos.prepend(linea);
        fichas[cual].classList.add('sp-hallada');
        fichas[cual].setAttribute('aria-label', texto('sopa.hallada', { palabra: palabras[cual].palabra }));
        return linea;
      }

      function contar() {
        cuenta.textContent = `${halladas.length}/${palabras.length}`;
        api.herramientas([{ id: 'pista', icono: 'idea', etiqueta: texto('p.pista'), cuenta: api.pistas || null, inactiva: acabada, alPulsar: pedirPista }]);
      }

      const guardar = () => api.guardar({ h: halladas.join() }, { progreso: halladas.length / palabras.length });

      function quitarGuia() {
        clearTimeout(relojGuia);
        for (const nodo of [...letras, ...fichas]) nodo.classList.remove('sp-guia');
      }

      function pedirPista() {
        const cual = palabras.findIndex((_una, i) => !halladas.includes(i));
        if (cual < 0) return;
        quitarGuia();
        api.pista();
        const { palabra, celdas } = palabras[cual];
        letras[celdas[0]].classList.add('sp-guia');
        fichas[cual].classList.add('sp-guia');
        api.anunciar(texto('sopa.pista', { palabra, fila: Math.floor(celdas[0] / lado) + 1, columna: (celdas[0] % lado) + 1 }));
        relojGuia = setTimeout(quitarGuia, 4000);
        contar();
      }

      function marcar(celdas) {
        for (const letra of tablero.querySelectorAll('.sp-en')) letra.classList.remove('sp-en');
        vivo.setAttribute('visibility', celdas ? 'visible' : 'hidden');
        if (!celdas) return;
        for (const celda of celdas) letras[celda].classList.add('sp-en');
        estirar(vivo, celdas);
      }

      function fallar(celdas) {
        const linea = svg('line', { class: 'sp-mal' });
        estirar(linea, celdas);
        trazos.append(linea);
        api.sonar('error');
        void api.fx.animar(linea, [{ opacity: 0.4 }, { opacity: 0 }], { ms: 420 });
        setTimeout(() => linea.remove(), 430);
      }

      async function probar(celdas) {
        marcar(null);
        const cual = MotorSopa.hallada(celdas, palabras);
        if (cual < 0 || halladas.includes(cual)) {
          if (celdas.length > 1) fallar(celdas);
          return;
        }
        halladas.push(cual);
        acabada = halladas.length === palabras.length;
        quitarGuia();
        guardar();
        if (acabada) {
          api.reloj.parar();
          api.decidir({ ganada: true });
        }
        const linea = subrayar(cual);
        api.sonar(acabada ? 'listo' : 'moneda');
        api.vibrar(12);
        api.anunciar(texto('sopa.a.hallada', { palabra: palabras[cual].palabra, n: palabras.length - halladas.length }));
        contar();
        void api.fx.latir(fichas[cual], 0.16);
        void api.fx.animar(linea, [{ opacity: 0.8 }, { opacity: 0.34 }], { ms: 420 });
        for (const celda of palabras[cual].celdas) {
          void api.fx.latir(letras[celda], 0.3);
          await api.fx.pausa(35);
        }
        if (acabada) {
          await api.fx.pausa(350);
          void api.terminar({ ganada: true });
        }
      }

      function celdaEn(evento) {
        const zona = tablero.getBoundingClientRect();
        const limitar = (valor) => Math.min(lado - 1, Math.max(0, Math.floor(valor * lado)));
        return limitar((evento.clientY - zona.top) / zona.height) * lado + limitar((evento.clientX - zona.left) / zona.width);
      }

      function anclar(celda) {
        ancla = celda;
        marcar([celda]);
        api.sonar('coger');
        api.anunciar(texto('sopa.a.desde', { letra: rejilla[celda].toUpperCase() }));
      }

      function soltarAncla() {
        ancla = null;
        marcar(null);
      }

      const alBajar = (evento) => {
        if (evento.button || gesto || acabada) return;
        const celda = celdaEn(evento);
        gesto = { id: evento.pointerId, desde: celda, celdas: [celda], previa: ancla };
        ancla = null;
        caja.setPointerCapture(evento.pointerId);
        marcar(gesto.previa === null ? gesto.celdas : MotorSopa.tramo(gesto.previa, celda, lado));
        api.sonar('coger');
      };
      const alMover = (evento) => {
        if (!gesto || evento.pointerId !== gesto.id) return;
        const celda = celdaEn(evento);
        if (celda === gesto.desde && gesto.celdas.length === 1) return;
        const celdas = MotorSopa.tramo(gesto.desde, celda, lado);
        gesto.previa = null;
        if (celdas.length === gesto.celdas.length && celdas.at(-1) === gesto.celdas.at(-1)) return;
        gesto.celdas = celdas;
        marcar(celdas);
        api.vibrar(4);
      };
      const alSubir = (evento) => {
        if (!gesto || evento.pointerId !== gesto.id) return;
        const { desde, celdas, previa } = gesto;
        gesto = null;
        if (evento.type === 'pointercancel') soltarAncla();
        else if (celdas.length > 1) void probar(celdas);
        else if (previa === null) anclar(desde);
        else if (previa === desde) soltarAncla();
        else void probar(MotorSopa.tramo(previa, desde, lado));
      };
      const alPulsar = (evento) => {
        const letra = evento.target.closest('.sp-letra');
        if (!letra || evento.detail !== 0 || acabada) return;
        const celda = Number(letra.dataset.celda);
        if (ancla === null) anclar(celda);
        else {
          const celdas = MotorSopa.tramo(ancla, celda, lado);
          ancla = null;
          void probar(celdas);
        }
      };
      const alEnfocar = (evento) => {
        if (ancla !== null && !gesto && evento.target.dataset.celda) marcar(MotorSopa.tramo(ancla, Number(evento.target.dataset.celda), lado));
      };
      const alTeclear = (evento) => {
        if (evento.key !== 'Escape' || ancla === null) return;
        evento.stopPropagation();
        soltarAncla();
      };
      caja.addEventListener('pointerdown', alBajar);
      caja.addEventListener('pointermove', alMover);
      caja.addEventListener('pointerup', alSubir);
      caja.addEventListener('pointercancel', alSubir);
      caja.addEventListener('click', alPulsar);
      caja.addEventListener('focusin', alEnfocar);
      caja.addEventListener('keydown', alTeclear);

      halladas.forEach(subrayar);
      acabada = halladas.length === palabras.length;
      contar();
      if (!api.estado) guardar();
      if (acabada) void api.terminar({ ganada: true });
      return {
        destruir() {
          clearTimeout(relojGuia);
          pasos.quitar();
        },
      };
    },
  });
}
