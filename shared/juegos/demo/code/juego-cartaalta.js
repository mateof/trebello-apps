Nucleo.estilo('ca-estilo', `
.ca{position:absolute;inset:0;display:grid;grid-template-rows:minmax(0,1fr) auto;--naipe:clamp(58px,min(21cqw,24cqh),118px)}
.ca-centro{position:relative}
.ca-mazo{position:absolute!important;left:18px;top:26px;--naipe:clamp(38px,min(12cqw,17cqh),72px)}
.ca-mesa{position:absolute;inset:0}
.ca-mesa .naipe{position:absolute;left:calc(50% + var(--x)*1cqw);top:calc(50% + var(--y)*1cqh);margin:calc(var(--naipe)*-.77) 0 0 calc(var(--naipe)*-.5)}
.ca-mesa.fx-encima::after{content:"";position:absolute;inset:14% 10%;border:3px dashed rgb(255 255 255/.7);border-radius:28px}
`);

Mesa.registrar('cartaalta', {
  color: '#1e7a5a',
  portada: PortadasBaraja.brisca.dibujo,
  reglas: T['demo.reglas'],
  opciones: [
    { id: 'bazas', tipo: 'eleccion', etiqueta: T['demo.bazas'], valores: [3, 5, 7, 10].map((n) => ({ valor: n, etiqueta: String(n) })), inicial: 5 },
    { id: 'comodin', tipo: 'interruptor', etiqueta: T['demo.comodin'], ayuda: T['demo.comodin.a'], inicial: false },
    { id: 'parejas', tipo: 'interruptor', etiqueta: T['demo.parejas'], inicial: false, si: (_opciones, asientos) => asientos === undefined || asientos === 4 },
  ],
  equipos: (i, asientos, opciones) => (opciones.parejas && asientos === 4 ? i % 2 : null),
  motivos: { bazas: T['demo.motivo'] },
  montar(raiz, api) {
    const { el, fx } = api;
    const mesa = el('div', { class: 'ca-mesa' });
    const pila = Baraja.mazo(el('div', { class: 'ca-mazo' }));
    const abajo = el('div', {});
    raiz.append(el('div', { class: 'ca' }, el('div', { class: 'ca-centro' }, pila.nodo, mesa), abajo));
    const mano = api.yo === null ? null : Baraja.mano(abajo, { destinos: () => mesa, alJugar: (carta) => api.actuar({ tipo: 'jugar', carta }) });
    function ponerEnMesa({ asiento, carta }) {
      const naipe = Baraja.carta(carta);
      const angulo = Math.PI / 2 - (api.relativo(asiento) / api.asientos) * Math.PI * 2;
      naipe.style.setProperty('--x', (Math.cos(angulo) * 25).toFixed(1));
      naipe.style.setProperty('--y', (Math.sin(angulo) * 20).toFixed(1));
      naipe.style.rotate = `${((asiento * 37) % 17) - 8}deg`;
      mesa.append(naipe);
      return naipe;
    }

    function asentar(vista) {
      pila.pintar(vista.mazo);
      mano?.pintar(vista.mano, { activa: api.meToca });
      vista.cuentas.forEach((cartas, i) => api.marcas(i, { cartas, puntos: vista.bazas[i] }));
    }

    async function pintar(foto, eventos, { entrada }) {
      const vista = foto.view;
      if (entrada || eventos.some((evento) => evento.type === 'reparto')) {
        api.sonar('barajar');
        await fx.flip(raiz, () => asentar(vista), { entra: pila.nodo, escalonado: 70, arco: 0.2 });
      }
      for (const evento of eventos) {
        if (evento.type === 'jugada') {
          const origen = evento.asiento === api.yo ? null : api.avatar(evento.asiento);
          await fx.flip(raiz, () => {
            abajo.querySelector(`[data-carta="${evento.carta}"]`)?.remove();
            ponerEnMesa(evento);
          }, { entra: origen, arco: 0.22, muelle: 'vivo' });
          api.sonar('carta');
        }
        if (evento.type === 'baza') {
          await fx.pausa(700);
          api.sonar('moneda');
          fx.particulas('chispas', api.avatar(evento.asiento));
          void fx.latir(api.avatar(evento.asiento));
          await fx.flip(raiz, () => mesa.replaceChildren(), { sale: api.avatar(evento.asiento), escalonado: 40 });
        }
      }
      const enMesa = [...mesa.children].map((naipe) => naipe.dataset.carta).join();
      if (enMesa !== vista.mesa.map((jugada) => jugada.carta).join()) {
        mesa.replaceChildren();
        vista.mesa.forEach(ponerEnMesa);
      }
      asentar(vista);
    }

    return { pintar, destruir: () => mano?.quitar() };
  },
});
