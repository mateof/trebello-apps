{
  const { el, texto, cuantos, icono, dibujo } = Nucleo;
  const F = Tapete52;
  const MOSTRADOR = 4;
  const PLAZO = 8000;
  const VISIBLES = 18;
  const LETRAS = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
  const NUMEROS = Array.from({ length: 13 }, (_nada, i) => i + 1);
  const letra = (n) => LETRAS[n] ?? String(n);
  const muchos = (rank) => texto(`mentiroso.n.${rank}.varios`, { n: '' }).trim();
  const dicho = (count, rank) => cuantos(`mentiroso.n.${rank}`, count);

  const FONDO = '<svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M-88-34C-58-52-26-46 0-28C26-46 58-52 88-34C90 8 66 42 34 42C16 42 6 28 0 16C-6 28-16 42-34 42C-66 42-90 8-88-34Z"/><path d="M-62-10C-50-22-32-20-22-4C-34 8-52 8-62-10ZM62-10C50-22 32-20 22-4C34 8 52 8 62-10Z"/><path d="M-88-34C-96-48-92-62-80-70M88-34C96-48 92-62 80-70M0-28V-52M-14-40L-24-60M14-40L24-60" stroke-dasharray="5 5"/><path d="M-30 66C-10 78 14 78 34 62"/></svg>';
  const NARIZ = '<svg viewBox="0 0 150 90" aria-hidden="true"><circle cx="46" cy="46" r="38" fill="#ffd9ae" stroke="#1d1a2b" stroke-width="5"/><path d="M8 36C12 8 40 0 62 10C80 16 86 30 82 38C64 24 34 22 8 36Z" fill="#c8551f" stroke="#1d1a2b" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="42" r="5" fill="#1d1a2b"/><circle cx="70" cy="42" r="5" fill="#1d1a2b"/><path d="M62 50L142 40C148 41 148 51 142 53L62 60Z" fill="#ffc48a" stroke="#1d1a2b" stroke-width="5" stroke-linejoin="round" class="me-nariz"/><path d="M42 68C50 74 58 74 64 69" stroke="#1d1a2b" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';

  Nucleo.estilo('me-estilo', `
.me{grid-template-columns:0 minmax(0,1fr) 0!important}
.me-pizarra{grid-auto-flow:column;align-items:center;justify-content:center;gap:8px 12px;font-size:.8rem}
.me-pizarra b{font:800 1.2rem/1 var(--display)}
.me-escala{display:flex;gap:4px;align-items:center}
.me-escala i{font:800 .8rem/1 var(--t-font);font-style:normal;min-width:20px;text-align:center;opacity:.6}
.me-escala .me-ahora{min-width:32px;height:32px;display:grid;place-items:center;border-radius:9px;background:var(--papel);color:var(--letra5);font:800 1.15rem/1 var(--display);opacity:1}
.me-fuera{display:flex;gap:4px;align-items:center;font-size:.7rem}
.me-fuera s{padding:2px 5px;border-radius:6px;background:rgb(255 255 255/.16);font-weight:800}
.me-monton{position:absolute;inset:0 0 var(--pie,68px);--naipe:clamp(38px,min(16cqw,34cqh),var(--tope,92px));pointer-events:none}
.me-monton .naipe{position:absolute;left:calc(50% + var(--x)*var(--naipe) - var(--naipe)/2);top:calc(44% + var(--y)*var(--naipe) - var(--naipe)*.77);rotate:var(--g)}
.me-monton .me-reciente{box-shadow:0 0 0 2.5px var(--oro5),0 10px 16px -6px rgb(0 0 0/.6)}
.me-vacio{position:absolute;left:50%;top:44%;translate:-50% -50%;width:calc(var(--naipe)*2.7);height:calc(var(--naipe)*1.75);border:3px dashed rgb(255 255 255/.32);border-radius:22px}
.me-total{position:absolute;right:max(4px,calc(50% - var(--naipe)*3));top:2px;padding:5px 11px;border-radius:99px;background:rgb(16 12 30/.78);color:#fff;font:800 .86rem/1.1 var(--t-font)}
.me-dicho{position:absolute;inset:var(--dicho,auto auto 0 50%);translate:var(--sube,-50% 0px);display:flex;align-items:center;gap:7px;max-width:100%;padding:5px 13px 5px 6px;border-radius:99px;background:var(--papel);color:var(--letra5);font:650 .88rem/1.15 var(--t-font);white-space:nowrap;box-shadow:0 8px 14px -5px rgb(0 0 0/.7)}
.me-dicho .f5-chapa{position:static;translate:none;box-shadow:none}
.me-dicho b{font:800 1.12rem/1 var(--display)}
.me-orden{display:flex;gap:8px}
.f5 .me-orden button{flex:1 1 0;min-width:0;min-height:50px;padding:4px 8px;border:0;border-radius:16px;font:800 .93rem/1.1 var(--display);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;box-shadow:0 0 0 2px rgb(255 255 255/.85),0 8px 14px -4px rgb(0 0 0/.6)}
.me-orden small{font:650 .72rem/1.1 var(--t-font)}
.f5 .me-orden .me-duda{background:linear-gradient(180deg,#f2584a,#a8182d)}
.f5 .me-orden .me-creo{background:linear-gradient(180deg,#34a76a,#176b45)}
.f5 .me-orden .me-echa{background:linear-gradient(180deg,#ffe28a,#f2ae32);color:#2b1a05}
.f5 .me-orden button:disabled{filter:saturate(.35);opacity:.8}
.me-reloj{height:7px;border-radius:7px;background:rgb(0 0 0/.35);margin:0 6px 7px;overflow:hidden}
.me-reloj i{display:block;height:100%;border-radius:inherit;background:var(--oro5);transform-origin:0 50%;animation:me-mengua var(--ms) linear forwards}
@keyframes me-mengua{from{transform:scaleX(var(--parte))}to{transform:scaleX(0)}}
.me-numeros{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}
.f5 .me-numero{min-height:44px;padding:0;border:0;border-radius:12px;background:#fff;color:var(--letra5);font:800 1.12rem/1 var(--display);box-shadow:inset 0 0 0 1.5px rgb(40 30 80/.24)}
.f5 .me-numero[aria-pressed=true]{background:linear-gradient(180deg,#ffe89c,#f6c04a);box-shadow:inset 0 0 0 3px #7d4f0b}
.f5 .me-numero:disabled{text-decoration:line-through;background:rgb(60 40 90/.12)}
.me-mano{position:relative;display:grid;justify-content:center;grid-template-columns:repeat(var(--cols),var(--naipe));column-gap:var(--hueco);height:calc((var(--filas) - 1)*50px + var(--naipe)*1.54 + 30px);padding-top:24px}
.f5 .me-columna{position:relative;width:var(--naipe);height:calc(var(--naipe)*1.54);min-height:0;padding:0;border:0;background:none;border-radius:8px;align-self:start}
.me-columna .naipe{position:absolute;left:0;top:0;translate:0 calc(var(--i)*-6px);pointer-events:none;transition:translate .2s cubic-bezier(.2,1.4,.4,1)}
.me-columna .me-elegida{translate:0 calc(var(--i)*-6px - 13px);box-shadow:0 0 0 2.5px var(--oro5),0 10px 14px -6px rgb(0 0 0/.6)}
.me-cuantas{position:absolute;right:-3px;top:-4px;z-index:20;min-width:22px;height:22px;padding:0 5px;border-radius:99px;display:grid;place-items:center;background:#1d1a2b;color:#fff;font:800 .74rem/1 var(--t-font);box-shadow:0 0 0 2px #fff}
.me-columna[data-elige=si] .me-cuantas{background:#f2ae32;color:#2b1a05;translate:0 -13px}
.me-columna[data-toca=si]::after{content:"";position:absolute;left:18%;right:18%;top:36%;height:5px;border-radius:5px;background:#2f9e62;box-shadow:0 0 0 1.5px #fff;z-index:19}
.me-mano[data-activa=no] .naipe{filter:brightness(.72) saturate(.8)}
.f5 .me-columna:focus-visible{outline:3px solid #fff;outline-offset:3px;z-index:30}
.me-juicio{position:absolute;inset:0;z-index:11;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:radial-gradient(70% 52% at 50% 46%,rgb(10 7 24/.84),rgb(10 7 24/.3));border-radius:inherit;pointer-events:none;--naipe:clamp(56px,min(20cqw,34cqh),120px)}
.me-juicio p{margin:0;padding:.35rem .95rem;border-radius:99px;background:rgb(16 12 30/.9);color:#fff;font-weight:700;text-align:center;max-width:94%}
.me-juicio>div{display:flex;gap:8px}
.me-juicio .me-bien{box-shadow:0 0 0 4px #4fd08a}
.me-juicio .me-mal{box-shadow:0 0 0 4px #ff5b4d}
.me-sello{padding:.3rem 1.1rem .4rem;border-radius:12px;border:5px solid currentColor;font:800 clamp(1.7rem,9.5cqw,3.4rem)/1 var(--display);letter-spacing:-.01em;text-transform:uppercase;rotate:-7deg;background:rgb(10 7 24/.72);color:#ff7565}
.me-sello[data-verdad=si]{color:#6fe3a3}
.me-pasadas{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none;font-size:.9rem}
.mz-marcas .me-pocas{background:#c8371f}
@container (min-aspect-ratio:1/1){.me{grid-template:"tabla" auto "centro" minmax(0,1fr) "mano" auto/minmax(0,1fr)!important}.me .f5-izq,.me .f5-der{display:none}.me .f5-mandos{grid-column:1;grid-row:1/3}.me-numeros{grid-template-columns:repeat(7,1fr);gap:4px}.f5 .me-tabla{padding:0}.me{--pie:62px;--tope:84px}.me-juicio{flex-direction:column;gap:9px}}
@container (min-aspect-ratio:1/1) and (min-width:760px){.me-numeros{grid-template-columns:repeat(13,1fr)}}
@container (min-aspect-ratio:1/1) and (max-height:380px){.me .f5-tabla{justify-self:start;width:50%}.me-pizarra{padding-block:4px}.me{--pie:50px;--tope:70px;--dicho:0 0 auto auto;--sube:0px -42px}.f5 .me-orden button{min-height:44px}}
`);

  const sitioDe = (i) => {
    const giro = (i * 137.5 * Math.PI) / 180;
    const lejos = 0.18 + 0.62 * Math.sqrt(((i * 7) % 18) / 18);
    return { x: Math.cos(giro) * lejos * 1.35, y: Math.sin(giro) * lejos * 0.42, g: ((i * 47) % 70) - 35 };
  };

  function portada() {
    const { palo } = Baraja.pieza;
    const negro = '#211a2c';
    const dorso = (x, y, giro) => `<g transform="translate(${x} ${y}) rotate(${giro})"><rect x="-46" y="-70" width="92" height="140" rx="11" fill="#fffdf7" stroke="${negro}" stroke-width="4"/><rect x="-37" y="-61" width="74" height="122" rx="6" fill="#24457f"/><path d="M0-50L30 0L0 50L-30 0Z" fill="none" stroke="#f2c14e" stroke-width="4"/>${palo('picas', 0, 0, 0.36, '#f2c14e', false)}</g>`;
    return `<defs><radialGradient id="me-luz" cx=".5" cy=".36" r=".85"><stop offset="0" stop-color="#f6a552"/><stop offset=".55" stop-color="#c2611a"/><stop offset="1" stop-color="#4f1f0a"/></radialGradient></defs><rect width="300" height="400" fill="url(#me-luz)"/><g fill="#fff" fill-opacity=".1"><circle cx="150" cy="150" r="136"/><circle cx="150" cy="150" r="104"/></g><path d="M54 300C58 226 100 204 150 204S242 226 246 300Z" fill="#7a1f3d" stroke="${negro}" stroke-width="5"/><circle cx="142" cy="142" r="72" fill="#ffd9ae" stroke="${negro}" stroke-width="5"/><path d="M68 128C60 60 118 40 158 48C206 54 224 92 214 122C190 96 118 92 68 128Z" fill="#4a2415" stroke="${negro}" stroke-width="5" stroke-linejoin="round"/><path d="M78 122C104 104 138 108 152 122C170 108 198 106 214 122C214 150 196 162 180 158C164 156 156 146 152 138C146 148 134 160 114 160C94 160 78 146 78 122Z" fill="#211a2c"/><path d="M92 130C102 120 122 122 130 134C120 144 100 144 92 130ZM204 130C196 122 180 124 172 134C182 144 198 142 204 130Z" fill="#fff"/><circle cx="117" cy="133" r="6.5" fill="${negro}"/><circle cx="192" cy="133" r="6.5" fill="${negro}"/><path d="M152 150L276 134C288 134 290 154 278 157L156 172Z" fill="#ffc48a" stroke="${negro}" stroke-width="5" stroke-linejoin="round"/><path d="M118 184C132 196 150 196 164 188" fill="none" stroke="${negro}" stroke-width="6" stroke-linecap="round"/>${dorso(66, 316, -24)}${dorso(150, 300, -2)}${dorso(234, 316, 22)}`;
  }

  Mesa.registrar('mentiroso', {
    color: '#b3561a',
    portada,
    sinRotulo: true,
    antihorario: false,
    menosEsMejor: true,
    menu: () => [Baraja.menu()],
    opciones: [F.opcion('mentiroso.claim', ['same', 'next'], 'same'), F.opcion('mentiroso.doubt', ['next', 'all'], 'next'), F.interruptor('mentiroso.fours', true)],
    motivos: { empty: texto('mentiroso.motivo.empty'), limit: texto('mentiroso.motivo.limit'), abandon: texto('corazones.motivo.abandon') },
    errores: { ...Object.fromEntries(['nothing_to_doubt', 'bad_rank', 'bad_cards'].map((clave) => [clave, texto(`mentiroso.error.${clave}`)])), not_your_card: texto('corazones.error.not_your_card'), wrong_phase: texto('corazones.error.wrong_phase') },
    estado: F.estado((vista, api) => {
      if (vista.phase === 'doubt') return texto(api.meToca ? 'mentiroso.estado.duda' : 'mentiroso.estado.dudan');
      if (!api.meToca) return '';
      return vista.rank === null ? texto('mentiroso.estado.sales') : texto('mentiroso.estado.echa', { numero: muchos(vista.rank) });
    }),
    montar(raiz, api) {
      const { fx } = api;
      const hueco = el('div', { class: 'me-vacio' });
      const total = el('span', { class: 'me-total', hidden: true });
      const cartas = el('div', {});
      const cartelDicho = el('div', { class: 'me-dicho', hidden: true });
      const monton = el('div', { class: 'me-monton' }, hueco, cartas, total, cartelDicho);
      let elegidas = new Map();
      let anunciado = null;
      let columnas = null;
      let activa = false;
      let echar = null;
      let ajustarMano = () => {};

      const grupos = () => {
        const mapa = new Map();
        for (const carta of mesa.cartas()) mapa.set(F.numeroDe(carta), [...(mapa.get(F.numeroDe(carta)) ?? []), carta]);
        return [...mapa].sort(([a], [b]) => a - b);
      };
      const marcadas = () => grupos().flatMap(([rank, lista]) => lista.slice(0, elegidas.get(rank) ?? 0));

      function crearMano(abajo) {
        columnas = el('div', { class: 'me-mano', role: 'group', 'aria-label': texto('b.mano') });
        abajo.append(columnas);
        const pasos = Nucleo.flechas(columnas, '.me-columna');
        ajustarMano = () => {
          const n = columnas.childElementCount;
          if (!n || !abajo.clientWidth) return;
          const enUna = n <= 7;
          const cols = enUna ? n : Math.ceil(n / 2);
          const bajo = mesa.nodo.clientHeight < 380;
          const ancho = Math.min(enUna ? mesa.nodo.clientHeight * (bajo ? 0.2 : 0.18) : bajo ? 54 : 62, (abajo.clientWidth - 14 - 5 * (cols - 1)) / cols, 96);
          columnas.style.setProperty('--cols', String(cols));
          columnas.style.setProperty('--filas', String(enUna ? 1 : 2));
          columnas.style.setProperty('--naipe', `${Math.floor(ancho)}px`);
          columnas.style.setProperty('--hueco', `${Math.min(12, Math.max(5, (abajo.clientWidth - 14 - ancho * cols) / Math.max(1, cols)))}px`);
          [...columnas.children].forEach((columna, i) => {
            columna.style.gridRow = String(enUna || i < cols ? 1 : 2);
            columna.style.marginTop = !enUna && i >= cols ? `${50 - ancho * 1.54}px` : '';
          });
        };
        const vigia = new ResizeObserver(() => ajustarMano());
        vigia.observe(abajo);
        return {
          pintar(_cartas, opciones) {
            activa = opciones.activa && mesa.actual()?.phase === 'play';
            pintarColumnas();
            pasos.repasar();
          },
          quitar() {
            vigia.disconnect();
            pasos.quitar();
          },
        };
      }

      function pintarColumnas() {
        if (!columnas) return;
        const lista = grupos();
        const vista = mesa.actual();
        elegidas = new Map(lista.map(([rank, suyas]) => [rank, Math.min(suyas.length, elegidas.get(rank) ?? 0)]));
        const firma = lista.map(([, suyas]) => suyas.join()).join('|');
        columnas.dataset.activa = activa ? 'si' : 'no';
        if (columnas.dataset.firma !== firma) {
          const enfocada = columnas.contains(document.activeElement) ? document.activeElement.dataset.numero : null;
          columnas.dataset.firma = firma;
          columnas.replaceChildren(...lista.map(([rank, suyas]) => el('button', { type: 'button', class: 'me-columna', data: { numero: String(rank) }, onclick: () => tocar(rank, suyas.length) }, suyas.map((carta, i) => {
            const naipe = Baraja.carta(carta);
            naipe.setAttribute('aria-hidden', 'true');
            naipe.style.setProperty('--i', String(i));
            naipe.style.zIndex = String(10 - i);
            return naipe;
          }), el('span', { class: 'me-cuantas', 'aria-hidden': 'true' }))));
          ajustarMano();
          if (enfocada) columnas.querySelector(`[data-numero="${enfocada}"]`)?.focus({ preventScroll: true });
        }
        for (const columna of columnas.children) {
          const rank = Number(columna.dataset.numero);
          const [, suyas] = lista.find(([numero]) => numero === rank);
          const van = elegidas.get(rank);
          columna.dataset.elige = van ? 'si' : 'no';
          columna.dataset.toca = activa && vista?.rank === rank ? 'si' : 'no';
          columna.setAttribute('aria-pressed', String(van > 0));
          columna.setAttribute('aria-disabled', String(!activa));
          columna.setAttribute('aria-label', texto('mentiroso.columna', { cartas: dicho(suyas.length, rank), n: van }));
          const cuenta = columna.lastChild;
          cuenta.hidden = suyas.length === 1 && !van;
          cuenta.style.display = cuenta.hidden ? 'none' : '';
          cuenta.textContent = van ? `${van}/${suyas.length}` : String(suyas.length);
          [...columna.querySelectorAll('.naipe')].forEach((naipe, i) => naipe.classList.toggle('me-elegida', i < van));
        }
        echar?.();
      }

      function tocar(rank, tiene) {
        if (!activa) {
          api.sonar('error');
          mesa.avisar(texto('corazones.c.espera'));
          return;
        }
        const van = elegidas.get(rank) ?? 0;
        const resto = [...elegidas].reduce((suma, [numero, n]) => suma + (numero === rank ? 0 : n), 0);
        const tope = Math.min(tiene, MOSTRADOR - resto);
        if (!tope) {
          api.sonar('error');
          mesa.avisar(texto('mentiroso.error.bad_cards'));
          return;
        }
        elegidas.set(rank, van >= tope ? 0 : van + 1);
        api.sonar('coger');
        pintarColumnas();
      }

      function mandarCartas(rank) {
        const cards = marcadas();
        if (cards.length) return api.actuar({ type: 'play', cards, rank });
        mesa.avisar(texto('mentiroso.elige'));
        return undefined;
      }

      function botonEchar(numeroDicho) {
        const boton = el('button', { type: 'button', class: 'me-echa', onclick: () => mandarCartas(numeroDicho()) });
        echar = () => {
          const suyas = marcadas();
          const rank = numeroDicho();
          const cierto = suyas.every((carta) => F.numeroDe(carta) === rank);
          boton.disabled = !suyas.length || rank === null;
          boton.replaceChildren(el('span', {}, !suyas.length ? texto('mentiroso.elige.corto') : rank === null ? cuantos('mentiroso.echa.sin', suyas.length) : texto('mentiroso.echa', { cartas: dicho(suyas.length, rank) })), suyas.length && rank !== null ? el('small', {}, texto(cierto ? 'mentiroso.verdad' : 'mentiroso.farol')) : '');
        };
        echar();
        return boton;
      }

      const botonDuda = () => el('button', { type: 'button', class: 'me-duda', onclick: () => api.actuar({ type: 'doubt' }) }, el('span', {}, texto('mentiroso.mentira')), el('small', {}, texto('mentiroso.mentira.pie')));

      function panelSalir(vista) {
        anunciado = null;
        let aMano = false;
        const fichas = NUMEROS.map((n) => el('button', { type: 'button', class: 'me-numero', 'aria-label': muchos(n), 'aria-pressed': 'false', disabled: vista.gone.includes(n), onclick: () => {
          aMano = true;
          anunciado = n;
          api.sonar('coger');
          echar();
        } }, letra(n)));
        const boton = botonEchar(() => anunciado);
        const base = echar;
        echar = () => {
          if (!aMano) anunciado = marcadas().length ? F.numeroDe(marcadas()[0]) : null;
          fichas.forEach((ficha, i) => ficha.setAttribute('aria-pressed', String(i + 1 === anunciado)));
          base();
        };
        echar();
        return el('div', { class: 'f5-panel' }, el('p', { class: 'f5-titulo' }, texto('mentiroso.sales')), el('div', { class: 'me-numeros', role: 'group', 'aria-label': texto('mentiroso.numeros') }, fichas), el('div', { class: 'me-orden' }, boton));
      }

      function reloj(vista) {
        const queda = vista.until ? Math.max(0, vista.until - api.ahora()) : 0;
        return queda ? el('div', { class: 'me-reloj', 'aria-hidden': 'true' }, el('i', { style: { '--ms': `${queda}ms`, '--parte': Math.min(1, queda / PLAZO) } })) : null;
      }

      function mandos(vista) {
        if (!api.meToca || vista.phase === 'doubt') echar = null;
        const paso = `${vista.moves}-${vista.pile}-${vista.phase}`;
        if (!api.meToca) mesa.mandar(null);
        else if (vista.phase === 'doubt') mesa.mandar(`d${paso}`, () => el('div', {}, reloj(vista), el('div', { class: 'me-orden' }, botonDuda(), el('button', { type: 'button', class: 'me-creo', onclick: () => api.actuar({ type: 'trust' }) }, el('span', {}, texto('mentiroso.creo')), el('small', {}, texto('mentiroso.creo.pie'))))));
        else if (vista.rank === null) mesa.mandar(`s${paso}`, () => panelSalir(vista));
        else mesa.mandar(`e${paso}`, () => el('div', { class: 'me-orden' }, vista.legal.some(({ type }) => type === 'doubt') ? botonDuda() : null, botonEchar(() => vista.rank)));
      }

      function poner(i, reciente) {
        const naipe = Baraja.dorso({ clave: `m${i}` });
        const { x, y, g } = reciente ?? sitioDe(i);
        naipe.style.setProperty('--x', x.toFixed(3));
        naipe.style.setProperty('--y', y.toFixed(3));
        naipe.style.setProperty('--g', `${g.toFixed(1)}deg`);
        naipe.classList.toggle('me-reciente', Boolean(reciente));
        cartas.append(naipe);
        return naipe;
      }

      function pintarMonton(plays) {
        const cuantas = plays.reduce((suma, { count }) => suma + count, 0);
        const ultima = plays.at(-1);
        const nuevas = ultima?.count ?? 0;
        const firma = `${cuantas}-${nuevas}`;
        if (cartas.dataset.firma !== firma) {
          cartas.dataset.firma = firma;
          cartas.replaceChildren();
          for (let i = Math.max(0, cuantas - nuevas - VISIBLES); i < cuantas - nuevas; i += 1) poner(i);
          for (let i = 0; i < nuevas; i += 1) poner(cuantas - nuevas + i, { x: (i - (nuevas - 1) / 2) * 0.62, y: 0.02, g: (i - (nuevas - 1) / 2) * 7 });
        }
        hueco.hidden = cuantas > 0;
        total.hidden = !cuantas;
        total.textContent = cuantos('mentiroso.monton', cuantas);
        cartelDicho.hidden = !ultima;
        if (ultima) cartelDicho.replaceChildren(F.chapa(api, ultima.seat), texto('mentiroso.dice', { nombre: F.quien(api, ultima.seat) }), el('b', {}, dicho(ultima.count, ultima.rank)));
      }

      function detalle(vista) {
        const mias = vista.myPile.length ? F.ordenar(vista.myPile) : [];
        return [
          mias.length ? el('div', {}, el('h3', {}, texto('mentiroso.mias')), el('div', { style: { '--naipe': '40px', display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '.5rem' } }, mias.map((carta) => Baraja.carta(carta, { clave: false })))) : null,
          vista.history.length ? el('div', {}, el('h3', {}, texto('mentiroso.pasadas')), el('ul', { class: 'me-pasadas' }, vista.history.toReversed().slice(0, 8).map(({ seat, by, rank, count, lie }) => el('li', {}, texto(lie ? 'mentiroso.pasada.si' : 'mentiroso.pasada.no', { quien: api.nombre(seat), duda: api.nombre(by), cartas: dicho(count, rank) }))))) : null,
          el('p', {}, texto(vista.options.claim === 'next' ? 'mentiroso.regla.next' : 'mentiroso.regla.same')),
          el('p', {}, texto(vista.options.doubt === 'all' ? 'mentiroso.regla.all' : 'mentiroso.regla.uno')),
        ];
      }

      async function juzgar({ seat, by, cards, rank, lie, loser, count }) {
        const naipes = cards.map(() => Baraja.dorso());
        const fila = el('div', {}, naipes);
        const juicio = el('div', { class: 'me-juicio', 'aria-hidden': 'true' }, el('p', {}, texto('mentiroso.dijo', { nombre: api.nombre(seat), cartas: dicho(cards.length, rank) })), fila);
        api.globo(by, texto('mentiroso.mentira'), 2200);
        api.sonar('ficha');
        api.vibrar(30);
        void fx.latir(api.avatar(by), 0.24);
        await fx.pausa(380);
        const recientes = [...cartas.children].slice(-cards.length);
        mesa.nodo.append(juicio);
        naipes.forEach((naipe, i) => void fx.llevar(naipe, recientes[i] ?? cartas, { muelle: 'vivo', retraso: i * 50 }));
        recientes.forEach((naipe) => (naipe.style.visibility = 'hidden'));
        cartelDicho.hidden = true;
        await fx.pausa(420);
        for (const [i, naipe] of naipes.entries()) {
          await Baraja.descubrir(naipe, cards[i]);
          delete naipe.dataset.fx;
          naipe.classList.add(F.numeroDe(cards[i]) === rank ? 'me-bien' : 'me-mal');
          await fx.pausa(120);
        }
        const mio = loser === api.yo;
        const sello = el('strong', { class: 'me-sello', data: { verdad: lie ? 'no' : 'si' } }, texto(lie ? 'mentiroso.sello.mentira' : 'mentiroso.sello.verdad'));
        juicio.append(sello, el('p', {}, cuantos(mio ? 'mentiroso.lleva.tu' : 'mentiroso.lleva', count, { nombre: api.nombre(loser) })));
        api.anunciar(`${texto(lie ? 'mentiroso.sello.mentira' : 'mentiroso.sello.verdad')}. ${cuantos(mio ? 'mentiroso.lleva.tu' : 'mentiroso.lleva', count, { nombre: api.nombre(loser) })}`);
        void fx.animar(sello, [{ opacity: 0, scale: 2.4, rotate: '8deg' }, { opacity: 1, scale: 1, rotate: '-7deg' }], { ms: 260, curva: 'cubic-bezier(.5,0,.9,.5)' });
        api.sonar(lie ? 'explosion' : 'listo');
        if (mio) api.vibrar([60, 40, 110]);
        void fx.sacudir(mesa.nodo, 7);
        if (lie) fx.particulas('humo', fila, { cuantas: 22 });
        else fx.particulas('chispas', fila, { cuantas: 26 });
        await fx.pausa(1050);
        const cara = api.avatar(loser);
        api.sonar('barajar');
        naipes.forEach((naipe, i) => void fx.volar(naipe.cloneNode(true), naipe, cara, { retraso: i * 40, apagar: true }));
        [...cartas.children].slice(0, 10).forEach((naipe, i) => void fx.volar(Baraja.dorso(), naipe, cara, { retraso: 60 + i * 35, apagar: true }));
        if (fx.reducido()) setTimeout(() => juicio.remove(), 2200);
        else juicio.remove();
        pintarMonton([]);
        mesa.flotar(`+${count}`, cara, mio ? 'mal' : 'oro');
        await fx.pausa(420);
      }

      const mesa = F.montar(raiz, api, {
        clase: 'me',
        tinta: 'azul',
        fondo: FONDO,
        crearMano,
        detalle,
        cuenta: () => null,
        redimensionar: () => ajustarMano(),
        marcador(vista) {
          const { rank } = vista;
          const sube = vista.options.claim === 'next' && rank !== null;
          const lugar = (paso) => {
            let n = rank;
            do n = ((n - 1 + paso + 13) % 13) + 1;
            while (vista.gone.includes(n) && n !== rank);
            return n;
          };
          const voz = rank === null ? texto('mentiroso.libre') : texto('mentiroso.ahora', { numero: muchos(rank) });
          return {
            contenido: el('span', { class: 'f5-losa me-pizarra' }, sube ? el('span', { class: 'me-escala' }, el('i', {}, letra(lugar(-1))), el('i', { class: 'me-ahora' }, letra(rank)), el('i', {}, letra(lugar(1)))) : null, rank === null ? el('span', {}, voz) : el('span', {}, texto('mentiroso.toca'), ' ', el('b', {}, muchos(rank))), vista.gone.length ? el('span', { class: 'me-fuera' }, texto('mentiroso.fuera'), vista.gone.map((n) => el('s', {}, letra(n)))) : null),
            rotulo: vista.gone.length ? `${voz}. ${texto('mentiroso.fuera')} ${vista.gone.map(muchos).join(', ')}` : voz,
          };
        },
        marcas({ cards, left, seat }, vista) {
          if (left) return {};
          if (vista.answered.includes(seat)) return { nodo: el('span', { class: 'f5-listo' }, icono('visto', { tam: 12, grosor: 3.4 }), String(cards), F.voz(texto('mentiroso.respondido'))) };
          return cards <= 2 ? { nodo: el('span', { class: 'me-pocas' }, cuantos('mentiroso.quedan', cards)) } : { cartas: cards };
        },
        alRepartir() {
          elegidas = new Map();
          pintarMonton([]);
        },
        al: {
          async claim({ seat, count, rank }, vista) {
            const mia = seat === api.yo;
            const sitios = mia ? marcadas().map((carta) => fx.centro(columnas.querySelector(`[data-carta="${carta}"]`))) : [];
            const antes = [...cartas.children].length;
            const previas = Number(cartas.dataset.firma?.split('-')[0] ?? 0);
            if (mia) {
              const van = marcadas();
              const quedan = van.length === count ? mesa.cartas().filter((carta) => !van.includes(carta)) : vista.hand;
              elegidas = new Map();
              mesa.mandar(null);
              mesa.tener(quedan);
            }
            pintarMonton([{ seat, count: previas, rank }, { seat, count, rank }].filter((jugada) => jugada.count));
            const nuevas = [...cartas.children].slice(-count);
            api.sonar('carta');
            if (!mia) api.globo(seat, dicho(count, rank), 2000);
            await Promise.race([Promise.all(nuevas.map((naipe, i) => fx.llevar(naipe, sitios[i] ?? { ...fx.centro(api.avatar(seat)), ancho: 38, alto: 58 }, { arco: 0.22, retraso: i * 70, muelle: 'vivo' }))), fx.pausa(420 + count * 60)]);
            if (!antes) api.sonar('ficha');
          },
          async answer({ seat }) {
            if (seat !== api.yo) void fx.latir(api.avatar(seat), 0.14);
            await fx.pausa(80);
          },
          async reveal(evento) {
            mesa.mandar(null);
            await juzgar(evento);
          },
          async hand({ cards }) {
            await fx.flip(mesa.abajo, () => mesa.tener(mesa.cartas().concat(cards.filter((carta) => !mesa.cartas().includes(carta)))), { entra: mesa.centro, escalonado: 30, arco: 0.12, muelle: 'vivo' });
          },
          async fours({ seat, rank, cards }) {
            if (seat === api.yo) mesa.tener(mesa.cartas().filter((carta) => !cards.includes(carta)));
            await mesa.cartel({ titulo: texto('mentiroso.cuatro', { numero: muchos(rank) }), detalle: texto('mentiroso.cuatro.de', { nombre: api.nombre(seat) }), asiento: seat, naipes: cards, tono: 'oro', ms: 900 });
          },
          async end({ winners, reason }) {
            if (reason !== 'empty') return;
            const mia = winners.includes(api.yo);
            if (mia) fx.fiesta();
            const nariz = dibujo(NARIZ);
            void fx.animar(nariz.querySelector('.me-nariz'), [{ transform: 'scaleX(.2)', transformOrigin: '42% 50%' }, { transform: 'scaleX(1)', transformOrigin: '42% 50%' }], { ms: 700, curva: 'ease-out' });
            await mesa.cartel({ titulo: texto(mia ? 'mentiroso.ganas' : 'mentiroso.gana', { nombre: F.corto(api.nombre(winners[0])) }), detalle: texto('mentiroso.sincartas'), asiento: winners[0], arriba: nariz, tono: mia ? 'oro' : 'noche', motas: mia ? 'confeti' : 'chispas', sonido: 'moneda', ms: 1000 });
          },
        },
        asentar(vista) {
          pintarMonton(vista.plays);
          mandos(vista);
          mesa.pintarMano({ activa: api.meToca });
        },
      });
      mesa.centro.append(monton);
      return mesa.instancia;
    },
  });
}
