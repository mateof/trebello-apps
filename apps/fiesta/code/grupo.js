const Corro = (() => {
  const { el, icono, texto } = Nucleo;

  const ESTILO = `
.gr{position:absolute;inset:0;border-radius:inherit;overflow:hidden;color:#fff8e8}
.gr-tapado{padding-bottom:var(--gr-tapa,0px)!important}
.gr-linea{display:flex;gap:6px;width:100%;align-items:stretch}
.gr .gr-linea input{flex:1;min-width:0;height:46px;border-radius:14px;border:2px solid rgb(255 255 255/.85);background:#fffaf0;color:#241a2e;font:650 16px/1.2 var(--t-font);padding:0 .8rem;box-shadow:0 3px 0 rgb(0 0 0/.28);user-select:text;-webkit-user-select:text}
.gr .gr-linea input::placeholder{color:#6b6072;opacity:1}
.gr .gr-linea input:focus-visible{outline:none;border-color:#ffc93c;box-shadow:0 0 0 3px rgb(255 201 60/.55),0 3px 0 rgb(0 0 0/.28)}
.gr .gr-enviar{flex:none;width:48px;height:46px;min-height:46px;padding:0;border-radius:14px;border:0;display:grid;place-items:center;background:linear-gradient(180deg,#ffdf85,#f1ae2c);color:#2b1a05;box-shadow:0 3px 0 #a86c10}
.gr .gr-enviar:active{transform:translateY(2px)}
.gr-tiempo{height:6px;border-radius:9px;background:rgb(0 0 0/.28);overflow:hidden}
.gr-tiempo i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#ffe48f,#ffc02e);transform-origin:0 50%;transition:background-color .3s}
.gr-tiempo[data-apura] i{background:#ff6a4d}
.gr-tiempo[hidden]{display:block;visibility:hidden}
.gr-puntos{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.gr-puntos li{display:flex;align-items:center;gap:6px;padding:4px 10px 4px 5px;border-radius:99px;background:rgb(255 250 240/.95);color:#241a2e;font:650 .82rem/1.1 var(--t-font);max-width:148px}
.gr-puntos span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gr-puntos b{color:#1b6b3c;font-weight:800}
.gr-cara{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:var(--c);color:#fff;font:800 .62rem/1 var(--t-font);box-shadow:inset 0 0 0 1.5px rgb(255 255 255/.55)}
.gr-espera{display:inline-flex;gap:5px;align-items:center}
.gr-espera i{width:9px;height:9px;border-radius:50%;background:currentColor;opacity:.4}
.gr-nota{display:grid;place-items:center;border-radius:11px;box-shadow:0 3px 6px rgb(0 0 0/.4);font:800 17px/1 var(--t-font);white-space:nowrap}
.gr-estampa svg{display:block;width:100%;height:100%}
@media (prefers-reduced-motion:no-preference){.gr-espera i{animation:gr-late 1.2s ease-in-out infinite}.gr-espera i:nth-child(2){animation-delay:.16s}.gr-espera i:nth-child(3){animation-delay:.32s}@keyframes gr-late{40%{opacity:1;translate:0 -4px}}}
`;

  function preparar(id, css) {
    Nucleo.estilo('gr-estilo', ESTILO);
    Nucleo.estilo(id, css);
  }

  function linea({ etiqueta, ejemplo = etiqueta, max = 40, alEnviar }) {
    const campo = el('input', { type: 'text', maxlength: max, 'aria-label': etiqueta, placeholder: ejemplo, autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'send' });
    let ocupada = false;
    const nodo = el('form', {
      class: 'gr-linea',
      onsubmit: async (evento) => {
        evento.preventDefault();
        const escrito = campo.value.trim();
        if (!escrito || ocupada) return;
        ocupada = true;
        const vale = await alEnviar(escrito);
        ocupada = false;
        if (vale) campo.value = '';
        else campo.select();
        campo.focus({ preventScroll: true });
      },
    }, campo, el('button', { type: 'submit', class: 'gr-enviar', 'aria-label': texto('m.enviar'), onpointerdown: (evento) => evento.preventDefault() }, icono('enviar')));
    return { nodo, campo, vaciar: () => (campo.value = '') };
  }

  function tiempo(api) {
    const relleno = el('i', {});
    const nodo = el('div', { class: 'gr-tiempo', 'aria-hidden': 'true', hidden: true }, relleno);
    let hasta = null;
    let total = 1;
    let vacia = null;
    const pintar = () => {
      nodo.hidden = hasta === null;
      if (hasta === null) return;
      const queda = Math.max(0, hasta - api.ahora());
      nodo.toggleAttribute('data-apura', queda < 10000);
    };
    const reloj = setInterval(pintar, 200);
    return {
      nodo,
      poner(nuevo, duracion) {
        if (nuevo !== hasta) total = duracion ?? Math.max(1000, (nuevo ?? 0) - api.ahora());
        if (nuevo !== hasta) {
          vacia?.cancel();
          vacia = nuevo === null ? null : relleno.animate([{ transform: 'none' }, { transform: 'scaleX(0)' }], { duration: total, fill: 'both' });
        }
        hasta = nuevo;
        if (vacia) vacia.currentTime = total - Math.max(0, hasta - api.ahora());
        pintar();
      },
      quitar: () => clearInterval(reloj),
    };
  }

  function conTeclado(raiz, alCambiar) {
    const medir = () => {
      const caja = raiz.getBoundingClientRect();
      const { arriba, alto } = Nucleo.visible();
      const escribe = document.activeElement?.matches?.('input') && raiz.contains(document.activeElement);
      const tapa = escribe ? Math.max(0, Math.round(caja.bottom - (arriba + alto))) : 0;
      const puesta = tapa > 40 ? Math.min(tapa, caja.height - 170) : 0;
      raiz.style.setProperty('--gr-tapa', `${puesta}px`);
      raiz.classList.toggle('gr-tapado', puesta > 0);
      alCambiar?.();
    };
    const pronto = () => setTimeout(medir, 60);
    const soltar = trebello.on('viewport', medir);
    raiz.addEventListener('focusin', pronto);
    raiz.addEventListener('focusout', pronto);
    return () => soltar?.();
  }

  const cara = (api, i, medidas = { tam: 24 }) => el('i', { class: 'gr-cara', 'aria-hidden': 'true', style: { '--a': api.color(i), '--c': api.color(i) } }, api.cara(i, medidas));

  function puntos(api, ganados) {
    const orden = [...ganados].sort((a, b) => b.points - a.points);
    const conNombre = orden.length < 5;
    return el('ul', { class: 'gr-puntos' }, orden.map(({ seat, points }) => el('li', { 'aria-label': `${api.nombre(seat)}: +${points}` }, cara(api, seat), conNombre ? el('span', {}, api.nombre(seat)) : null, el('b', {}, `+${points}`))));
  }

  const marca = (signo, puntuacion, etiqueta) => el('span', { role: 'img', 'aria-label': `${etiqueta}, ${puntuacion}` }, `${signo} ${puntuacion}`);

  const espera = () => el('span', { class: 'gr-espera', 'aria-hidden': 'true' }, el('i', {}), el('i', {}), el('i', {}));

  function estampas(e) {
    Nucleo.estilo('gr-estilo', ESTILO);
    const TONOS = ['#d5432f', '#2f74c8', '#2b9159', '#c98211', '#8446b8'];
    const LETRAS = ['T', 'L', 'X', 'A', 'I'];
    return {
      persona: (i, x, y, tam = 44) => e.pon(el('i', { class: 'gr-cara', style: { '--c': TONOS[i], 'font-size': `${tam * 0.42}px` } }, LETRAS[i]), x, y, { ancho: tam, alto: tam, z: 8 }),
      nota: (escrito, x, y, { tono = '#fffaf0', tinta = '#241a2e', ancho = 92, alto = 36, z = 5 } = {}) => e.pon(el('span', { class: 'gr-nota', style: { background: tono, color: tinta } }, escrito), x, y, { ancho, alto, z }),
      dibujo: (codigo, x, y, ancho, alto = ancho, z = 4) => e.pon(el('span', { class: 'gr-estampa' }, Nucleo.dibujo(codigo)), x, y, { ancho, alto, z }),
    };
  }

  return { preparar, linea, tiempo, conTeclado, cara, puntos, marca, espera, estampas };
})();
