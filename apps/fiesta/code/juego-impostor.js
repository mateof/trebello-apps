{
  const MASCARA = '<path d="M8 34C8 16 28 12 50 20 72 12 92 16 92 34 92 58 76 70 62 62 56 58 54 52 50 52 46 52 44 58 38 62 24 70 8 58 8 34Z" fill="#2a1b46" stroke="#fff8e8" stroke-width="4" stroke-linejoin="round"/><path d="M22 38q12-12 22 0-10 12-22 0ZM56 38q12-12 22 0-10 12-22 0Z" fill="#fff8e8"/>';
  const ESTILO = `
.im{display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:7px;padding:8px 8px 15px;background:radial-gradient(70% 55% at 50% 0%,rgb(255 226 150/.42),transparent 75%),radial-gradient(90% 60% at 50% 110%,rgb(255 90 160/.25),transparent),linear-gradient(180deg,#5b35a3,#2b1758)}
.im-cab{display:flex;flex-direction:column;gap:5px}
.im-datos{display:flex;align-items:center;justify-content:space-between;gap:8px;font:750 .8rem/1.15 var(--t-font)}
.im-datos strong{font:800 1rem/1.1 var(--display);text-align:right;text-wrap:balance}
.im-centro{min-height:0;display:flex;flex-direction:column;justify-content:center;gap:9px;align-items:center}
.im-pie{display:flex;flex-direction:column;gap:7px;min-height:0}
.im .im-carta{position:relative;width:min(100%,290px);height:min(100%,56cqh);min-height:120px;padding:14px;border:0;border-radius:24px;background:repeating-linear-gradient(45deg,rgb(255 255 255/.07) 0 9px,transparent 9px 22px),linear-gradient(160deg,#ff7aa8,#c42f6b);color:#fff;box-shadow:0 0 0 4px #fff8e8,0 16px 24px -8px rgb(0 0 0/.65);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font:800 1.12rem/1.2 var(--display);text-wrap:balance;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;transition:background-color .15s,scale .15s}
.im .im-carta svg{width:46%;max-width:120px;pointer-events:none}
.im .im-carta>*{pointer-events:none}
.im .im-carta[data-abierta]{background:#fffaf0;color:#241a2e;scale:1.02}
.im .im-carta[data-abierta=impostor]{background:radial-gradient(circle at 50% 35%,#5a2148,#1d0f33);color:#fff8e8}
.im .im-carta.im-corta{width:100%;height:50px;min-height:50px;border-radius:16px;padding:4px 12px;flex-direction:row;font-size:.98rem;box-shadow:0 0 0 2.5px #fff8e8,0 6px 10px -4px rgb(0 0 0/.6)}
.im .im-carta.im-corta svg{width:34px;flex:none}
.im-carta strong{font:800 1.7rem/1.08 var(--display);overflow-wrap:anywhere}
.im-carta small{font:650 .84rem/1.2 var(--t-font);opacity:.86}
.im-corta strong{font-size:1.15rem}.im-corta small{font-size:.74rem}
.im-lista{list-style:none;margin:0;padding:0;width:100%;height:100%;display:grid;grid-auto-rows:minmax(0,44px);gap:3px;align-content:center;min-height:0}
.im-lista li{display:grid;grid-template-columns:auto minmax(4.6em,1fr) minmax(0,auto);align-items:center;gap:7px;padding:0 4px;border-radius:11px;background:rgb(255 255 255/.12);font:650 .84rem/1.1 var(--t-font);min-width:0}
.im-lista .gr-cara{width:21px;height:21px}
.im-lista li[data-habla]{background:rgb(255 214 104/.32);box-shadow:inset 0 0 0 2px #ffd668}
.im-lista li[data-fuera]{opacity:.45}
.im-lista li>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.im-dichas{display:flex;gap:4px;min-width:0;justify-content:flex-end}
.im-dichas b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:1px 8px 2px;border-radius:8px;background:#fffaf0;color:#241a2e;font:750 .84rem/1.15 var(--t-font)}
.im-dichas b[data-nada]{background:none;color:#fff8e8;opacity:.7;padding:3px}
.im-votos{width:100%;height:100%;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:minmax(46px,74px);gap:7px;align-content:center;min-height:0}
.im .im-voto{position:relative;min-height:46px;padding:4px 8px;border:0;border-radius:15px;display:grid;grid-template-columns:auto minmax(0,1fr);gap:1px 8px;align-content:center;align-items:center;text-align:left;background:rgb(255 250 240/.94);color:#241a2e;box-shadow:0 3px 0 rgb(0 0 0/.35);font:750 .92rem/1.1 var(--t-font)}
.im .im-voto .gr-cara{grid-row:1/3;width:30px;height:30px;font-size:.72rem}
.im .im-voto span,.im .im-voto small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.im .im-voto span{align-self:end}
.im .im-voto small{align-self:start;font:600 .74rem/1.15 var(--t-font);color:#5a5064}
.im .im-voto:not(:has(small:not(:empty))) span{grid-row:1/3;align-self:center}
.im .im-voto[aria-checked=true]{background:#ffd668;box-shadow:0 0 0 3px #fff,0 3px 0 3px rgb(0 0 0/.35)}
.im .im-voto:disabled{opacity:1}
.im .im-voto:disabled:not([aria-checked=true]){opacity:.55}
.im-aviso{margin:0;text-align:center;font:700 .95rem/1.3 var(--t-font);text-wrap:balance}
.im-aviso small{display:block;font-size:.82rem;font-weight:600;opacity:.9;margin-top:3px}
.im-fin{width:100%;display:flex;flex-direction:column;align-items:center;gap:9px;text-align:center}
.im-fin h3{margin:0;font:800 1.32rem/1.1 var(--display);color:#ffe07a;text-wrap:balance}
.im-fin>p{margin:0;font:650 .9rem/1.3 var(--t-font)}
.im-fin>p b{font-weight:800;color:#ffe07a}
.im-reos{display:flex;gap:16px;justify-content:center}
.im-prueba{display:flex;align-items:center;justify-content:center;gap:10px 20px;flex-wrap:wrap}
.im-reo{display:flex;flex-direction:column;align-items:center;gap:5px;font:800 1rem/1.1 var(--display);max-width:130px;overflow-wrap:anywhere}
.im-reo>div{position:relative}
.im-reo .gr-cara{width:62px;height:62px;font-size:1.3rem;box-shadow:0 0 0 3px #fff8e8,0 8px 14px rgb(0 0 0/.5)}
.im-reo svg:not(.t-face){position:absolute;left:50%;top:7px;width:58px;translate:-50% 0}
.im-palabras{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.im-palabras span{padding:5px 13px 7px;border-radius:13px;background:#fffaf0;color:#241a2e;font:800 1.12rem/1.1 var(--display)}
.im-palabras span[data-otra]{background:#3b1c4e;color:#fff8e8}
.im-palabras small{display:block;font:650 .68rem/1.3 var(--t-font);opacity:.8}
.im-quien{display:flex;flex-direction:column;gap:4px;align-items:center;max-width:100%}
.im-quien>div{display:flex;align-items:center;gap:8px;max-width:100%;padding:3px 4px 3px 11px;border-radius:99px;background:rgb(255 255 255/.14);font:700 .82rem/1.15 var(--t-font)}
.im-quien>div>span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.im-caras{display:flex;flex:none}.im-caras .gr-cara{width:21px;height:21px;font-size:.55rem;margin-left:-4px}
@container (min-aspect-ratio:1/1){
.im{grid-template:auto minmax(0,1fr)/minmax(0,1fr) minmax(150px,38%);gap:6px 10px}
.im-cab{grid-column:1/-1}
.im-pie{justify-content:center}
.im .im-carta.im-corta svg{width:30px}
.im:not(:has(.im-pie>*)) .im-centro{grid-column:1/-1}
.im .im-carta:not(.im-corta){height:min(100%,62cqh)}
.im .im-carta.im-corta{height:auto;min-height:76px;flex-direction:column;gap:3px}
.im:has(.im-votos){grid-template:auto minmax(0,1fr) auto/minmax(0,1fr)}
.im:has(.im-votos) .im-pie{flex-direction:row;align-items:center;gap:12px}
.im:has(.im-votos) .im-pie .im-carta{flex-direction:row;width:auto;min-height:44px;flex:none;max-width:52%}
.im-votos{grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:minmax(44px,60px);gap:5px}
.im-lista li{font-size:.78rem}.im-dichas b{font-size:.78rem;padding:0 7px 1px}.im-lista .gr-cara{width:18px;height:18px;font-size:.5rem}
.im-fin{gap:5px}.im-fin h3{font-size:1.15rem}
.im-fin .im-reo{flex-direction:row;text-align:left}
.im-quien{flex-flow:row wrap;justify-content:center}
.im-reo .gr-cara{width:46px;height:46px}.im-reo svg:not(.t-face){width:44px;top:4px}
}
@container (min-height:560px){.im-lista li,.im-dichas b{font-size:.98rem}.im-lista{grid-auto-rows:minmax(0,52px)}.im .im-voto{font-size:1.02rem}}
`;

  function portada() {
    const T0 = '#1d1a2b';
    const borde = (ancho) => `stroke="${T0}" stroke-width="${ancho}" stroke-linejoin="round" stroke-linecap="round"`;
    const linea = borde(5);
    const persona = (x, y, escala, tono, extra = '') => `<g transform="translate(${x} ${y}) scale(${escala})"><path d="M-46 96C-46 44-26 30 0 30S46 44 46 96Z" fill="${tono}" ${linea}/><circle cx="0" cy="0" r="34" fill="#ffd9b0" ${linea}/>${extra}</g>`;
    const sonrisa = `<path d="M-12-4v.5M12-4v.5" ${borde(7)}/><path d="M-10 13q10 8 20 0" fill="none" ${borde(4)}/>`;
    return `<path d="M150-20 330 330H-30Z" fill="rgb(255 226 150/.28)"/><ellipse cx="150" cy="338" rx="150" ry="34" fill="rgb(255 226 150/.35)"/>${persona(58, 214, 0.86, '#2f86d8', sonrisa)}${persona(242, 214, 0.86, '#2b9159', sonrisa)}${persona(150, 196, 1.36, '#c42f6b', `<g transform="translate(-41 -28) scale(.82)">${MASCARA}</g><path d="M-9 16q12 9 21-3" fill="none" ${borde(4)}/>`)}<g ${linea} fill="#fffaf0"><path d="M22 82q0-26 34-26t34 26-34 26l-14 14v-15q-20-4-20-25Z"/><path d="M278 82q0-26-34-26t-34 26 34 26l14 14v-15q20-4 20-25Z"/></g><path d="M40 82h32M228 82h32" stroke="#5b35a3" stroke-width="8" stroke-linecap="round"/><g transform="translate(150 84)"><path d="M-14-16q2-18 16-18 18 2 16 18-2 10-14 14v10M4 26v1" fill="none" stroke="#ffd668" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }

  const elecciones = (id, valores, etiqueta) => valores.map((valor) => ({ valor, etiqueta: etiqueta ? etiqueta(valor) : T[`impostor.o.${id}.${valor}`] }));
  const minutos = (n) => (n % 60 ? Nucleo.texto('m.tiempo.s', { n }) : Nucleo.texto('m.tiempo.min', { n: n / 60 }));

  Mesa.registrar('impostor', {
    color: '#6a3fb5',
    portada,
    opciones: [
      { id: 'mode', tipo: 'eleccion', etiqueta: T['impostor.o.mode'], ayuda: T['impostor.o.mode.d'], valores: elecciones('mode', ['blank', 'similar']), inicial: 'blank' },
      { id: 'impostors', tipo: 'eleccion', etiqueta: T['impostor.o.impostors'], valores: elecciones('impostors', [1, 2], String), inicial: 1, si: (_opciones, asientos) => asientos >= 6 },
      { id: 'clues', tipo: 'eleccion', etiqueta: T['impostor.o.clues'], ayuda: T['impostor.o.clues.d'], valores: elecciones('clues', ['written', 'spoken']), inicial: 'written' },
      { id: 'laps', tipo: 'eleccion', etiqueta: T['impostor.o.laps'], valores: elecciones('laps', [1, 2, 3], String), inicial: 2 },
      { id: 'talk', tipo: 'eleccion', etiqueta: T['impostor.o.talk'], valores: elecciones('talk', [60, 120, 180], minutos), inicial: 120 },
      { id: 'rounds', tipo: 'eleccion', etiqueta: T['impostor.o.rounds'], valores: elecciones('rounds', [1, 3, 5], String), inicial: 3 },
      { id: 'category', tipo: 'interruptor', etiqueta: T['impostor.o.category'], ayuda: T['impostor.o.category.d'], inicial: true, si: (opciones) => opciones.mode !== 'similar' },
    ],
    motivos: { points: T['impostor.fin'], abandon: T['m.motivo.abandono'] },
    errores: { own_word: T['impostor.error.propia'], repeated: T['impostor.error.repetida'], one_word: T['fiesta.error.una'], too_long: T['fiesta.error.largo'], empty: T['fiesta.error.vacio'], bad_vote: T['impostor.error.voto'], wrong_phase: T['impostor.error.fase'] },
    estado(foto, api) {
      const { view } = foto;
      if (!view || view.over) return '';
      if (view.phase === 'clue') return view.speaker === api.yo ? api.texto('impostor.e.tupista') : api.texto('impostor.e.pista', { nombre: api.nombre(view.speaker) });
      if (view.phase === 'guess') return view.accused === api.yo ? api.texto('impostor.e.adivina') : api.texto('impostor.e.pillado', { nombre: api.nombre(view.accused) });
      if (view.phase === 'reveal') return api.texto(`impostor.fin.${view.outcome}`);
      return api.texto(api.meToca || api.yo === null ? `impostor.e.${view.phase}` : 'impostor.e.espera');
    },
    montar(raiz, api) {
      const { el, fx, texto, cuantos, dibujo } = api;
      Corro.preparar('im-estilo', ESTILO);
      const mascara = () => dibujo(`<svg viewBox="0 0 100 76" aria-hidden="true">${MASCARA}</svg>`);
      const datos = el('div', { class: 'im-datos' });
      const reloj = Corro.tiempo(api);
      const centro = el('div', { class: 'im-centro' });
      const pie = el('div', { class: 'im-pie' });
      const nodo = el('div', { class: 'gr im' }, el('div', { class: 'im-cab' }, datos, reloj.nodo), centro, pie);
      raiz.append(nodo);
      const soltarTeclado = Corro.conTeclado(nodo);
      let vista = null;
      let elegido = null;
      let mirada = 0;
      let firmaCentro = '';
      let firmaPie = '';
      const cuenta = el('p', { class: 'im-aviso' });

      const soyImpostor = () => vista.mine?.impostor === true;

      function secreto(corta) {
        let abierta = false;
        let porTecla = false;
        let cierre = 0;
        const poner = () => {
          if (!abierta) {
            boton.removeAttribute('data-abierta');
            boton.replaceChildren(mascara(), el('span', {}, texto(corta ? 'impostor.carta.corta' : 'impostor.carta')));
            boton.setAttribute('aria-label', texto('impostor.carta'));
            return;
          }
          const { word, category, mates } = vista.mine;
          const compas = mates.length ? texto('impostor.carta.con', { nombre: mates.map(api.nombre).join(', ') }) : '';
          boton.dataset.abierta = soyImpostor() ? 'impostor' : 'palabra';
          const letrero = soyImpostor() ? texto('impostor.carta.eres') : word;
          const nota = [category ? texto('impostor.carta.tema', { tema: category }) : '', compas].filter(Boolean).join('. ');
          boton.replaceChildren(...[soyImpostor() && !corta ? mascara() : null, el('strong', {}, letrero), nota ? el('small', {}, nota) : null].filter(Boolean));
          boton.setAttribute('aria-label', `${letrero}. ${nota}`);
        };
        const ver = (valor) => {
          clearTimeout(cierre);
          if (abierta === valor) return;
          abierta = valor;
          poner();
          if (!valor) return;
          api.sonar('voltear');
          api.vibrar(12);
          if (mirada === vista.round) return;
          mirada = vista.round;
          pintarAcciones();
        };
        const boton = el('button', {
          type: 'button',
          class: `im-carta ${corta ? 'im-corta' : ''}`,
          onpointerdown: (evento) => {
            if (evento.button) return;
            boton.setPointerCapture(evento.pointerId);
            ver(true);
          },
          onpointerup: () => ver(false),
          onpointercancel: () => ver(false),
          onlostpointercapture: () => ver(false),
          oncontextmenu: (evento) => evento.preventDefault(),
          onblur: () => ver(false),
          onkeydown: (evento) => {
            if (evento.key !== ' ' && evento.key !== 'Enter') return;
            evento.preventDefault();
            porTecla = true;
            ver(true);
          },
          onkeyup: () => {
            porTecla = false;
            ver(false);
          },
          onclick: (evento) => {
            if (evento.detail || porTecla) return;
            ver(true);
            api.anunciar(boton.getAttribute('aria-label'), true);
            cierre = setTimeout(() => ver(false), 4000);
          },
        });
        poner();
        return boton;
      }

      const dichasDe = (seat) => vista.clues.filter((clue) => clue.seat === seat);

      function tablon() {
        return el('ul', { class: 'im-lista', 'aria-label': texto('impostor.pistas') }, vista.players.map(({ active }, i) => {
          const dichas = dichasDe(i);
          if (!active && !dichas.length) return null;
          return el('li', { data: { ...(vista.speaker === i ? { habla: '' } : {}), ...(active ? {} : { fuera: '' }), silla: i } },
            Corro.cara(api, i, { tam: 21, sitio: 'lista' }),
            el('span', {}, api.nombre(i)),
            el('span', { class: 'im-dichas' }, dichas.map(({ text }) => el('b', { data: text === null ? { nada: '' } : {} }, text ?? (api.foto.options.clues === 'spoken' ? '✓' : '…'))), vista.speaker === i ? Corro.espera() : null));
        }));
      }

      function papeletas() {
        const votado = vista.myVote;
        const puede = api.meToca;
        const marcado = votado ?? elegido;
        return el('div', { class: 'im-votos', role: 'radiogroup', 'aria-label': texto('impostor.votar') }, vista.players.map(({ active }, i) => (!active || i === api.yo ? null : el('button', { type: 'button', class: 'im-voto', role: 'radio', 'aria-checked': String(marcado === i), disabled: !puede, data: { voto: i }, onclick: () => {
          elegido = i;
          api.sonar('ficha');
          for (const otro of centro.querySelectorAll('.im-voto')) otro.setAttribute('aria-checked', String(Number(otro.dataset.voto) === i));
          pintarAcciones();
        } }, Corro.cara(api, i, { tam: 30, sitio: 'voto' }), el('span', {}, api.nombre(i)), el('small', {}, dichasDe(i).map(({ text }) => text).filter(Boolean).join(', '))))));
      }

      function reos(asientos) {
        return el('div', { class: 'im-reos' }, asientos.map((i) => el('div', { class: 'im-reo' }, el('div', {}, Corro.cara(api, i, { tam: 62, sitio: 'reo' }), mascara()), el('span', {}, api.nombre(i)))));
      }

      function quienVoto() {
        const porPersona = new Map();
        for (const [de, a] of Object.entries(vista.votes ?? {})) porPersona.set(a, [...(porPersona.get(a) ?? []), Number(de)]);
        return el('div', { class: 'im-quien' }, [...porPersona].sort((a, b) => b[1].length - a[1].length).map(([a, votantes]) => el('div', {},
          el('span', { 'aria-hidden': 'true' }, texto('impostor.votos', { n: votantes.length, nombre: api.nombre(a) })),
          el('span', { class: 'im-caras', role: 'img', 'aria-label': texto('impostor.voto', { de: votantes.map(api.nombre).join(', '), a: api.nombre(a) }) }, votantes.map((de) => Corro.cara(api, de, { tam: 21, sitio: 'de' }))))));
      }

      function pintarCentro() {
        const { phase } = vista;
        if (phase === 'look') {
          centro.replaceChildren(...(vista.mine ? [secreto(false), cuenta] : [mascara(), el('p', { class: 'im-aviso' }, texto('impostor.miran'))]));
        } else if (phase === 'clue' || phase === 'talk') centro.replaceChildren(tablon());
        else if (phase === 'vote') centro.replaceChildren(papeletas());
        else if (phase === 'guess') {
          centro.replaceChildren(reos([vista.accused]), el('p', { class: 'im-aviso' }, vista.accused === api.yo ? texto('impostor.ultima.tu') : texto('impostor.ultima', { nombre: api.nombre(vista.accused) })), quienVoto());
        } else {
          const { secret, outcome, guess, impostors, gains } = vista;
          const similar = api.foto.options.mode === 'similar';
          centro.replaceChildren(el('div', { class: 'im-fin' },
            el('h3', {}, texto(`impostor.fin.${outcome}`)),
            el('div', { class: 'im-prueba' }, reos(impostors), el('div', { class: 'im-palabras' }, el('span', {}, el('small', {}, texto('impostor.fin.palabra')), secret.word), similar ? el('span', { data: { otra: '' } }, el('small', {}, texto('impostor.fin.suya')), secret.decoy) : null)),
            guess ? el('p', {}, texto('impostor.fin.dijo', { texto: guess })) : null,
            quienVoto(),
            gains.length ? Corro.puntos(api, gains) : null));
        }
      }

      function pintarPie() {
        const partes = [];
        const { phase } = vista;
        const escribe = api.foto.options.clues === 'written';
        if (vista.mine && ['clue', 'talk', 'vote'].includes(phase)) partes.push(secreto(true));
        if (vista.mine && phase === 'guess' && vista.accused === api.yo) {
          partes.push(Corro.linea({ etiqueta: texto('impostor.adivina'), max: 40, alEnviar: (escrito) => api.actuar({ type: 'guess', text: escrito }) }).nodo);
        }
        if (phase === 'clue' && api.meToca && escribe) {
          partes.push(Corro.linea({ etiqueta: texto('impostor.tupista'), max: 24, alEnviar: (escrito) => api.actuar({ type: 'clue', text: escrito }) }).nodo);
        }
        if (phase === 'talk' || phase === 'vote') partes.push(cuenta);
        pie.replaceChildren(...partes);
      }

      function contar() {
        const faltan = vista.waiting.length;
        const frase = vista.phase === 'look' ? (api.meToca ? texto('impostor.mira') : cuantos('impostor.faltan', faltan)) : vista.phase === 'talk' ? (api.meToca ? texto('impostor.hablad') : cuantos('impostor.faltan', faltan)) : api.meToca ? texto('impostor.secreto') : cuantos('impostor.votan', faltan);
        if (cuenta.textContent !== frase) cuenta.textContent = frase;
      }

      function pintarAcciones() {
        const boton = (id, etiqueta, icono, accion, inactiva = false) => [{ id, etiqueta, icono, primaria: true, inactiva, alPulsar: () => void api.actuar(accion) }];
        const { phase } = vista;
        if (!api.meToca) api.acciones([]);
        else if (phase === 'look') api.acciones(boton('lista', texto('impostor.ya'), 'visto', { type: 'ready' }, mirada !== vista.round));
        else if (phase === 'clue' && api.foto.options.clues === 'spoken') api.acciones(boton('dicha', texto('impostor.dicha'), 'visto', { type: 'clue' }));
        else if (phase === 'talk') api.acciones(boton('votar', texto('impostor.votarya'), 'visto', { type: 'ready' }));
        else if (phase === 'vote') api.acciones(boton('voto', elegido === null ? texto('impostor.elige') : texto('impostor.votara', { nombre: api.nombre(elegido) }), 'enviar', { type: 'vote', seat: elegido }, elegido === null));
        else if (phase === 'reveal') api.acciones(boton('sigue', texto('fiesta.seguir'), 'flecha', { type: 'continue' }));
        else api.acciones([]);
      }

      function animar(eventos) {
        for (const evento of eventos) {
          if (evento.type === 'clue') {
            api.sonar('carta');
            if (evento.text) api.anunciar(`${api.nombre(evento.seat)}: ${evento.text}`);
            const ultima = centro.querySelector(`[data-silla="${evento.seat}"] .im-dichas b:last-of-type`);
            if (ultima) void fx.aparecer(ultima);
          } else if (evento.type === 'round') {
            api.sonar('barajar');
            void api.cinta(texto('impostor.ronda', { n: evento.round, total: vista.rounds }), { ms: 700 });
          } else if (evento.type === 'talk') {
            api.sonar('listo');
            void api.cinta(texto('impostor.c.talk'), { ms: 700 });
          } else if (evento.type === 'vote-open') void api.cinta(texto('impostor.c.vote'), { ms: 700 });
          else if (evento.type === 'voted') {
            api.sonar('ficha');
            if (evento.seat !== api.yo) void fx.latir(api.avatar(evento.seat));
          } else if (evento.type === 'tally') api.anunciar(evento.accused === null ? texto('impostor.v.empate') : texto('impostor.v.acusan', { nombre: api.nombre(evento.accused) }), true);
          else if (evento.type === 'reveal') {
            const gano = (evento.gains ?? []).some(({ seat }) => seat === api.yo);
            api.sonar(evento.outcome === 'hidden' ? 'explosion' : 'moneda');
            if (gano) fx.particulas('confeti', centro, { cuantas: 34 });
            api.anunciar(`${texto(`impostor.fin.${evento.outcome}`)} ${texto('impostor.v.era', { nombre: evento.impostors.map(api.nombre).join(', '), palabra: evento.word })}`, true);
          }
        }
      }

      return {
        pintar(foto, eventos) {
          const cambia = !vista || vista.phase !== foto.view.phase || vista.round !== foto.view.round;
          vista = foto.view;
          if (cambia) elegido = null;
          if (elegido !== null && !vista.players[elegido].active) elegido = null;
          reloj.poner(vista.over ? null : (vista.until ?? (foto.turnSeconds && foto.deadline ? foto.deadline : null)));
          datos.replaceChildren(el('span', {}, texto('impostor.ronda', { n: vista.round, total: vista.rounds })), el('strong', {}, vista.phase === 'clue' && foto.options.laps > 1 ? texto('impostor.vuelta', { n: vista.lap, total: foto.options.laps }) : texto(`impostor.t.${vista.phase}`)));
          vista.players.forEach(({ score, active }, i) => {
            const lista = (vista.phase === 'vote' && vista.voted.includes(i)) || (['look', 'talk'].includes(vista.phase) && active && !vista.waiting.includes(i));
            api.marcas(i, lista ? { nodo: Corro.marca('✓', score, texto('m.listo')) } : { puntos: score });
          });
          contar();
          const deCentro = JSON.stringify([vista.phase, vista.round, vista.clues, vista.speaker, vista.players.map(({ active }) => active), vista.myVote, vista.phase === 'vote' && api.meToca]);
          if (deCentro !== firmaCentro) {
            firmaCentro = deCentro;
            pintarCentro();
            if (cambia) for (const parte of centro.children) void fx.animar(parte, [{ opacity: 0, translate: '0px 18px' }, { opacity: 1, translate: '0px 0px' }], { muelle: 'suave' });
          }
          const dePie = JSON.stringify([vista.phase, vista.round, vista.phase === 'clue' && api.meToca, Boolean(vista.over)]);
          if (dePie !== firmaPie) {
            firmaPie = dePie;
            pintarPie();
          }
          pintarAcciones();
          animar(eventos);
        },
        destruir() {
          reloj.quitar();
          soltarTeclado();
        },
      };
    },
  });
}
