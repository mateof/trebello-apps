{
  const { el, texto, cuantos, icono, dibujo } = Nucleo;

  const FONDO = '<svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle r="92"/><circle r="70"/><circle r="48"/><circle r="26"/><circle r="8" fill="currentColor"/><path d="M0-98V-82M0 82V98M-98 0H-82M82 0H98M-69-69L-58-58M69 69L58 58M69-69L58-58M-69 69L-58 58"/></svg>';

  const DIANA = '<svg viewBox="-80 -70 170 140" class="po-diana" aria-hidden="true"><g stroke="#241a2e" stroke-width="4"><circle r="60" fill="#fff8e8"/><circle r="46" fill="#4b4db5"/><circle r="31" fill="#fff8e8"/><circle r="16" fill="#e2452f"/></g><path d="M-44-20A48 48 0 0 1-12-47" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><g class="po-dardo" stroke="#241a2e" stroke-width="3" stroke-linejoin="round"><path d="M0 0L40-28L46-20Z" fill="#dfe9ee"/><path d="M38-31L60-46L67-36L47-19Z" fill="#f4b32f"/><path d="M58-48L78-66L84-54L70-50L82-42L70-34L64-34Z" fill="#3f8f56"/></g></svg>';

  Nucleo.estilo('po-estilo', `
.po-libreta{display:grid;gap:4px;padding:9px 9px 7px;border-radius:9px;color:#241a2e;background:linear-gradient(90deg,transparent 13px,rgb(214 61 42/.35) 13px 14px,transparent 14px),repeating-linear-gradient(180deg,transparent 0 14px,rgb(75 77 181/.2) 14px 15px),#fffaf0;box-shadow:0 0 0 1px #cbbb98,2px 4px 0 -1px #efe3c8,0 9px 14px -4px rgb(0 0 0/.6);font:650 .74rem/1.2 var(--t-font)}
.po-escala{display:flex;align-items:flex-end;justify-content:center;gap:2px;height:22px;padding-left:12px}
.po-escala i{flex:1;max-width:11px;height:calc(18% + var(--h)*82%);border-radius:2px 2px 0 0;background:#c9c3dc}
.po-escala .po-hecha{background:#8f90d6}
.po-escala .po-esta{background:#e2452f;box-shadow:0 0 0 1.5px #241a2e}
.po-libreta span{padding-left:12px}
.po-libreta .po-cuadre{font-weight:800;font-size:.8rem}
.po-marcas{display:flex;gap:2px}
.mz-marcas .po-marcas span{padding-inline:.36rem}
.po-meta{position:relative}
.mz-marcas .po-meta{background:rgb(20 12 26/.82)}
.mz-marcas .po-meta[data-va=justo]{background:#1d6b3e}
.mz-marcas .po-meta[data-va=pasa]{background:#a3261d}
.po-mio{position:absolute;left:0;bottom:4px;display:flex;align-items:center;gap:7px;padding:5px 11px 5px 8px;border-radius:99px;background:rgb(20 12 26/.72);font:750 .82rem/1.1 var(--t-font);max-width:38%;z-index:1}
.po-mio[data-va=justo]{background:#1d6b3e}
.po-mio[data-va=pasa]{background:#a3261d}
.po-mio b{font:800 1.3rem/1 var(--display);font-variant-numeric:tabular-nums;white-space:nowrap}
.po-triunfo{display:inline-flex;align-items:center;gap:5px;font-weight:800;white-space:nowrap}
.po-triunfo svg{width:24px;height:24px}
.po-cabeza{display:flex;align-items:center;justify-content:center;gap:4px 14px;flex-wrap:wrap}
.po-fichas{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:7px}
.bz .po-ficha{min-height:50px;padding:0;border:0;border-radius:14px;font:800 1.35rem/1 var(--display);background:#fff;color:#241a2e;box-shadow:inset 0 0 0 1.5px rgb(90 60 20/.3)}
.bz .po-ficha[aria-pressed=true]{background:linear-gradient(180deg,#ffe89c,#f6c04a);box-shadow:inset 0 0 0 3px #7d4f0b;translate:0 -2px}
.bz .po-ficha[aria-disabled=true]{color:#8b7a60;background:repeating-linear-gradient(135deg,#efe3c8 0 6px,#e2d2ae 6px 12px);text-decoration:line-through}
.po-nota{margin:0;text-align:center;font-size:.82rem;color:#5e4a33;line-height:1.3;text-wrap:balance}
.po-diana{width:clamp(120px,46cqw,200px);overflow:visible;margin-bottom:-4px}
.po-acierto{display:inline-flex;align-items:center;justify-content:flex-end;gap:3px;font-weight:800;color:#1d6b3e}
.po-fallo{color:#a3261d}
.po-rollo{overflow-x:auto}
.po-rollo td{white-space:nowrap}
.po-rollo small{color:var(--letra-2)}
.po-rollo .bz-lista th{color:inherit}
@container (min-aspect-ratio:1/1){.po-libreta{min-width:122px}}
@container (min-aspect-ratio:1/1) and (max-width:560px){.po .bz-papel p{display:none}}
@container (max-width:400px){.bz[data-gente="5"] .po-mio span,.bz[data-gente="6"] .po-mio span{display:none}}
`);

  const vaDe = (pedidas, hechas) => (pedidas === null ? 'espera' : hechas > pedidas ? 'pasa' : hechas === pedidas ? 'justo' : 'falta');

  Mesa.registrar('pocha', {
    reglas: texto('pocha.reglas'),
    sinRotulo: true,
    opciones: [Bazas.opcion('pocha.top', [5, 8, 'max'], 5), Bazas.interruptor('pocha.down', true), Bazas.interruptor('pocha.hook', true), Bazas.interruptor('pocha.strict', true)],
    motivos: { finished: texto('pocha.motivo.finished'), abandoned: texto('brisca.motivo.abandoned') },
    errores: { bad_bid: texto('pocha.error.bad_bid'), forbidden_bid: texto('pocha.error.forbidden_bid'), bid_first: texto('pocha.error.bid_first'), must_follow: texto('tute.error.must_follow'), not_your_card: texto('brisca.error.not_your_card'), not_now: texto('brisca.error.not_now') },
    estado(foto, api) {
      const vista = foto.view;
      if (vista?.phase === 'bids' && api.meToca) return texto('pocha.estado.pide');
      return Bazas.estado((dato) => dato.options.strict)(foto, api);
    },
    montar(raiz, api) {
      const { fx } = api;
      const mio = el('div', { class: 'po-mio', hidden: true });

      function cuenta(vista, last) {
        const mia = last.rows.find(({ seat }) => seat === api.yo);
        const titulo = !mia ? texto('pocha.fin', { n: last.cards }) : mia.bid === mia.tricks ? texto('pocha.fin.clavas') : cuantos('pocha.fin.fallas', Math.abs(mia.bid - mia.tricks));
        const filas = last.rows.toSorted((a, b) => last.totals[b.seat] - last.totals[a.seat]);
        return Bazas.hoja(titulo, [
          el('table', { class: 'bz-lista' }, el('thead', {}, el('tr', {}, el('td', {}), ['pide', 'hace', 'puntos', 'total'].map((clave) => el('th', { scope: 'col' }, texto(`pocha.col.${clave}`))))), el('tbody', {}, filas.map(({ seat, bid, tricks, added }) => el('tr', { data: { paso: 1 } }, el('td', {}, Bazas.chapa(api, seat), Bazas.corto(api.nombre(seat))), el('td', {}, String(bid)), el('td', {}, String(tricks)), el('td', {}, el('span', { class: `po-acierto ${added > 0 ? '' : 'po-fallo'}` }, icono(added > 0 ? 'visto' : 'cerrar', { tam: 14, grosor: 3 }), added > 0 ? `+${added}` : String(added))), el('td', {}, el('strong', {}, String(last.totals[seat]))))))),
        ], texto('pocha.fin.pie'));
      }

      function historia(vista) {
        const gente = vista.players.map(({ seat }) => seat);
        return el('div', { class: 'po-rollo' }, el('h3', {}, texto('pocha.historia')), el('table', { class: 'bz-lista' }, el('thead', {}, el('tr', {}, el('td', {}), gente.map((seat) => el('th', { scope: 'col' }, Bazas.corto(api.nombre(seat)))))), el('tbody', {}, vista.history.map((ronda, i) => el('tr', {}, el('td', {}, cuantos('pocha.cartas', vista.sequence[i])), gente.map((seat) => el('td', {}, ronda[seat] ? [el('small', {}, `${ronda[seat].tricks}/${ronda[seat].bid} `), String(ronda[seat].added)] : '·')))), el('tr', { class: 'bz-total' }, el('td', {}, texto('pocha.col.total')), gente.map((seat) => el('td', {}, String(vista.totals[seat])))))));
      }

      function cuadre(vista) {
        const pedidas = vista.bids.filter((n) => n !== null);
        if (vista.phase === 'bids') return texto('pocha.pedidas', { n: pedidas.reduce((a, b) => a + b, 0), total: vista.cardsEach });
        const sobra = pedidas.reduce((a, b) => a + b, 0) - vista.cardsEach;
        return sobra === 0 ? texto('pocha.cuadra') : cuantos(sobra > 0 ? 'pocha.sobran' : 'pocha.faltan', Math.abs(sobra));
      }

      function panelApuesta(vista) {
        let elegida = null;
        const total = vista.cardsEach + 1;
        const prohibida = vista.forbidden;
        const confirmar = el('button', { type: 'button', class: 'mz-boton mz-oro', disabled: true, onclick: () => api.actuar({ type: 'bid', tricks: elegida }) }, texto('pocha.elige'));
        const fichas = Array.from({ length: total }, (_nada, n) => el('button', { type: 'button', class: 'po-ficha', 'aria-pressed': 'false', 'aria-disabled': n === prohibida ? 'true' : undefined, 'aria-label': cuantos('brisca.c.bazas', n), onclick: () => {
          if (n === prohibida) {
            api.sonar('error');
            void fx.sacudir(fichas[n], 4);
            mesa.avisar(texto('pocha.prohibida.largo', { n, total: vista.cardsEach }));
            return;
          }
          elegida = n;
          fichas.forEach((ficha, i) => ficha.setAttribute('aria-pressed', String(i === n)));
          confirmar.disabled = false;
          confirmar.textContent = cuantos('pocha.pido', n);
          api.sonar('coger');
        } }, String(n)));
        return el('div', { class: 'bz-panel' }, el('div', { class: 'po-cabeza' }, el('p', { class: 'bz-panel-titulo' }, texto(total > 7 ? 'pocha.pide' : 'pocha.cuantas')), vista.trump ? el('span', { class: 'po-triunfo' }, Bazas.simbolo(vista.trump.suit), Bazas.nombrePalo(vista.trump.suit)) : null), el('div', { class: 'po-fichas', style: { '--n': total > 7 ? Math.ceil(total / 2) : total } }, fichas), prohibida !== null ? el('p', { class: 'po-nota' }, texto('pocha.prohibida', { n: prohibida, total: vista.cardsEach })) : null, el('div', { class: 'bz-fila' }, confirmar));
      }

      const mesa = Bazas.montar(raiz, api, {
        clase: 'po',
        tinta: 'tinta',
        fondo: FONDO,
        estricta: (vista) => vista.options.strict,
        cuenta,
        marcador(vista) {
          const alto = Math.max(...vista.sequence);
          const ronda = texto('pocha.ronda', { n: vista.round, total: vista.sequence.length });
          return {
            contenido: el('span', { class: 'po-libreta' }, el('span', { class: 'po-escala', 'aria-hidden': 'true' }, vista.sequence.map((n, i) => el('i', { class: i + 1 === vista.round ? 'po-esta' : i + 1 < vista.round ? 'po-hecha' : '', style: { '--h': n / alto } }))), el('span', {}, ronda), el('span', { class: 'po-cuadre' }, cuadre(vista))),
            rotulo: `${ronda}. ${cuadre(vista)}. ${vista.players.map(({ seat, total }) => `${api.nombre(seat)}: ${cuantos('brisca.c.puntos', total)}`).join(', ')}`,
          };
        },
        marcas({ bid, tricks, total }) {
          const va = vaDe(bid, tricks);
          return { nodo: el('div', { class: 'po-marcas' }, el('span', { class: 'po-meta', data: { va } }, va === 'justo' ? icono('visto', { tam: 11, grosor: 3.4 }) : va === 'pasa' ? icono('cerrar', { tam: 11, grosor: 3.4 }) : null, bid === null ? '?' : `${tricks}/${bid}`, el('span', { class: 'mz-voz', style: { padding: 0 } }, texto('pocha.hechas'))), el('span', {}, api.asientos < 5 ? icono('trofeo', { tam: 11 }) : null, String(total))) };
        },
        detalle: (vista) => [vista.history.length ? historia(vista) : null, Bazas.chuleta(false)],
        al: {
          async bet({ seat, tricks }) {
            api.globo(seat, cuantos('pocha.voz', tricks), 1900);
            api.sonar('ficha');
            await fx.pausa(220);
          },
          async phase({ phase }, vista) {
            if (phase !== 'play') return;
            mesa.mandar(null);
            await mesa.cartel({ titulo: cuadre(vista), detalle: texto(vista.bids.reduce((a, b) => a + b, 0) > vista.cardsEach ? 'pocha.pelea.si' : 'pocha.pelea.no'), tono: 'noche', sonido: 'listo', ms: 480 });
          },
          async score({ rows }) {
            const mia = rows.find(({ seat }) => seat === api.yo);
            for (const { seat, added } of rows) if (seat !== api.yo && added > 0) fx.particulas('chispas', api.avatar(seat), { cuantas: 12 });
            if (!mia) return;
            if (mia.added <= 0) {
              await mesa.cartel({ titulo: cuantos('pocha.fin.fallas', Math.abs(mia.bid - mia.tricks)), detalle: cuantos('brisca.c.puntos', mia.added), tono: 'noche', sonido: 'error', motas: null, ms: 450 });
              return;
            }
            const diana = dibujo(DIANA);
            void fx.animar(diana.querySelector('.po-dardo'), [{ transform: 'translate(150px,-120px)', opacity: 0 }, { transform: 'translate(0,0)', opacity: 1, offset: 0.6 }, { transform: 'rotate(-7deg)', offset: 0.75 }, { transform: 'rotate(4deg)', offset: 0.88 }, { transform: 'rotate(0deg)' }], { ms: 620, curva: 'ease-in' });
            setTimeout(() => {
              api.sonar('ficha');
              api.vibrar([40, 30, 40]);
              void fx.sacudir(diana, 5);
            }, 370);
            await mesa.cartel({ titulo: texto('pocha.clavada'), detalle: cuantos('brisca.c.puntos', mia.added), arriba: diana, motas: 'confeti', ms: 950 });
          },
        },
        asentar(vista) {
          if (vista.phase === 'bids' && api.meToca) mesa.mandar(`b${vista.round}`, () => panelApuesta(vista));
          else mesa.mandar(null);
          const yo = api.yo === null ? null : vista.players[api.yo];
          mio.hidden = !yo || yo.bid === null || vista.phase !== 'play';
          if (mio.hidden) return;
          mio.dataset.va = vaDe(yo.bid, yo.tricks);
          mio.replaceChildren(el('b', {}, `${yo.tricks}/${yo.bid}`), el('span', {}, yo.tricks === yo.bid ? texto('pocha.vas.justo') : yo.tricks > yo.bid ? texto('pocha.vas.pasa') : cuantos('pocha.vas.falta', yo.bid - yo.tricks)));
        },
      });
      mesa.corro.parentElement.append(mio);
      return mesa.instancia;
    },
  });
}
