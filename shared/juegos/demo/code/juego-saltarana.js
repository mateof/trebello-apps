Nucleo.estilo('sr-estilo', `
.sr{position:absolute;inset:0;display:grid;place-items:center}
.sr-tablero{display:grid;grid:repeat(4,1fr)/repeat(4,1fr);width:min(88cqw,88cqh);aspect-ratio:1;padding:10px;border-radius:20px;background:#5b3520;box-shadow:0 18px 26px -10px rgb(0 0 0/.6),inset 0 1px 0 rgb(255 255 255/.3);touch-action:none}
.sr .sr-casilla{position:relative;display:grid;place-items:center;padding:0;min-height:0;border:0;border-radius:0;background:#f0d9ae}
.sr .sr-casilla:is(:nth-child(8n+2),:nth-child(8n+4),:nth-child(8n+5),:nth-child(8n+7)){background:#a96a3b}
.sr-casilla.fx-destino::after{content:"";position:absolute;width:30%;aspect-ratio:1;border-radius:50%;background:rgb(20 90 50/.75);box-shadow:0 0 0 3px rgb(255 255 255/.8)}
.sr-casilla.fx-encima{box-shadow:inset 0 0 0 5px #ffd668}
.sr-ficha{width:74%;aspect-ratio:1;border-radius:50%;position:relative;z-index:1;cursor:grab;background:radial-gradient(circle at 35% 28%,color-mix(in oklab,var(--c) 45%,#fff),var(--c) 55%,color-mix(in oklab,var(--c) 60%,#000));box-shadow:0 5px 0 color-mix(in oklab,var(--c) 45%,#000),0 10px 12px rgb(0 0 0/.45),inset 0 0 0 5px rgb(255 255 255/.22)}
.sr-ficha[data-de="1"]::after{content:"";position:absolute;inset:30%;border-radius:50%;border:4px solid rgb(255 255 255/.75)}
.sr-ficha.fx-elegida{translate:0 -8px;box-shadow:0 0 0 4px #ffd668,0 18px 16px rgb(0 0 0/.4)}
.sr-dado{position:absolute;right:8px;top:8px}
`);

Mesa.registrar('saltarana', {
  color: '#b2402f',
  portada: PortadasTablero.damas.dibujo,
  reglas: T['demo.reglas'],
  motivos: { captura: T['demo.captura'] },
  montar(raiz, api) {
    const { el, fx } = api;
    let vista = null;
    const casillas = Array.from({ length: 16 }, (_nada, i) => el('button', { type: 'button', class: 'sr-casilla', data: { casilla: i } }));
    const tablero = el('div', { class: 'sr-tablero', role: 'group' }, api.yo === 1 ? casillas.toReversed() : casillas);
    const dado = fx.dado({ tam: 28, valor: 3 });
    raiz.append(el('div', { class: 'sr' }, tablero), el('div', { class: 'sr-dado' }, dado.nodo));
    let siguiente = 0;
    const nuevas = (dueno) => el('span', { class: 'sr-ficha', style: { '--c': dueno ? '#2b2636' : '#f1e2c4' }, data: { pieza: `p${siguiente}`, fx: `p${siguiente++}`, de: dueno } });
    const casillaDe = (pieza) => casillas.findIndex((casilla) => casilla.querySelector(`[data-pieza="${pieza}"]`));
    const jugadas = api.jugadas(tablero, {
      puede: () => api.meToca,
      legales: (pieza) => vista.legales[casillaDe(pieza)] ?? [],
      alMover: (pieza, a) => api.actuar({ de: casillaDe(pieza), a: Number(a) }),
    });
    const pasos = api.flechas(tablero, '.sr-casilla');

    function asentar() {
      vista.tablero.forEach((dueno, i) => {
        const actual = casillas[i].querySelector('.sr-ficha');
        if (dueno === null) actual?.remove();
        else if (actual?.dataset.de !== String(dueno)) casillas[i].replaceChildren(nuevas(dueno));
        casillas[i].setAttribute('aria-label', `${api.texto('demo.casilla', { n: i + 1 })}${dueno === null ? '' : `, ${api.texto('demo.ficha', { nombre: api.nombre(dueno) })}`}`);
      });
      pasos.repasar();
    }

    async function pintar(foto, eventos) {
      for (const evento of eventos.filter(({ type }) => type === 'movida')) {
        const destino = casillas[evento.a];
        await fx.flip(tablero, () => {
          const ficha = casillas[evento.de].querySelector('.sr-ficha');
          destino.replaceChildren(ficha);
        }, { arco: 0.3, muelle: 'vivo' });
        api.sonar(evento.comida ? 'comer' : 'ficha');
        fx.particulas(evento.comida ? 'chispas' : 'polvo', destino);
        if (evento.comida) void fx.sacudir(tablero, 5);
        if (foto.view.dado !== Number(dado.nodo.dataset.valor)) await dado.tirar(evento.dado);
      }
      vista = foto.view;
      asentar();
    }

    return {
      pintar,
      destruir() {
        jugadas.quitar();
        pasos.quitar();
      },
    };
  },
});
