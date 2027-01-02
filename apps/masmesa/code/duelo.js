const Duelo = (() => {
  Nucleo.estilo('du-estilo', `
.du{--tiras:88px;--lado:min(100cqw,100cqh - var(--tiras));position:absolute;inset:0;display:grid;grid-template:"suya" auto "centro" auto "fila" auto/minmax(0,100cqw);gap:4px;justify-items:center;place-content:center;color:#fff8e8;font-family:var(--t-font)}
.du-centro{grid-area:centro;position:relative;width:var(--ancho,var(--lado));z-index:2}
.du-tira{position:relative;isolation:isolate;display:flex;align-items:center;gap:7px;min-height:36px;min-width:0;padding:3px 4px 3px 7px;border-radius:13px;background:rgb(22 14 26/.5);box-shadow:inset 0 1px 0 rgb(255 255 255/.12),0 0 0 1px rgb(0 0 0/.2)}
.du-tira::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;background:rgb(22 14 26/.48);box-shadow:inset 0 0 0 1.5px #ffd668,0 0 18px rgb(255 214 104/.28);opacity:0;transition:opacity .25s}
.du-suya{grid-area:suya;width:100%}
.du-fila{grid-area:fila;display:flex;gap:5px;width:100%;min-width:0}
.du-mia{flex:1}
.du-activa{box-shadow:none}.du-activa::before{opacity:1}
.du-libre{flex:1;min-width:0}
.du-mando{display:flex;align-items:center;gap:5px;min-height:44px}
.du-mando:empty{display:none}
.du .du-boton{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:44px;height:44px;min-height:0;padding:0 10px;border:0;border-radius:14px;color:#fff8e8;font:700 .92rem/1.1 var(--t-font);background:linear-gradient(rgb(255 255 255/.16),rgb(255 255 255/.05)),rgb(22 14 26/.62);box-shadow:inset 0 1px 0 rgb(255 255 255/.24),0 3px 6px -1px rgb(0 0 0/.45);touch-action:manipulation}
.du .du-boton:active:not(:disabled){translate:0 1px;box-shadow:inset 0 1px 3px rgb(0 0 0/.5)}
.du .du-boton:disabled{opacity:.4}
.du .du-boton:focus-visible,.du [data-casilla]:focus-visible{outline:3px solid #ffd668;outline-offset:-3px;z-index:4}
.du .du-boton.du-oro{background:linear-gradient(#ffe39a,#f0b336);color:#2b1a05}
.du-nota{flex:1;min-width:0;font-size:.85rem;font-weight:650;line-height:1.2;text-wrap:balance;text-shadow:0 1px 2px rgb(0 0 0/.5)}
.du-aviso{grid-area:suya;position:absolute;left:50%;bottom:0;translate:-50% 0;width:max-content;max-width:calc(100% - 20px);padding:.55rem .95rem;border-radius:16px;background:rgb(24 15 28/.94);color:#fff8e8;font-weight:700;font-size:.88rem;line-height:1.22;text-align:center;text-wrap:balance;box-shadow:0 0 0 1.5px #ffd668,0 12px 24px -6px rgb(0 0 0/.7);z-index:50;pointer-events:none}
.du-oferta{grid-area:fila;position:absolute;inset:-3px 0 auto;z-index:52;display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;padding:3px 5px 3px 12px;border-radius:18px;background:rgb(24 15 28/.96);box-shadow:0 0 0 1.5px #ffd668,0 14px 26px -6px rgb(0 0 0/.75)}
.du-oferta p{flex:1 1 130px;margin:0;font-weight:700;font-size:.88rem;line-height:1.2}
.du-tablas{padding:.12rem .5rem;border-radius:99px;background:#ffd668;color:#2b1a05;font-size:.74rem;font-weight:800;white-space:nowrap}
@container (min-aspect-ratio:11/10){
.du{--lado:min(100cqh - 6px,100cqw - 116px);grid-template:"centro suya" auto "centro fila" minmax(0,1fr)/minmax(0,var(--ancho,var(--lado))) minmax(108px,min(270px,100cqw - var(--ancho,var(--lado)) - 8px));gap:8px;place-content:center;height:100%}
.du-centro{align-self:center}
.du-oferta{inset:auto 0 0;padding:10px;justify-content:center;text-align:center}
.du-aviso{bottom:auto;top:0;max-width:100%;padding:.5rem .6rem;border-radius:13px;font-size:.82rem}
.du-fila{flex-direction:column-reverse}
.du-mia{flex:none}
.du-mando{flex:1;flex-wrap:wrap;align-content:center;justify-content:center}
.du-nota{flex:1 1 100%;text-align:center}
}
@container (max-width:460px) and (min-aspect-ratio:11/10){.du-tira{flex-wrap:wrap;justify-content:center;padding:4px}}
`);

  async function rendirse({ confirmar, texto, actuar, foto, yo }) {
    if (await confirmar({ titulo: texto('duelo.rendirse.titulo'), detalle: texto(foto.seats[1 - yo]?.bot ? 'duelo.rendirse.maquina' : 'duelo.rendirse.detalle'), aceptar: texto('duelo.rendirse'), peligro: true })) await actuar({ type: 'resign' });
  }

  const menuRendirse = (api) => [{
    icono: 'bandera',
    etiqueta: api.texto('duelo.rendirse'),
    alPulsar: () => {
      if (api.meToca) void rendirse(api);
      else trebello.ui.toast(api.texto('duelo.espera.rendirse'), 'info');
    },
  }];

  function armar(raiz, api, { clase, tablas = false, centro, suya, mia, mando = [] }) {
    const { el, fx, texto } = api;
    const abajo = api.yo ?? 0;
    const arriba = 1 - abajo;
    const etiquetas = [0, 1].map(() => el('span', { class: 'du-tablas', hidden: true }, texto('duelo.pide')));
    const tiras = [];
    tiras[arriba] = el('div', { class: 'du-tira du-suya' }, suya, etiquetas[arriba]);
    tiras[abajo] = el('div', { class: 'du-tira du-mia' }, mia, etiquetas[abajo]);
    const bandera = api.yo === null ? null : el('button', { type: 'button', class: 'du-boton', 'aria-label': texto(tablas ? 'duelo.opciones' : 'duelo.rendirse'), onclick: () => void opciones() }, api.icono('bandera'));
    const hueco = el('div', { class: 'du-centro' }, centro);
    const nodo = el('div', { class: `du ${clase}` }, tiras[arriba], hueco, el('div', { class: 'du-fila' }, tiras[abajo], el('div', { class: 'du-mando' }, mando, bandera)));
    raiz.append(nodo);
    let oferta = null;
    let pildora = null;
    let reloj = 0;

    async function opciones() {
      if (!api.meToca) {
        aviso(texto(tablas ? 'duelo.espera' : 'duelo.espera.rendirse'));
        return;
      }
      if (!tablas) {
        await rendirse(api);
        return;
      }
      const puede = api.foto.view?.draw?.canOffer;
      const elegida = await api.elegir({
        titulo: texto('duelo.opciones'),
        opciones: [
          { valor: 'tablas', etiqueta: texto('duelo.ofrecer'), detalle: texto(puede ? 'duelo.ofrecer.detalle' : 'duelo.ofrecer.no'), dibujo: api.icono('gente', { tam: 26 }), inactiva: !puede },
          { valor: 'rendirse', etiqueta: texto('duelo.rendirse'), detalle: texto('duelo.rendirse.gana'), dibujo: api.icono('bandera', { tam: 26 }) },
        ],
      });
      if (elegida === 'tablas' && (await api.actuar({ type: 'offer_draw' }))) aviso(texto('duelo.ofrecidas'));
      if (elegida === 'rendirse') await rendirse(api);
    }

    function aviso(mensaje) {
      clearTimeout(reloj);
      pildora?.remove();
      const nueva = el('div', { class: 'du-aviso', 'aria-hidden': 'true' }, mensaje);
      pildora = nueva;
      nodo.append(nueva);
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
        { class: 'du-oferta', role: 'group', 'aria-label': texto('duelo.oferta', { nombre: api.nombre(arriba) }) },
        el('p', {}, texto('duelo.oferta', { nombre: api.nombre(arriba) })),
        el('button', { type: 'button', class: 'du-boton', onclick: () => void api.actuar({ type: 'decline_draw' }) }, texto('duelo.rechazar')),
        el('button', { type: 'button', class: 'du-boton du-oro', onclick: () => void api.actuar({ type: 'accept_draw' }) }, texto('duelo.aceptar')),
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
          if (type === 'draw-offer') api.globo(seat, texto('duelo.globo.ofrece'));
          if (type === 'draw-declined') api.globo(seat, texto('duelo.globo.no'));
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

  const empieza = (clave = 'duelo.empieza') => ({
    id: 'starts',
    tipo: 'eleccion',
    etiqueta: T[clave],
    valores: [{ valor: 'random', etiqueta: T['duelo.azar'] }, { valor: 'seat0', etiqueta: T['duelo.asiento1'] }, { valor: 'seat1', etiqueta: T['duelo.asiento2'] }],
    contraMaquina: [{ valor: 'random', etiqueta: T['duelo.azar'] }, { valor: 'seat0', etiqueta: T['duelo.tu'] }, { valor: 'seat1', etiqueta: T['duelo.maquina'] }],
    inicial: 'random',
  });

  const imagen = (marcado) => `url("data:image/svg+xml,${encodeURIComponent(marcado)}")`;
  const comunes = { resign: T['duelo.motivo.resign'], agreement: T['duelo.motivo.agreement'], threefold: T['duelo.motivo.threefold'], abandon: T['duelo.motivo.abandon'], timeout: T['duelo.motivo.timeout'] };

  return { armar, menuRendirse, mover, dosToques, empieza, imagen, motivos: comunes, dibujos: {} };
})();
