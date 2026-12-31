{
  const { el, texto, cuantos, icono, dibujo } = Nucleo;
  const F = Tapete52;
  const PICA = 'M0-46C12-26 43-11 43 13C43 28 31 36 20 35C13 34 7 30 4 24C5 34 9 41 17 45H-17C-9 41-5 34-4 24C-7 30-13 34-20 35C-31 36-43 28-43 13C-43-11-12-26 0-46Z';
  const LIMITE = 10;
  const COLORES = ['#8ed0ff', '#ffc069'];

  const FONDO = `<svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="${PICA}" transform="scale(1.5)" stroke-width="1.5"/><path d="M0-96L83-48V48L0 96L-83 48V-48Z"/><path d="M0-88L76-44V44L0 88L-76 44V-44Z" stroke-dasharray="5 6"/></svg>`;
  const BOLSA = '<svg viewBox="-12 -13 24 26" class="pi-bolsa" aria-hidden="true"><path d="M-4-7C-11-2-11 11-7 11H7C11 11 11-2 4-7Z" fill="#e8b765" stroke="#1d1a2b" stroke-width="1.6" stroke-linejoin="round"/><path d="M-5-11C-2-9 2-9 5-11L4-6H-4Z" fill="#c98b3c" stroke="#1d1a2b" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const ESCUDO = `<svg viewBox="-60 -62 120 124" aria-hidden="true"><path d="M0-56L48-38C50 6 34 38 0 56C-34 38-50 6-48-38Z" fill="#2f55b8" stroke="#1d1a2b" stroke-width="5" stroke-linejoin="round"/><path d="M0-56L48-38C50 6 34 38 0 56Z" fill="#23418f"/><path d="${PICA}" fill="#fff" transform="translate(0 -3) scale(.62)"/></svg>`;

  Nucleo.estilo('pi-estilo', `
.pi-lados{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 12px}
.pi-lado{display:grid;grid-template-columns:auto 1fr;align-items:baseline;gap:3px 6px;text-align:left;min-width:0}
.pi-lado span{white-space:nowrap;color:var(--c)}
.pi-lado>.pi-nombre{grid-column:1/-1;overflow:hidden;text-overflow:ellipsis}
.pi-lado>b{font:800 1.3rem/1 var(--display)}
.pi-lado>.pi-llevan{text-align:right;font:800 .88rem/1 var(--t-font);color:var(--c)}
.pi-barra{grid-column:1/-1;height:8px;border-radius:8px;background:rgb(255 255 255/.18);overflow:hidden;display:flex}
.pi-barra i{width:var(--w);background:var(--c);transition:width .5s cubic-bezier(.2,.8,.2,1)}
.pi-barra i+i{background:repeating-linear-gradient(115deg,#e8b765 0 3px,#9c6a22 3px 6px)}
.pi-sacos{grid-column:1/-1;display:flex;align-items:center;gap:4px;font-size:.7rem}
.pi-bolsa{width:14px;height:15px;flex:none}
.pi-puntos{display:flex;gap:2px;flex:1;min-width:0;max-width:72px}
.pi-puntos i{flex:1;min-width:0;height:8px;border-radius:2px;background:rgb(255 255 255/.22)}
.pi-puntos .pi-si{background:#e8b765}
.pi-puntos[data-alerta=si] .pi-si{background:#ff8b6b}
.pi-triunfo{display:flex;flex-direction:column;align-items:center;gap:3px;width:58px;padding:5px 2px;border-radius:14px;background:rgb(0 0 0/.22);font:650 .68rem/1.15 var(--t-font);color:#fff}
.pi-triunfo>i{position:relative;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:#fff;box-shadow:0 2px 6px rgb(0 0 0/.4)}
.pi-triunfo .pi-llave{position:absolute;right:-5px;bottom:-4px;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:#ffd668;color:#1d1a2b}
.pi-triunfo[data-abierta=si] .pi-llave{background:#2f9e62;color:#fff}
.mz-marcas .pi-meta{background:rgb(20 12 26/.82)}
.mz-marcas .pi-meta[data-va=justo]{background:#1d6b3e}
.mz-marcas .pi-meta[data-va=pasa]{background:#8a5a12}
.mz-marcas .pi-meta[data-va=roto]{background:#a01d2c}
.pi-fichas{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
.f5 .pi-ficha{min-height:44px;padding:0;border:0;border-radius:13px;font:800 1.2rem/1 var(--display);background:#fff;color:#1d1a2b;box-shadow:inset 0 0 0 1.5px rgb(40 30 80/.25)}
.f5 .pi-ficha:first-child{font-size:.92rem;color:#fff;background:linear-gradient(180deg,#4b4578,#241f47)}
.f5 .pi-ficha[aria-pressed=true]{color:#1d1a2b;background:linear-gradient(180deg,#ffe89c,#f6c04a);box-shadow:inset 0 0 0 3px #7d4f0b;translate:0 -2px}
.pi-cabeza,.pi-pie{display:flex;flex-direction:column;gap:9px}
.pi-dichas{display:flex;justify-content:center;gap:5px 12px;flex-wrap:wrap;font-size:.82rem;font-weight:650}
.pi-dichas span{display:inline-flex;gap:4px;align-items:center}
.pi-dichas b{min-width:22px;height:22px;padding:0 5px;border-radius:7px;display:grid;place-items:center;background:#1d1a2b;color:#fff}
.pi-duelo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.pi-columna{display:flex;flex-direction:column;gap:5px;padding:10px;border-radius:15px;background:rgb(50 30 90/.07);font-size:.86rem;font-variant-numeric:tabular-nums}
.pi-columna[data-hecho=si]{background:linear-gradient(180deg,#dcf5e4,#c3ead1)}
.pi-columna[data-hecho=no]{background:linear-gradient(180deg,#fde3df,#f8cbc6)}
.pi-columna h3{margin:0;font-size:.95rem;display:flex;justify-content:space-between;gap:6px}
.pi-columna p{display:flex;justify-content:space-between;gap:6px;margin:0}
.pi-columna .pi-gran{align-items:baseline;border-top:1.5px solid rgb(30 20 60/.25);padding-top:6px;font-weight:750}
.pi-gran b{font:800 1.5rem/1 var(--display)}
@container (max-aspect-ratio:1/1) and (max-height:700px){.pi .f5-panel{gap:6px}.pi-dichas{display:none}}
@container (min-aspect-ratio:1/1){.pi-lados{grid-template-columns:minmax(0,1fr)}.pi-fichas{grid-template-columns:repeat(7,1fr);gap:5px 7px}.pi-lado>.pi-nombre{grid-column:1}.pi-lado>b{text-align:right}.pi-lado>.pi-barra{grid-column:1;align-self:center}.pi-lado>.pi-llevan{grid-column:2;grid-row:2}.pi-cabeza{flex-direction:row;justify-content:center;gap:4px 16px}.pi-pie{flex-direction:row;align-items:center}.pi-pie>*{flex:1}}
@container (min-aspect-ratio:1/1) and (max-height:380px){.pi-columna{padding:6px 9px;gap:2px;font-size:.8rem}.pi-gran b{font-size:1.2rem}}
`);

  function portada() {
    const { palo, figura } = Baraja.pieza;
    return `<defs><linearGradient id="pi-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3e64c4"/><stop offset=".55" stop-color="#27407a"/><stop offset="1" stop-color="#111b3b"/></linearGradient><clipPath id="pi-corte"><path d="M150 32C182 88 262 128 262 196C262 246 214 262 186 246C190 280 206 300 226 312H74C94 300 110 280 114 246C86 262 38 246 38 196C38 128 118 88 150 32Z"/></clipPath></defs><rect width="300" height="400" fill="url(#pi-cielo)"/><g stroke="#8fb4ff" stroke-opacity=".28" stroke-width="3">${Array.from({ length: 16 }, (_nada, i) => `<path d="M150 190L${(150 + 320 * Math.cos((i * Math.PI) / 8)).toFixed(0)} ${(190 + 320 * Math.sin((i * Math.PI) / 8)).toFixed(0)}"/>`).join('')}</g><path d="M150 22C186 82 272 122 272 197C272 252 222 272 194 258C200 284 214 300 242 322H58C86 300 100 284 106 258C78 272 28 252 28 197C28 122 114 82 150 22Z" fill="#ffd668" stroke="#211a2c" stroke-width="5"/><g clip-path="url(#pi-corte)"><rect x="30" y="20" width="240" height="300" fill="#fffdf7"/><g transform="translate(0 44) scale(1.5)">${figura('picas', 'K')}</g></g><path d="M0 338C70 318 230 318 300 338V400H0Z" fill="#0f1732"/>${[62, 121, 179, 238].map((x, i) => palo('picas', x, 366, 0.4, i % 2 ? '#ffd668' : '#fff')).join('')}`;
  }

  const suBando = (vista, api) => (api.yo === null ? null : vista.players[api.yo].side);
  const vaDe = (bid, tricks) => (bid === null ? 'espera' : bid === 0 && tricks ? 'roto' : tricks > bid ? 'pasa' : tricks === bid ? 'justo' : 'falta');
  const decir = (bid) => (bid === 0 ? texto('picas.nil') : String(bid));

  Mesa.registrar('picas', {
    color: '#27407a',
    portada,
    sinRotulo: true,
    antihorario: false,
    menu: () => [Baraja.menu()],
    equipos: (i) => i % 2,
    opciones: [F.opcion('picas.target', [250, 500], 250)],
    motivos: { target: ({ options }) => texto('picas.motivo.target', { n: options.target }), floor: texto('picas.motivo.floor'), abandon: texto('picas.motivo.abandon') },
    errores: { ...Object.fromEntries(['bad_bid', 'not_broken'].map((clave) => [clave, texto(`picas.error.${clave}`)])), ...Object.fromEntries(['must_follow', 'not_your_card', 'wrong_phase'].map((clave) => [clave, texto(`corazones.error.${clave}`)])) },
    estado: F.estado((vista, api) => (vista.phase === 'bid' ? (api.meToca ? texto('picas.puja.toca') : '') : undefined)),
    montar(raiz, api) {
      const { fx } = api;
      const triunfo = el('div', { class: 'pi-triunfo', role: 'img' }, el('i', {}, F.simbolo('p', 24), el('span', { class: 'pi-llave' })), el('span', { 'aria-hidden': 'true' }));

      const lados = (vista) => {
        const mio = suBando(vista, api);
        return (mio === 1 ? [1, 0] : [0, 1]).map((side, i) => ({ side, mio: side === mio, color: COLORES[i], nombre: mio === null ? texto('m.equipo', { n: 'AB'[side] }) : texto(side === mio ? 'picas.nosotros' : 'picas.ellos') }));
      };

      function pintarTriunfo(abierta) {
        triunfo.dataset.abierta = abierta ? 'si' : 'no';
        triunfo.setAttribute('aria-label', texto(abierta ? 'picas.abiertas.voz' : 'picas.cerradas.voz'));
        triunfo.querySelector('.pi-llave').replaceChildren(icono(abierta ? 'visto' : 'candado', { tam: 13, grosor: 2.8 }));
        triunfo.lastChild.textContent = texto(abierta ? 'picas.abiertas' : 'picas.cerradas');
      }

      function sacos(n) {
        return el('span', { class: 'pi-sacos' }, dibujo(BOLSA), el('span', { class: 'pi-puntos', data: { alerta: n >= 7 ? 'si' : 'no' } }, Array.from({ length: LIMITE }, (_nada, i) => el('i', { class: i < n ? 'pi-si' : '' }))), String(n));
      }

      function panelPuja(vista) {
        const pareja = vista.players[api.yo].partner;
        const suya = vista.bids[pareja];
        let elegida = null;
        const nota = el('p', {}, texto('picas.puja.ayuda'));
        const confirmar = el('button', { type: 'button', class: 'mz-boton mz-oro', disabled: true, onclick: () => api.actuar({ type: 'bid', tricks: elegida }) }, texto('picas.puja.elige'));
        const fichas = Array.from({ length: 14 }, (_nada, n) => el('button', { type: 'button', class: 'pi-ficha', 'aria-pressed': 'false', 'aria-label': n ? cuantos('picas.bazas', n) : texto('picas.nil.voz'), onclick: () => {
          elegida = n;
          fichas.forEach((ficha, i) => ficha.setAttribute('aria-pressed', String(i === n)));
          confirmar.disabled = false;
          confirmar.textContent = n ? cuantos('picas.pido', n) : texto('picas.pido.nil');
          nota.textContent = n === 0 ? texto('picas.nil.ayuda') : suya === null ? texto('picas.puja.ayuda') : texto('picas.puja.contrato', { n: n + suya });
          api.sonar('coger');
        } }, n ? String(n) : texto('picas.nil')));
        const dichas = [1, 2, 3].map((paso) => (api.yo + paso) % 4).filter((i) => vista.bids[i] !== null);
        return el('div', { class: 'f5-panel' }, el('div', { class: 'pi-cabeza' }, el('p', { class: 'f5-titulo' }, texto('picas.puja')), dichas.length ? el('div', { class: 'pi-dichas' }, dichas.map((i) => el('span', {}, i === pareja ? texto('picas.pareja') : F.corto(api.nombre(i)), el('b', {}, decir(vista.bids[i]))))) : null), el('div', { class: 'pi-fichas' }, fichas), el('div', { class: 'pi-pie' }, nota, confirmar));
      }

      function cuenta(vista, { rows, score, bags }) {
        const orden = lados(vista);
        const mia = orden[0].mio ? rows[orden[0].side] : null;
        const titulo = !mia ? texto('picas.fin.mano', { n: vista.summary.round }) : texto(mia.made ? 'picas.fin.cumplis' : 'picas.fin.fallais');
        const linea = (rotulo, valor) => el('p', {}, el('span', {}, rotulo), el('b', {}, F.signo(valor)));
        return F.papel(titulo, el('div', { class: 'pi-duelo' }, orden.map(({ side, nombre }) => {
          const { bid, tricks, made, contract, nils, fine } = rows[side];
          return el('div', { class: 'pi-columna', data: { paso: 1, hecho: made ? 'si' : 'no' } }, el('h3', {}, nombre, el('span', {}, `${tricks}/${bid}`)), linea(texto(made ? 'picas.fin.contrato' : 'picas.fin.roto'), contract), nils.map((nil) => linea(texto('picas.fin.nil', { nombre: F.quien(api, nil.seat) }), nil.made ? 100 : -100)), Array.from({ length: fine / -100 }, () => linea(texto('picas.fin.bolsas'), -100)), el('p', {}, el('span', {}, texto('picas.bolsas')), el('b', {}, `${bags[side]}/${LIMITE}`)), el('p', { class: 'pi-gran' }, el('span', {}, texto('picas.fin.total')), F.contador(score[side], (n) => F.signo(n).replace('+', ''))));
        })), texto('picas.fin.pie', { n: vista.options.target }));
      }

      function detalle(vista) {
        const orden = lados(vista);
        return [
          vista.history.length ? el('div', {}, el('h3', {}, texto('picas.historia')), F.tabla(orden.map(({ nombre }) => nombre), vista.history.map((fila, i) => ({ rotulo: texto('corazones.mano', { n: i + 1 }), valores: orden.map(({ side }) => `${fila[side].tricks}/${fila[side].bid}  ${F.signo(fila[side].added)}`) })).concat({ rotulo: texto('corazones.col.total'), valores: orden.map(({ side }) => String(vista.score[side])), clase: 'f5-total' }))) : null,
          el('p', {}, texto('picas.detalle')),
        ];
      }

      const mesa = F.montar(raiz, api, {
        clase: 'pi',
        tinta: 'azul',
        fondo: FONDO,
        bazas: true,
        triunfo: 'p',
        cuenta,
        detalle,
        explicar(vista) {
          const { clave, datos } = F.norma(vista);
          return clave === 'sigue' ? texto('corazones.c.sigue.largo', datos) : texto('picas.error.not_broken');
        },
        marcador(vista) {
          const orden = lados(vista);
          const pujando = vista.phase === 'bid';
          return {
            contenido: el('span', { class: 'f5-losa' }, el('span', { class: 'pi-lados' }, orden.map(({ side, nombre, color }) => {
              const meta = vista.contract[side];
              const hechas = vista.won[side];
              const tope = Math.max(meta, hechas, 1);
              return el('span', { class: 'pi-lado', style: { '--c': color } }, el('span', { class: 'pi-nombre' }, nombre), el('b', {}, String(vista.score[side]).replace('-', '−')), el('span', { class: 'pi-llevan' }, pujando ? `·/${meta}` : `${hechas}/${meta}`), el('span', { class: 'pi-barra' }, el('i', { style: { '--w': `${(Math.min(hechas, meta) / tope) * 100}%` } }), el('i', { style: { '--w': `${(Math.max(0, hechas - meta) / tope) * 100}%` } })), sacos(vista.bags[side]));
            }))),
            rotulo: orden.map(({ side, nombre }) => texto('picas.marcador', { nombre, puntos: vista.score[side], hechas: vista.won[side], meta: vista.contract[side], bolsas: vista.bags[side] })).join('. '),
          };
        },
        marcas({ bid, tricks }) {
          const va = vaDe(bid, tricks);
          return { nodo: el('span', { class: 'pi-meta', data: { va } }, va === 'justo' ? icono('visto', { tam: 11, grosor: 3.4 }) : va === 'roto' ? icono('cerrar', { tam: 11, grosor: 3.4 }) : null, bid === null ? '?' : bid === 0 ? `${texto('picas.nil')}${tricks ? ` ${tricks}` : ''}` : `${tricks}/${bid}`, F.voz(texto('picas.hechas'))) };
        },
        async alGanar({ winner }) {
          const vista = mesa.actual();
          const { bid, tricks } = vista.players[winner];
          if (bid !== 0 || tricks !== 1) return;
          void fx.sacudir(mesa.nodo, 7);
          api.vibrar([60, 40, 90]);
          await mesa.cartel({ titulo: texto('picas.nil.roto'), detalle: texto(winner === api.yo ? 'picas.nil.roto.tuyo' : 'picas.nil.roto.de', { nombre: api.nombre(winner) }), asiento: winner, tono: 'mal', sonido: 'explosion', motas: 'humo', ms: 640 });
        },
        alRepartir: () => pintarTriunfo(false),
        al: {
          async bid({ seat, tricks }) {
            api.globo(seat, tricks ? cuantos('picas.voz', tricks) : texto('picas.voz.nil'), 1900);
            api.sonar('ficha');
            void fx.latir(api.avatar(seat), 0.14);
            if (tricks) await fx.pausa(260);
            else await mesa.cartel({ titulo: texto('picas.voz.nil'), detalle: texto('picas.nil.promete', { nombre: api.nombre(seat) }), asiento: seat, tono: 'noche', ms: 460 });
          },
          async phase({ phase }, vista) {
            if (phase !== 'play') return;
            mesa.mandar(null);
            const total = vista.contract[0] + vista.contract[1];
            await mesa.cartel({ titulo: texto('picas.empieza', { a: vista.contract[lados(vista)[0].side], b: vista.contract[lados(vista)[1].side] }), detalle: total > 13 ? texto('picas.pelea') : cuantos('picas.sobran', 13 - total), arriba: dibujo(ESCUDO), tono: 'noche', motas: null, ms: 620 });
          },
          async broken({ seat }) {
            pintarTriunfo(true);
            fx.particulas('chispas', triunfo, { cuantas: 26 });
            void fx.sacudir(triunfo, 6);
            api.sonar('voltear');
            mesa.flotar(texto('picas.rompe'), mesa.centro);
            api.anunciar(texto('picas.rompe.de', { nombre: api.nombre(seat) }));
            await fx.pausa(400);
          },
          async score({ rows }, vista) {
            const mia = rows[suBando(vista, api) ?? 0];
            for (const nil of rows.flatMap(({ nils }) => nils)) if (nil.made) await mesa.cartel({ titulo: texto('picas.nil.hecho'), detalle: texto('picas.nil.hecho.de', { nombre: api.nombre(nil.seat) }), asiento: nil.seat, tono: 'oro', motas: 'confeti', sonido: 'moneda', ms: 700 });
            if (api.yo === null) return;
            if (mia.fine) await mesa.cartel({ titulo: texto('picas.bolsas.multa'), detalle: texto('picas.bolsas.multa.pie', { n: -mia.fine }), arriba: dibujo(BOLSA), tono: 'mal', sonido: 'error', motas: 'humo', ms: 700 });
            else await mesa.cartel({ titulo: texto(mia.made ? 'picas.fin.cumplis' : 'picas.fin.fallais'), detalle: `${mia.tricks}/${mia.bid}`, tono: mia.made ? 'bien' : 'mal', sonido: mia.made ? 'listo' : 'error', motas: mia.made ? 'confeti' : null, ms: 560 });
          },
        },
        asentar(vista) {
          pintarTriunfo(vista.broken);
          if (vista.phase === 'bid' && api.meToca) mesa.mandar(`b${vista.round}`, () => panelPuja(vista));
          else mesa.mandar(null);
        },
      });
      mesa.izquierda.append(triunfo);
      pintarTriunfo(false);
      return mesa.instancia;
    },
  });
}
