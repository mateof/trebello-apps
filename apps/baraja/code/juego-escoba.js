{
  const META = 15;
  const valor = (carta) => {
    const numero = Number(carta.slice(1));
    return numero > 7 ? numero - 2 : numero;
  };
  const suma = (cartas) => cartas.reduce((total, carta) => total + valor(carta), 0);

  const CERDAS = Array.from({ length: 13 }, (_nada, i) => {
    const x = 26 + i * 6.2;
    const pie = 8 + i * 8.8;
    return `<path d="M${x} 150Q${(x + pie) / 2 + (i - 6) * 1.6} 190 ${pie} ${232 - Math.abs(i - 6) * 1.6}" stroke="${['#d99a2b', '#f2c45a', '#b9771c'][i % 3]}" stroke-width="9"/>`;
  }).join('');
  const ESCOBA = `<svg viewBox="0 0 126 244" class="es-escoba" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="M63 8V126" stroke="#2a1a10" stroke-width="15"/><path d="M63 8V126" stroke="#b5703a" stroke-width="10"/><path d="M60.5 10V120" stroke="#e2a66b" stroke-width="2.6"/><path d="M63 8V13" stroke="#d5362b" stroke-width="10"/><path d="M27 152L6 232Q63 246 120 232L99 152Z" fill="#7a4a12" stroke="#2a1a10" stroke-width="7" stroke-linejoin="round"/>${CERDAS}<path d="M42 126H84L101 156H25Z" fill="#c8362a" stroke="#2a1a10" stroke-width="5" stroke-linejoin="round"/><path d="M38 137H88M32 147H94" stroke="#f7d9a0" stroke-width="3.4"/></g></svg>`;
  const RAMITA = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M12 2v9" stroke="#e2a66b" stroke-width="3" stroke-linecap="round"/><path d="M8 11h8l3 11H5z" fill="#f2c45a"/><path d="M8 11h8l.8 3H7.2z" fill="#e2563f"/></svg>';
  const PALOTES = [0, 1, 2].map((grupo) => [0, 1, 2, 3].map((i) => `<path d="M${6 + grupo * 40 + i * 7} 3l-1.5 14"/>`).join('') + `<path d="M${1 + grupo * 40} 14l30 -8"/>`).join('');
  const RONDEL = '<svg viewBox="0 0 60 40" class="es-rondel" aria-hidden="true" preserveAspectRatio="none"><path pathLength="1" d="M42 5C20 -1 3 8 4 21C5 35 30 40 47 33C62 26 58 7 34 4C27 3 20 5 15 8"/></svg>';

  Nucleo.estilo('es-estilo', `
.es{position:absolute;inset:0;display:grid;grid-template:"mesa" minmax(0,1fr) "cuenta" auto "mandos" 46px "mano" auto/minmax(0,1fr);row-gap:7px;--naipe:clamp(58px,min(20.5cqw,18cqh),124px);--tiza:#f6f1e2}
.es-mesa{grid-area:mesa;position:relative;margin:12px 12px 0;min-height:0}
.es-mesa::before{content:"";position:absolute;inset:-4px;border-radius:22px;border:2px dashed rgb(255 244 214/.2);pointer-events:none}
.es-mesa.fx-encima::before{border-color:#ffe08a;background:rgb(255 224 138/.12)}
.es .es-mesa .naipe{position:absolute;width:var(--ancho);left:var(--x);top:var(--y);rotate:var(--giro);cursor:pointer;transition:translate .2s cubic-bezier(.2,1.4,.4,1),filter .2s,box-shadow .2s}
.es-mesa .naipe.es-puede{box-shadow:0 0 0 2px rgb(255 226 140/.85),0 5px 10px -4px rgb(20 10 0/.45)}
.es-mesa .naipe.es-no{filter:brightness(.72) saturate(.75)}
.es-mesa .naipe.es-dentro{translate:0 -5px;box-shadow:0 0 0 3.5px #ffd668,0 0 22px 4px rgb(255 206 90/.6),0 14px 18px -8px rgb(20 10 0/.6)}
.es-mesa .naipe.es-dentro::after{content:"";position:absolute;right:-7px;bottom:-7px;width:22px;height:22px;border-radius:50%;background:#2e8b57 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 12.5 4 4L18 8'/%3E%3C/svg%3E") center/15px no-repeat;box-shadow:0 0 0 2px #fff8e8}
.es-vale{position:absolute;left:50%;top:-6px;translate:-50% 0;min-width:23px;height:21px;padding:0 5px;border-radius:99px;display:grid;place-items:center;font:800 12.5px/1 var(--t-font);color:#fff8e8;background:#3a2114;box-shadow:0 0 0 1.5px #f2c45a,0 2px 4px rgb(0 0 0/.4);pointer-events:none}
.es-vacia{position:absolute;inset:0;display:grid;place-items:center;text-align:center;font-weight:650;color:rgb(255 248 232/.85);padding:0 2rem;text-wrap:balance}
.es-cuenta{grid-area:cuenta;display:flex;align-items:center;gap:12px;margin:0 12px;min-width:0}
.es-mazo{--naipe:31px;flex:none;margin:2px 5px 0 5px}
.es-mazo .naipes-cuenta{min-width:22px;height:20px;padding:0 5px;font-size:11.5px;right:-9px;bottom:-5px}
.es-pizarra{flex:1;min-width:0;height:52px;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;padding:0 4px 0 13px;border-radius:12px;color:var(--tiza);background:radial-gradient(120% 160% at 20% 0,rgb(255 255 255/.12),transparent 60%),linear-gradient(170deg,#36433f,#222c2a);border:4px solid #8a5830;box-shadow:inset 0 2px 8px rgb(0 0 0/.6),0 1px 0 rgb(255 255 255/.25),0 8px 12px -6px rgb(0 0 0/.55)}
.es-suma{transform-origin:0 50%;min-width:0;overflow:hidden;font:800 1.18rem/1.1 var(--display);white-space:nowrap;text-overflow:ellipsis;letter-spacing:-.01em}
.es-suma small{font:650 .8rem/1.2 var(--t-font);letter-spacing:0;opacity:.9;margin-left:.4em}
.es-suma.es-frase{font:620 .86rem/1.25 var(--t-font);white-space:normal;letter-spacing:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.es-suma.es-quince{color:#ffe08a;text-shadow:0 0 14px rgb(255 214 104/.6)}
.es-palotes{display:block;width:118px;height:14px;margin-top:3px;fill:none;stroke:var(--tiza);stroke-width:2.2;stroke-linecap:round}
.es-palotes path{opacity:.2;transition:opacity .2s,stroke .2s}
.es-palotes path.es-si{opacity:1;stroke:#ffe08a}
.es-otras{display:flex;align-items:center;gap:2px}
.es .es-otra{min-width:44px;height:42px;min-height:0;padding:0 9px;border:0;border-radius:8px;background:rgb(255 255 255/.12);color:var(--tiza);font:750 .8rem/1.1 var(--t-font);display:flex;align-items:center;gap:5px}
.es .es-otra:hover{background:rgb(255 255 255/.2)}
.es-mandos{grid-area:mandos;display:flex;gap:8px;justify-content:center;padding:0 12px}
.es-mandos .mz-boton{min-height:46px;padding:.3rem .9rem;flex:0 1 auto;white-space:nowrap}
.es-mandos .mz-oro{flex:0 1 190px}
.es-mandos:empty{visibility:hidden}
.es-mano{grid-area:mano;padding:0 6px;margin:5px 0 -6px}
.es-mano .es-vale{top:-9px}
.es-barrido{position:absolute;inset:0;z-index:30;pointer-events:none;overflow:hidden;border-radius:inherit}
.es-escoba{position:absolute;left:0;top:0;height:62cqh;width:auto;transform-origin:50% 4%;filter:drop-shadow(0 16px 12px rgb(0 0 0/.45))}
.es-tanteo{position:absolute;inset:0;z-index:20;display:grid;place-items:center;padding:10px;background:radial-gradient(closest-side,rgb(30 14 4/.75),transparent)}
.es-tabla{width:min(100%,520px);max-height:100%;display:flex;flex-direction:column;gap:9px;padding:13px 12px 12px;border-radius:16px;color:var(--tiza);background:radial-gradient(90% 60% at 25% 5%,rgb(255 255 255/.11),transparent 70%),linear-gradient(165deg,#36433f,#1f2927);border:7px solid #8a5830;box-shadow:inset 0 3px 14px rgb(0 0 0/.65),0 1px 0 rgb(255 255 255/.3),0 24px 40px -12px rgb(0 0 0/.7)}
.es-tabla h3{margin:0;font:800 1.25rem/1 var(--display);letter-spacing:-.02em;text-align:center}
.es-tabla table{width:100%;border-collapse:collapse;table-layout:fixed;font-variant-numeric:tabular-nums}
.es-tabla th,.es-tabla td{padding:0;height:clamp(29px,7.6cqh,40px);text-align:center;font-weight:750;border-bottom:1.5px dashed rgb(246 241 226/.17)}
.es-tabla thead th{font-size:.78rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 3px}
.es-tabla tbody th{text-align:start;font-weight:620;font-size:.86rem;white-space:nowrap}
.es-tabla col:first-child{width:var(--col,34%)}
.es-tabla td{font-size:1.06rem;font-family:var(--display)}
.es-celda{position:relative;display:inline-grid;place-items:center;min-width:34px;height:26px;padding:0 7px}
.es-rondel{position:absolute;inset:-2px -5px;width:calc(100% + 10px);height:calc(100% + 4px);overflow:visible;fill:none;stroke:#ffe08a;stroke-width:3;stroke-linecap:round;stroke-dasharray:1;vector-effect:non-scaling-stroke}
.es-gana{color:#ffe08a}
.es-punto{position:absolute;left:calc(100% + 7px);top:50%;translate:0 -50%;font:800 .72rem/1 var(--t-font);color:#ffe08a}
.es-tabla tfoot td{font-size:1.5rem;border:0;padding-top:4px}
.es-tabla tfoot th{border:0;text-align:start;font-size:.86rem;line-height:1.15;padding-top:4px}
.es-tabla tfoot small{display:block;font-weight:500;opacity:.8}
.es-tabla .mz-boton{align-self:center;min-width:60%}
.es-punto-color{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--a);margin-right:4px;box-shadow:0 0 0 1.5px rgb(255 255 255/.7)}
.es-tabla.es-muchos .es-celda{min-width:28px;padding:0 4px}.es-tabla.es-muchos .es-punto{left:calc(100% - 1px);top:-3px;font-size:.66rem}
.es-sigue{text-align:center;font-size:.82rem;margin:0;opacity:.85}
@container (min-width:700px) and (min-height:420px){.es{--naipe:clamp(80px,17cqh,124px)}.es-cuenta,.es-mandos{width:min(100%,560px);justify-self:center}.es-mesa{margin:16px 60px 0}}
@container (max-height:380px) and (orientation:landscape){.es{grid-template:"mesa mesa" minmax(0,1fr) "mano cuenta" auto "mano mandos" 46px/minmax(0,.92fr) minmax(0,1.08fr);--naipe:clamp(56px,20cqh,74px);row-gap:6px}.es-mano{align-self:end;margin:6px 0 -8px}.es-mandos{padding:0 12px 6px 8px;height:52px}.es-cuenta{margin:0 14px 0 6px;gap:10px}.es-mazo{--naipe:26px}.es-pizarra{padding-left:9px}.es-suma{font-size:1rem}.es .es-otra{min-width:44px;padding:0 6px}.es-otra svg{display:none}.es-tabla{gap:5px;padding:7px 12px}.es-tabla th,.es-tabla td{height:26px}.es-tabla h3{font-size:1.05rem}.es-escoba{height:80cqh}.es-tabla .mz-boton{min-height:44px}.es-tabla tfoot td{font-size:1.2rem}}
@container (max-height:380px) and (orientation:landscape) and (max-width:500px){.es-cuenta{gap:12px;margin-right:9px}.es-pizarra{padding:0 2px 0 6px;border-width:3px}.es-suma{font-size:.86rem;letter-spacing:-.03em}.es-palotes{width:82px}.es .es-otra{min-width:44px;padding:0 3px;font-size:.74rem}}
`);

  function rejilla(n, ancho, alto, tope) {
    const hueco = 9;
    let mejor = { lado: 0 };
    for (let columnas = 1; columnas <= Math.max(n, 4); columnas += 1) {
      const filas = Math.ceil(Math.max(n, 4) / columnas);
      const lado = Math.min(tope, (ancho - hueco * (columnas - 1)) / columnas, (alto - 8 - hueco * (filas - 1)) / filas / 1.54);
      if (lado > mejor.lado + 0.5) mejor = { lado, columnas, filas };
    }
    const { lado, columnas } = mejor;
    const filas = Math.ceil(n / columnas);
    const alta = lado * 1.54;
    return Array.from({ length: n }, (_nada, i) => {
      const fila = Math.floor(i / columnas);
      const enFila = fila === filas - 1 ? n - fila * columnas : columnas;
      return {
        lado,
        x: (ancho - enFila * lado - (enFila - 1) * hueco) / 2 + (i % columnas) * (lado + hueco),
        y: (alto - filas * alta - (filas - 1) * hueco) / 2 + fila * (alta + hueco) + 2,
      };
    });
  }

  Mesa.registrar('escoba', {
    sinRotulo: true,
    opciones: [
      { id: 'target', tipo: 'eleccion', etiqueta: T['escoba.o.target'], valores: [15, 21].map((n) => ({ valor: n, etiqueta: String(n) })), inicial: 15 },
      { id: 'pairs', tipo: 'interruptor', etiqueta: T['escoba.o.pairs'], ayuda: T['escoba.o.pairs.a'], inicial: true, si: (_opciones, asientos) => asientos === undefined || asientos === 4 },
      { id: 'seventy', tipo: 'eleccion', etiqueta: T['escoba.o.seventy'], ayuda: T['escoba.o.seventy.a'], valores: ['sevens', 'primiera'].map((cual) => ({ valor: cual, etiqueta: T[`escoba.o.seventy.${cual}`] })), inicial: 'sevens' },
      { id: 'handSweep', tipo: 'interruptor', etiqueta: T['escoba.o.hand'], ayuda: T['escoba.o.hand.a'], inicial: true },
      { id: 'forced', tipo: 'interruptor', etiqueta: T['escoba.o.forced'], ayuda: T['escoba.o.forced.a'], inicial: false },
    ],
    equipos: (asiento, asientos, opciones) => (asientos === 4 && opciones?.pairs !== false ? asiento % 2 : null),
    motivos: { finished: T['escoba.m.finished'], abandoned: T['escoba.m.abandoned'] },
    errores: Object.fromEntries(['bad_capture', 'not_on_table', 'not_fifteen', 'must_capture', 'not_your_card', 'not_now'].map((codigo) => [codigo, T[`escoba.e.${codigo}`]])),
    estado: (foto, api) => (!foto.view || foto.status !== 'playing' ? '' : foto.view.phase === 'between' ? T['escoba.s.entre'] : api.meToca ? T['escoba.s.toca'] : ''),

    montar(raiz, api) {
      const { el, fx, texto } = api;
      const mesa = el('div', { class: 'es-mesa', role: 'group', 'aria-label': T['escoba.mesa'] });
      const pila = Baraja.mazo(el('div', { class: 'es-mazo' }));
      const linea = el('div', { class: 'es-suma' });
      const palotes = api.dibujo(`<svg viewBox="0 0 118 20" class="es-palotes" aria-hidden="true">${PALOTES}</svg>`);
      const otras = el('div', { class: 'es-otras' });
      const pizarra = el('div', { class: 'es-pizarra', role: 'status' }, el('div', { style: { 'min-width': 0 } }, linea, palotes), otras);
      const mandos = el('div', { class: 'es-mandos', role: 'group', 'aria-label': T['escoba.mandos'] });
      const abajo = el('div', { class: 'es-mano' });
      raiz.append(el('div', { class: 'es' }, mesa, el('div', { class: 'es-cuenta' }, pila.nodo, pizarra), mandos, abajo));

      let vista = null;
      let enMesa = [];
      let enMano = [];
      let alzada = null;
      let dentro = [];
      let ocupada = false;
      let animando = false;
      let firma = '';
      let leido = 0;

      const puedo = () => api.meToca && vista?.phase === 'play' && !ocupada && !animando;
      const interes = ({ capture, sweep }) => (sweep ? 1000 : 0) + (capture.includes('o7') ? 200 : 0) + capture.reduce((total, carta) => total + (carta.endsWith('7') ? 30 : 0) + (carta[0] === 'o' ? 5 : 0) + 1, 0);
      const propuestas = (carta) => (vista?.legal ?? []).filter((jugada) => jugada.card === carta && jugada.capture?.length).sort((a, b) => interes(b) - interes(a));
      const mismas = (a, b) => a.length === b.length && a.every((carta) => b.includes(carta));
      const quien = (i) => (i === api.yo ? T['escoba.tu'] : api.nombre(i));

      const mano = api.yo === null ? null : Baraja.mano(abajo, {
        destinos: () => mesa,
        alCambiar: ([carta = null]) => {
          if (carta === alzada) return;
          alzada = carta;
          if (carta === null) dentro = [];
          else if (!dentro.length || suma([carta, ...dentro]) !== META) dentro = propuestas(carta)[0]?.capture.slice() ?? [];
          repasar();
        },
        alJugar: (carta) => {
          const vias = propuestas(carta);
          if (carta !== alzada) {
            if (vias.length > 1) {
              const naipe = [...abajo.children].find((uno) => uno.dataset.carta === carta);
              naipe?.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
              return undefined;
            }
            return jugar(carta, vias[0]?.capture ?? []);
          }
          if (dentro.length ? suma([carta, ...dentro]) === META : !vias.length) return jugar(carta, dentro);
          api.estado(T[dentro.length ? 'escoba.nosuma' : 'escoba.elige']);
          return false;
        },
      });
      const pasos = api.flechas(mesa, '.naipe');

      async function jugar(carta, captura) {
        if (!puedo()) return false;
        ocupada = true;
        const vale = await api.actuar({ type: 'play', card: carta, capture: captura });
        if (!vale) {
          ocupada = false;
          repasar();
        }
        return vale;
      }

      mesa.addEventListener('click', (evento) => {
        const naipe = evento.target.closest('.naipe');
        if (!naipe) {
          mano?.limpiar();
          return;
        }
        if (!puedo()) return;
        const carta = naipe.dataset.carta;
        dentro = dentro.includes(carta) ? dentro.filter((otra) => otra !== carta) : [...dentro, carta];
        api.sonar('coger');
        repasar();
      });

      function boton(id, etiqueta, clase, alPulsar, inactiva = false) {
        return el('button', { type: 'button', class: `mz-boton ${clase}`, disabled: inactiva, data: { es: id }, onclick: alPulsar }, etiqueta);
      }

      function escribirCuenta(cartas, { faltan = true } = {}) {
        const total = suma(cartas);
        linea.className = `es-suma ${total === META ? 'es-quince' : ''}`;
        const resto = total === META || !faltan ? '' : texto(total > META ? 'escoba.sobran' : 'escoba.faltan', { n: Math.abs(META - total) });
        linea.replaceChildren(`${cartas.map(valor).join(cartas.length > 3 ? '+' : ' + ')}${cartas.length > 1 ? ` = ${total}` : ''}`, resto ? el('small', {}, resto) : '');
        palotes.style.display = '';
        [...palotes.children].forEach((palote, i) => palote.classList.toggle('es-si', i < total));
      }

      function escribirFrase(mensaje) {
        linea.className = 'es-suma es-frase';
        linea.textContent = mensaje;
        palotes.style.display = 'none';
      }

      function contarUltima() {
        const ultima = vista?.lastPlay;
        if (!ultima) return T[api.meToca ? 'escoba.empieza' : 'escoba.espera'];
        const datos = { quien: quien(ultima.seat), carta: Baraja.nombre(ultima.card), n: ultima.capture.length };
        if (!ultima.capture.length) return texto(ultima.seat === api.yo ? 'escoba.u.dejas' : 'escoba.u.deja', datos);
        return api.cuantos(ultima.seat === api.yo ? 'escoba.u.llevas' : 'escoba.u.lleva', ultima.capture.length, datos);
      }

      function repasar() {
        const activo = puedo();
        const vias = alzada ? propuestas(alzada) : [];
        const caben = new Set(vias.flatMap((via) => via.capture));
        for (const naipe of mesa.querySelectorAll('.naipe')) {
          const carta = naipe.dataset.carta;
          const esta = dentro.includes(carta);
          naipe.classList.toggle('es-dentro', esta);
          naipe.classList.toggle('es-puede', activo && !esta && caben.has(carta));
          naipe.classList.toggle('es-no', activo && Boolean(alzada) && !esta && !caben.has(carta));
          if (naipe.tagName === 'BUTTON') naipe.setAttribute('aria-pressed', String(esta));
        }
        if (animando) return;
        const cartas = [alzada, ...dentro].filter(Boolean);
        if (cartas.length) escribirCuenta(cartas);
        else escribirFrase(contarUltima());
        const actual = vias.findIndex((via) => mismas(via.capture, dentro));
        const botones = [];
        const varias = [];
        if (activo && alzada) {
          const quince = dentro.length > 0 && suma([alzada, ...dentro]) === META;
          const barre = quince && dentro.length === enMesa.length;
          if (!vista.options.forced || !vias.length) botones.push(boton('dejar', T['escoba.dejar'], vias.length || dentro.length ? '' : 'mz-oro', () => void jugar(alzada, [])));
          if (dentro.length || vias.length) botones.push(boton('llevar', barre ? T['escoba.barrer'] : quince ? api.cuantos('escoba.llevar', dentro.length + 1) : T['escoba.nollega'], 'mz-oro', () => void jugar(alzada, dentro), !quince));
          if (vias.length > 1) {
            varias.push(el('button', { type: 'button', class: 'es-otra', 'aria-label': texto('escoba.otra.voz', { i: actual + 1, n: vias.length }), onclick: () => {
              dentro = vias[(actual + 1) % vias.length].capture.slice();
              api.sonar('coger');
              repasar();
              otras.firstElementChild?.focus({ preventScroll: true });
            } }, texto('escoba.otra', { i: actual < 0 ? '?' : actual + 1, n: vias.length }), api.icono('flecha', { tam: 15 })));
          }
        }
        const nueva = JSON.stringify([botones.map((uno) => [uno.dataset.es, uno.textContent, uno.disabled, uno.className]), alzada]);
        if (nueva !== firma) {
          firma = nueva;
          mandos.replaceChildren(...botones);
        } else botones.forEach((uno, i) => (mandos.children[i].disabled = uno.disabled));
        otras.replaceChildren(...varias);
      }

      const conValor = (naipe) => {
        const carta = naipe.dataset.carta;
        if (Number(carta.slice(1)) < 10 || naipe.querySelector('.es-vale')) return naipe;
        naipe.append(el('span', { class: 'es-vale', 'aria-hidden': 'true' }, String(valor(carta))));
        naipe.setAttribute('aria-label', `${naipe.getAttribute('aria-label')}, ${texto('escoba.vale', { n: valor(carta) })}`);
        return naipe;
      };

      function colocar() {
        const naipes = [...mesa.querySelectorAll('.naipe')];
        const tope = Math.min(118, mesa.clientHeight * 0.62);
        rejilla(naipes.length, mesa.clientWidth, mesa.clientHeight, tope).forEach(({ lado, x, y }, i) => {
          const naipe = naipes[i];
          const giro = ((naipe.dataset.carta.charCodeAt(0) * 7 + Number(naipe.dataset.carta.slice(1)) * 13) % 7) - 3;
          naipe.style.cssText = `--ancho:${lado.toFixed(1)}px;--x:${x.toFixed(1)}px;--y:${y.toFixed(1)}px;--giro:${giro * 0.7}deg`;
        });
      }

      function componer() {
        const viejas = new Map([...mesa.querySelectorAll('.naipe')].map((naipe) => [naipe.dataset.carta, naipe]));
        const naipes = enMesa.map((carta) => viejas.get(carta) ?? conValor(Baraja.carta(carta, { boton: api.yo !== null })));
        mesa.replaceChildren(...naipes, enMesa.length || !vista ? '' : el('p', { class: 'es-vacia' }, T['escoba.vacia']));
        colocar();
        pasos.repasar();
        mano?.pintar(enMano, { activa: puedo() });
        for (const naipe of abajo.children) conValor(naipe);
      }

      const listos = () => (vista.phase === 'between' ? vista.ready ?? [] : []);
      const alListo = (seat) => (listos().includes(seat) ? el('span', { data: { es: 'listo' } }, api.icono('visto', { tam: 12, grosor: 3.4, etiqueta: T['escoba.listo'] })) : null);

      function pieDeMano() {
        if (vista.phase !== 'between') return null;
        const puede = () => api.foto.view?.legal.some(({ type }) => type === 'continue');
        if (api.yo !== null && puede()) {
          return el('button', { type: 'button', class: 'mz-boton mz-oro', data: { es: 'seguir' }, onclick: async (evento) => {
            const pulsado = evento.currentTarget;
            if (!puede()) return;
            pulsado.disabled = true;
            leido = 0;
            if (!(await api.actuar({ type: 'continue' }))) pulsado.disabled = false;
          } }, T['escoba.seguir']);
        }
        const faltan = vista.ready ? vista.players.filter(({ seat, left, out }) => !left && !out && !vista.ready.includes(seat) && !api.foto.seats[seat]?.bot).map(({ seat }) => api.nombre(seat)) : [];
        const mensaje = !faltan.length ? T['escoba.sigue'] : faltan.length > 3 ? texto('escoba.esperan', { n: faltan.length }) : texto('escoba.esperando', { quienes: new Intl.ListFormat(document.documentElement.lang || 'es').format(faltan) });
        return el('p', { class: 'es-sigue', role: 'status', tabindex: '-1', data: { es: 'esperando' } }, mensaje);
      }

      function repasarPie() {
        const viejo = raiz.querySelector('[data-es=seguir],[data-es=esperando]');
        const nuevo = pieDeMano();
        if (!viejo || !nuevo || (viejo.tagName === nuevo.tagName && viejo.textContent === nuevo.textContent)) return;
        const enfocado = viejo === document.activeElement || document.activeElement === document.body;
        viejo.replaceWith(nuevo);
        if (enfocado && nuevo.tagName === 'P') nuevo.focus({ preventScroll: true });
      }

      function marcar() {
        vista.players.forEach(({ seat, score, sweeps }) => {
          const voz = api.cuantos('escoba.escobas', sweeps);
          api.marcas(seat, { puntos: score, nodo: alListo(seat) ?? (sweeps ? el('span', { title: voz }, api.dibujo(RAMITA), el('span', { class: 'mz-voz', style: { padding: 0 } }, voz), el('span', { 'aria-hidden': 'true', style: { padding: 0, background: 'none' } }, String(sweeps))) : null) });
        });
      }

      function nombreBando(lado) {
        const asientos = vista.sides[lado];
        if (!vista.teams) return api.nombre(asientos[0]);
        if (api.yo === null) return asientos.map((i) => api.nombre(i)).join(' + ');
        return T[asientos.includes(api.yo) ? 'escoba.nosotros' : 'escoba.ellos'];
      }

      function quitarTanteo() {
        raiz.querySelector('.es-tanteo')?.remove();
      }

      function tanteo(animado) {
        quitarTanteo();
        const { rows, counts, added, totals } = vista.last;
        const lados = vista.sides.map((_nada, lado) => lado).filter((lado) => vista.sides[lado].some((i) => vista.order.includes(i)));
        const primiera = vista.options.seventy === 'primiera';
        const cifra = { cards: (c) => c.cards, oros: (c) => c.oros, seventy: (c) => (primiera ? c.primiera : c.sevens), guindis: (c) => (c.guindis ? '7' : '·'), sweeps: (c) => c.sweeps || '·' };
        const filas = Object.keys(cifra).map((item) => el('tr', {}, el('th', { scope: 'row' }, T[`escoba.t.${item === 'seventy' && !primiera ? 'sevens' : item}`]), lados.map((lado) => {
          const premio = rows.find((fila) => fila.item === item && fila.side === lado && fila.points);
          return el('td', { class: premio ? 'es-gana' : '' }, el('span', { class: 'es-celda' }, String(cifra[item](counts[lado])), premio ? api.dibujo(RONDEL) : null, premio ? el('span', { class: 'es-punto' }, `+${premio.points}`) : null));
        })));
        const totales = lados.map((lado) => el('b', {}, String(totals[lado])));
        const sigue = pieDeMano();
        const tabla = el('div', { class: `es-tabla ${lados.length > 3 ? 'es-muchos' : ''}`, role: 'region', 'aria-label': T['escoba.t.titulo'] },
          el('h3', {}, texto('escoba.t.mano', { n: vista.last.round })),
          el('table', { style: { '--col': lados.length > 3 ? '27%' : '34%' } }, el('colgroup', {}, el('col'), lados.map(() => el('col'))),
            el('thead', {}, el('tr', {}, el('td'), lados.map((lado) => el('th', { scope: 'col' }, vista.teams ? null : el('i', { class: 'es-punto-color', style: { '--a': api.color(lado) } }), nombreBando(lado))))),
            el('tbody', {}, filas),
            el('tfoot', {}, el('tr', {}, el('th', { scope: 'row' }, T['escoba.t.total'], el('small', {}, texto('escoba.t.meta', { n: vista.target }))), totales.map((cual) => el('td', {}, cual))))),
          sigue);
        raiz.append(el('div', { class: 'es-tanteo' }, tabla));
        leido = performance.now() + 2600;
        if (!animado) return Promise.resolve();
        api.anunciar(lados.map((lado) => `${nombreBando(lado)}: +${added[lado]}, ${totals[lado]}`).join('. '));
        void fx.animar(tabla, [{ opacity: 0, translate: '0px 40px', rotate: '2deg' }, { opacity: 1, translate: '0px 0px', rotate: '0deg' }], { muelle: 'vivo' });
        filas.forEach((fila, i) => {
          void fx.animar(fila, [{ opacity: 0 }, { opacity: 1 }], { ms: 220, retraso: 140 + i * 130 });
          for (const aro of fila.querySelectorAll('.es-rondel path')) void fx.animar(aro, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { ms: 360, retraso: 300 + i * 130 });
        });
        lados.forEach((lado, i) => void fx.contar(totales[i], totals[lado] - added[lado], totals[lado], { ms: 1100 }));
        return fx.pausa(1100);
      }

      async function repartir(cartas, mias) {
        api.sonar('barajar');
        const vuelos = [];
        const rivales = vista.order.filter((i) => i !== api.yo);
        rivales.forEach((i, orden) => {
          for (let n = 0; n < 3; n += 1) vuelos.push(fx.volar(Baraja.dorso(), pila.nodo, api.avatar(i), { retraso: (n * rivales.length + orden) * 45, apagar: true, arco: 0.12 }));
        });
        await Promise.all([fx.flip(raiz, () => {
          if (cartas) enMesa = cartas;
          enMano = mias;
          componer();
        }, { entra: pila.nodo, escalonado: 65, arco: 0.16 }), ...vuelos]);
      }

      async function barrer(cartas, asiento) {
        const naipes = cartas.map((carta) => mesa.querySelector(`[data-carta="${carta}"]`)).filter(Boolean);
        const escoba = api.dibujo(ESCOBA);
        const paso = el('div', { class: 'es-barrido', 'aria-hidden': 'true' }, escoba);
        raiz.append(paso);
        const caja = raiz.getBoundingClientRect();
        const largo = escoba.getBoundingClientRect().width || 90;
        const alto = Math.max(-caja.height * 0.08, caja.height * 0.02);
        const lugar = (p, giro) => ({ translate: `${(-largo + (caja.width + largo * 1.4) * p).toFixed(0)}px ${alto.toFixed(0)}px`, rotate: `${giro}deg` });
        api.sonar('barajar');
        api.vibrar([20, 30, 20, 30, 60]);
        const ms = 780;
        const vuelos = naipes.map((naipe) => {
          const sitio = naipe.getBoundingClientRect();
          const cuando = ((sitio.left + sitio.width / 2 - caja.left) / caja.width) * ms * 0.72;
          const vuelo = fx.volar(naipe, null, api.avatar(asiento), { retraso: cuando + 40, vueltas: 0.6, arco: 0.28, apagar: true, muelle: 'suave' });
          naipe.style.visibility = 'hidden';
          return vuelo;
        });
        const nubes = (async () => {
          for (let i = 1; i <= 5; i += 1) {
            await fx.pausa(ms / 7);
            fx.particulas('polvo', { x: caja.left + (caja.width * i) / 5.4, y: caja.top + caja.height * 0.52 }, { cuantas: 16, fuerza: 1.7 });
          }
        })();
        await Promise.all([fx.animar(escoba, [lugar(0, 16), lugar(0.22, -20), lugar(0.42, 14), lugar(0.64, -20), lugar(0.84, 12), lugar(1, -14)], { ms, curva: 'ease-in-out', dejar: true }), nubes, ...vuelos]);
        paso.remove();
        api.sonar('moneda');
        fx.particulas('chispas', api.avatar(asiento), { cuantas: 40, fuerza: 1.3 });
        void fx.onda(api.avatar(asiento), { color: '#ffd668', tam: 150 });
      }

      async function capturar({ seat, card, cards, leftovers }, conEscoba) {
        const cartas = [card, ...cards].filter(Boolean);
        dentro = cartas;
        animando = true;
        repasar();
        if (leftovers) escribirFrase(texto(seat === api.yo ? 'escoba.sobras.tu' : 'escoba.sobras', { quien: quien(seat) }));
        else escribirCuenta(cartas, { faltan: false });
        api.sonar('listo');
        void fx.latir(linea, 0.05);
        await fx.pausa(conEscoba ? 320 : 430);
        dentro = [];
        if (conEscoba) {
          await barrer(cartas, seat);
          enMesa = [];
          componer();
        } else {
          api.sonar('coger');
          await fx.flip(raiz, () => {
            enMesa = enMesa.filter((carta) => !cartas.includes(carta));
            componer();
          }, { sale: api.avatar(seat), escalonado: 35 });
          void fx.latir(api.avatar(seat));
        }
        if (cartas.includes('o7') && !leftovers) {
          api.globo(seat, T['escoba.guindis'], 2200);
          fx.particulas('chispas', api.avatar(seat));
          api.sonar('moneda');
        }
      }

      async function animar(eventos) {
        for (let i = 0; i < eventos.length; i += 1) {
          const evento = eventos[i];
          if (evento.type === 'deal') {
            const propias = eventos.slice(i).find((otro) => otro.type === 'hand');
            const mesaNueva = eventos.slice(i).find((otro) => otro.type === 'table');
            await repartir(mesaNueva?.cards, propias?.cards ?? []);
          }
          if (evento.type === 'play') {
            api.sonar('carta');
            await fx.flip(raiz, () => {
              enMano = enMano.filter((carta) => carta !== evento.card);
              enMesa = [...enMesa, evento.card];
              componer();
            }, { entra: api.avatar(evento.seat), arco: 0.18, muelle: 'vivo' });
            if (evento.seat !== api.yo) api.anunciar(`${api.nombre(evento.seat)}: ${Baraja.nombre(evento.card)}`);
          }
          if (evento.type === 'capture') {
            const barrida = eventos[i + 1]?.type === 'sweep';
            await capturar(evento, barrida);
            if (barrida) {
              api.globo(evento.seat, T['escoba.canto'], 2000);
              api.anunciar(texto('escoba.canto.voz', { quien: quien(evento.seat) }), true);
              await api.cinta(T['escoba.canto'], { ms: 420 });
            }
          }
        }
      }

      async function pintar(foto, eventos, { entrada }) {
        if (!foto.view) return;
        const antes = vista;
        ocupada = false;
        vista = foto.view;
        const cerrada = vista.last && vista.last.round === vista.round && (vista.phase === 'between' || vista.phase === 'over');
        const puntuada = eventos.some((evento) => evento.type === 'score');
        if (!cerrada && eventos.length && raiz.querySelector('.es-tanteo')) await fx.pausa(Math.max(0, leido - performance.now()));
        if (!cerrada || puntuada) quitarTanteo();
        const reparto = eventos.some((evento) => evento.type === 'deal');
        mandos.replaceChildren();
        otras.replaceChildren();
        firma = '';
        if (eventos.length || entrada) {
          animando = true;
          if (!antes || reparto) pila.pintar(vista.stock);
          if (entrada && !reparto) await repartir(vista.table, vista.hand);
          else await animar(eventos);
          animando = false;
        }
        enMesa = vista.table;
        enMano = vista.hand;
        if (!mano?.elegidas().length) dentro = [];
        if (dentro.some((carta) => !enMesa.includes(carta))) dentro = propuestas(alzada)[0]?.capture.slice() ?? [];
        pila.pintar(vista.stock);
        componer();
        marcar();
        repasar();
        if (cerrada && (puntuada || !raiz.querySelector('.es-tanteo'))) await tanteo(puntuada);
        else if (cerrada) repasarPie();
      }

      const vigia = new ResizeObserver(colocar);
      vigia.observe(mesa);

      return {
        pintar,
        redimensionar: colocar,
        destruir() {
          vigia.disconnect();
          mano?.quitar();
          pasos.quitar();
        },
      };
    },
  });
}
