{
  const { el, texto, cuantos, icono, dibujo } = Nucleo;
  const LANCES = ['grande', 'chica', 'pares', 'juego'];
  const LETRA = { 1: 'A', 10: 'S', 11: 'C', 12: 'R' };

  const FONDO = '<svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle r="94"/><circle r="86" stroke-dasharray="1 7"/><g id="v"><path d="M0 0C-4-26 10-44 32-46C52-48 64-34 62-18C60-6 48 0 38-6C30-11 32-22 41-22"/><path d="M0 0C10-20 24-28 38-24"/></g><g transform="rotate(90)"><path d="M0 0C-4-26 10-44 32-46C52-48 64-34 62-18C60-6 48 0 38-6C30-11 32-22 41-22"/><path d="M0 0C10-20 24-28 38-24"/></g><g transform="rotate(180)"><path d="M0 0C-4-26 10-44 32-46C52-48 64-34 62-18C60-6 48 0 38-6C30-11 32-22 41-22"/><path d="M0 0C10-20 24-28 38-24"/></g><g transform="rotate(270)"><path d="M0 0C-4-26 10-44 32-46C52-48 64-34 62-18C60-6 48 0 38-6C30-11 32-22 41-22"/><path d="M0 0C10-20 24-28 38-24"/></g></svg>';

  const MANO = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M7 21C4 18 3 14.5 2.6 12.4C2.4 11 4.2 10.4 5 11.8L6.6 14V5.2C6.6 3.5 9 3.5 9 5.2V10V3.4C9 1.7 11.5 1.7 11.5 3.4V10V4C11.5 2.4 14 2.4 14 4V10.6V6.2C14 4.7 16.4 4.7 16.4 6.2V14.5C16.4 18 15 20 14 21Z" fill="#ffd668" stroke="#241a2e" stroke-width="1.5" stroke-linejoin="round"/></svg>';

  Nucleo.estilo('mu-estilo', `
.mu .bz-monton,.mu .bz-ultima{display:none!important}
.mu .bz-tabla{grid-area:1/1/2/4;max-width:460px}
.mu .bz-baza{margin-top:2px;display:flex;flex-direction:column;gap:7px;align-items:center}
.mu{--naipe:clamp(56px,min(22cqw,23cqh),126px)}
.mu-platos{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center}
.mu-plato{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 7px;align-items:center;min-height:58px;padding:5px 10px;border-radius:29px;color:#fff3dc;text-align:left;background:radial-gradient(80% 120% at 50% 0,rgb(255 225 170/.28),transparent 60%),#6b3f22;box-shadow:inset 0 5px 9px rgb(0 0 0/.5),0 0 0 3px #a5673a,0 0 0 4px #3b1c0d,0 9px 12px -4px rgb(0 0 0/.6)}
.mu-plato b{font:800 1.65rem/1 var(--display);font-variant-numeric:tabular-nums;color:var(--c)}
.mu-plato>span{display:flex;flex-direction:column;gap:3px;min-width:0;font:700 .72rem/1.1 var(--t-font)}
.mu-plato em{font-style:normal;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mu-montoncito{display:flex;flex-wrap:wrap;gap:1px;min-height:13px;align-items:flex-end}
.mu-montoncito i{width:11px;height:9px;border-radius:52% 48% 46% 54%/58% 55% 45% 42%;background:radial-gradient(circle at 35% 25%,#fff,#cfc8bb 60%,#8f877a);box-shadow:0 1px 1px rgb(0 0 0/.6)}
.mu-montoncito .mu-gorda{width:15px;height:13px;background:radial-gradient(circle at 35% 25%,#ffe9a8,#e2a33a 60%,#8d5a12)}
.mu-meta{display:flex;flex-direction:column;align-items:center;font:650 .66rem/1.15 var(--t-font)}
.mu-meta b{font:800 1.05rem/1.1 var(--display)}
.mu-lances{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;width:100%;max-width:460px;list-style:none;margin:0;padding:0}
.mu-lance{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:44px;padding:4px 2px;border-radius:12px;background:rgb(8 14 32/.34);color:#dfe9fa;font:750 .84rem/1.1 var(--t-font);text-align:center;min-width:0}
.mu-lance small{font:600 .69rem/1.15 var(--t-font);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mu-lance[data-va=ahora]{background:linear-gradient(180deg,#ffe89c,#f3b233);color:#2b1a05;box-shadow:0 0 0 2px #7d4f0b,0 5px 10px -3px rgb(0 0 0/.6)}
.mu-lance[data-va=hecho]{background:rgb(8 14 32/.6);color:#fff}
.mu-lance[data-va=luego]{opacity:.78}
.mu-dice{margin:0;padding:5px 14px;border-radius:99px;background:rgb(10 14 30/.74);font:700 .92rem/1.25 var(--t-font);text-align:center;max-width:100%;text-wrap:balance}
.mu-dice[data-ordago=si]{background:#a81f1c;box-shadow:0 0 0 2px #ffb52e}
.mu-dice small{display:block;font-size:.76rem;font-weight:600}
.mu-mias{position:absolute;left:50%;bottom:7px;translate:-50% 0;z-index:30;display:flex;gap:5px;pointer-events:none;width:max-content;max-width:calc(100% - 20px)}
.mu-mias span{padding:4px 10px;border-radius:99px;background:rgb(20 12 26/.9);box-shadow:0 0 0 1.5px rgb(255 214 104/.8);font:700 .78rem/1.15 var(--t-font);white-space:nowrap}
.mu .bz-mandos[data-firma*=discard]{margin-bottom:17px}
.mu-orden{display:flex;gap:8px}
.mu-orden .bz-selector{flex:1.15;gap:4px}
.mu-orden .bz-cifra{font-size:1.7rem;min-width:36px}
.mu .bz-panel .bz-paso{width:46px}
.mu-orden .mz-boton{flex:1}
.mu .bz-panel{gap:7px;padding:9px}
.mu .bz-panel .mz-boton{min-height:48px;padding-inline:.35rem;white-space:nowrap;font-size:.95rem}
.mu-fuego.mz-boton{background:linear-gradient(180deg,#e9583f,#a81f1c);color:#fff;border-color:transparent;box-shadow:0 3px 0 #5e0e0c}
.mu-fuego.mz-boton:hover{background:#c5362b}
.mu .naipe[data-vale]::before{content:attr(data-vale);position:absolute;right:5px;top:5px;min-width:19px;height:19px;padding:0 3px;border-radius:7px;display:grid;place-items:center;background:#241a2e;color:#ffd668;font:800 .74rem/1 var(--t-font)}
.mu .naipes-mano .mu-fuera{opacity:.45;translate:0 -14%}
.mu-insignia{position:absolute;right:-12px;top:-5px;width:27px;height:27px;border-radius:50%;display:grid;place-items:center;background:#241a2e;box-shadow:0 0 0 2px #ffd668;z-index:3}
.mu-voces{display:flex;gap:2px}
.mz-marcas .mu-hueco{visibility:hidden}
.mz-marcas .mu-si{background:#1d6b3e}
.mz-marcas .mu-no{background:rgb(20 12 26/.62)}
.mu[data-ordago=si]::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:1;box-shadow:inset 0 0 70px 12px rgb(255 70 30/.75)}
@media (prefers-reduced-motion:no-preference){.mu[data-ordago=si]::before{animation:mu-late .9s ease-in-out infinite alternate}}
@keyframes mu-late{from{opacity:.45}to{opacity:1}}
.mu .bz-cartel[data-tono=rojo] strong{font-size:clamp(2.5rem,15cqw,6rem);padding:.4rem 1.6rem .5rem}
.mu-manos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;--naipe:clamp(25px,7.4cqw,38px)}
.mu-mano{display:flex;flex-direction:column;gap:3px;padding:4px 6px 5px;border-radius:12px;background:rgb(90 60 20/.09);font:650 .74rem/1.2 var(--t-font);min-width:0}
.mu-mano[data-mio=si]{box-shadow:inset 0 0 0 2px #c9983f}
.mu-mano>span{display:flex;align-items:center;gap:5px;min-width:0}
.mu-mano .bz-chapa{position:static;translate:none;width:20px;height:20px;flex:none;font-size:.55rem;box-shadow:none}
.mu-mano .naipe{box-shadow:0 1px 3px rgb(20 10 0/.4)}
.mu-mano .naipe+.naipe{margin-left:-1px}
.mu .bz-cuenta{padding:5px}
.mu .bz-papel{padding:9px 10px;gap:5px}
.mu-quien em{min-width:1.5em;font-style:normal;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mu-quien>span:not(.bz-chapa){display:inline-flex}
.mu-quien small{margin-left:auto;font:700 .68rem/1 var(--t-font);white-space:nowrap;color:#5e4a33}
.mu-filas{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.mu-filas li{display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:8px;align-items:center;padding:3px 2px;border-top:1px solid rgb(90 60 20/.17);font-size:.82rem;line-height:1.2}
.mu-filas strong{font-weight:800}
.mu-filas small{display:block;color:#5e4a33;font-size:.76rem}
.mu-mas{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:99px;font:800 .98rem/1 var(--t-font);background:var(--c);color:#241a2e;white-space:nowrap}
.mu-mas[data-lado="1"]{border-radius:7px}
.mu-suma{display:flex;justify-content:space-around;gap:8px;padding-top:4px;border-top:2px solid #2a1d12;font-weight:700;font-size:.88rem}
.mu-suma b{font:800 1.35rem/1 var(--display);margin-left:5px}
@container (min-aspect-ratio:1/1){
.mu{--naipe:clamp(56px,min(15cqw,24cqh),132px)}
.mu .bz-tabla{justify-self:center}
.mu .bz-baza{grid-area:2/1/3/4}
.mu .bz-mandos{grid-area:2/1/4/4;justify-self:end;width:min(46%,380px);margin-bottom:10px;z-index:7}
.mu:has(>.bz-mandos:not([hidden])) .bz-mano{width:52%;margin-left:0}
.mu-cuerpo{display:grid;grid-template-columns:1fr 1.25fr;gap:10px;align-items:start}
.mu .bz-papel{width:min(100%,760px)}
.mu-manos{--naipe:clamp(24px,4.4cqw,34px)}
}
.mu-cuerpo{gap:5px}
@container (max-aspect-ratio:1/1) and (max-height:480px){.mu .bz-papel{padding:7px 10px;gap:4px}.mu .bz-papel h2{font-size:1.25rem}.mu-mano{padding:3px 6px 4px}}
@container (max-aspect-ratio:1/1){.mu-cuerpo{display:flex;flex-direction:column}}
@container (min-aspect-ratio:1/1) and (max-height:380px){.mu .bz-papel{padding:7px 12px;gap:4px}.mu-filas li{padding:3px 2px;font-size:.78rem}.mu-plato{min-height:44px}.mu-lance{min-height:36px}.mu-mano{padding:4px 6px;gap:2px}.mu .bz-papel h2{font-size:1.1rem}.mu .bz-panel .mz-boton,.mu .bz-panel .bz-paso{min-height:44px}.mu-dice{font-size:.84rem;padding:3px 12px}}
@container (min-aspect-ratio:1/1) and (max-width:560px){.mu-cuerpo{display:flex;flex-direction:column;align-items:stretch;gap:3px}.mu-manos{--naipe:21px;gap:4px;grid-template-columns:repeat(4,minmax(0,1fr))}.mu-mano{padding:4px 5px}.mu-quien em{display:none}.mu-quien small{font-size:.62rem}.mu-quien>span:not(.bz-chapa){margin-left:-11px;translate:0 5px}.mu-quien>span:not(.bz-chapa) svg{width:14px;height:14px}.mu-filas li{padding:1px 2px;font-size:.76rem;line-height:1.12}.mu-filas small{font-size:.7rem}.mu-mas{font-size:.8rem;padding:3px 7px}.mu .bz-mandos{width:51%}.mu:has(>.bz-mandos:not([hidden])) .bz-mano{width:48%}.mu-orden,.mu .bz-fila{gap:5px}.mu-orden .bz-selector{flex:none;gap:2px}.mu-orden .bz-cifra{min-width:24px;font-size:1.35rem}.mu .bz-panel .bz-paso{width:44px;min-width:44px}.mu .bz-panel{padding:7px}.mu .bz-panel .mz-boton{font-size:.86rem;padding-inline:.1rem;min-width:0}}
`);

  const letra = (rango) => LETRA[rango] ?? String(rango);
  const plural = (rango) => texto(`mus.r${rango}`);

  function dePares(pares) {
    if (!pares) return texto('mus.sinpares');
    const [a, b] = pares.ranks;
    if (pares.kind === 'duples') return a === b ? texto('mus.duples.iguales', { a: plural(a) }) : texto('mus.duples', { a: plural(a), b: plural(b) });
    return texto(pares.kind === 'pares' ? 'mus.pares.de' : 'mus.medias', { a: plural(a) });
  }

  const deJuego = ({ juego, total }) => texto(juego ? 'mus.juego.de' : 'mus.punto.de', { n: total });
  const piedra = () => dibujo('<svg viewBox="0 0 24 20" aria-hidden="true"><path d="M3 12C2 6 7 2 13 2C19 2 23 7 21.500 12.500C20 17.500 15 19 10.500 18.500C6 18 3.500 16 3 12Z" fill="#d8d1c4" stroke="#241a2e" stroke-width="1.500"/><path d="M7 8C8.500 5.500 11 4.500 14 5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>');

  Mesa.registrar('mus', {
    sinRotulo: true,
    opciones: [Bazas.opcion('mus.kings', [8, 4], 8), Bazas.opcion('mus.stones', [30, 40], 40), Bazas.opcion('mus.wins', [1, 2, 3], 1)],
    equipos: (i, asientos) => (asientos === 4 ? i % 2 : null),
    motivos: { finished: ({ options }) => (options.wins > 1 ? texto('mus.motivo.finished', { n: options.wins }) : texto('mus.motivo.stones', { n: options.stones })), abandoned: texto('brisca.motivo.abandoned') },
    errores: { bad_discard: texto('mus.error.bad_discard'), bad_amount: texto('mus.error.bad_amount'), not_your_card: texto('brisca.error.not_your_card'), not_now: texto('brisca.error.not_now') },
    estado(foto, api) {
      const vista = foto.view;
      if (!vista || foto.status !== 'playing') return '';
      if (vista.phase === 'between') return Bazas.pausa(foto, api);
      if (vista.phase === 'discard') return texto(api.meToca ? 'mus.estado.descarta' : 'mus.estado.espera');
      if (!api.meToca) return '';
      if (vista.phase === 'mus') return texto('mus.estado.mus');
      if (vista.bet) return texto(vista.bet.seat === null ? 'mus.estado.habla' : 'mus.estado.responde', { lance: texto(`mus.${vista.phase}`).toLowerCase() });
      return '';
    },
    montar(raiz, api) {
      const { fx } = api;
      const lances = el('ol', { class: 'mu-lances', 'aria-label': texto('mus.lances') });
      const dice = el('p', { class: 'mu-dice' });
      const mias = el('div', { class: 'mu-mias', hidden: true });
      const insignia = el('span', { class: 'mu-insignia', title: texto('mus.esmano') }, dibujo(MANO), el('span', { class: 'mz-voz' }, texto('mus.esmano')));
      let elegido = null;

      const bandoDe = (vista, side) => Bazas.bandos(vista, api).find((lado) => lado.side === side);
      const lanceUltimo = (vista) => (vista.phase === 'punto' || vista.lances.punto ? 'punto' : 'juego');

      function estadoLance(vista, lance) {
        const dato = vista.lances[lance];
        if (vista.phase === lance) return vista.bet?.ordago ? texto('mus.ordago') : vista.bet?.seat !== null && vista.bet ? cuantos('mus.piedras', vista.bet.pending) : texto('mus.va.ahora');
        if (!dato) return '';
        if (dato.status === 'accepted') return texto('mus.va.querido', { n: dato.amount });
        if (dato.status === 'declined') return texto('mus.va.deje', { n: dato.amount, nombre: bandoDe(vista, dato.side).nombre });
        return texto(`mus.va.${dato.status}`);
      }

      const habla = (seat) => el('small', {}, seat === api.yo ? texto('mus.hablas') : texto('mus.habla', { nombre: api.nombre(seat) }));

      function frase(vista) {
        if (vista.phase === 'mus') return [texto('mus.vuelta', { n: vista.talks }), habla(vista.turn[0])];
        if (vista.phase === 'discard') {
          const faltan = vista.turn.length;
          return [texto(api.meToca ? 'mus.descarta' : 'mus.descartan'), el('small', {}, cuantos('mus.faltan', faltan))];
        }
        const { bet } = vista;
        if (!bet) return [];
        if (bet.seat === null) return [texto('mus.sinenvite', { lance: texto(`mus.${vista.phase}`) }), habla(bet.queue[0])];
        const rival = bandoDe(vista, bet.side);
        const deje = el('small', {}, texto('mus.sino', { n: bet.committed, nombre: rival.nombre }));
        return [texto(`mus.${bet.ordago ? 'ordago' : 'envite'}.${bet.seat === api.yo ? 'tuyo' : 'de'}`, { nombre: api.nombre(bet.seat), n: bet.pending }), deje];
      }

      const filaBotones = (...botones) => el('div', { class: 'bz-fila' }, botones);
      const boton = (etiqueta, accion, clase = '') => el('button', { type: 'button', class: `mz-boton ${clase}`, onclick: () => (typeof accion === 'function' ? accion() : api.actuar(accion)) }, etiqueta);

      async function ordago() {
        if (await api.confirmar({ titulo: texto('mus.ordago.seguro'), detalle: texto('mus.ordago.detalle'), aceptar: texto('mus.ordago.si'), peligro: true })) await api.actuar({ type: 'ordago' });
      }

      function panel(vista) {
        const { legal, phase, bet } = vista;
        const de = (tipo) => legal.find(({ type }) => type === tipo);
        if (phase === 'mus') return el('div', { class: 'bz-panel' }, filaBotones(boton(texto('mus.cortar'), { type: 'cut' }), boton(texto('mus.mus'), { type: 'mus' }, 'mz-oro')));
        if (phase === 'discard') {
          elegido = boton(texto('mus.tocacartas'), () => api.actuar({ type: 'discard', cards: mesa.mano.elegidas() }), 'mz-oro');
          elegido.disabled = true;
          return el('div', { class: 'bz-panel' }, el('p', { class: 'bz-panel-titulo' }, texto('mus.descarta.ayuda')), filaBotones(elegido));
        }
        const suma = de('bet') ?? de('raise');
        const partes = el('div', { class: 'bz-panel' });
        if (suma) {
          const clave = de('bet') ? 'mus.envidar' : 'mus.subir';
          const enviar = boton('', () => api.actuar({ type: suma.type, amount: cifra.valor() }), de('bet') ? 'mz-oro' : '');
          const cifra = Bazas.selector({ min: suma.amount.min, max: suma.amount.max, valor: suma.amount.min, etiqueta: texto('mus.cuantas'), alCambiar: (n) => (enviar.textContent = texto(clave, { n })) });
          partes.append(el('div', { class: 'mu-orden' }, cifra.nodo, enviar));
        }
        const fuego = de('ordago') ? boton(texto('mus.ordago'), ordago, 'mu-fuego') : null;
        partes.append(bet.seat === null ? filaBotones(boton(texto('mus.paso'), { type: 'pass' }), fuego) : filaBotones(boton(texto('mus.noquiero'), { type: 'decline' }), boton(texto('mus.quiero'), { type: 'accept' }, 'mz-oro'), fuego));
        return partes;
      }

      function cuentaMano({ seat, cards, pares, ...resto }) {
        const naipes = cards.toSorted((a, b) => rango(b) - rango(a) || Bazas.numeroDe(b) - Bazas.numeroDe(a));
        return el('div', { class: 'mu-mano', data: { mio: seat === api.yo || api.esPareja(seat) ? 'si' : 'no' } }, el('span', { class: 'mu-quien' }, Bazas.chapa(api, seat), el('em', {}, Bazas.corto(api.nombre(seat))), mesa.actual().mano === seat ? el('span', { title: texto('mus.esmano') }, dibujo(MANO), el('span', { class: 'mz-voz' }, texto('mus.esmano'))) : null, el('small', {}, deJuego(resto))), el('span', { style: { gap: '1px' } }, naipes.map((carta) => Baraja.carta(carta, { clave: false }))), el('span', { class: 'mz-voz' }, dePares(pares)));
      }

      function porque(fila, last) {
        const mano = last.hands?.find(({ seat }) => seat === fila.seat);
        if (!mano) return '';
        const nombre = Bazas.corto(api.nombre(fila.seat));
        if (fila.lance === 'pares') return texto('mus.gana.con', { nombre, que: dePares(mano.pares).toLowerCase() });
        if (fila.lance === 'juego' || fila.lance === 'punto') return texto('mus.gana.con', { nombre, que: String(mano.total) });
        return texto('mus.gana.con', { nombre, que: (fila.lance === 'chica' ? mano.ranks.toReversed() : mano.ranks).map(letra).join(' ') });
      }

      function detalleFila(fila, last) {
        if (fila.status === 'declined') return texto('mus.cobro.deje', { n: fila.paid });
        if (fila.status === 'ordago') return porque(fila, last);
        const trozos = [fila.bet ? texto('mus.cobro.envite', { n: fila.bet }) : null, fila.bonus ? texto(`mus.cobro.${fila.lance === 'grande' || fila.lance === 'chica' ? 'paso' : fila.lance}`, { n: fila.bonus }) : null].filter(Boolean);
        return trozos.join(' + ');
      }

      function cuenta(vista, last) {
        const lados = Bazas.bandos(vista, api);
        const gana = lados.find(({ side }) => side === last.winner);
        const voz = !gana ? 'sigue' : gana.mio ? (vista.teams ? 'ganais' : 'ganas') : vista.teams && api.yo !== null ? 'ganan' : 'gana';
        const titulo = texto(`mus.fin.${last.reason === 'ordago' ? 'ordago.' : ''}${voz}`, { nombre: gana?.nombre ?? '' });
        const color = (side) => lados.find((lado) => lado.side === side).color;
        return Bazas.hoja(titulo, [
          el('div', { class: 'mu-cuerpo' },
            last.hands ? el('div', { class: 'mu-manos' }, last.hands.map(cuentaMano)) : el('p', { class: 'bz-papel-pie' }, texto('mus.fin.sinver')),
            el('ol', { class: 'mu-filas' }, last.rows.map((fila) => el('li', { data: { paso: 1 } }, el('strong', {}, texto(`mus.${fila.lance}`)), el('span', {}, fila.status === 'declined' ? texto('mus.noquiso') : fila.status === 'ordago' ? texto('mus.ordago') : porque(fila, last), el('small', {}, detalleFila(fila, last))), el('span', { class: 'mu-mas', data: { lado: lados.findIndex(({ side }) => side === fila.side) }, style: { '--c': color(fila.side) } }, bandoDe(vista, fila.side).nombre, ' ', fila.status === 'ordago' ? icono('corona', { tam: 15 }) : fila.status === 'declined' ? `(${fila.paid})` : `+${fila.stones}`)))),
          ),
          el('div', { class: 'mu-suma' }, lados.map(({ side, nombre }) => el('span', {}, nombre, el('b', {}, String(last.stones[side])), vista.options.wins > 1 ? [' ', Bazas.pips(last.wins[side], vista.options.wins)] : null))),
        ]);
      }

      const rango = (carta) => {
        const n = Bazas.numeroDe(carta);
        if (mesa.actual()?.options.kings === 4) return n;
        return n === 3 ? 12 : n === 2 ? 1 : n;
      };

      function montoncito(n) {
        return el('span', { class: 'mu-montoncito', 'aria-hidden': 'true' }, Array.from({ length: Math.floor(n / 5) }, () => el('i', { class: 'mu-gorda' })), Array.from({ length: n % 5 }, () => el('i', {})));
      }

      function volarPiedras(cuantas, desde, hasta) {
        for (let i = 0; i < Math.min(8, cuantas); i += 1) void fx.volar(piedra(), { ...fx.centro(desde), ancho: 24, alto: 20 }, { ...fx.centro(hasta), ancho: 20, alto: 17 }, { retraso: i * 55, arco: 0.25, apagar: true });
        api.sonar('ficha');
      }

      const plato = (side) => mesa.tabla.querySelector(`[data-side="${side}"]`) ?? mesa.tabla;

      const mesa = Bazas.montar(raiz, api, {
        clase: 'mu',
        tinta: 'rojo',
        fondo: FONDO,
        cuenta,
        pausaCuenta: 260,
        pausaFinal: 3200,
        mano: {
          multiple: true,
          maximo: 4,
          alCambiar(cartas) {
            if (!elegido) return;
            elegido.disabled = !cartas.length;
            elegido.textContent = cartas.length ? cuantos('mus.descartar', cartas.length) : texto('mus.tocacartas');
          },
        },
        activa: (vista) => vista.phase === 'discard' && api.meToca,
        ordenar: (cartas) => cartas.toSorted((a, b) => rango(b) - rango(a) || Bazas.numeroDe(b) - Bazas.numeroDe(a)),
        vestir(naipes, vista) {
          for (const naipe of naipes) {
            const n = Bazas.numeroDe(naipe.dataset.carta);
            if (vista?.options.kings === 8 && (n === 3 || n === 2)) naipe.dataset.vale = n === 3 ? 'R' : 'A';
            else delete naipe.dataset.vale;
            naipe.classList.toggle('mu-fuera', Boolean(vista?.phase === 'discard' && vista.mine?.picked?.includes(naipe.dataset.carta)));
          }
        },
        marcador(vista) {
          const lados = Bazas.bandos(vista, api);
          const uno = ({ side, nombre, color }) => el('span', { class: 'mu-plato', data: { side }, style: { '--c': `color-mix(in oklab,${color} 70%,#fff)` } }, el('b', {}, String(vista.stones[side])), el('span', {}, el('em', {}, nombre), montoncito(vista.stones[side]), vista.options.wins > 1 ? Bazas.pips(vista.wins[side], vista.options.wins) : null));
          return {
            contenido: el('span', { class: 'mu-platos' }, uno(lados[0]), el('span', { class: 'mu-meta' }, texto('mus.a'), el('b', {}, String(vista.goal))), uno(lados[1])),
            rotulo: lados.map(({ side, nombre }) => `${nombre}: ${cuantos('mus.piedras', vista.stones[side])}`).concat(texto('mus.meta', { n: vista.goal })).join(', '),
          };
        },
        marcas(jugador, vista) {
          const ficha = (clave, tiene) => el('span', { class: tiene ? 'mu-si' : 'mu-no' }, texto(`mus.corto.${clave}`), icono(tiene ? 'visto' : 'cerrar', { tam: 11, grosor: 3.4 }), el('span', { class: 'mz-voz', style: { padding: 0 } }, texto(tiene ? `mus.voz.${clave}.si` : `mus.voz.${clave}.no`)));
          const partes = [];
          if (vista.phase === 'mus' && jugador.said) partes.push(el('span', {}, texto(jugador.said === 'mus' ? 'mus.mus' : 'mus.corta')));
          else if (vista.phase === 'mus' && jugador.thrown) partes.push(el('span', {}, cuantos('mus.cambio', jugador.thrown)));
          else if (vista.phase === 'discard') partes.push(el('span', { class: jugador.ready ? 'mu-si' : 'mu-no' }, jugador.ready ? icono('visto', { tam: 12, grosor: 3.4 }) : '…', el('span', { class: 'mz-voz', style: { padding: 0 } }, texto(jugador.ready ? 'mus.listo' : 'mus.pensando'))));
          if (jugador.pares !== null) partes.push(ficha('pares', jugador.pares));
          if (jugador.juego !== null) partes.push(ficha('juego', jugador.juego));
          if (!partes.length) partes.push(el('span', { class: 'mu-hueco', 'aria-hidden': 'true' }, '·'));
          return { nodo: el('div', { class: 'mu-voces' }, partes) };
        },
        detalle: (vista) => [el('p', {}, texto('mus.ayuda.piedras', { n: vista.goal })), vista.last ? cuenta(vista, vista.last) : null, el('ul', {}, LANCES.concat('punto').map((lance) => el('li', {}, el('strong', {}, `${texto(`mus.${lance}`)}: `), texto(`mus.ayuda.${lance}`))))],
        al: {
          async say({ seat, say }) {
            api.globo(seat, texto(say === 'mus' ? 'mus.voz.mus' : 'mus.voz.cortar'), 1700);
            api.sonar(say === 'mus' ? 'coger' : 'ficha');
            if (say === 'cut') await mesa.cartel({ titulo: texto('mus.nohay'), detalle: texto('mus.nohay.d'), quien: seat, tono: 'noche', sonido: 'ficha', ms: 420 });
            else await fx.pausa(220);
          },
          async ready({ seat }) {
            void fx.latir(api.avatar(seat));
          },
          async discard({ seat, count }, vista, antes) {
            const centro = { ...fx.centro(dice), ancho: 40, alto: 62 };
            api.sonar('carta');
            if (seat !== api.yo) {
              for (let i = 0; i < count; i += 1) void fx.volar(Baraja.dorso(), { ...fx.centro(api.avatar(seat)), ancho: 40, alto: 62 }, centro, { retraso: i * 60, apagar: true });
              return;
            }
            mesa.mandar(null);
            await mesa.tirar((antes?.hand ?? []).filter((carta) => !vista.hand.includes(carta) || antes?.mine?.picked?.includes(carta)), centro);
          },
          async declare({ what, seats }, vista) {
            vista.order.forEach((seat) => api.globo(seat, texto(seats.includes(seat) ? `mus.voz.${what}.si` : `mus.voz.${what}.no`), 1500));
            api.sonar('listo');
            await fx.pausa(560);
          },
          async pass({ seat }) {
            api.globo(seat, texto('mus.voz.paso'), 1500);
            api.sonar('coger');
            await fx.pausa(200);
          },
          async bet({ seat, amount, total, ordago: todo }) {
            if (todo) {
              mesa.mandar(null);
              api.globo(seat, texto('mus.voz.ordago'));
              api.vibrar([80, 40, 80, 40, 220]);
              void fx.sacudir(mesa.nodo, 14);
              void fx.onda(mesa.nodo, { color: '#ffb52e', tam: 420, ms: 900 });
              await mesa.cartel({ titulo: texto('mus.voz.ordago'), detalle: texto('mus.ordago.todo', { nombre: api.nombre(seat) }), quien: seat, tono: 'rojo', motas: 'fuego', sonido: 'explosion', ms: 1100 });
              return;
            }
            api.globo(seat, total === amount ? texto(amount === 2 ? 'mus.voz.envido' : 'mus.voz.envido.n', { n: amount }) : texto('mus.voz.subo', { n: amount }));
            volarPiedras(amount, api.avatar(seat), dice);
            await fx.pausa(320);
          },
          async accept({ seat }) {
            api.globo(seat, texto('mus.voz.quiero'), 1900);
            api.sonar('listo');
            await fx.pausa(320);
          },
          async decline({ seat }) {
            api.globo(seat, texto('mus.voz.noquiero'), 1900);
            api.sonar('coger');
            await fx.pausa(260);
          },
          async lance({ status, amount, side }) {
            if (status !== 'declined') return;
            volarPiedras(amount, dice, plato(side));
            await fx.pausa(260);
          },
          async score({ winner, reason }, vista) {
            if (reason !== 'ordago') return;
            const mio = bandoDe(vista, winner).mio;
            if (mio) fx.fiesta();
            await mesa.cartel({ titulo: texto(mio || api.yo === null ? 'mus.ordago.ganado' : 'mus.ordago.perdido'), tono: mio || api.yo === null ? 'oro' : 'noche', motas: mio ? 'confeti' : null, sonido: 'moneda', ms: 600 });
          },
        },
        asentar(vista) {
          const hablando = !['mus', 'discard', 'between', 'over'].includes(vista.phase);
          mesa.nodo.dataset.ordago = vista.bet?.ordago ? 'si' : 'no';
          lances.replaceChildren(...LANCES.map((nombre) => (nombre === 'juego' ? lanceUltimo(vista) : nombre)).map((lance) => el('li', { class: 'mu-lance', 'aria-current': vista.phase === lance ? 'step' : undefined, data: { va: vista.phase === lance ? 'ahora' : vista.lances[lance] ? 'hecho' : 'luego' } }, texto(`mus.${lance}`), estadoLance(vista, lance) ? el('small', {}, estadoLance(vista, lance)) : null)));
          const partes = frase(vista).filter(Boolean);
          dice.hidden = !partes.length;
          dice.dataset.ordago = mesa.nodo.dataset.ordago;
          dice.replaceChildren(...partes);
          const { mine } = vista;
          mias.hidden = !mine || vista.phase === 'between' || vista.phase === 'over' || vista.phase === 'discard';
          if (mine) mias.replaceChildren(el('span', {}, dePares(mine.pares)), el('span', {}, deJuego(mine)));
          const cara = api.avatar(vista.mano);
          if (insignia.parentElement !== cara) cara?.append(insignia);
          if (vista.phase !== 'discard') {
            elegido = null;
            if (mesa.mano?.elegidas().length) mesa.mano.limpiar();
          }
          if (api.meToca && (hablando || vista.phase === 'mus' || vista.phase === 'discard')) mesa.mandar(`${vista.round}-${vista.phase}-${vista.talks}-${vista.bet?.pending}-${vista.bet?.seat}-${vista.bet?.ordago}`, () => panel(vista));
          else mesa.mandar(null);
        },
      });
      mesa.corro.replaceWith(lances, dice);
      const zona = mesa.nodo.querySelector('.bz-mano');
      zona.append(mias);
      zona.addEventListener('click', (evento) => {
        if (mesa.actual()?.phase !== 'discard') evento.stopPropagation();
      }, true);
      return {
        ...mesa.instancia,
        destruir() {
          insignia.remove();
          mesa.instancia.destruir();
        },
      };
    },
  });
}
