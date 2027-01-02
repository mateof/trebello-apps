{
  const { el, texto, cuantos, icono, dibujo } = Nucleo;
  const F = Tapete52;
  const LETRAS = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
  const letra = (carta) => LETRAS[F.numeroDe(carta)] ?? String(F.numeroDe(carta));
  const esOcho = (carta) => F.numeroDe(carta) === 8;

  const FONDO = '<svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M0-4C-26-14-40-30-40-50C-40-72-22-88 0-88S40-72 40-50C40-30 26-14 0-4C-32 6-50 24-50 48C-50 74-28 90 0 90S50 74 50 48C50 24 32 6 0-4Z"/><path d="M0-22C-14-28-22-38-22-50C-22-62-12-71 0-71S22-62 22-50C22-38 14-28 0-22ZM0 16C-20 22-31 34-31 48C-31 63-17 73 0 73S31 63 31 48C31 34 20 22 0 16Z" stroke-dasharray="5 5"/><path d="M-84-60L-66-46M84-60L66-46M-92 0H-68M92 0H68M-84 60L-66 48M84 60L66 48"/></svg>';
  const RUEDA = '<svg viewBox="-100 -100 200 200" class="oc-rueda" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M-78-46A90 90 0 0 1 46-78"/><path d="M78 46A90 90 0 0 1-46 78"/></g><path d="M40-98L74-66L30-54Z" fill="#fff"/><path d="M-40 98L-74 66L-30 54Z" fill="#fff"/></svg>';

  Nucleo.estilo('oc-estilo', `
.oc-palo{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:60px;padding:6px 6px 5px;border-radius:16px;background:var(--papel);color:var(--letra5);font:750 .7rem/1.1 var(--t-font);box-shadow:0 6px 12px -4px rgb(0 0 0/.6)}
.oc-palo svg{width:38px;height:38px}
.oc-palo[data-loco=si]{box-shadow:0 0 0 3px var(--oro5),0 0 22px 2px rgb(255 214 104/.7)}
.oc-orden{display:flex;align-items:center;justify-content:center;gap:3px;flex-wrap:wrap}
.oc-orden .f5-chapa{position:static;translate:none;width:22px;height:22px;font-size:.58rem;box-shadow:0 0 0 1.5px rgb(255 255 255/.75)}
.oc-orden>span{display:flex;flex-direction:column;align-items:center;gap:3px}
.oc-orden .oc-ahora .f5-chapa{box-shadow:0 0 0 3px var(--oro5);scale:1.14}
.oc-orden small{font:750 .7rem/1 var(--t-font)}
.oc-orden>i{width:7px;height:9px;background:rgb(255 255 255/.65);clip-path:polygon(0 0,100% 50%,0 100%);margin-inline:1px}
.oc-orden .oc-largo{display:none}
.oc-mesa{position:absolute;inset:0;padding-right:var(--aparte,0px);display:flex;align-items:center;justify-content:center;gap:calc(var(--naipe)*.32);--naipe:clamp(56px,min(25cqw,46cqh),132px)}
.oc-rueda{position:absolute;left:50%;top:50%;height:min(100cqh,96cqw);width:min(100cqh,96cqw);translate:-50% -50%;opacity:.2;animation:oc-gira 26s linear infinite;pointer-events:none}
.oc-mesa[data-sentido="-1"] .oc-rueda{scale:-1 1;animation-direction:reverse}
@keyframes oc-gira{to{rotate:360deg}}
@media (prefers-reduced-motion:reduce){.oc-rueda,.f5 .oc-voz{animation:none!important}}
.f5 .oc-mazo{position:relative;padding:0;border:0;background:none;min-height:0;border-radius:10px;color:inherit}
.oc-mazo .naipes-mazo{pointer-events:none}
.oc-mazo[data-llama=si]::before{content:"";position:absolute;inset:-9px;border-radius:16px;border:3px solid var(--oro5);box-shadow:0 0 20px rgb(255 214 104/.55)}
.oc-carga{position:absolute;right:-16px;top:-16px;z-index:9;min-width:50px;height:50px;padding:0 6px;border-radius:25px;display:grid;place-items:center;background:linear-gradient(180deg,#ff7360,#b81f34);color:#fff;font:800 1.35rem/1 var(--display);box-shadow:0 0 0 3px #fff,0 8px 14px -3px rgb(0 0 0/.7);rotate:8deg}
.oc-pila{position:relative;width:var(--naipe);aspect-ratio:200/308}
.oc-pila .naipe{position:absolute;inset:0;rotate:var(--g)}
.oc-pila.fx-encima{outline:3px dashed #fff;outline-offset:10px;border-radius:10px}
.f5 .oc-voz{grid-area:centro;align-self:center;justify-self:end;z-index:5;width:72px;height:72px;min-height:0;padding:0;border:0;border-radius:50%;font:800 .8rem/1 var(--display);color:#fff;background:linear-gradient(180deg,#ff8a3c,#d2411e);box-shadow:0 0 0 3px #fff,0 8px 14px -3px rgb(0 0 0/.65);animation:oc-late 1.1s ease-in-out infinite}
.f5 .oc-voz[aria-pressed=true]{background:linear-gradient(180deg,#34a76a,#176b45);animation:none}
.oc-voz span{display:grid;justify-items:center;gap:3px}
@keyframes oc-late{50%{scale:1.07}}
.oc-palos{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.f5 .oc-color{min-height:76px;padding:6px 2px;border:0;border-radius:16px;background:#fff;color:var(--letra5);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;box-shadow:inset 0 0 0 1.5px rgb(40 30 80/.22),0 4px 0 rgb(40 30 80/.2);font:700 .74rem/1.1 var(--t-font)}
.oc-color svg{width:38px;height:38px}
.oc-color b{font-weight:800}
.oc-cabeza{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;margin:-5px 0 -4px}
.oc-cabeza .f5-titulo{grid-column:2}
.f5 .oc-volver{width:44px;min-height:44px;padding:0;border:0;border-radius:50%;background:none;color:var(--suave5);display:grid;place-items:center}
.oc-robada{box-shadow:0 0 0 3px #59d08c,0 10px 16px -6px rgb(0 0 0/.6)}
.mz-marcas .oc-una{background:#c8371f}
.oc-resto{display:inline-flex;justify-content:flex-end;--naipe:24px;padding-left:12px}
.oc-resto .naipe{margin-left:-10px}
.oc-resto small{align-self:center;margin-left:4px}
.oc .f5-lista td{vertical-align:middle;padding-block:4px}
@container (max-aspect-ratio:1/1){.oc:has(>.oc-voz:not([hidden])){--aparte:74px}}
@container (min-aspect-ratio:1/1){.oc-orden{gap:5px 3px}.f5 .oc-color{min-height:60px}.f5 .oc-voz{grid-area:izq;align-self:end;justify-self:start;margin:0 0 2px 4px;width:64px;height:64px;font-size:.72rem}}
@container (min-aspect-ratio:1/1) and (max-height:380px){.oc .f5-lista td{padding-block:1px}.oc-resto{--naipe:17px}.oc .f5-lista .f5-chapa{width:19px;height:19px}}
`);

  function portada() {
    const { palo } = Baraja.pieza;
    const [negro, rojo] = ['#211a2c', '#cf2435'];
    const carta = (x, y, giro, cual, color, n) => `<g transform="translate(${x} ${y}) rotate(${giro})"><rect x="-56" y="-86" width="112" height="172" rx="13" fill="#fffdf7" stroke="${negro}" stroke-width="4"/><text y="34" text-anchor="middle" font-family="${Baraja.letra}" font-weight="800" font-size="104" fill="${color}">${n}</text>${palo(cual, -36, -60, 0.26, color, false)}${palo(cual, 36, 60, 0.26, color, false)}</g>`;
    return `<defs><radialGradient id="oc-luz" cx=".5" cy=".42" r=".8"><stop offset="0" stop-color="#a45be0"/><stop offset=".6" stop-color="#6a2fa0"/><stop offset="1" stop-color="#2b0f4a"/></radialGradient></defs><rect width="300" height="400" fill="url(#oc-luz)"/><g transform="translate(150 168)" fill="#ffd668" fill-opacity=".34">${Array.from({ length: 12 }, (_nada, i) => `<path d="M0 0L-26-300H26Z" transform="rotate(${i * 30})"/>`).join('')}</g>${carta(68, 190, -26, 'treboles', negro, 2)}${carta(232, 190, 26, 'diamantes', rojo, 'J')}<g transform="translate(150 164) rotate(-5)"><rect x="-78" y="-120" width="156" height="240" rx="18" fill="#fffdf7" stroke="${negro}" stroke-width="5"/><g fill="none" stroke-linecap="round"><g stroke="${negro}" stroke-width="42"><circle cy="-44" r="34"/><circle cy="42" r="43"/></g><g stroke-width="32"><path d="M-34-44A34 34 0 0 1 34-44" stroke="#cf2435"/><path d="M34-44A34 34 0 0 1-34-44" stroke="#1f63b5"/><path d="M-43 42A43 43 0 0 1 43 42" stroke="#f2b63c"/><path d="M43 42A43 43 0 0 1-43 42" stroke="#1c7f4b"/></g></g><g fill="#fff" stroke="${negro}" stroke-width="4"><circle cx="-15" cy="-48" r="13"/><circle cx="15" cy="-48" r="13"/></g><circle cx="-11" cy="-45" r="5.5" fill="${negro}"/><circle cx="11" cy="-51" r="5.5" fill="${negro}"/><path d="M-20 34C-8 54 14 54 24 30" fill="none" stroke="${negro}" stroke-width="6" stroke-linecap="round"/></g>${[['picas', 46, '#fff'], ['corazones', 115, '#ff6d79'], ['treboles', 184, '#fff'], ['diamantes', 253, '#ff6d79']].map(([cual, x, color]) => palo(cual, x, 350, 0.5, color)).join('')}`;
  }

  Mesa.registrar('ocholoco', {
    color: '#6a2fa0',
    portada,
    sinRotulo: true,
    antihorario: false,
    menu: () => [Baraja.menu()],
    opciones: [F.opcion('ocholoco.target', [0, 100, 200], 0), F.interruptor('ocholoco.two', true), F.interruptor('ocholoco.jack', true), F.interruptor('ocholoco.ace', true), F.opcion('ocholoco.draw', ['one', 'until'], 'one'), F.interruptor('ocholoco.call', true)],
    motivos: { empty: texto('ocholoco.motivo.empty'), target: ({ options }) => texto('ocholoco.motivo.target', { n: options.target }), blocked: texto('ocholoco.motivo.blocked'), abandon: texto('corazones.motivo.abandon') },
    errores: { ...Object.fromEntries(['only_drawn', 'must_answer_two', 'no_match', 'choose_suit', 'already_drew', 'draw_first'].map((clave) => [clave, texto(`ocholoco.error.${clave}`)])), not_your_card: texto('corazones.error.not_your_card'), wrong_phase: texto('corazones.error.wrong_phase') },
    estado: F.estado((vista, api) => {
      if (!api.meToca) return '';
      if (vista.pending) return texto(F.jugables(vista).length ? 'ocholoco.estado.dos' : 'ocholoco.estado.carga', { n: vista.pending });
      if (vista.drawn) return texto('ocholoco.estado.robada');
      return texto(F.jugables(vista).length ? 'ocholoco.estado.echa' : 'ocholoco.estado.roba', { palo: F.nombrePalo(vista.suit), numero: letra(vista.top) });
    }),
    montar(raiz, api) {
      const { fx } = api;
      const ficha = el('div', { class: 'oc-palo', role: 'img' });
      const montones = Baraja.mazo(el('div', {}));
      const carga = el('span', { class: 'oc-carga', hidden: true });
      const mazo = el('button', { type: 'button', class: 'oc-mazo', onclick: () => robar() }, montones.nodo, carga);
      const pila = el('div', { class: 'oc-pila' });
      const tapete = el('div', { class: 'oc-mesa' }, dibujo(RUEDA), mazo, pila);
      const voz = el('button', { type: 'button', class: 'oc-voz', 'aria-pressed': 'false', hidden: true, onclick: () => avisarUltima(!avisado) });
      let avisado = false;
      let soltarPalo = null;

      const puedeRobar = (vista) => api.meToca && (vista.legal ?? []).some(({ type }) => type === 'draw');

      function robar() {
        const vista = mesa.actual();
        if (!vista) return;
        if (puedeRobar(vista)) void api.actuar({ type: 'draw' });
        else mesa.avisar(texto(vista.drawn ? 'ocholoco.error.already_drew' : 'corazones.c.espera'));
      }

      function avisarUltima(si) {
        avisado = si;
        voz.setAttribute('aria-pressed', String(si));
        voz.replaceChildren(el('span', {}, si ? icono('visto', { tam: 17, grosor: 3.4 }) : null, texto('ocholoco.ultima')));
        if (si) api.sonar('coger');
      }

      function preguntarPalo(carta) {
        const cuantas = (palo) => mesa.cartas().filter((otra) => otra !== carta && F.paloDe(otra) === palo && !esOcho(otra)).length;
        return new Promise((listo) => {
          soltarPalo = (palo) => {
            soltarPalo = null;
            mesa.mandar(null);
            listo(palo);
          };
          mesa.mandar(`palo-${carta}`, () => el('div', { class: 'f5-panel' }, el('div', { class: 'oc-cabeza' }, el('p', { class: 'f5-titulo' }, texto('ocholoco.palo')), el('button', { type: 'button', class: 'oc-volver', 'aria-label': texto('ocholoco.palo.otra'), onclick: () => soltarPalo?.(null) }, icono('cerrar', { tam: 22, grosor: 3 }))), el('div', { class: 'oc-palos' }, F.ORDEN.map((palo) => el('button', { type: 'button', class: 'oc-color', onclick: () => soltarPalo?.(palo) }, F.simbolo(palo, 38), F.nombrePalo(palo), el('b', {}, cuantos('ocholoco.tienes', cuantas(palo))))))));
          mesa.mandos.querySelector('.oc-color').focus({ preventScroll: true });
        });
      }

      async function jugar(card) {
        const suit = !esOcho(card) ? null : mesa.cartas().length === 1 ? F.paloDe(card) : await preguntarPalo(card);
        if (esOcho(card) && !suit) return undefined;
        return api.actuar({ type: 'play', card, ...(suit ? { suit } : {}), ...(avisado ? { call: true } : {}) });
      }

      function pintarFicha(palo, loco) {
        if (ficha.dataset.palo === palo && ficha.dataset.loco === (loco ? 'si' : 'no')) return;
        ficha.dataset.palo = palo;
        ficha.dataset.loco = loco ? 'si' : 'no';
        ficha.setAttribute('aria-label', texto('ocholoco.sigue', { palo: F.nombrePalo(palo) }));
        ficha.replaceChildren(F.simbolo(palo, 38), F.nombrePalo(palo));
      }

      function poner(carta) {
        const naipe = Baraja.carta(carta);
        naipe.style.setProperty('--g', `${((F.numeroDe(carta) * 23 + F.paloDe(carta).charCodeAt(0) * 7) % 19) - 9}deg`);
        pila.append(naipe);
        while (pila.childElementCount > 5) pila.firstElementChild.remove();
        return naipe;
      }

      function cargar(n) {
        carga.hidden = !n;
        carga.textContent = `+${n}`;
      }

      function orden(vista) {
        const lista = [];
        const vivos = vista.players.filter(({ left }) => !left).map(({ seat }) => seat);
        let i = vista.turn[0] ?? api.yo ?? 0;
        while (lista.length < vivos.length) {
          if (vivos.includes(i)) lista.push(i);
          i = (i + vista.direction + api.asientos) % api.asientos;
        }
        return lista;
      }

      function cuenta(vista, { winner, won, points, hands, blocked, totals }) {
        const conMeta = vista.options.target > 0;
        const filas = vista.players.map(({ seat }) => seat).toSorted((a, b) => (conMeta ? totals[b] - totals[a] : points[a] - points[b]));
        return F.papel(texto(winner === api.yo ? 'ocholoco.fin.ganas' : 'ocholoco.fin.gana', { nombre: F.corto(api.nombre(winner)) }), F.tabla([texto('ocholoco.col.quedan'), texto('ocholoco.col.valen'), ...(conMeta ? [texto('corazones.col.total')] : [])], filas.map((seat) => ({
          rotulo: [F.chapa(api, seat), F.quien(api, seat)],
          valores: [el('span', { class: 'oc-resto' }, hands[seat].slice(0, 5).map((carta) => Baraja.carta(carta, { clave: false })), hands[seat].length > 5 ? el('small', {}, `+${hands[seat].length - 5}`) : null, hands[seat].length ? null : icono('visto', { tam: 18, grosor: 3.2 })), String(points[seat]), ...(conMeta ? [el('strong', {}, seat === winner ? F.contador(totals[seat], String) : String(totals[seat]))] : [])],
          clase: seat === api.yo ? 'f5-mia' : '',
        }))), texto(blocked ? 'ocholoco.fin.bloqueo' : conMeta ? 'ocholoco.fin.pie' : 'ocholoco.fin.suma', { n: won, meta: vista.options.target }));
      }

      function detalle(vista) {
        const { two, jack, ace } = vista.options;
        return [
          vista.options.target ? el('div', {}, el('h3', {}, texto('ocholoco.totales', { n: vista.options.target })), F.tabla([texto('corazones.col.total')], vista.players.map(({ seat, total }) => ({ rotulo: api.nombre(seat), valores: [String(total)] })))) : null,
          el('div', {}, el('h3', {}, texto('ocholoco.especiales')), el('ul', {}, ['ocho', two && 'dos', jack && 'jota', ace && 'as'].filter(Boolean).map((clave) => el('li', {}, texto(`ocholoco.especial.${clave}`))))),
          el('p', {}, texto('ocholoco.valen')),
        ];
      }

      const mesa = F.montar(raiz, api, {
        clase: 'oc',
        tinta: 'tinta',
        fondo: FONDO,
        cuenta,
        detalle,
        crearMano: (abajo) => Baraja.mano(abajo, { destinos: () => pila, alJugar: jugar }),
        explicar(vista) {
          if (vista.pending) return texto('ocholoco.error.must_answer_two');
          return texto(vista.drawn ? 'ocholoco.error.only_drawn' : 'ocholoco.no.casa', { palo: F.nombrePalo(vista.suit), numero: letra(vista.top) });
        },
        vestir(naipes, vista) {
          for (const naipe of naipes) naipe.classList.toggle('oc-robada', vista.drawn === naipe.dataset.carta);
        },
        marcador(vista) {
          const lista = orden(vista);
          const conMeta = vista.options.target > 0;
          return {
            contenido: el('span', { class: 'f5-losa' }, el('span', { class: 'oc-orden' }, lista.flatMap((i, puesto) => [puesto ? el('i') : null, el('span', { class: puesto ? '' : 'oc-ahora' }, F.chapa(api, i, 'orden'), conMeta ? el('small', {}, String(vista.totals[i])) : null)]))),
            rotulo: `${texto('ocholoco.orden')}: ${lista.map((i) => (conMeta ? `${api.nombre(i)}, ${cuantos('corazones.puntos', vista.totals[i])}` : api.nombre(i))).join('; ')}`,
          };
        },
        marcas: ({ cards, left }) => (left ? {} : cards === 1 ? { nodo: el('span', { class: 'oc-una' }, texto('ocholoco.una')) } : { cartas: cards }),
        acciones(vista) {
          const legal = vista.legal ?? [];
          if (legal.some(({ type }) => type === 'pass')) return [{ id: 'pasar', etiqueta: texto('ocholoco.pasar'), icono: 'flecha', primaria: true, alPulsar: () => api.actuar({ type: 'pass' }) }];
          const roba = legal.find(({ type }) => type === 'draw');
          return roba ? [{ id: 'robar', etiqueta: roba.count > 1 ? texto('ocholoco.robar.varias', { n: roba.count }) : texto('ocholoco.robar'), icono: 'mazo', primaria: !F.jugables(vista).length, alPulsar: robar }] : [];
        },
        alRepartir(vista) {
          pila.replaceChildren();
          cargar(0);
          montones.pintar(vista.stock + 1);
        },
        al: {
          async open({ card }) {
            await fx.flip(tapete, () => poner(card), { entra: montones.nodo, arco: 0.2 });
            api.sonar('voltear');
            pintarFicha(F.paloDe(card), false);
          },
          async play({ seat, card, suit, wild, left, called }) {
            const mia = seat === api.yo;
            const vuelo = fx.flip([pila, mesa.abajo], () => {
              if (mia) mesa.tener(mesa.cartas().filter((carta) => carta !== card));
              poner(card);
            }, { entra: mia ? null : api.avatar(seat), arco: 0.22, muelle: 'vivo' });
            api.sonar('carta');
            await Promise.race([vuelo, fx.pausa(330)]);
            pintarFicha(suit, wild);
            if (wild) {
              fx.particulas('confeti', pila, { cuantas: 34 });
              api.sonar('listo');
              await mesa.cartel({ titulo: texto('ocholoco.cambia', { palo: F.nombrePalo(suit) }), detalle: texto('ocholoco.cambia.de', { nombre: api.nombre(seat) }), asiento: seat, arriba: F.simbolo(suit, 90), sonido: null, motas: null, ms: 620 });
            }
            if (called) {
              api.globo(seat, texto('ocholoco.ultima'), 2200);
              void fx.latir(api.avatar(seat), 0.24);
              api.sonar('listo');
            } else if (left === 1) await fx.pausa(120);
          },
          async draw({ seat, count, why }, vista, _antes, cola) {
            const mia = seat === api.yo;
            const nuevas = mia && cola[0]?.type === 'hand' ? cola.shift().cards : [];
            if (why === 'forgot') await mesa.cartel({ titulo: texto('ocholoco.olvido'), detalle: cuantos(mia ? 'ocholoco.olvido.tuyo' : 'ocholoco.olvido.de', count, { nombre: api.nombre(seat) }), asiento: seat, tono: mia ? 'mal' : 'noche', sonido: 'error', motas: null, ms: 620 });
            if (why === 'two') {
              cargar(0);
              if (mia) {
                api.vibrar([50, 30, 80]);
                void fx.sacudir(mesa.nodo, 7);
              }
            }
            if (!count) {
              api.globo(seat, texto('ocholoco.vacio'));
              return;
            }
            mesa.flotar(`+${count}`, api.avatar(seat), mia ? 'mal' : 'oro');
            api.sonar('coger');
            if (mia) await fx.flip(mesa.abajo, () => mesa.tener(mesa.cartas().concat(nuevas)), { entra: montones.nodo, escalonado: 90, arco: 0.16, muelle: 'vivo' });
            else {
              for (let i = 0; i < Math.min(count, 6); i += 1) void fx.volar(Baraja.dorso(), { ...fx.centro(montones.nodo), ancho: 44, alto: 68 }, api.avatar(seat), { retraso: i * 85, apagar: true });
              await fx.pausa(260 + Math.min(count, 6) * 60);
            }
            montones.pintar(vista.stock);
          },
          async reshuffle({ count }) {
            api.sonar('barajar');
            pila.replaceChildren(...[...pila.children].slice(-1));
            montones.pintar(count);
            void fx.sacudir(montones.nodo, 6);
            mesa.flotar(texto('ocholoco.baraja'), montones.nodo);
            await fx.pausa(420);
          },
          async reverse({ direction }) {
            const rueda = tapete.querySelector('.oc-rueda');
            tapete.dataset.sentido = String(direction);
            void fx.animar(rueda, [{ opacity: 0.2 }, { opacity: 0.8 }, { opacity: 0.2 }], { ms: 800 });
            mesa.flotar(texto('ocholoco.sentido'), mesa.centro, 'oro');
            api.sonar('dado');
            await fx.pausa(420);
          },
          async skip({ seat }) {
            mesa.flotar(texto(seat === api.yo ? 'ocholoco.salta.tu' : 'ocholoco.salta'), seat === api.yo ? mesa.abajo : api.avatar(seat), 'mal');
            void fx.sacudir(api.avatar(seat), 6);
            api.sonar('ficha');
            await fx.pausa(420);
          },
          async pass({ seat }) {
            if (seat !== api.yo) api.globo(seat, texto('ocholoco.paso'), 1500);
            await fx.pausa(160);
          },
          async score({ winner, blocked }) {
            const mia = winner === api.yo;
            if (mia) fx.fiesta();
            await mesa.cartel({ titulo: texto(blocked ? 'ocholoco.bloqueo' : mia ? 'ocholoco.fin.ganas' : 'ocholoco.sincartas'), detalle: texto(blocked ? 'ocholoco.bloqueo.pie' : 'ocholoco.sincartas.de', { nombre: api.nombre(winner) }), asiento: winner, tono: mia ? 'oro' : 'noche', motas: mia ? 'confeti' : 'chispas', sonido: 'moneda', ms: 800 });
          },
        },
        asentar(vista) {
          pintarFicha(vista.suit, esOcho(vista.top));
          if (pila.lastElementChild?.dataset.carta !== vista.top) {
            pila.replaceChildren();
            poner(vista.top);
          }
          montones.pintar(vista.stock);
          cargar(vista.pending);
          tapete.dataset.sentido = String(vista.direction);
          const roba = puedeRobar(vista);
          mazo.dataset.llama = roba && !F.jugables(vista).length ? 'si' : 'no';
          mazo.setAttribute('aria-label', roba ? texto(vista.pending ? 'ocholoco.robar.varias' : 'ocholoco.robar', { n: vista.pending }) : cuantos('b.mazo', vista.stock));
          if (!api.meToca || !F.jugables(vista).length) soltarPalo?.(null);
          const toca = api.meToca && vista.options.call && vista.hand.length === 2 && F.jugables(vista).length > 0;
          if (voz.hidden === toca) avisarUltima(false);
          voz.hidden = !toca;
        },
        destruir: () => soltarPalo?.(null),
      });
      mesa.izquierda.append(ficha);
      mesa.centro.append(tapete);
      mesa.centro.after(voz);
      return mesa.instancia;
    },
  });
}
