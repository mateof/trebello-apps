{
  const { el, texto, cuantos, icono, dibujo } = Nucleo;
  const F = Tapete52;
  const DAMA = 'p12';
  const JOTA = 'd11';
  const RUMBOS = { 1: 180, 2: -90, 3: 0 };
  const CORAZON = 'M0 40C-14 21-44 6-44-18C-44-34-32-43-20-43C-10-43-3-37 0-28C3-37 10-43 20-43C32-43 44-34 44-18C44 6 14 21 0 40Z';

  const FONDO = `<svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="${CORAZON}" transform="scale(2.1)" stroke-width="1.1"/><path d="${CORAZON}" transform="scale(1.72)" stroke-width="1" stroke-dasharray="3 3.4"/><path d="M0-26C7-13 24-5 24 8C24 17 17 21 11 21C7 21 3 19 1 15C2 21 5 26 10 28H-10C-5 26-2 21-1 15C-3 19-7 21-11 21C-17 21-24 17-24 8C-24-5-7-13 0-26Z"/></svg>`;

  const CIERRE = `<svg viewBox="-50 -50 100 96" class="cz-corazon" aria-hidden="true"><g class="cz-mitad cz-iz"><path d="M0-28C-3-37-10-43-20-43C-32-43-44-34-44-18C-44 6-14 21 0 40L-6 24L5 12L-6-2L4-14Z" fill="#ef4a5c"/><path d="M-34-20C-34-29-28-34-20-34" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/></g><g class="cz-mitad cz-de"><path d="M0-28C3-37 10-43 20-43C32-43 44-34 44-18C44 6 14 21 0 40L-6 24L5 12L-6-2L4-14Z" fill="#d92f47"/></g></svg>`;

  const LUNA = '<svg viewBox="-70 -62 140 124" aria-hidden="true"><path d="M22-54A56 56 0 1 0 22 54A46 46 0 1 1 22-54Z" fill="#ffe28a" stroke="#1d1a2b" stroke-width="4" stroke-linejoin="round"/><circle cx="-22" cy="-6" r="5" fill="#e0b650"/><circle cx="-30" cy="18" r="3.4" fill="#e0b650"/><g fill="#ff6d79" stroke="#1d1a2b" stroke-width="7"><path d="M0 40C-14 21-44 6-44-18C-44-34-32-43-20-43C-10-43-3-37 0-28C3-37 10-43 20-43C32-43 44-34 44-18C44 6 14 21 0 40Z" transform="translate(34 2) scale(.42)"/></g></svg>';

  Nucleo.estilo('cz-estilo', `
.cz-cuatro{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px 7px}
.cz-puesto{display:grid;justify-items:center;gap:4px;min-width:0}
.cz-puesto .f5-chapa{position:static;translate:none;width:22px;height:22px;font-size:.58rem;box-shadow:0 0 0 1.5px #fff}
.cz-puesto b{font:800 1.12rem/1 var(--display)}
.cz-puesto[data-lider=si] b{color:#a5f0a0}
.cz-tubo{position:relative;width:100%;height:7px;border-radius:7px;background:rgb(255 255 255/.18);overflow:hidden;display:flex}
.cz-tubo i{height:100%;width:var(--w);background:linear-gradient(90deg,#ff9f8f,#f04457);transition:width .5s cubic-bezier(.2,.8,.2,1)}
.cz-tubo i+i{background:repeating-linear-gradient(115deg,#ffd0c8 0 3px,#f58b86 3px 6px)}
.cz-meta{font-size:.68rem;text-align:center;opacity:.85}
.cz-sello{display:flex;flex-direction:column;align-items:center;gap:1px;width:58px;padding:4px 2px 5px;border-radius:14px;background:rgb(0 0 0/.22);font:650 .68rem/1.15 var(--t-font);color:#fff}
.cz-corazon{width:38px;height:36px;overflow:visible}
.cz-mitad{transition:transform .5s cubic-bezier(.3,1.7,.5,1)}
.cz-sello[data-roto=si] .cz-iz{transform:translate(-5px,2px) rotate(-10deg)}
.cz-sello[data-roto=si] .cz-de{transform:translate(5px,2px) rotate(10deg)}
.cz-pena{display:inline-flex;align-items:center;gap:3px}
.cz-pena svg{width:12px;height:12px}
.mz-marcas .cz-pena{background:rgb(20 12 26/.82)}
.mz-marcas .cz-pena[data-tiene=si]{background:#a01d2c}
.mz-marcas .cz-dama{background:#fff;color:#1d1a2b;padding-inline:.3rem}
.mz-marcas .cz-dama svg{width:12px;height:12px}
.cz-bote{position:absolute;right:0;bottom:2px;display:flex;align-items:center;gap:5px;padding:5px 11px 5px 7px;border-radius:99px;background:rgb(16 12 30/.72);color:#fff;font:800 1rem/1 var(--t-font)}
.cz-bote[data-dama=si]{background:#a01d2c}
.cz-bote svg{width:18px;height:18px}
.cz-pase{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:6px 12px}
.cz-destino{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:74px}
.cz-destino .cz-flecha{display:grid;place-items:center;width:50px;height:50px;border-radius:50%;background:#b3263f;color:#fff;rotate:var(--g);box-shadow:0 4px 0 #6f1226}
.cz-destino .cz-flecha svg{width:30px;height:30px}
.cz-destino span:last-child{font-weight:750;font-size:.9rem;max-width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cz-huecos{display:grid;grid-template-columns:repeat(3,auto);justify-content:center;gap:8px;--naipe:clamp(44px,min(15.5cqw,20cqh),70px)}
.cz-huecos>span{width:var(--naipe);aspect-ratio:200/308;border-radius:7px;border:2px dashed rgb(60 40 90/.35);display:grid;place-items:center;color:rgb(60 40 90/.45);font:800 1.2rem/1 var(--display)}
.cz-huecos>.cz-lleno{border:0}
.cz-nueva::after{content:"";position:absolute;right:7%;top:5%;width:13px;height:13px;border-radius:50%;background:#2f9e62;box-shadow:0 0 0 2.5px #fff}
.cz-fuera{opacity:.45}
.cz .f5-lista .cz-barra{display:block;height:6px;border-radius:6px;margin-top:4px;background:rgb(60 40 90/.13);overflow:hidden}
.cz .f5-lista .cz-barra i{display:block;height:100%;width:var(--w);background:linear-gradient(90deg,#f58b86,#d92f47)}
.cz-chuleta{display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center}
.cz-chuleta>span{display:flex;align-items:center;gap:9px;font-weight:650}
.cz-chuleta .naipe{--naipe:44px}
@container (min-aspect-ratio:1/1){.cz-cuatro{grid-template-columns:1fr;gap:4px}.cz-puesto{grid-template-columns:auto 1fr 1.9rem;align-items:center;gap:6px}.cz-puesto b{order:3;justify-self:end;font-size:1rem}.cz-puesto .f5-chapa{width:19px;height:19px}.cz-pase{grid-template-columns:auto auto 1fr}.cz-pase .mz-boton{align-self:center}.cz-huecos{--naipe:clamp(40px,min(9cqw,21cqh),64px)}}
@container (max-aspect-ratio:1/1){.cz-pase .mz-boton{grid-column:1/-1}}
`);

  const corazon = () => dibujo(`<svg viewBox="-50 -50 100 96" aria-hidden="true"><path d="${CORAZON}" fill="#ff6d79"/></svg>`);
  const castigo = (cartas) => cartas.reduce((suma, carta) => suma + (F.paloDe(carta) === 'h' ? 1 : carta === DAMA ? 13 : 0), 0);

  function portada() {
    const { palo, figura } = Baraja.pieza;
    const suelto = (x, y, s, giro, color) => `<g transform="translate(${x} ${y}) rotate(${giro})">${palo('corazones', 0, 0, s, color)}</g>`;
    return `<defs><radialGradient id="cz-luz" cx=".5" cy=".36" r=".75"><stop offset="0" stop-color="#f0596a"/><stop offset=".6" stop-color="#b3263f"/><stop offset="1" stop-color="#5d0f24"/></radialGradient><clipPath id="cz-corte"><path d="M0 0H300V262C250 296 200 280 150 306C100 280 50 296 0 262Z"/></clipPath></defs><rect width="300" height="400" fill="url(#cz-luz)"/><g opacity=".2">${palo('corazones', 150, 150, 3.3, '#fff', false)}</g><g clip-path="url(#cz-corte)"><g transform="translate(-22 36) scale(1.72)">${figura('picas', 'Q')}</g></g><path d="M0 262C50 296 100 280 150 306C200 280 250 296 300 262V400H0Z" fill="#fff4ee"/><path d="M0 262C50 296 100 280 150 306C200 280 250 296 300 262" fill="none" stroke="#211a2c" stroke-width="5"/>${suelto(44, 60, 0.42, -18, '#ff8b93')}${suelto(262, 88, 0.34, 20, '#ff8b93')}${suelto(66, 348, 0.8, -14, '#cf2435')}${suelto(150, 356, 0.98, 4, '#cf2435')}${suelto(234, 346, 0.8, 16, '#cf2435')}`;
  }

  Mesa.registrar('corazones', {
    color: '#a8243c',
    portada,
    sinRotulo: true,
    antihorario: false,
    menosEsMejor: true,
    menu: () => [Baraja.menu()],
    opciones: [F.opcion('corazones.target', [50, 100], 50), F.interruptor('corazones.jack', false)],
    motivos: { target: ({ options }) => texto('corazones.motivo.target', { n: options.target }), abandon: texto('corazones.motivo.abandon') },
    errores: Object.fromEntries(['must_open', 'must_follow', 'no_points_yet', 'not_broken', 'bad_cards', 'not_your_card', 'wrong_phase'].map((clave) => [clave, texto(`corazones.error.${clave}`)])),
    estado: F.estado((vista, api) => {
      if (vista.phase === 'pass') return texto(api.meToca ? 'corazones.pase.elige' : 'corazones.pase.espera');
      if (api.meToca && F.jugables(vista)[0]?.card === 't2') return texto('corazones.abre');
      return undefined;
    }),
    montar(raiz, api) {
      const { fx } = api;
      const sello = el('div', { class: 'cz-sello', role: 'img' }, dibujo(CIERRE), el('span', { 'aria-hidden': 'true' }));
      const bote = el('div', { class: 'cz-bote', hidden: true });
      const destino = (vista) => (api.yo + vista.shift) % 4;
      const nuevas = (vista) => (vista.swapped && !vista.lastTrick ? vista.swapped.got : []);
      let huecos = null;
      let pasar = null;

      function crearMano(abajo) {
        const varias = el('div', {});
        const una = el('div', {});
        abajo.append(varias, una);
        const pase = Baraja.mano(varias, { multiple: true, maximo: 3, alCambiar: (cartas) => rellenar(cartas) });
        const juego = Baraja.mano(una, { destinos: () => mesa.centro, alJugar: (carta) => api.actuar({ type: 'play', card: carta }) });
        return {
          pintar(cartas, opciones) {
            const pasando = mesa.actual()?.phase === 'pass';
            if (varias.hidden === pasando) pase.limpiar();
            varias.hidden = !pasando;
            una.hidden = pasando;
            pase.pintar(pasando ? cartas : [], { activa: opciones.activa });
            juego.pintar(pasando ? [] : cartas, opciones);
          },
          quitar() {
            pase.quitar();
            juego.quitar();
          },
        };
      }

      function rellenar(cartas) {
        if (!huecos) return;
        const puestas = F.ordenar(cartas);
        [...huecos.children].forEach((hueco, i) => {
          const carta = puestas[i];
          if (hueco.dataset.carta === (carta ?? '')) return;
          hueco.dataset.carta = carta ?? '';
          hueco.className = carta ? 'cz-lleno' : '';
          hueco.replaceChildren(carta ? Baraja.carta(carta, { clave: false }) : String(i + 1));
          if (carta) void fx.aparecer(hueco.firstChild);
        });
        if (!pasar) return;
        pasar.disabled = puestas.length !== 3;
        pasar.replaceChildren(puestas.length === 3 ? texto('corazones.pase.pasar') : cuantos('corazones.pase.faltan', 3 - puestas.length));
        pasar.onclick = () => api.actuar({ type: 'pass', cards: puestas });
      }

      function panelPase(vista) {
        const dadas = vista.myPass;
        huecos = el('div', { class: 'cz-huecos' }, [1, 2, 3].map(() => el('span', { data: { carta: '?' } })));
        pasar = dadas ? null : el('button', { type: 'button', class: 'mz-boton mz-oro', disabled: true });
        const nota = dadas ? el('p', {}, texto('corazones.pase.espera')) : pasar;
        const panel = el('div', { class: 'f5-panel' }, el('p', { class: 'f5-titulo' }, texto(dadas ? 'corazones.pase.dadas' : 'corazones.pase.titulo', { nombre: F.corto(api.nombre(destino(vista))) })), el('div', { class: 'cz-pase' }, el('div', { class: 'cz-destino', style: { '--g': `${RUMBOS[vista.shift]}deg` } }, el('span', { class: 'cz-flecha', 'aria-hidden': 'true' }, icono('flecha', { tam: 30, grosor: 3 })), el('span', {}, F.corto(api.nombre(destino(vista))))), huecos, nota));
        rellenar(dadas ?? []);
        return panel;
      }

      function pintarSello(roto) {
        sello.dataset.roto = roto ? 'si' : 'no';
        sello.setAttribute('aria-label', texto(roto ? 'corazones.rotos.si' : 'corazones.rotos.no'));
        sello.lastChild.textContent = texto(roto ? 'corazones.rotos' : 'corazones.enteros');
      }

      function detalle(vista) {
        const gente = vista.players.map(({ seat }) => seat);
        return [
          vista.history.length ? el('div', {}, el('h3', {}, texto('corazones.historia')), F.tabla(gente.map((seat) => F.quien(api, seat)), vista.history.map((fila, i) => ({ rotulo: texto('corazones.mano', { n: i + 1 }), valores: gente.map((seat) => F.signo(fila[seat])) })).concat({ rotulo: texto('corazones.col.total'), valores: gente.map((seat) => String(vista.totals[seat])), clase: 'f5-total' }))) : null,
          el('div', {}, el('h3', {}, texto('corazones.valen')), el('div', { class: 'cz-chuleta' }, [['h7', 'corazones.valen.h'], [DAMA, 'corazones.valen.q'], ...(vista.options.jack ? [[JOTA, 'corazones.valen.j']] : [])].map(([carta, clave]) => el('span', {}, Baraja.carta(carta, { clave: false }), texto(clave))))),
          el('p', {}, texto('corazones.valen.pie')),
        ];
      }

      function cuenta(vista, { added, moon, totals, round }) {
        const mia = api.yo === null ? null : added[api.yo];
        const titulo = moon !== null ? texto(moon === api.yo ? 'corazones.fin.pleno' : 'corazones.fin.pleno.de', { nombre: F.corto(api.nombre(moon)) }) : mia === null ? texto('corazones.fin.mano', { n: round }) : mia > 0 ? cuantos('corazones.fin.llevas', mia) : texto('corazones.fin.limpia');
        const { target } = vista.options;
        const filas = vista.players.map(({ seat }) => seat).toSorted((a, b) => totals[a] - totals[b]);
        return F.papel(titulo, F.tabla(['mano', 'total'].map((clave) => texto(`corazones.col.${clave}`)), filas.map((seat) => ({
          rotulo: [F.chapa(api, seat), F.quien(api, seat)],
          valores: [F.contador(added[seat]), [el('strong', {}, String(totals[seat])), el('span', { class: 'cz-barra' }, el('i', { style: { '--w': `${Math.max(0, Math.min(100, (totals[seat] / target) * 100))}%` } }))]],
          clase: seat === api.yo ? 'f5-mia' : '',
        }))), texto('corazones.fin.pie', { n: target }));
      }

      const mesa = F.montar(raiz, api, {
        clase: 'cz',
        tinta: 'rojo',
        fondo: FONDO,
        bazas: true,
        crearMano,
        cuenta,
        detalle,
        explicar(vista, carta) {
          const { clave, datos } = F.norma(vista);
          if (F.jugables(vista)[0]?.card === 't2') return texto('corazones.error.must_open');
          if (clave === 'sigue') return texto('corazones.c.sigue.largo', datos);
          return texto(clave === 'sales' ? 'corazones.error.not_broken' : 'corazones.error.no_points_yet', { carta });
        },
        vestir(naipes, vista) {
          for (const naipe of naipes) {
            naipe.classList.toggle('cz-nueva', nuevas(vista).includes(naipe.dataset.carta));
            naipe.classList.toggle('cz-fuera', vista.phase === 'pass' && Boolean(vista.myPass?.includes(naipe.dataset.carta)));
          }
        },
        marcador(vista) {
          const menor = Math.min(...vista.totals);
          const { target } = vista.options;
          const orden = [0, 1, 2, 3].map((i) => ((api.yo ?? 0) + i) % 4);
          return {
            contenido: el('span', { class: 'f5-losa' }, el('span', { class: 'cz-cuatro' }, orden.map((i) => {
              const ancho = (n) => `${Math.max(0, Math.min(100, (n / target) * 100))}%`;
              return el('span', { class: 'cz-puesto', data: { lider: vista.totals[i] === menor && vista.round > 1 ? 'si' : 'no' } }, F.chapa(api, i, 'marcador'), el('b', {}, String(vista.totals[i])), el('span', { class: 'cz-tubo' }, el('i', { style: { '--w': ancho(vista.totals[i]) } }), vista.phase === 'play' ? el('i', { style: { '--w': ancho(vista.players[i].points) } }) : null));
            })), el('span', { class: 'cz-meta' }, texto('corazones.hasta', { n: target }))),
            rotulo: orden.map((i) => `${api.nombre(i)}: ${cuantos('corazones.puntos', vista.totals[i])}`).join(', '),
          };
        },
        marcas({ points, taken, passed }, vista) {
          if (vista.phase === 'pass') return { nodo: el('span', { class: passed ? 'f5-listo' : 'f5-falta' }, passed ? icono('visto', { tam: 13, grosor: 3.4 }) : '…', F.voz(texto(passed ? 'corazones.pase.hecho' : 'corazones.pase.eligiendo'))) };
          return { nodo: el('div', { style: { display: 'flex', gap: '3px' } }, el('span', { class: 'cz-pena', data: { tiene: points ? 'si' : 'no' } }, corazon(), String(points), F.voz(texto('corazones.enmano'))), taken.includes(DAMA) ? el('span', { class: 'cz-dama' }, F.simbolo('p', 12), 'Q') : null, taken.includes(JOTA) ? el('span', { class: 'cz-dama' }, F.simbolo('d', 12), 'J') : null) };
        },
        alSenalar(jugadas) {
          const cartas = jugadas.map(({ card }) => card);
          const puntos = castigo(cartas);
          bote.hidden = !puntos;
          bote.dataset.dama = cartas.includes(DAMA) ? 'si' : 'no';
          bote.replaceChildren(corazon(), el('b', {}, `+${puntos}`), F.voz(texto('corazones.enmesa')));
        },
        async alGanar({ winner, cards, points, jack }, corro) {
          const mia = winner === api.yo;
          if (points) mesa.flotar(`+${points}`, corro, 'mal');
          if (cards.some(({ card }) => card === DAMA)) {
            api.vibrar(mia ? [70, 40, 120] : [30]);
            if (mia) void fx.sacudir(mesa.nodo, 9);
            await mesa.cartel({ titulo: texto(mia ? 'corazones.dama.tuya' : 'corazones.dama'), detalle: texto(mia ? 'corazones.dama.pie' : 'corazones.dama.de', { nombre: api.nombre(winner), n: points }), asiento: winner, naipes: [DAMA], tono: mia ? 'mal' : 'noche', sonido: mia ? 'explosion' : 'listo', motas: mia ? 'humo' : 'chispas', ms: 700 });
          } else if (jack) await mesa.cartel({ titulo: texto('corazones.jota'), detalle: texto('corazones.jota.de', { nombre: api.nombre(winner) }), asiento: winner, naipes: [JOTA], tono: 'bien', sonido: 'moneda', ms: 560 });
          else if (points && mia) api.vibrar(25);
        },
        alRepartir: () => pintarSello(false),
        al: {
          async passed({ seat }) {
            if (seat !== api.yo) void fx.latir(api.avatar(seat), 0.14);
            api.sonar('ficha');
            await fx.pausa(120);
          },
          async swap({ shift }, vista) {
            mesa.mandar(null);
            huecos = null;
            api.sonar('carta');
            for (let i = 0; i < 4; i += 1) if (i !== api.yo && (i + shift) % 4 !== api.yo) for (let n = 0; n < 3; n += 1) void fx.volar(Baraja.dorso(), { ...fx.centro(api.avatar(i)), ancho: 38, alto: 58 }, api.avatar((i + shift) % 4), { retraso: n * 80, arco: 0.25, apagar: true });
            if (!vista.swapped) await fx.pausa(500);
          },
          async swapped({ gave, got }, vista) {
            const quedan = mesa.cartas().filter((carta) => !gave.includes(carta));
            await fx.flip(mesa.abajo, () => mesa.tener(quedan), { sale: api.avatar(destino(vista)), escalonado: 60, arco: 0.2 });
            const dador = (api.yo + 4 - vista.shift) % 4;
            api.sonar('coger');
            await fx.flip(mesa.abajo, () => mesa.tener(quedan.concat(got)), { entra: api.avatar(dador), escalonado: 90, arco: 0.2, muelle: 'vivo' });
            await mesa.cartel({ titulo: texto('corazones.recibes'), detalle: texto('corazones.recibes.de', { nombre: api.nombre(dador) }), asiento: dador, naipes: F.ordenar(got), sonido: null, motas: null, ms: 900 });
          },
          async broken({ seat }) {
            pintarSello(true);
            fx.particulas('chispas', sello, { cuantas: 26, colores: ['#ff6d79', '#ffd0c8', '#d92f47'] });
            void fx.sacudir(sello, 6);
            api.sonar('voltear');
            mesa.flotar(texto('corazones.rompe'), mesa.centro);
            api.anunciar(texto('corazones.rompe.de', { nombre: api.nombre(seat) }));
            await fx.pausa(420);
          },
          async score({ moon, added }) {
            if (moon !== null) {
              const mia = moon === api.yo;
              api.vibrar([60, 40, 60, 40, 140]);
              if (mia) fx.fiesta();
              else void fx.sacudir(mesa.nodo, 9);
              await mesa.cartel({ titulo: texto('corazones.pleno'), detalle: texto(mia ? 'corazones.pleno.tuyo' : 'corazones.pleno.de', { nombre: api.nombre(moon) }), asiento: moon, arriba: dibujo(LUNA), tono: mia ? 'oro' : 'noche', motas: mia ? 'confeti' : 'fuego', sonido: 'explosion', ms: 1300 });
            } else if (api.yo !== null && added[api.yo] <= 0) await mesa.cartel({ titulo: texto('corazones.fin.limpia'), detalle: cuantos('corazones.puntos', added[api.yo]), tono: 'bien', ms: 520 });
          },
        },
        asentar(vista) {
          pintarSello(vista.broken);
          if (vista.phase === 'pass' && api.yo !== null) mesa.mandar(`p${vista.round}${vista.myPass ? 'x' : ''}`, () => panelPase(vista));
          else {
            mesa.mandar(null);
            huecos = null;
          }
        },
      });
      mesa.izquierda.append(sello);
      mesa.centro.append(bote);
      pintarSello(false);
      return mesa.instancia;
    },
  });
}
