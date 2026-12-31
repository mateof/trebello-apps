{
  const MUESTRA = { trio: [4, 4, 4], short: [1, 2, 3, 4], straight: [1, 2, 3, 4, 5], long: [1, 2, 3, 4, 5], full: [3, 3, 3, 2, 2], poker: [5, 5, 5, 5], generala: [6, 6, 6, 6, 6], double: [6, 6, 6, 6, 6], chance: [1, 4, 6] };
  const { cara, fila } = Dados;

  Nucleo.estilo('gn-estilo', `
.gn{--dd-pano:#7b2338;position:absolute;inset:0;display:grid;grid-template:auto minmax(0,1fr) auto/minmax(0,1fr);gap:5px;padding:5px 5px 7px}
.gn-gente{display:flex;gap:4px;min-width:0}
.gn .gn-persona{flex:1 1 0;min-width:0;min-height:44px;padding:2px 4px;display:flex;align-items:center;justify-content:center;gap:5px;border:0;border-radius:14px;background:rgb(22 12 20/.5);color:#fff8e8;font:700 .8rem/1.05 var(--t-font);box-shadow:inset 0 1px 0 rgb(255 255 255/.14)}
.gn-persona i{flex:none;width:11px;height:11px;border-radius:50%;background:var(--a);box-shadow:0 0 0 2px rgb(255 255 255/.75)}
.gn-persona span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gn-persona b{font:800 1.12rem/1 var(--display);font-variant-numeric:tabular-nums}
.gn .gn-persona[aria-pressed=true]{background:#fff6e3;color:#1d1a2b;box-shadow:0 3px 0 #c9a566,0 6px 10px -4px rgb(0 0 0/.6)}
.gn-persona[data-turno]{outline:2px solid #ffd668;outline-offset:1px}
.gn-persona[data-fuera]{opacity:.45}
.gn-gente[data-muchos] .gn-persona{flex-direction:column;gap:1px}
.gn-gente[data-muchos] .gn-persona span{max-width:100%;font-size:.66rem}
.gn-gente[data-muchos] .gn-persona i{display:none}
.gn-gente[data-muchos] .gn-persona b{border-bottom:3px solid var(--a)}
.gn-carton{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:4px;padding:6px;min-height:0;border-radius:20px;background:linear-gradient(170deg,#fffaf0,#f1dfbb);box-shadow:0 0 0 2px #1d1a2b,0 0 0 4px var(--a,#ffd668),0 10px 18px -6px rgb(0 0 0/.65)}
.gn .gn-casilla{position:relative;min-width:0;min-height:0;padding:3px 6px;display:grid;grid-template:auto minmax(0,1fr)/minmax(0,1fr) auto;align-items:center;gap:0 3px;border:0;border-radius:11px;background:rgb(122 74 38/.1);color:#1d1a2b;text-align:start;box-shadow:inset 0 0 0 1px rgb(122 74 38/.22);font-family:var(--t-font);touch-action:manipulation}
.gn .gn-casilla:disabled{opacity:1;cursor:default}
.gn .gn-casilla:focus-visible{outline:3px solid #7b2338;outline-offset:-2px}
.gn-casilla small{grid-column:1/-1;font:750 .7rem/1.1 var(--t-font);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gn-casilla .dd-fila{height:min(15px,3.6cqh);min-width:0}
.gn-casilla[data-numero]{grid-template:minmax(0,1fr)/auto minmax(0,1fr)}
.gn-casilla[data-numero] small{display:none}
.gn-casilla[data-numero] .dd-fila{height:min(32px,7cqh)}
.gn-casilla b{justify-self:end;font:800 min(1.4rem,6cqh)/1 var(--display);font-variant-numeric:tabular-nums;letter-spacing:-.03em}
.gn-casilla[data-hecha]{background:rgb(255 255 255/.72);box-shadow:inset 0 0 0 1.5px rgb(122 74 38/.35)}
.gn-casilla[data-hecha="0"] b{color:#a2412c;opacity:.8}
.gn-casilla[data-hecha="0"] .dd-fila{opacity:.35}
.gn-casilla[data-nueva]{box-shadow:inset 0 0 0 2.5px var(--a,#d59a21)}
.gn-casilla[data-ofrece]{cursor:pointer;background:#fff;box-shadow:inset 0 0 0 2px #d9a63a}
.gn-casilla[data-ofrece] b{color:#a06a06}
.gn-casilla[data-ofrece="0"]{background:rgb(255 255 255/.4);box-shadow:inset 0 0 0 1.5px rgb(122 74 38/.3)}
.gn-casilla[data-ofrece="0"] b{color:#8b7a63;font-size:min(1.05rem,5cqh)}
.gn .gn-casilla[aria-pressed=true]{background:#ffd668;box-shadow:0 0 0 2.5px #1d1a2b,0 4px 10px rgb(0 0 0/.35);z-index:2}
.gn .gn-casilla[aria-pressed=true] b{color:#1d1a2b}
.gn-resumen{display:grid;align-content:center;justify-items:center;gap:1px;padding:2px;border-radius:11px;background:#7b2338;color:#fff6e3;font:700 .7rem/1.1 var(--t-font);text-align:center}
.gn-resumen b{font:800 min(1.5rem,6.4cqh)/1 var(--display);font-variant-numeric:tabular-nums}
.gn-resumen small{font:650 .66rem/1.1 var(--t-font);opacity:.9}
.gn-bajo{display:grid;gap:5px;min-width:0}
.gn-dados{display:grid;grid-template:repeat(2,58px)/repeat(5,minmax(0,1fr));justify-items:center;align-items:center;padding:3px 8px}
.gn-guarda{position:absolute;inset:3px 3px auto;height:58px;border-radius:17px 17px 8px 8px;background:rgb(0 0 0/.3);box-shadow:inset 0 0 0 1.5px rgb(255 214 104/.5);display:grid;place-items:center;color:rgb(255 246 227/.75);font:700 .8rem/1.1 var(--t-font)}
.gn-dados[data-guardados] .gn-guarda span{display:none}
.gn-dados .dd-dado{grid-row:2;grid-column:var(--i);width:100%;height:56px}
.gn-dados .dd-dado[aria-pressed=true]{grid-row:1}
.gn-dados .dd-dado[aria-pressed=true]::before{content:"";position:absolute;width:52px;height:52px;border-radius:15px;box-shadow:0 0 0 3px #ffd668;background:rgb(255 214 104/.25)}
.gn-frase{display:flex;align-items:center;justify-content:center;gap:9px;min-height:20px;margin:0;color:#fff8e8;font-weight:700;font-size:.84rem;line-height:1.15;text-align:center;text-shadow:0 1px 2px rgb(0 0 0/.65)}
.gn-tiradas{display:inline-flex;gap:4px;flex:none}
.gn-tiradas i{width:11px;height:11px;border-radius:3.5px;background:#fff6e3;box-shadow:0 0 0 1.5px #1d1a2b}
.gn-tiradas i[data-gastada]{background:rgb(0 0 0/.35)}
@container (min-aspect-ratio:1/1){
.gn{grid-template:auto minmax(0,1fr)/minmax(0,1fr) minmax(128px,34cqw);gap:5px 9px;padding:4px 6px}
.gn-gente{grid-column:1}
.gn-carton{grid-column:1}
.gn-bajo{grid-column:2;grid-row:1/3;grid-template-rows:minmax(0,1fr) auto auto;align-content:center}
.gn-dados{grid-template:repeat(5,minmax(0,1fr))/repeat(2,minmax(0,1fr));padding:5px 4px;max-height:330px}
.gn-dados .dd-dado{grid-row:var(--i);grid-column:2;height:100%;min-height:0}
.gn-dados .dd-dado[aria-pressed=true]{grid-row:var(--i);grid-column:1}
.gn-dados .dd-dado[aria-pressed=true]::before{width:46px;height:46px}
.gn-guarda{inset:3px 50% 3px 3px;height:auto;border-radius:17px 8px 8px 17px}
.gn-guarda span{writing-mode:vertical-rl;rotate:180deg}
}
@container (min-aspect-ratio:1/1) and (max-height:400px){.gn-frase>span:last-child{display:none}
.gn-bajo{grid-template-rows:minmax(0,1fr) auto;gap:4px}
.gn-dados{grid-area:1/1;padding:3px}
.gn-frase{grid-area:1/1;place-self:center;z-index:3;min-height:0;pointer-events:none}
.gn-tiradas{flex-direction:column}
.gn .dd-mando{gap:4px;min-height:92px;grid-auto-rows:44px}
.gn .gn-dados .fx-dado{--d:32px!important}.gn-dados .dd-dado[aria-pressed=true]::before{width:41px;height:41px;border-radius:12px}}
@container (max-height:430px) and (max-aspect-ratio:1/1){.gn-resumen small{display:none}}
@container (min-width:700px){.gn-casilla small{font-size:.95rem}.gn-casilla .dd-fila{height:22px}.gn-casilla{padding:6px 12px}.gn-frase{font-size:1rem}.gn-resumen{font-size:.95rem}.gn-dados{max-height:420px}}
`);

  function portada() {
    const dado = (valor, x, y, lado, giro) => `<g filter="none">${cara(valor, x + 5, y + 8, lado, { papel: 'rgb(0 0 0/.35)', tinta: 'transparent', giro })}${cara(valor, x, y, lado, { giro })}</g>`;
    return `<circle cx="150" cy="150" r="128" fill="rgb(255 214 130/.17)"/><circle cx="150" cy="150" r="92" fill="rgb(255 214 130/.9)"/><path d="M58 96L118 64L196 72L224 128L196 246H104Z" fill="rgb(0 0 0/.2)" transform="translate(6 10)"/><path d="M70 92H214L192 236Q142 254 92 236Z" fill="#8a4a24" stroke="${Dados.TINTA}" stroke-width="5" stroke-linejoin="round"/><path d="M84 122H201M89 206H196" stroke="#ffd668" stroke-width="7" stroke-linecap="round"/><ellipse cx="142" cy="92" rx="72" ry="21" fill="#3d1d0e" stroke="${Dados.TINTA}" stroke-width="5"/><path d="M96 142C98 170 100 192 106 214" stroke="rgb(255 255 255/.28)" stroke-width="9" stroke-linecap="round" fill="none"/>${dado(6, 34, 232, 76, -14)}${dado(6, 114, 256, 80, 7)}${dado(6, 202, 224, 72, 17)}${dado(6, 106, 30, 50, -20)}${dado(6, 168, 22, 46, 24)}`;
  }

  function montar(raiz, api) {
    const { el, fx, texto } = api;
    let vista = null;
    let mirado = null;
    let elegida = null;
    let guardados = new Set();
    let mano = '';
    let ocupado = false;
    let enviando = false;
    const gente = el('div', { class: 'gn-gente', role: 'group', 'aria-label': texto('generala.cartones'), data: api.asientos > 3 ? { muchos: '' } : {} });
    const carton = el('div', { class: 'gn-carton', role: 'group' });
    const cubos = Array.from({ length: 5 }, () => fx.dado({ tam: 40, valor: 6 }));
    const botones = cubos.map(({ nodo }, i) => el('button', { type: 'button', class: 'dd-dado', style: { '--i': i + 1 }, 'aria-pressed': 'false', onclick: () => tocarDado(i) }, nodo));
    const guarda = el('div', { class: 'gn-guarda', 'aria-hidden': 'true' }, el('span', {}, texto('generala.guarda')));
    const bandeja = el('div', { class: 'dd-tapete gn-dados', role: 'group', 'aria-label': texto('generala.dados') }, guarda, botones);
    const tiradas = el('span', { class: 'gn-tiradas', role: 'img' }, [0, 1, 2].map(() => el('i')));
    const frase = el('span', {});
    const mando = el('div', { class: 'dd-mando' });
    raiz.append(el('div', { class: 'gn dd' }, gente, carton, el('div', { class: 'gn-bajo' }, bandeja, el('p', { class: 'gn-frase' }, tiradas, frase), mando)));
    const personas = Array.from({ length: api.asientos }, (_nada, i) => {
      const total = el('b', {}, '0');
      const nodo = el('button', { type: 'button', class: 'gn-persona', style: { '--a': api.color(i) }, onclick: () => mirar(i) }, el('i'), el('span', {}, api.nombre(i)), total);
      gente.append(nodo);
      return { nodo, total };
    });
    const casillas = new Map();
    const pasos = api.flechas(carton, '.gn-casilla');
    const puedo = () => api.meToca && !ocupado && Boolean(vista?.legal);
    const nombreDe = (id) => (id[0] === 'n' ? texto('generala.c.numero', { n: id[1] }) : texto(`generala.c.${id}`));

    function montarCarton() {
      for (const id of vista.boxes) {
        const numero = id[0] === 'n';
        const valor = el('b');
        const nodo = el('button', { type: 'button', class: 'gn-casilla', data: { casilla: id, ...(numero ? { numero: '' } : {}) }, onclick: () => tocarCasilla(id) }, el('small', {}, nombreDe(id)), el('span', { class: 'dd-fila', 'aria-hidden': 'true' }, api.dibujo(fila(numero ? [Number(id[1])] : MUESTRA[id]))), valor);
        casillas.set(id, { nodo, valor });
        carton.append(nodo);
      }
      carton.append(el('div', { class: 'gn-resumen' }));
    }

    function mirar(asiento) {
      mirado = asiento;
      pintarCarton();
    }

    function tocarCasilla(id) {
      if (!puedo() || vista.legal.score?.[id] === undefined || mirado !== api.yo) return;
      if (elegida === id) {
        void anotar();
        return;
      }
      elegida = id;
      api.sonar('coger');
      void fx.latir(casillas.get(id).nodo, 0.05);
      pintarTurno();
    }

    function tocarDado(i) {
      if (!puedo()) return;
      if (!vista.rolls) {
        void tirar();
        return;
      }
      if (!vista.legal.roll) return;
      const nodo = botones[i];
      const desde = fx.centro(nodo.firstChild);
      if (guardados.has(i)) guardados.delete(i);
      else guardados.add(i);
      api.sonar('ficha');
      api.vibrar(8);
      pintarTurno();
      void fx.llevar(nodo.firstChild, desde, { muelle: 'vivo', arco: 0.25, alzar: 0.2 });
    }

    async function enviar(accion) {
      if (enviando) return;
      enviando = true;
      pintarTurno();
      await api.actuar(accion);
      enviando = false;
      if (!ocupado) pintarTurno();
    }

    const tirar = () => enviar({ type: 'roll', keep: [...guardados] });
    const anotar = () => elegida && enviar({ type: 'score', box: elegida });

    function pintarCarton() {
      const { boxes, bonus, upper, total } = vista.players[mirado];
      const ofrece = puedo() && mirado === api.yo ? vista.legal.score : null;
      const ultima = vista.last?.seat === mirado ? vista.last.box : null;
      carton.style.setProperty('--a', api.color(mirado));
      carton.setAttribute('aria-label', texto('generala.carton', { nombre: api.nombre(mirado) }));
      personas.forEach(({ nodo }, i) => {
        nodo.setAttribute('aria-pressed', String(i === mirado));
        nodo.toggleAttribute('data-turno', vista.turn.includes(i));
        nodo.toggleAttribute('data-fuera', !vista.players[i].active);
        nodo.setAttribute('aria-label', texto('generala.a.persona', { nombre: api.nombre(i), n: vista.players[i].total }));
      });
      for (const [id, { nodo, valor }] of casillas) {
        const hecha = boxes[id];
        const puntos = ofrece?.[id];
        nodo.toggleAttribute('data-nueva', id === ultima);
        if (hecha === null) delete nodo.dataset.hecha;
        else nodo.dataset.hecha = String(hecha);
        if (puntos === undefined) delete nodo.dataset.ofrece;
        else nodo.dataset.ofrece = String(puntos);
        valor.textContent = hecha !== null ? (hecha || '✕') : puntos !== undefined ? puntos : '';
        nodo.setAttribute('aria-pressed', String(elegida === id && puntos !== undefined));
        nodo.disabled = false;
        nodo.setAttribute('aria-label', hecha !== null ? texto(hecha ? 'generala.a.hecha' : 'generala.a.tachada', { casilla: nombreDe(id), n: hecha }) : texto(puntos === undefined ? 'generala.a.libre' : 'generala.a.ofrece', { casilla: nombreDe(id), n: puntos }));
      }
      const ancha = vista.boxes.length > 11;
      carton.lastChild.replaceChildren(...(ancha ? [el('span', {}, texto('generala.bono')), el('b', {}, bonus ? `+${bonus}` : `${upper}/63`), el('small', {}, texto('generala.total', { n: total }))] : [el('span', {}, texto('generala.totales')), el('b', {}, String(total))]));
      pasos.repasar();
    }

    function narrar() {
      const [quien] = vista.turn;
      if (vista.over) return texto('m.acabada');
      if (!puedo()) return quien === undefined ? '' : texto(vista.rolls ? 'generala.n.piensa' : 'generala.n.tira', { nombre: api.nombre(quien) });
      if (!vista.rolls) return texto('generala.n.empieza');
      if (!vista.legal.roll) return texto('generala.n.anota');
      return texto(guardados.size ? 'generala.n.sigue' : 'generala.n.guarda');
    }

    function pintarTurno() {
      const activo = puedo() && !enviando;
      const yaTirados = vista.rolls > 0;
      if (!puedo()) elegida = null;
      botones.forEach((nodo, i) => {
        const fijo = guardados.has(i);
        nodo.setAttribute('aria-pressed', String(fijo));
        nodo.setAttribute('aria-label', yaTirados ? texto(fijo ? 'generala.a.guardado' : 'generala.a.dado', { n: vista.dice[i] }) : texto('generala.b.tirar'));
        nodo.disabled = !activo || (yaTirados && !vista.legal.roll);
        nodo.classList.toggle('dd-quieto', !yaTirados && !activo);
        nodo.classList.toggle('dd-mece', !yaTirados && activo);
      });
      bandeja.toggleAttribute('data-guardados', guardados.size > 0 || !yaTirados);
      [...tiradas.children].forEach((punto, i) => punto.toggleAttribute('data-gastada', i < vista.rolls));
      tiradas.setAttribute('aria-label', texto('generala.a.tiradas', { n: 3 - vista.rolls }));
      frase.textContent = narrar();
      pintarCarton();
      if (!puedo()) {
        Dados.mandar(api, mando, []);
        return;
      }
      const puntos = elegida ? vista.legal.score[elegida] : 0;
      const todos = guardados.size === 5;
      Dados.mandar(api, mando, [
        vista.legal.roll ? { id: 'tirar', etiqueta: texto(yaTirados ? 'generala.b.repetir' : 'generala.b.tirar', { n: 5 - guardados.size }), primaria: !elegida, inactiva: enviando || todos, alPulsar: tirar } : null,
        yaTirados ? { id: 'anotar', etiqueta: elegida ? texto(puntos ? 'generala.b.anotar' : 'generala.b.tachar', { n: puntos }) : texto('generala.b.elige'), primaria: Boolean(elegida), inactiva: enviando || !elegida, alPulsar: anotar } : null,
      ].filter(Boolean));
    }

    async function animarTirada({ seat, dice, kept }) {
      guardados = new Set(kept);
      botones.forEach((nodo, i) => {
        nodo.setAttribute('aria-pressed', String(guardados.has(i)));
        nodo.classList.remove('dd-quieto', 'dd-mece');
      });
      let turno = 0;
      api.vibrar([12, 30, 12]);
      await Promise.all(cubos.map((cubo, i) => (guardados.has(i) ? cubo.fijar(dice[i]) : cubo.tirar(dice[i], { retraso: (turno++) * 70 }))));
      if (seat !== api.yo) api.anunciar(texto('generala.a.saca', { nombre: api.nombre(seat), dados: dice.join(', ') }));
      else api.anunciar(dice.join(', '));
    }

    async function animarAnotada({ seat, box, points, served, total }) {
      mirado = seat;
      pintarCarton();
      const { nodo } = casillas.get(box);
      const cifra = el('b', { class: 'gn-vuela', style: { font: '800 2rem/1 var(--display)', color: '#ffd668', 'text-shadow': '0 2px 0 #1d1a2b,0 0 8px #1d1a2b' } }, points ? `+${points}` : '✕');
      const desde = fx.centro(bandeja);
      await fx.volar(cifra, { x: desde.x, y: desde.y, ancho: 70, alto: 40 }, nodo, { arco: 0.2, muelle: 'vivo' });
      api.sonar(points ? 'moneda' : 'ficha');
      if (points) fx.particulas('chispas', nodo, { cuantas: Math.min(40, 8 + points / 2) });
      void fx.latir(nodo, points ? 0.1 : 0.04);
      const antes = Number(personas[seat].total.textContent) || 0;
      void fx.contar(personas[seat].total, antes, total, { ms: 500 });
      api.anunciar(texto(points ? 'generala.a.anota' : 'generala.a.tacha', { nombre: api.nombre(seat), casilla: nombreDe(box), n: points }));
      if (points && (box === 'generala' || box === 'double')) {
        api.vibrar([30, 40, 30, 40, 90]);
        fx.fiesta();
        await api.cinta(texto(box === 'double' ? 'generala.k.doble' : 'generala.k.generala'), { ms: 900 });
      } else if (points && served && box[0] !== 'n' && !['trio', 'short', 'chance'].includes(box)) await api.cinta(texto('generala.k.servida'), { ms: 550 });
      else await fx.pausa(420);
    }

    return {
      async pintar(foto, eventos, { entrada } = {}) {
        if (!foto.view) return;
        const primera = !vista;
        vista = foto.view;
        ocupado = true;
        if (primera) {
          montarCarton();
          mirado = api.yo ?? vista.turn[0] ?? 0;
          vista.dice.forEach((valor, i) => cubos[i].fijar(valor));
        }
        const anotada = eventos.find(({ type }) => type === 'score');
        const tirada = eventos.find(({ type }) => type === 'roll');
        if (tirada) {
          if (tirada.n === 1 && !anotada) mirado = tirada.seat;
          elegida = null;
          pintarCarton();
          await animarTirada(tirada);
        } else if (!anotada && vista.rolls) vista.dice.forEach((valor, i) => cubos[i].fijar(valor));
        if (anotada) {
          elegida = null;
          await animarAnotada(anotada);
          const bono = eventos.find(({ type }) => type === 'bonus');
          if (bono) await api.cinta(texto('generala.k.bono', { n: bono.points }), { ms: 700 });
        }
        const ahora = JSON.stringify([vista.turn, vista.rolls, vista.dice]);
        if (ahora !== mano) guardados = new Set(vista.rolls ? vista.kept : []);
        mano = ahora;
        personas.forEach(({ total }, i) => (total.textContent = String(vista.players[i].total)));
        ocupado = false;
        if (api.meToca) mirado = api.yo;
        else if (vista.turn.length && (anotada || eventos.length === 0) && !primera) mirado = vista.turn[0];
        pintarTurno();
        if (entrada) for (const [i, nodo] of [...carton.children].entries()) void fx.aparecer(nodo, { retraso: i * 28 });
      },
      redimensionar() {
        if (vista) pintarTurno();
      },
      destruir() {
        pasos.quitar();
      },
    };
  }

  Mesa.registrar('generala', {
    color: '#a5324c',
    portada,
    opciones: [
      { id: 'table', tipo: 'eleccion', etiqueta: T['generala.o.tabla'], ayuda: T['generala.o.tabla.ayuda'], valores: [{ valor: 'classic', etiqueta: T['generala.o.clasica'] }, { valor: 'extended', etiqueta: T['generala.o.ampliada'] }], inicial: 'classic' },
      { id: 'served', tipo: 'eleccion', etiqueta: T['generala.o.servida'], ayuda: T['generala.o.servida.ayuda'], valores: [{ valor: 'bonus', etiqueta: T['generala.o.extra'] }, { valor: 'win', etiqueta: T['generala.o.gana'] }, { valor: 'none', etiqueta: T['generala.o.nada'] }], inicial: 'bonus' },
    ],
    motivos: { points: T['generala.fin.puntos'], served: T['generala.fin.servida'], tie: T['generala.fin.empate'], abandon: T['m.motivo.abandono'] },
    errores: { no_rolls: T['generala.error.tiradas'], box_taken: T['generala.error.usada'], wrong_phase: T['generala.error.tira'] },
    estado(foto, api) {
      if (!foto.view || !api.meToca) return '';
      return api.texto(foto.view.rolls ? 'generala.e.quedan' : 'generala.e.tira', { n: 3 - foto.view.rolls });
    },
    montar,
  });
}
