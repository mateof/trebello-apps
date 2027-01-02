{
  const TINTA = '#1d1a2b';
  const TINTES = ['#c3242d', '#1b5bc4', '#0b7a48', '#25212f'];
  const SIGNOS = ['<circle cx="10" cy="10" r="7.4"/>', '<rect x="3.4" y="3.4" width="13.2" height="13.2" rx="2.6"/>', '<path d="M10 2.4 18.4 17H1.6z" stroke-width="2" stroke-linejoin="round" stroke="currentColor"/>', '<path d="M10 1.4 18.2 10 10 18.6 1.8 10z"/>'];
  const RISA = '<path d="M20 2.5l4.9 8.6 9.7-2-2 9.7 8.6 4.9-8.6 4.9 2 9.7-9.7-2L20 44.9l-4.9-8.6-9.7 2 2-9.7L-1.2 23.7l8.6-4.9-2-9.7 9.7 2z" transform="translate(0 -3.7)" fill="#f3a712" stroke="#1d1a2b" stroke-width="2.2" stroke-linejoin="round"/><circle cx="20" cy="20" r="10.4" fill="#fff3cf" stroke="#1d1a2b" stroke-width="2"/><path d="M16.4 16.6v2.6M23.6 16.6v2.6" stroke="#1d1a2b" stroke-width="2.6" stroke-linecap="round"/><path d="M14.6 22.4c2 4.4 8.8 4.4 10.8 0z" fill="#c3242d" stroke="#1d1a2b" stroke-width="1.8" stroke-linejoin="round"/>';
  const MINIMA = 23;
  const CON_RUEDA = 28;
  const PROPORCION = 1.24;

  Nucleo.estilo('nu-estilo', `
.nu{position:absolute;inset:0;display:grid;grid-template:minmax(0,1fr) auto auto/minmax(0,1fr);gap:6px;padding:9px 6px 13px}
.nu-mesa{position:relative;min-height:0;border-radius:18px;touch-action:none}
.nu-mesa[data-rueda]{overflow:hidden auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:rgb(255 248 232/.5) transparent;background:linear-gradient(rgb(0 0 0/.24),transparent 12px calc(100% - 12px),rgb(0 0 0/.24))}
.nu-grupos{display:flex;flex-wrap:wrap;gap:5px;align-content:safe center;justify-content:center;min-height:100%}
.nu-grupo{display:flex;flex-wrap:wrap;gap:1px;padding:4px;border-radius:10px;background:rgb(18 12 26/.34);box-shadow:inset 0 1px 2px rgb(0 0 0/.5),0 1px 0 rgb(255 255 255/.12);transition:background-color .2s,box-shadow .2s}
.nu-grupo[data-mal]{background:rgb(150 24 30/.5);box-shadow:inset 0 0 0 2px #ff9a8c}
.nu-grupo[data-destino]{cursor:pointer;box-shadow:inset 0 0 0 1.5px rgb(255 224 138/.6)}
.nu-grupo[data-vale],.nu .nu-hueco[data-vale]{background:rgb(255 214 104/.34);box-shadow:inset 0 0 0 2px #ffd668,0 0 14px rgb(255 214 104/.45)}
.nu-grupo.fx-encima,.nu .nu-hueco.fx-encima{background:rgb(255 214 104/.68)}
.nu .nu-hueco{flex:1 1 52px;min-width:46px;max-width:100%;min-height:max(40px,var(--h) + 8px);padding:0 6px;border:2px dashed rgb(255 236 190/.4);border-radius:10px;background:none;color:#ffeec4;display:grid;place-items:center;box-shadow:none}
.nu .nu-hueco:disabled{opacity:.65}
.nu-hueco[data-solo]{height:100%}
.nu-ficha{position:relative;display:grid;grid-template-rows:1fr auto;justify-items:center;align-items:center;flex:none;width:var(--w);height:var(--h);border-radius:calc(var(--w)*.17);color:var(--c);font:800 calc(var(--w)*.56)/1 var(--display);font-variant-numeric:tabular-nums;letter-spacing:-.05em;box-shadow:inset 0 0 0 1px rgb(116 84 38/.55),inset 0 1.5px 0 1px #fff,0 calc(var(--w)*.07) 0 #a98a55,0 calc(var(--w)*.1) 2px rgb(20 10 0/.5);user-select:none;-webkit-user-select:none}
.nu .nu-ficha{min-height:0;min-width:0;padding:calc(var(--h)*.05) 0 calc(var(--h)*.09);border:0}
span.nu-ficha,.nu .nu-ficha{background:linear-gradient(168deg,#fffdf5 22%,#f3e7ca 78%,#e2d0a6)}
.nu-ficha b{font-weight:800;translate:0 6%}
.nu-ficha svg{display:block;width:calc(var(--w)*.24);height:calc(var(--w)*.24);fill:currentColor}
.nu-ficha.nu-comodin svg{grid-row:1/3;width:calc(var(--w)*.8);height:calc(var(--w)*.8);overflow:visible}
.nu button.nu-ficha{cursor:pointer;touch-action:none;transition:filter .2s}
.nu-mesa[data-rueda] button.nu-ficha{touch-action:pan-y}
.nu .nu-ficha:focus-visible,.nu .nu-hueco:focus-visible,.nu-util:focus-visible{outline:3px solid #ffd668;outline-offset:1px;z-index:5}
.nu .nu-ficha.nu-mia{box-shadow:inset 0 0 0 1.5px #c9820a,inset 0 1.5px 0 1px #fff,0 calc(var(--w)*.07) 0 #d99411,0 0 0 1.5px #ffd668,0 calc(var(--w)*.1) 3px rgb(20 10 0/.5);background:linear-gradient(168deg,#fffdf0 22%,#ffeeb8 78%,#f7d889)}
.nu .nu-ficha.nu-elegida{z-index:6;box-shadow:none}
.nu-elegida::before{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:0 0 0 3px #ffd668,0 0 0 4.5px ${TINTA},0 12px 14px rgb(0 0 0/.5);pointer-events:none;animation:nu-aro .18s}
@keyframes nu-aro{from{opacity:0}}
.nu-atril .nu-elegida{translate:0 -7px}
.nu-atril{display:grid;grid-template-columns:repeat(var(--cols),var(--w));gap:6px 4px;justify-content:center;align-content:center;min-height:calc((var(--h) + 6px)*var(--filas) + 8px);padding:6px 5px 8px;border-radius:15px;background:linear-gradient(180deg,rgb(255 255 255/.2),transparent 5px),repeating-linear-gradient(180deg,#8d5d35 0 calc(var(--h) - 2px),#5f3a1e calc(var(--h) - 2px) calc(var(--h) + 6px)),#7a4d2a;background-position:0 0,0 6px,0 0;box-shadow:inset 0 0 0 1.5px rgb(40 20 8/.7),0 4px 8px rgb(0 0 0/.4)}
.nu-atril.fx-encima,.nu-atril[data-vale]{box-shadow:inset 0 0 0 3px #ffd668,0 4px 8px rgb(0 0 0/.4)}
.nu-atril .nu-ficha.nu-nueva::after{content:"";position:absolute;inset:-3px;border-radius:calc(var(--w)*.22);border:2.5px solid #7fe0b0;pointer-events:none}
.nu-atril:not([data-activa]) .nu-ficha{filter:brightness(.88) saturate(.9)}
.nu-franja{display:flex;align-items:center;gap:5px;min-height:44px}
.nu-pozo{flex:none;display:flex;align-items:center;gap:7px;height:44px;padding:0 9px;border-radius:13px;background:rgb(18 12 26/.64);color:#fff8e8;font:800 .95rem/1 var(--t-font);font-variant-numeric:tabular-nums}
.nu-pozo i{width:17px;height:21px;border-radius:4px;background:linear-gradient(160deg,#fff7e2,#d9c294);box-shadow:0 0 0 1.4px ${TINTA},3px -3px 0 -.3px #c4a873,3px -3px 0 1.1px ${TINTA};translate:-1px 2px}
.nu-cuento{flex:1;min-width:0;min-height:44px;margin:0;display:grid;place-items:center;padding:.2rem .5rem;border-radius:13px;background:rgb(18 12 26/.64);color:#fff8e8;font-weight:650;font-size:.82rem;line-height:1.18;text-align:center;text-wrap:balance}
.nu-cuento[data-tono=bien]{background:#0d6b43}.nu-cuento[data-tono=mal]{background:#8a2329}
.nu-utiles,.nu-mando{display:flex;gap:4px;flex:none}.nu-mando:empty{display:none}
.nu .nu-util{width:44px;height:44px;min-height:0;padding:0;border:0;border-radius:13px;display:grid;place-items:center;color:#fff8e8;background:linear-gradient(rgb(255 255 255/.17),rgb(255 255 255/.05)),rgb(18 12 26/.64);box-shadow:inset 0 1px 0 rgb(255 255 255/.22);font:800 .8rem/1 var(--display)}
.nu .nu-util:active{translate:0 1px}
.nu-orden{display:flex;gap:1.5px}.nu-orden i{width:9px;height:14px;border-radius:2.5px;background:#fff6e0;color:var(--c);font:800 9px/14px var(--display);text-align:center;font-style:normal}
.nu-marca{display:inline-flex;align-items:center;gap:5px!important}
.nu-marca i{width:9px;height:12px;border-radius:2.5px;background:#fff6e3;box-shadow:inset 0 -2px 0 #cdb27c}
.nu-marca b{font-weight:800;color:#ffd668}.nu-marca svg{color:#ffd668}
.nu-dorso{border-radius:17%;background:repeating-linear-gradient(45deg,rgb(120 84 40/.16) 0 3px,transparent 3px 6px),linear-gradient(160deg,#fff7e2,#d9c294);box-shadow:inset 0 0 0 1.4px ${TINTA},0 3px 4px rgb(0 0 0/.4)}
.nu-recuento{position:absolute;inset:9px 6px 9px;z-index:12;display:flex;flex-direction:column;gap:7px;padding:13px 11px 11px;border-radius:22px;background:#fff8ea;color:#241a2e;box-shadow:0 0 0 3px ${TINTA},0 0 0 6px #ffd668,0 20px 34px rgb(0 0 0/.5);overflow:auto}
.nu-recuento h3{margin:0;font:800 1.3rem/1.12 var(--display);text-align:center;letter-spacing:-.02em;text-wrap:balance}
.nu-recuento>p{margin:0;text-align:center;font-weight:600;font-size:.84rem;line-height:1.3;color:#5b4a63;text-wrap:balance}
.nu-fila{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 9px;align-items:center;padding:7px 11px;border-radius:14px;background:#f3e6cc}
.nu-fila[data-gana]{background:#ffd668;box-shadow:inset 0 0 0 2px #a86c10}
.nu-fila>strong{min-width:0;overflow:clip;text-overflow:ellipsis;white-space:nowrap;font-size:.95rem}
.nu-fila>b{font:800 1.12rem/1 var(--display);font-variant-numeric:tabular-nums}
.nu-fila small{font-weight:700;font-size:.78rem;color:#5b4a63}
.nu-fila[data-gana] small{color:#4a3208}
.nu-restos{display:flex;flex-wrap:wrap;gap:2px;min-width:0;font-size:.8rem;font-weight:650;--w:18px;--h:23px}
@container (min-aspect-ratio:1/1){
.nu{padding:7px 9px 8px;gap:5px}
.nu-recuento{inset:7px 9px 58px;display:grid;grid-template-columns:1fr 1fr;align-content:start}.nu-recuento h3,.nu-recuento>p{grid-column:1/-1}
.nu:has(.nu-recuento){grid-template-rows:minmax(0,1fr) 0 auto}.nu:has(.nu-recuento) .nu-atril{display:none}.nu:has(.nu-recuento) .nu-franja{grid-row:3;justify-content:center}.nu:has(.nu-recuento) .nu-franja>:not(.nu-mando){display:none}
}
@container (min-width:700px){.nu{padding:16px 18px 20px;gap:12px}.nu-cuento{font-size:1rem}.nu-grupos{gap:9px}}
@media (prefers-reduced-motion:no-preference){
.nu-atril .nu-ficha{transition:translate .16s cubic-bezier(.3,1.5,.5,1),filter .2s}
.nu-atril .nu-ficha.fx-cogida{transition:none}
.nu-hueco[data-vale]{position:relative;isolation:isolate}
.nu-hueco[data-vale]:not(.fx-encima)::after{content:"";position:absolute;inset:-2px;z-index:-1;border-radius:inherit;background:rgb(255 214 104/.318);opacity:0;animation:nu-late 1.1s ease-in-out infinite}
@keyframes nu-late{50%{opacity:1}}
}
`);

  const rostro = (id) => {
    if (Fichas.isJoker(id)) return `<svg viewBox="0 0 40 40" aria-hidden="true">${RISA}</svg>`;
    return `<svg viewBox="0 0 20 20" aria-hidden="true">${SIGNOS[Fichas.colorOf(id)]}</svg>`;
  };

  function vestir(nodo, id) {
    const comodin = Fichas.isJoker(id);
    nodo.classList.add('nu-ficha');
    nodo.classList.toggle('nu-comodin', comodin);
    nodo.style.setProperty('--c', comodin ? TINTA : TINTES[Fichas.colorOf(id)]);
    nodo.replaceChildren(...(comodin ? [] : [Nucleo.el('b', {}, String(Fichas.numberOf(id)))]), Nucleo.dibujo(rostro(id)));
    return nodo;
  }

  const suelta = (id, ancho) => vestir(Nucleo.el('span', { style: ancho ? { '--w': `${ancho}px`, '--h': `${Math.round(ancho * PROPORCION)}px` } : {} }), id);

  Fichas.dibujar = suelta;

  const portada = () => {
    const ficha = (numero, color, x, y, giro, escala = 1) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${escala})"><rect x="-37" y="-45" width="74" height="100" rx="14" fill="#a98a55" stroke="${TINTA}" stroke-width="5"/><rect x="-37" y="-50" width="74" height="97" rx="14" fill="#fff8e6" stroke="${TINTA}" stroke-width="5"/><path d="M-26 -34Q-26 -40 -20 -40H16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>${numero ? `<text y="13" text-anchor="middle" font-family="Avenir Next,Avenir,Century Gothic,Montserrat,sans-serif" font-weight="800" font-size="50" letter-spacing="-3" fill="${TINTES[color]}">${numero}</text><g transform="translate(-10 20)" fill="${TINTES[color]}" color="${TINTES[color]}">${SIGNOS[color]}</g>` : `<g transform="translate(-31 -33) scale(1.55)">${RISA}</g>`}</g>`;
    const rayos = Array.from({ length: 12 }, (_nada, i) => `<path d="M150 150L${150 + 330 * Math.cos((i * Math.PI) / 6)} ${150 + 330 * Math.sin((i * Math.PI) / 6)}L${150 + 330 * Math.cos((i * Math.PI) / 6 + 0.26)} ${150 + 330 * Math.sin((i * Math.PI) / 6 + 0.26)}Z" fill="rgb(255 226 150/.13)"/>`).join('');
    return `${rayos}<circle cx="150" cy="150" r="104" fill="rgb(255 214 130/.24)"/>${ficha(9, 1, 70, 92, -17, 0.94)}${ficha(9, 2, 232, 84, 15, 0.94)}${ficha(9, 0, 150, 70, -2, 1.04)}<path d="M8 252Q150 232 292 252L300 300Q150 280 0 300Z" fill="#8d5d35" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/>${ficha(6, 3, 48, 206, -6, 0.98)}${ficha(7, 3, 116, 200, -2, 0.98)}${ficha(0, 0, 184, 200, 3, 0.98)}${ficha(9, 3, 252, 207, 7, 0.98)}<path d="M4 262Q150 242 296 262L300 306Q150 288 0 306Z" fill="#b07a48" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/><path d="M16 272Q150 254 284 272" fill="none" stroke="#e2b27c" stroke-width="5" stroke-linecap="round"/>`;
  };

  const orden = {
    color: (una, otra) => Fichas.isJoker(una) - Fichas.isJoker(otra) || Fichas.colorOf(una) - Fichas.colorOf(otra) || Fichas.numberOf(una) - Fichas.numberOf(otra) || una - otra,
    numero: (una, otra) => Fichas.isJoker(una) - Fichas.isJoker(otra) || Fichas.byNumber(una, otra) || una - otra,
  };

  function montar(raiz, api) {
    const { el, fx, texto, cuantos } = api;
    const grupos = el('div', { class: 'nu-grupos' });
    const mesa = el('div', { class: 'nu-mesa', role: 'group', 'aria-label': texto('numeros.a.mesa') }, grupos);
    const pozo = el('div', { class: 'nu-pozo', role: 'img' });
    const cuento = el('p', { class: 'nu-cuento' });
    const mando = el('div', { class: 'nu-mando' });
    const util = (clase, alPulsar, ...dentro) => el('button', { type: 'button', class: `nu-util ${clase}`, onclick: alPulsar }, dentro);
    const ordenar = util('nu-ordenar', () => reordenar());
    const deshacer = util('nu-deshacer', () => volver(1), api.icono('volver'));
    const todo = util('nu-todo', () => volver(pasosHechos.length), api.icono('repetir'));
    deshacer.setAttribute('aria-label', texto('numeros.a.deshacer'));
    todo.setAttribute('aria-label', texto('numeros.a.todo'));
    const atril = el('div', { class: 'nu-atril', role: 'group', 'aria-label': texto('numeros.a.atril') });
    const hueco = el('button', { type: 'button', class: 'nu-hueco', data: { hueco: 1 }, 'aria-label': texto('numeros.a.hueco') }, api.icono('mas'));
    const caja = el('div', { class: 'nu' }, mesa, el('div', { class: 'nu-franja' }, pozo, cuento, el('div', { class: 'nu-utiles' }, ordenar, deshacer, todo), mando), atril);
    raiz.append(caja);

    const nodos = new Map();
    const nodosGrupo = new Map();
    let vista = null;
    let monton = [];
    let mano = [];
    let elegidas = new Set();
    let origen = null;
    let pasosHechos = [];
    let base = new Set();
    let criterio = 'color';
    let nuevas = new Set();
    let ocupado = false;
    let enviando = false;
    let ordenes = [];
    let recuento = null;
    let sello = 0;
    let firma = '';
    let aviso = null;

    const activo = () => Boolean(api.meToca && vista?.phase === 'play' && !vista.over && !ocupado && !enviando);
    const bajadas = () => monton.flatMap(({ fichas }) => fichas).filter((id) => !base.has(id));
    const abierto = () => api.yo !== null && vista.players[api.yo].opened;
    const movible = ({ fichas }) => abierto() || fichas.every((id) => !base.has(id));
    const nuevoGrupo = (fichas) => ({ clave: `g${(sello += 1)}`, fichas });
    const grupoDe = (id) => monton.find(({ fichas }) => fichas.includes(id));
    const nombre = (id) => (Fichas.isJoker(id) ? texto('numeros.a.comodin') : texto('numeros.a.ficha', { n: Fichas.numberOf(id), color: texto(`numeros.c.${Fichas.colorOf(id)}`) }));
    const firmaDe = ({ table, hand, round, phase }) => JSON.stringify([table, [...(hand ?? [])].sort((una, otra) => una - otra), round, phase]);

    function nodoDe(id) {
      if (!nodos.has(id)) nodos.set(id, vestir(el('button', { type: 'button', data: { ficha: id, fx: `f${id}` } }), id));
      return nodos.get(id);
    }

    function cargar() {
      const antes = [...monton];
      monton = vista.table.map((fichas) => {
        const parecidos = antes.map((grupo) => grupo.fichas.filter((id) => fichas.includes(id)).length);
        const mejor = parecidos.indexOf(Math.max(...parecidos));
        const heredado = parecidos[mejor] > 0 ? antes.splice(mejor, 1)[0] : null;
        return heredado ? { clave: heredado.clave, fichas } : nuevoGrupo(fichas);
      });
      mano = [...(vista.hand ?? [])].sort(orden[criterio]);
      base = new Set(vista.table.flat());
      elegidas = new Set();
      origen = null;
      pasosHechos = [];
      firma = firmaDe(vista);
    }

    function medidaMesa(conHueco) {
      const ancho = mesa.clientWidth - 2;
      const alto = mesa.clientHeight;
      const aire = raiz.clientWidth >= 700 ? 9 : 5;
      const largos = monton.map(({ fichas }) => fichas.length);
      const entra = (lado) => {
        const fila = Math.round(lado * PROPORCION) + 8;
        let filas = 1;
        let x = 0;
        for (const pide of [...largos.map((largo) => largo * (lado + 1) + 7), ...(conHueco ? [48] : [])]) {
          if (pide > ancho) return false;
          if (x && x + aire + pide > ancho) {
            filas += 1;
            x = pide;
          } else x += (x ? aire : 0) + pide;
        }
        return filas * Math.max(conHueco ? 40 : 0, fila) + (filas - 1) * aire <= alto;
      };
      for (let lado = raiz.clientWidth >= 700 ? 54 : 42; lado >= MINIMA; lado -= 1) if (entra(lado)) return { lado, rueda: false };
      return { lado: CON_RUEDA, rueda: true };
    }

    function medidaAtril() {
      const tumbado = raiz.clientWidth > raiz.clientHeight;
      const grande = raiz.clientWidth >= 700;
      const ancho = raiz.clientWidth - (grande ? 50 : 26);
      const cuantas = Math.max(mano.length, 1);
      const enFila = tumbado ? (grande ? 16 : 12) : 7;
      const filas = tumbado ? Math.min(3, Math.ceil(cuantas / enFila)) : cuantas <= 14 ? Math.max(1, Math.ceil(cuantas / 7)) : cuantas <= 27 ? 3 : 4;
      const columnas = Math.max(tumbado ? Math.ceil(cuantas / filas) : 7, Math.ceil(cuantas / filas));
      const lado = Math.floor(Math.min(grande ? 58 : tumbado ? 40 : 44, (ancho - (columnas - 1) * 4) / columnas));
      const alto = Math.round(Math.min(lado * PROPORCION, grande ? 70 : tumbado ? (filas > 2 ? 30 : 40) : [54, 50, 42, 38][filas - 1]));
      return { filas, columnas, lado: Math.min(lado, Math.round(alto / 0.98)), alto };
    }

    function colocar() {
      const jugando = activo();
      const conHueco = jugando || (enviando && api.meToca);
      const { lado, rueda } = medidaMesa(conHueco);
      mesa.style.setProperty('--w', `${lado}px`);
      mesa.style.setProperty('--h', `${Math.round(lado * PROPORCION)}px`);
      mesa.toggleAttribute('data-rueda', rueda);
      const lista = [...elegidas];
      const fuente = origen === 'mano' ? null : monton.find(({ clave }) => clave === origen);
      const vivos = new Set();
      const orden_ = monton.map((grupo, i) => {
        const { clave, fichas } = grupo;
        vivos.add(clave);
        if (!nodosGrupo.has(clave)) nodosGrupo.set(clave, el('div', { class: 'nu-grupo', role: 'group', data: { grupo: clave } }));
        const nodo = nodosGrupo.get(clave);
        const mal = !Fichas.arrange(fichas);
        const destino = jugando && lista.length > 0 && grupo !== fuente && movible(grupo);
        nodo.toggleAttribute('data-mal', mal);
        nodo.toggleAttribute('data-destino', destino);
        nodo.toggleAttribute('data-vale', destino && Fichas.pieces([...fichas, ...lista]).every(Fichas.arrange));
        nodo.setAttribute('aria-label', texto(mal ? 'numeros.a.mal' : 'numeros.a.grupo', { n: i + 1 }));
        const dentro = fichas.map((id) => {
          const ficha = nodoDe(id);
          ficha.setAttribute('aria-label', texto('numeros.a.enmesa', { ficha: nombre(id), n: i + 1 }));
          ficha.classList.toggle('nu-mia', !base.has(id) || (!pasosHechos.length && vista.fresh.includes(id)));
          return ficha;
        });
        if (dentro.length !== nodo.children.length || dentro.some((ficha, k) => nodo.children[k] !== ficha)) nodo.replaceChildren(...dentro);
        return nodo;
      });
      hueco.hidden = !conHueco;
      hueco.disabled = !lista.length;
      hueco.toggleAttribute('data-solo', !monton.length);
      hueco.toggleAttribute('data-vale', jugando && lista.length > 0 && Fichas.pieces(lista).every(Fichas.arrange));
      const hijos = conHueco ? [...orden_, hueco] : orden_;
      if (hijos.length !== grupos.children.length || hijos.some((nodo, k) => grupos.children[k] !== nodo)) grupos.replaceChildren(...hijos);
      for (const clave of nodosGrupo.keys()) if (!vivos.has(clave)) nodosGrupo.delete(clave);

      const cuna = medidaAtril();
      atril.style.setProperty('--w', `${cuna.lado}px`);
      atril.style.setProperty('--h', `${cuna.alto}px`);
      atril.style.setProperty('--cols', cuna.columnas);
      atril.style.setProperty('--filas', cuna.filas);
      atril.hidden = vista.hand === null;
      atril.toggleAttribute('data-activa', jugando);
      atril.toggleAttribute('data-vale', jugando && lista.length > 0 && origen !== 'mano' && lista.every((id) => !base.has(id)));
      const propias = mano.map((id) => {
        const ficha = nodoDe(id);
        ficha.classList.remove('nu-mia');
        ficha.setAttribute('aria-label', nombre(id));
        return ficha;
      });
      if (propias.length !== atril.children.length || propias.some((ficha, k) => atril.children[k] !== ficha)) atril.replaceChildren(...propias);
      const presentes = new Set([...mano, ...monton.flatMap(({ fichas }) => fichas)]);
      for (const [id, nodo] of nodos) {
        nodo.classList.toggle('nu-elegida', elegidas.has(id));
        nodo.classList.toggle('nu-nueva', nuevas.has(id));
        nodo.setAttribute('aria-pressed', String(elegidas.has(id)));
        if (!presentes.has(id)) nodos.delete(id);
      }
      ordenar.setAttribute('aria-label', texto(criterio === 'color' ? 'numeros.a.numero' : 'numeros.a.color'));
      ordenar.replaceChildren(el('span', { class: 'nu-orden', 'aria-hidden': 'true' }, (criterio === 'color' ? [[7, 0], [7, 1], [7, 3]] : [[1, 1], [2, 1], [3, 1]]).map(([n, c]) => el('i', { style: { '--c': TINTES[c] } }, String(n)))));
      ordenar.hidden = vista.hand === null;
      deshacer.hidden = !pasosHechos.length;
      todo.hidden = pasosHechos.length < 2;
    }

    function puntosBajados() {
      return monton.filter(({ fichas }) => fichas.every((id) => !base.has(id))).reduce((suma, { fichas }) => suma + (Fichas.arrange(fichas)?.points ?? 0), 0);
    }

    function examen() {
      const cuantas = bajadas().length;
      const sueltos = monton.filter(({ fichas }) => !Fichas.arrange(fichas)).length;
      const faltan = !abierto() && puntosBajados() < vista.opening;
      if (!pasosHechos.length) return { vale: false, tono: null, dicho: texto(vista.legal?.pass ? 'numeros.n.pasa' : abierto() ? 'numeros.n.juega' : 'numeros.n.abre', { n: vista.opening }) };
      if (sueltos) return { vale: false, tono: 'mal', dicho: cuantos('numeros.n.sueltos', sueltos) };
      if (!cuantas) return { vale: false, tono: null, dicho: texto('numeros.n.ninguna') };
      if (faltan) return { vale: false, tono: null, dicho: texto('numeros.n.llevas', { p: puntosBajados(), n: vista.opening }) };
      return { vale: true, tono: 'bien', dicho: cuantos('numeros.n.listo', cuantas) };
    }

    function mandar(lista) {
      ordenes = lista;
      const bajo = window.innerHeight <= 480 && window.innerWidth >= 560;
      api.acciones(bajo ? [] : lista);
      mando.replaceChildren(...(bajo ? lista.map((uno) => el('button', { type: 'button', class: `mz-boton ${uno.primaria ? 'mz-oro' : ''}`, disabled: uno.inactiva, onclick: uno.alPulsar }, uno.etiqueta)) : []));
    }

    function decir(mensaje, tono = null, enVoz = false) {
      cuento.textContent = mensaje;
      if (tono) cuento.dataset.tono = tono;
      else delete cuento.dataset.tono;
      if (enVoz) api.anunciar(mensaje);
    }

    function mandos() {
      if (vista.phase === 'summary') {
        mandar(vista.legal?.continue ? [{ id: 'seguir', etiqueta: texto('numeros.b.seguir'), primaria: true, alPulsar: () => enviar({ type: 'continue' }) }] : []);
        return;
      }
      if (!activo()) {
        mandar([]);
        return;
      }
      const lista = [...elegidas];
      const { vale, tono, dicho } = examen();
      decir(aviso ?? (lista.length ? texto('numeros.n.donde') : dicho), aviso ? 'mal' : lista.length ? null : tono);
      const botones = [];
      if (lista.length && origen === 'mano' && Fichas.pieces(lista).every(Fichas.arrange)) botones.push({ id: 'grupo', etiqueta: texto('numeros.b.grupo'), primaria: true, alPulsar: () => mover(lista, null) });
      else if (lista.length && origen !== 'mano' && lista.every((id) => !base.has(id))) botones.push({ id: 'devolver', etiqueta: texto('numeros.b.devolver'), primaria: true, alPulsar: () => mover(lista, 'mano') });
      else if (pasosHechos.length) botones.push({ id: 'confirmar', etiqueta: texto('numeros.b.confirmar'), primaria: true, inactiva: !vale, alPulsar: confirmar });
      else botones.push({ id: 'robar', etiqueta: texto(vista.legal.draw ? 'numeros.b.robar' : 'numeros.b.pasar'), primaria: !lista.length, alPulsar: () => enviar({ type: vista.legal.draw ? 'draw' : 'pass' }) });
      mandar(botones);
    }

    function asomar(id) {
      if (mesa.hasAttribute('data-rueda')) mesa.scrollTop = nodoDe(id).parentElement.offsetTop - mesa.clientHeight / 2;
    }

    function repintar() {
      colocar();
      mandos();
      pasos.repasar();
    }

    function mudar(cambiar) {
      return fx.flip([caja], () => {
        cambiar();
        repintar();
      }, { muelle: 'vivo' });
    }

    function quejarse(mensaje, nodo) {
      aviso = mensaje;
      api.sonar('error');
      api.anunciar(mensaje);
      if (nodo) void fx.sacudir(nodo, 4);
      mandos();
      aviso = null;
    }

    function mover(ids, destino) {
      if (!activo()) return false;
      const meta = destino === null || destino === 'mano' ? destino : monton.find(({ clave }) => clave === destino);
      if (meta === undefined || (meta && meta !== 'mano' && !movible(meta))) {
        quejarse(texto('numeros.n.bloqueada', { n: vista.opening }), nodosGrupo.get(destino));
        return false;
      }
      if (meta === 'mano' && ids.some((id) => base.has(id))) {
        quejarse(texto('numeros.error.tile_missing'));
        return false;
      }
      pasosHechos.push({ monton: monton.map((grupo) => ({ ...grupo })), mano: [...mano] });
      const fuera = new Set(ids);
      const cambio = () => {
        monton = monton.flatMap((grupo) => {
          const quedan = grupo.fichas.filter((id) => !fuera.has(id));
          if (grupo === meta) {
            const partes = Fichas.pieces([...grupo.fichas, ...ids]);
            const juntas = partes.every(Fichas.arrange) ? partes : [Fichas.tidy([...grupo.fichas, ...ids])];
            return juntas.map((fichas, i) => (i ? nuevoGrupo(fichas) : { clave: grupo.clave, fichas }));
          }
          if (quedan.length === grupo.fichas.length) return [grupo];
          if (!quedan.length) return [];
          return Fichas.pieces(quedan).map((fichas, i) => (i ? nuevoGrupo(fichas) : { clave: grupo.clave, fichas }));
        });
        mano = mano.filter((id) => !fuera.has(id));
        if (meta === 'mano') mano = [...mano, ...ids].sort(orden[criterio]);
        if (meta === null) {
          const partes = Fichas.pieces(ids);
          monton.push(...(partes.every(Fichas.arrange) ? partes : [Fichas.tidy(ids)]).map(nuevoGrupo));
        }
        for (const id of ids) nuevas.delete(id);
        elegidas = new Set();
        origen = null;
      };
      void mudar(cambio);
      if (meta !== 'mano') asomar(ids[0]);
      api.sonar('ficha');
      api.vibrar(8);
      const tocado = grupoDe(ids[0]);
      if (tocado && Fichas.arrange(tocado.fichas)) fx.particulas('polvo', nodoDe(ids[0]), { cuantas: 8 });
      api.anunciar(examen().dicho);
      return true;
    }

    function volver(cuantos_) {
      if (!activo() || !pasosHechos.length) return;
      const antes = pasosHechos.at(-cuantos_);
      void mudar(() => {
        pasosHechos.splice(-cuantos_);
        monton = antes.monton;
        mano = antes.mano.sort(orden[criterio]);
        elegidas = new Set();
        origen = null;
      });
      api.sonar('carta');
      api.anunciar(examen().dicho);
    }

    function reordenar() {
      criterio = criterio === 'color' ? 'numero' : 'color';
      api.sonar('barajar');
      if (ocupado) return;
      void mudar(() => mano.sort(orden[criterio]));
    }

    function elegir(id, de) {
      if (origen !== de) elegidas = new Set();
      origen = de;
      if (elegidas.has(id)) elegidas.delete(id);
      else elegidas.add(id);
      if (!elegidas.size) origen = null;
      else api.sonar('coger');
      colocar();
      mandos();
      pasos.repasar();
    }

    function tocarFicha(id) {
      if (!activo()) return;
      if (mano.includes(id)) {
        elegir(id, 'mano');
        return;
      }
      const grupo = grupoDe(id);
      if (elegidas.size && origen !== grupo.clave) mover([...elegidas], grupo.clave);
      else if (movible(grupo)) elegir(id, grupo.clave);
      else quejarse(texto('numeros.n.bloqueada', { n: vista.opening }), nodosGrupo.get(grupo.clave));
    }

    function cercana(evento) {
      const zona = evento.target.closest('.nu-grupo');
      if (!zona || evento.detail === 0) return null;
      return [...zona.children].map((nodo) => {
        const { left, width } = nodo.getBoundingClientRect();
        return { nodo, lejos: Math.abs(evento.clientX - left - width / 2) };
      }).sort((una, otra) => una.lejos - otra.lejos)[0]?.nodo;
    }

    caja.addEventListener('click', (evento) => {
      const ficha = evento.target.closest('.nu-ficha') ?? cercana(evento);
      if (ficha && caja.contains(ficha) && ficha.dataset.ficha) tocarFicha(Number(ficha.dataset.ficha));
      else if (evento.target.closest('.nu-hueco') && elegidas.size) mover([...elegidas], null);
      else if (evento.target.closest('.nu-atril') && elegidas.size && origen !== 'mano') mover([...elegidas], 'mano');
    });

    const llevadas = (id) => (elegidas.has(id) ? [...elegidas] : [id]);
    const quitarArrastre = api.arrastrar(caja, {
      selector: 'button.nu-ficha',
      elevar: 34,
      puede(nodo) {
        const id = Number(nodo.dataset.ficha);
        return activo() && (mano.includes(id) || movible(grupoDe(id)));
      },
      destinos(nodo) {
        const id = Number(nodo.dataset.ficha);
        const suyo = grupoDe(id);
        const posibles = monton.filter((grupo) => grupo !== suyo && movible(grupo)).map(({ clave }) => nodosGrupo.get(clave));
        return [...posibles, hueco, ...(suyo && llevadas(id).every((una) => !base.has(una)) ? [atril] : [])];
      },
      alEmpezar(nodo) {
        const id = Number(nodo.dataset.ficha);
        if (elegidas.has(id)) return;
        elegidas = new Set([id]);
        origen = mano.includes(id) ? 'mano' : grupoDe(id).clave;
        api.sonar('coger');
        colocar();
        mandos();
      },
      alSoltar(nodo, destino) {
        const ids = llevadas(Number(nodo.dataset.ficha));
        return mover(ids, destino === hueco ? null : destino === atril ? 'mano' : destino.dataset.grupo);
      },
    });
    const pasos = api.flechas(caja, 'button.nu-ficha,.nu-hueco');

    async function enviar(accion) {
      if (enviando) return;
      enviando = true;
      mandar([]);
      await api.actuar(accion);
      enviando = false;
      if (!ocupado) repintar();
    }

    function confirmar() {
      if (examen().vale) void enviar({ type: 'play', groups: monton.map(({ fichas }) => fichas) });
    }

    function marcadores() {
      vista.players.forEach(({ count, score, opened, active }, i) => {
        if (!active) {
          api.marcas(i, {});
          return;
        }
        const cerrado = vista.opening && !opened ? el('span', { role: 'img', style: { padding: 0, background: 'none' }, 'aria-label': texto('numeros.a.cerrado') }, api.icono('candado', { tam: 13 })) : null;
        const puntos = vista.rounds > 1 ? el('b', { title: texto('numeros.a.puntos', { n: score }) }, texto('numeros.puntos', { n: score })) : null;
        api.marcas(i, { nodo: el('span', { class: 'nu-marca' }, el('i', { 'aria-hidden': 'true' }), el('span', { style: { padding: 0, background: 'none' }, 'aria-label': texto('numeros.a.quedan', { n: count }) }, String(count)), cerrado, puntos) });
      });
      pozo.replaceChildren(el('i', { 'aria-hidden': 'true' }), String(vista.stock));
      pozo.setAttribute('aria-label', texto('numeros.a.pozo', { n: vista.stock }));
    }

    const conSigno = (n) => (n > 0 ? `+${n}` : String(n).replace('-', '\u2212'));

    function pintarRecuento(animado) {
      recuento?.remove();
      recuento = null;
      const { summary } = vista;
      if (vista.phase !== 'summary' || !summary) return;
      const { winners, gains, hands, score } = summary;
      const titulo = winners.length === 1 && winners[0] === api.yo ? texto('numeros.r.ganas') : texto(winners.length > 1 ? 'numeros.r.ganan' : 'numeros.r.gana', { nombres: winners.map(api.nombre).join(` ${texto('numeros.y')} `) });
      const puestos = vista.players.map((_jugador, i) => i).filter((i) => vista.players[i].active).sort((uno, otro) => gains[otro] - gains[uno]);
      const filas = puestos.map((i) => el(
        'div',
        { class: 'nu-fila', 'data-gana': winners.includes(i) },
        el('strong', {}, api.nombre(i)),
        el('b', {}, conSigno(gains[i])),
        el('div', { class: 'nu-restos' }, hands[i].length ? [...hands[i]].sort(orden.color).map((id) => suelta(id)) : texto('numeros.r.sinfichas')),
        vista.rounds > 1 ? el('small', {}, texto('numeros.r.total', { n: conSigno(score[i]).replace('+', '') })) : null,
      ));
      recuento = el('section', { class: 'nu-recuento', tabindex: '0', 'aria-label': texto('numeros.a.recuento') }, el('h3', {}, titulo), el('p', {}, texto(vista.rounds > 1 ? 'numeros.r.detalle' : 'numeros.r.detalle.una', { n: summary.round, total: vista.rounds })), filas);
      caja.append(recuento);
      if (!animado) return;
      void fx.animar(recuento, [{ opacity: 0, translate: '0px 60px', scale: 0.92 }, { opacity: 1, translate: '0px 0px', scale: 1 }], { muelle: 'vivo' });
      filas.forEach((fila, i) => void fx.animar(fila, [{ opacity: 0, translate: '-24px 0px' }, { opacity: 1, translate: '0px 0px' }], { muelle: 'vivo', retraso: 160 + i * 110 }));
    }

    const quien = (i, clave, datos = {}) => texto(i === api.yo ? `${clave}.tu` : clave, { nombre: api.nombre(i), ...datos });
    const bajo = (i, n) => cuantos(i === api.yo ? 'numeros.n.bajo.tu' : 'numeros.n.bajo', n, { nombre: api.nombre(i) });

    async function repartir() {
      api.sonar('barajar');
      const marco = mesa.getBoundingClientRect();
      const centro = { x: marco.left + marco.width / 2, y: marco.top + marco.height / 2, ancho: 24, alto: 30, giro: 0 };
      const vuelos = [...atril.children].map((nodo, i) => fx.llevar(nodo, centro, { arco: 0.15, vueltas: 1, retraso: i * 38 }));
      vista.players.forEach(({ active }, i) => {
        if (i === api.yo || !active) return;
        for (let k = 0; k < 4; k += 1) vuelos.push(fx.volar(el('div', { class: 'nu-dorso', data: { ancho: 20 }, style: { width: '20px', height: '25px' } }), { ...centro, x: centro.x + (k - 1.5) * 9 }, api.avatar(i), { apagar: true, retraso: k * 80 + i * 40 }));
      });
      await Promise.all(vuelos);
    }

    async function bajar({ seat, tiles, opening }) {
      const cara = api.avatar(seat);
      const recientes = new Set(tiles.map((id) => `f${id}`));
      const viaje = fx.flip([caja], () => {
        cargar();
        colocar();
        asomar(tiles[0]);
      }, { muelle: 'suave', arco: 0.06, escalonado: 14, entra: () => cara, alLlegar: (_nodo, clave) => recientes.has(clave) && api.sonar('ficha') });
      decir(bajo(seat, tiles.length), null, true);
      await viaje;
      if (seat === api.yo) {
        api.sonar('listo');
        await Promise.all(tiles.map((id, i) => fx.animar(nodoDe(id), [{ translate: '0px 0px', scale: 1 }, { translate: '0px -9px', scale: 1.14 }, { translate: '0px 0px', scale: 1 }], { ms: 300, retraso: i * 40, curva: 'ease-in-out', sumar: false })));
      }
      for (const id of tiles) fx.particulas('chispas', nodoDe(id), { cuantas: 5, fuerza: 0.6 });
      if (opening !== null) api.globo(seat, texto('numeros.g.abre'), 1500);
      await fx.pausa(seat === api.yo ? 120 : 420);
    }

    async function animarEvento(evento) {
      const { type, seat } = evento;
      if (type === 'play') await bajar(evento);
      else if (type === 'deal') {
        recuento?.remove();
        recuento = null;
        nuevas = new Set();
        cargar();
        colocar();
        await repartir();
        decir(texto('numeros.n.empieza', { nombre: api.nombre(seat) }), null, true);
      } else if (type === 'draw' && seat !== api.yo) {
        api.sonar('carta');
        await fx.volar(el('div', { class: 'nu-dorso', data: { ancho: 22 }, style: { width: '22px', height: '27px' } }), pozo, api.avatar(seat), { apagar: true });
        decir(quien(seat, 'numeros.n.robo'), null, true);
      } else if (type === 'drawn') {
        api.sonar('carta');
        nuevas = new Set([evento.tile]);
        await fx.flip([caja], () => {
          cargar();
          colocar();
        }, { entra: () => pozo, arco: 0.3 });
        api.anunciar(texto('numeros.n.robaste', { ficha: nombre(evento.tile) }));
      } else if (type === 'pass') {
        api.globo(seat, texto('numeros.g.paso'), 1400);
        decir(quien(seat, 'numeros.n.paso'), null, true);
        await fx.pausa(350);
      } else if (type === 'round') {
        const gana = evento.reason === 'empty';
        api.sonar(gana ? 'listo' : 'explosion');
        if (gana) fx.particulas('confeti', mesa, { cuantas: 60 });
        await api.cinta(texto(gana ? 'numeros.g.ultima' : 'numeros.g.fin'), { ms: 800 });
        pintarRecuento(true);
        api.sonar('moneda');
        await fx.pausa(vista.over ? 2300 : 700);
      }
    }

    function contar() {
      const { last } = vista;
      if (!last) return decir(texto('numeros.n.empieza', { nombre: api.nombre(vista.starter) }));
      if (last.type === 'play') return decir(bajo(last.seat, last.count));
      return decir(quien(last.seat, last.type === 'draw' ? 'numeros.n.robo' : 'numeros.n.paso'));
    }

    async function pintar(foto, eventos, { entrada } = {}) {
      if (!foto.view) return;
      const primera = !vista;
      const seguia = Boolean(vista?.turn.includes(api.yo)) && api.meToca && !ocupado;
      vista = foto.view;
      marcadores();
      if (seguia && !entrada && firma === firmaDe(vista)) {
        repintar();
        return;
      }
      ocupado = true;
      mandar([]);
      if (primera) {
        cargar();
        colocar();
      }
      if (entrada && !eventos.some(({ type }) => type === 'deal')) await repartir();
      try {
        for (const evento of eventos) await animarEvento(evento);
      } catch (error) {
        console.error(error);
      }
      if (vista !== foto.view) return;
      if (eventos.some(({ type, seat }) => type === 'play' && seat === api.yo)) nuevas = new Set();
      ocupado = false;
      cargar();
      contar();
      repintar();
      if (vista.phase === 'summary' ? !recuento : recuento) pintarRecuento(false);
    }

    const mirar = new ResizeObserver(() => {
      if (!vista || ocupado) return;
      colocar();
    });
    mirar.observe(raiz);
    mirar.observe(mesa);

    return {
      pintar,
      redimensionar: () => mandar(ordenes),
      destruir() {
        mirar.disconnect();
        quitarArrastre();
        pasos.quitar();
      },
    };
  }

  Mesa.registrar('numeros', {
    color: '#a4552f',
    portada,
    opciones: [
      { id: 'opening', tipo: 'eleccion', etiqueta: T['numeros.o.apertura'], ayuda: T['numeros.o.apertura.ayuda'], valores: [{ valor: 0, etiqueta: T['numeros.o.libre'] }, { valor: 30, etiqueta: '30' }, { valor: 50, etiqueta: '50' }], inicial: 30 },
      { id: 'rounds', tipo: 'eleccion', etiqueta: T['numeros.o.manos'], ayuda: T['numeros.o.manos.ayuda'], valores: [1, 3, 5].map((valor) => ({ valor, etiqueta: String(valor) })), inicial: 1 },
    ],
    motivos: { ...Object.fromEntries(['empty', 'block', 'points'].map((motivo) => [motivo, T[`numeros.fin.${motivo}`]])), abandon: T['m.motivo.abandono'] },
    errores: Object.fromEntries(['tile_missing', 'not_your_tile', 'nothing_played', 'bad_group', 'opening_own', 'opening_low', 'empty_stock', 'must_draw', 'wrong_phase'].map((codigo) => [codigo, T[`numeros.error.${codigo}`]])),
    estado(foto, api) {
      const { view } = foto;
      if (!view || view.over) return '';
      if (view.phase === 'summary') return api.texto(view.legal ? 'numeros.e.recuento' : 'numeros.e.esperando');
      if (!view.legal) return '';
      return api.texto(view.legal.draw ? 'numeros.e.juega' : 'numeros.e.pasa');
    },
    montar,
  });
}
