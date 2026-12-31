const Casillas = (() => {
  Nucleo.estilo('cs-estilo', `
.cs-casilla{position:relative;min-width:0!important;min-height:0!important;padding:0;border:0;border-radius:0;background:none;cursor:pointer;touch-action:none}
.cs-casilla:disabled{cursor:default;opacity:1}
.cs-poner[hidden]{display:none!important}
.du .cs-poner{flex:1 0 auto;padding:0 14px}
.cs-ficha{flex:none;width:26px;height:26px;background:center/contain no-repeat;transition:rotate .5s,opacity .3s}
.cs-tira{flex:1;min-width:0;display:flex;align-items:center;gap:8px;font-size:.86rem;font-weight:700;line-height:1.15}
.cs-tira span:last-child{min-width:0;text-wrap:balance}
@container (min-aspect-ratio:11/10){.cs-tira{min-height:40px}.du .cs-poner{width:100%}}
`);

  function crear(api, { tablero, nodos, vale, prever, enviar, extra = [] }) {
    let avisado = false;
    let enviando = false;
    let duelo = null;
    const mandarUna = async (at) => {
      if (enviando || !vale(at)) return false;
      enviando = true;
      const bien = await api.actuar(enviar(at));
      enviando = false;
      return bien;
    };
    const boton = api.el('button', { type: 'button', class: 'du-boton du-oro cs-poner', hidden: true, onclick: () => {
      const at = toques.elegido();
      toques.limpiar();
      if (at !== null) void mandarUna(at);
    } }, api.texto('casillas.poner'));
    const toques = Duelo.dosToques((at, firme) => {
      const visible = at !== null && vale(at);
      prever(visible ? at : null);
      boton.hidden = !visible || !firme;
      if (!visible || !firme) return;
      api.sonar('coger');
      if (!avisado) duelo.aviso(api.texto('casillas.otra'));
      avisado = true;
    }, mandarUna);
    const pasos = api.flechas(tablero, '.cs-casilla');
    const quitarLupa = api.lupa(tablero, { puede: () => api.meToca && nodos.some((_nodo, at) => vale(at)), alElegir: (casilla) => vale(Number(casilla)) && toques.elegir(Number(casilla)) });
    const deEvento = ({ target }) => {
      const nodo = target.closest?.('.cs-casilla');
      return nodo ? Number(nodo.dataset.casilla) : null;
    };
    tablero.addEventListener('click', (evento) => {
      const at = deEvento(evento);
      if (at !== null && vale(at)) void toques.tocar(evento, at);
    });
    tablero.addEventListener('pointerover', (evento) => {
      const at = deEvento(evento);
      if (evento.pointerType === 'mouse' && api.meToca) toques.mirar(evento, at);
    });
    tablero.addEventListener('pointerleave', (evento) => evento.pointerType === 'mouse' && toques.limpiar());
    return {
      mando: [...extra, boton],
      limpiar: toques.limpiar,
      repasar: () => pasos.repasar(),
      unir: (uno) => (duelo = uno),
      quitar() {
        pasos.quitar();
        quitarLupa();
        duelo?.quitar();
      },
    };
  }

  const letra = (col) => 'ABCDEFGHJKLMNOPQRSTUVWXYZ'[col];
  const rotulo = (at, lado) => `${letra(at % lado)}${lado - Math.floor(at / lado)}`;

  async function posar(api, ficha) {
    api.sonar('ficha');
    api.vibrar(10);
    await api.fx.animar(ficha, [{ scale: 1.9, opacity: 0, translate: '0 -16px' }, { scale: 1, opacity: 1, translate: '0 0' }], { muelle: 'vivo' });
  }

  return { crear, rotulo, posar };
})();
