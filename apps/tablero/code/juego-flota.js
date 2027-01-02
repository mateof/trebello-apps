{
  const TINTA = '#1d1a2b';
  const N = 10;
  const FLOTAS = { clasica: [5, 4, 3, 3, 2], espanola: [4, 3, 3, 2, 2, 2, 1, 1, 1, 1] };
  const guardadas = new Map();
  const rotulo = (casilla) => `${String.fromCharCode(65 + (casilla % N))}${Math.floor(casilla / N) + 1}`;
  const nombreDe = (largo, puesto, flota) => T[`flota.barco.${largo === 3 && flota[puesto - 1] === 3 ? '3b' : largo}`];
  const azar = (tope) => Math.floor(Math.random() * tope);

  Nucleo.estilo('fl-estilo', `
.fl{position:absolute;inset:0;display:grid;grid-template:auto minmax(0,1fr)/minmax(0,1fr);justify-items:center;align-items:center;gap:11px;padding:14px 4px 6px}
.fl-marco{position:relative;width:calc(var(--c)*10 + 15px);height:calc(var(--c)*10 + 15px);touch-action:none}
.fl-marco::before{content:"";position:absolute;inset:-4px;border-radius:13px;background:linear-gradient(150deg,#4a6076,#22303f);box-shadow:0 0 0 2px #1d1a2b,0 0 0 4.5px #c9a35a,0 0 0 6.5px #1d1a2b,0 16px 20px rgb(0 0 0/.45)}
.fl-letra{position:absolute;display:grid;place-items:center;font:750 10.5px/1 var(--t-font);color:#e6d9b8}
.fl-ventana{position:absolute;left:15px;top:15px;width:calc(var(--c)*10);height:calc(var(--c)*10);overflow:clip;border-radius:6px;box-shadow:0 0 0 1.5px #1d1a2b}
.fl-mar{position:absolute;inset:0;background:radial-gradient(circle at 30% 20%,var(--m1),var(--m2) 75%);transition:translate .3s cubic-bezier(.3,.9,.4,1)}
.fl-mar[data-mio]{--m1:#3cb7cf;--m2:#1681a8;translate:-104% 0}
.fl-mar[data-suyo]{--m1:#2a6fa8;--m2:#123a69;translate:104% 0}
.fl-mar[data-visto]{translate:0 0}
.fl-mar>svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.fl-llamas,.fl-fuego i{position:absolute;inset:0;pointer-events:none}
.fl-fuego{position:absolute;width:10%;height:10%}
.fl-fuego svg{display:block;width:100%;height:100%;overflow:visible}
.fl-casillas{position:absolute;inset:0;display:grid;grid-template:repeat(10,1fr)/repeat(10,1fr)}
.fl-casilla.fl-casilla{min-height:0;min-width:0;padding:0;border:0;border-radius:4px;background:none;position:relative;cursor:default}
.fl-casilla.fl-casilla:hover{background:none}
.fl-mar[data-tiro] .fl-casilla[data-libre]{cursor:crosshair}
.fl-mar[data-tiro] .fl-casilla[data-libre]:hover,.fl-casilla.fl-casilla.fx-encima{background:rgb(255 214 104/.4)}
.fl-casilla.fl-casilla:focus-visible{outline:3px solid #ffd668;outline-offset:-2px;z-index:3}
.fl-mira{position:absolute;width:calc(var(--c)*1.5);height:calc(var(--c)*1.5);translate:-50% -50%;pointer-events:none;z-index:5}
.fl-mira svg{display:block;width:100%;height:100%;overflow:visible}
.fl .fl-barco{position:absolute;padding:0;border:0;background:none;min-height:0;min-width:0;left:calc(var(--col)*var(--c));top:calc(var(--fila)*var(--c));width:calc(var(--an)*var(--c));height:calc(var(--al)*var(--c));cursor:grab;touch-action:none;transition:left .13s,top .13s;border-radius:9px;z-index:2}
.fl .fl-barco:hover{background:none}
.fl-barco::after{content:"";position:absolute;inset:-6px}
.fl-barco span{position:absolute;inset:0}
.fl-barco svg{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 3px 2px rgb(0 20 40/.5))}
.fl-barco.fl-cogido{z-index:9;transition:none}
.fl-barco.fl-cogido svg{scale:1.07;filter:drop-shadow(0 10px 7px rgb(0 20 40/.5))}
.fl-barco[data-mal]{background:repeating-linear-gradient(45deg,rgb(210 30 30/.75) 0 5px,rgb(255 230 220/.7) 5px 9px);box-shadow:0 0 0 2px #d2251e}
.fl .fl-barco:focus-visible{outline:3px solid #ffd668;outline-offset:1px}
.fl-pie{align-self:start;width:calc(var(--c)*10 + 15px);display:grid;grid-template-columns:auto minmax(0,1fr);gap:9px;align-items:center}
.fl-pie[data-solo]{grid-template-columns:minmax(0,1fr)}
.fl .fl-otro{position:relative;width:var(--mini);height:var(--mini);min-height:0;padding:0;border:0;border-radius:9px;background:#22303f;box-shadow:0 0 0 2px #1d1a2b,0 0 0 4px #c9a35a,0 0 0 5.5px #1d1a2b;overflow:clip}
.fl-otro svg{position:absolute;inset:0;width:100%;height:100%}
.fl-otro span{overflow:clip;text-overflow:ellipsis;white-space:nowrap;position:absolute;inset:auto 0 0;padding:2px 0 3px;background:rgb(16 20 34/.82);color:#fff6e3;font:750 10.5px/1.1 var(--t-font);text-align:center}
.fl-panel{min-width:0;padding:.42rem .65rem .45rem;border-radius:12px;background:rgb(16 26 42/.82);color:#fff6e3;display:grid;gap:5px}
.fl-panel p{margin:0;font-weight:700;font-size:.82rem;line-height:1.2;text-wrap:balance}
.fl-siluetas{display:flex;flex-wrap:wrap;gap:4px 7px;margin:0;padding:0;list-style:none}
.fl-siluetas li{display:block;height:var(--s,13px);width:calc(var(--s,13px)*var(--n));position:relative;margin:0}
.fl-siluetas svg{display:block;width:100%;height:100%;overflow:visible}
.fl-siluetas[data-muchos]{--s:11px;gap:3px 5px}
.fl-bala{position:absolute;width:calc(var(--c)*.42);height:calc(var(--c)*.42);translate:-50% -50%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#8a8fa0,#1d1a2b 65%);box-shadow:0 0 0 1.5px #1d1a2b,0 0 9px 3px rgb(255 190 80/.8);z-index:8;pointer-events:none}
.fl-insignia{position:absolute;left:-11px;bottom:6px;width:22px;height:22px;z-index:3}
.fl-mando{display:none;gap:8px;flex-wrap:wrap}
@container (max-height:500px){.fl{--mini:66px}}
@container (min-height:501px){.fl{--mini:104px;gap:18px;align-content:center;grid-template-rows:auto auto}.fl-panel p{font-size:.95rem}.fl-siluetas{--s:17px;gap:7px 10px}.fl-siluetas[data-muchos]{--s:15px}.fl-otro span{font-size:12px}}
@container (min-aspect-ratio:1/1){.fl{grid-template:minmax(0,1fr)/auto minmax(110px,230px);justify-content:center;gap:15px;padding:8px 8px}.fl-pie{width:100%;grid-template-columns:minmax(0,1fr);justify-items:start;align-self:center}.fl-panel{width:100%}.fl-mando{display:flex}.fl-mando:empty{display:none}}
@container (min-width:760px){.fl{grid-template-columns:auto 270px;gap:34px}.fl .fl-otro{--mini:190px}.fl-panel p{font-size:1.05rem}.fl-siluetas{--s:20px}}
@media (prefers-reduced-motion:no-preference){
@keyframes fl-olea{from{transform:translate(-1.75%,-.25%)}to{transform:translate(1.75%,.5%)}}
@keyframes fl-brilla{0%,100%{opacity:.25}50%{opacity:.75}}
@keyframes fl-arde{0%,100%{transform:scale(1,1)}50%{transform:scale(.86,1.13)}}
@keyframes fl-gira{to{transform:rotate(90deg)}}
@keyframes fl-mece{0%,100%{transform:rotate(-1deg)}50%{transform:rotate(1deg)}}
.fl-mar[data-visto] .fl-ola{animation:fl-olea 2.7s ease-in-out infinite alternate}
.fl-mar[data-visto] .fl-ola+.fl-ola{animation-duration:3.9s;animation-direction:alternate-reverse}
.fl-mar[data-visto] .fl-fuego i:first-child{animation:fl-arde .5s ease-in-out infinite;transform-origin:50% 75.25%}
.fl-barco:not(.fl-cogido) span{animation:fl-mece 3s ease-in-out infinite}
.fl-mira{animation:fl-gira 2.4s linear infinite}
}
`);

  const caneo = (x, y, r = 5) => `<path d="M${x} ${y}h${r * 2.6}" stroke="${TINTA}" stroke-width="5" stroke-linecap="round"/><path d="M${x} ${y}h${r * 2.4}" stroke="#9fb0c0" stroke-width="2" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${r}" fill="#6f8397" stroke="${TINTA}" stroke-width="2"/>`;
  const CUBIERTAS = {
    1: '<circle cx="19" cy="20" r="6.5" fill="#fff6e3" stroke="#1d1a2b" stroke-width="2"/><path d="M15.500 20h7M19 16.500v7" stroke="#d2413a" stroke-width="2.600"/>',
    2: `<rect x="24" y="12.500" width="21" height="15" rx="4" fill="#fff6e3" stroke="${TINTA}" stroke-width="2"/><path d="M40 14.500v11" stroke="#4aa3c7" stroke-width="4"/><path d="M12 14v12" stroke="#d2413a" stroke-width="4"/>${caneo(53, 20, 4)}`,
    3: `<rect x="42" y="11" width="28" height="18" rx="4" fill="#fff6e3" stroke="${TINTA}" stroke-width="2"/><circle cx="51" cy="20" r="5" fill="#d2413a" stroke="${TINTA}" stroke-width="2"/><path d="M64 14v12" stroke="#4aa3c7" stroke-width="4"/>${caneo(83, 20, 5)}<circle cx="24" cy="20" r="8" fill="none" stroke="#fff6e3" stroke-width="2.400"/><path d="M21 16v8M27 16v8M21 20h6" stroke="#fff6e3" stroke-width="2"/>`,
    4: `<rect x="60" y="9.500" width="36" height="21" rx="4" fill="#fff6e3" stroke="${TINTA}" stroke-width="2"/><circle cx="70" cy="20" r="5" fill="#d2413a" stroke="${TINTA}" stroke-width="2"/><circle cx="82" cy="20" r="5" fill="#d2413a" stroke="${TINTA}" stroke-width="2"/><path d="M92 13v14" stroke="#4aa3c7" stroke-width="3.500"/>${caneo(106, 20, 6)}${caneo(126, 20, 5)}${caneo(24, 20, 6)}`,
    5: `<path d="M14 12H176L188 20L176 28H14Z" fill="#53616f"/><path d="M20 20H172" stroke="#fff6e3" stroke-width="2.400" stroke-dasharray="11 7"/><rect x="92" y="4.500" width="34" height="9.500" rx="3" fill="#fff6e3" stroke="${TINTA}" stroke-width="2"/><circle cx="101" cy="9" r="2.600" fill="#d2413a"/>${[38, 66, 142].map((x) => `<path d="M${x + 9} 24.500l-7-1.500-4-5h-3l2 5-5 .5-2-2h-2l1 3-1 3h2l2-2 5 .5-2 5h3l4-5 7-1.500Z" fill="#ffd668" stroke="${TINTA}" stroke-width="1.200"/>`).join('')}`,
  };

  function barco(n, { hundido = false } = {}) {
    const fin = n * 40 - 3;
    const casco = n === 5 ? `M7 7Q3 20 7 33H${fin - 16}Q${fin - 4} 28 ${fin} 20Q${fin - 4} 12 ${fin - 16} 7Z` : `M8 9Q2 20 8 31H${fin - 20}Q${fin - 7} 29 ${fin} 20Q${fin - 7} 11 ${fin - 20} 9Z`;
    const liso = n === 1 ? 'M5 11Q3 20 5 29H20Q31 28 36 20Q31 12 20 11Z' : casco;
    return `<g ${hundido ? 'opacity=".72"' : ''}><path d="${liso}" fill="${hundido ? '#3a3440' : '#8ea2b4'}" stroke="${TINTA}" stroke-width="3" stroke-linejoin="round"/><path d="${liso}" transform="translate(${n * 1.6} 1.600) scale(.92)" fill="${hundido ? '#4c444f' : '#b9c8d4'}"/>${hundido ? `<g opacity=".4">${CUBIERTAS[n]}</g>` : CUBIERTAS[n]}</g>`;
  }

  const puesto = ({ cell, dir }) => (dir === 'h' ? `translate(${(cell % N) * 40} ${Math.floor(cell / N) * 40})` : `translate(${(cell % N) * 40 + 40} ${Math.floor(cell / N) * 40}) rotate(90)`);
  const deCasillas = ({ size, cells }) => ({ size, cells, cell: cells[0], dir: cells.length > 1 && cells[1] - cells[0] === 1 ? 'h' : 'v' });
  const ENTERO = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible';
  const olas = () => {
    const una = (salto) => Array.from({ length: 26 }, (_nada, i) => `M${(i * 97 + salto) % 400} ${(i * 61 + salto * 2) % 400}q5-5 10 0t10 0`).join('');
    return `<div style="${ENTERO};pointer-events:none" aria-hidden="true">${[`<path d="${una(11)}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".28"/>`, `<path d="${una(53)}" fill="none" stroke="#04223f" stroke-width="2" stroke-linecap="round" opacity=".25"/>`].map((ola) => `<i class="fl-ola" style="${ENTERO}"><svg viewBox="0 0 400 400" style="${ENTERO}">${ola}</svg></i>`).join('')}<svg viewBox="0 0 400 400" style="${ENTERO}"><path d="${Array.from({ length: 9 }, (_nada, i) => `M${(i + 1) * 40} 0V400M0 ${(i + 1) * 40}H400`).join('')}" stroke="#eaf7ff" stroke-width="1.400" opacity=".42"/></svg></div>`;
  };
  const centro = (casilla) => [(casilla % N) * 40 + 20, Math.floor(casilla / N) * 40 + 20];
  const LLAMA = ['<path d="M0 13C-11 13-13 3-7-4C-6 0-4 0-3-2C-5-9 1-14 3-16C3-9 12-5 10 5C9 11 5 13 0 13Z" fill="#ff7a1f" stroke="#1d1a2b" stroke-width="2.400"/>', '<path d="M0 11C-6 11-6 4-2 0C0 3 6 3 5 7C4 10 2 11 0 11Z" fill="#ffe27a"/>'];
  const fuegos = (tiros) => [...tiros].map((marca, casilla) => (marca === 'x' ? `<i class="fl-fuego" style="left:${(casilla % N) * 10}%;top:${Math.floor(casilla / N) * 10}%">${LLAMA.map((trazo) => `<i><svg viewBox="-20 -20 40 40">${trazo}</svg></i>`).join('')}</i>` : '')).join('');
  function marcar(tiros, ultimos, llama = LLAMA.join('')) {
    return [...tiros].map((marca, casilla) => {
      if (marca === '.') return '';
      const [x, y] = centro(casilla);
      const aro = ultimos.has(casilla) ? '<rect x="-18.500" y="-18.500" width="37" height="37" rx="6" fill="none" stroke="#ffd668" stroke-width="3"/>' : '';
      if (marca === 'o') return `<g transform="translate(${x} ${y})">${aro}<circle r="11" fill="#04223f" opacity=".32"/><circle r="10" fill="none" stroke="#dff4ff" stroke-width="2.400" opacity=".75"/><circle r="4.600" fill="#fff"/></g>`;
      if (marca === 'x') return `<g transform="translate(${x} ${y})">${aro}<circle r="15" fill="#5a1410" opacity=".55"/>${llama}</g>`;
      return `<g transform="translate(${x} ${y})">${aro}<path d="M-8-8L8 8M8-8L-8 8" stroke="#1d1a2b" stroke-width="8" stroke-linecap="round"/><path d="M-8-8L8 8M8-8L-8 8" stroke="#ff6a4d" stroke-width="4" stroke-linecap="round"/></g>`;
    }).join('');
  }
  const MIRA = '<svg viewBox="-30 -30 60 60" aria-hidden="true"><g fill="none" stroke="#1d1a2b" stroke-width="7"><circle r="17"/><path d="M0-27V-11M0 27V11M-27 0H-11M27 0H11"/></g><g fill="none" stroke="#ffd668" stroke-width="3.500"><circle r="17"/><path d="M0-27V-11M0 27V11M-27 0H-11M27 0H11"/></g><circle r="3" fill="#ff4d3a"/></svg>';

  function celdas({ size, cell, dir }) {
    if ((dir === 'h' ? cell % N : Math.floor(cell / N)) + size > N) return null;
    return Array.from({ length: size }, (_nada, i) => cell + i * (dir === 'h' ? 1 : N));
  }

  function chocan(flota, tocarse) {
    const malos = new Set();
    flota.forEach((uno, i) => {
      flota.slice(i + 1).forEach((otro, j) => {
        const cerca = uno.cells.some((a) => otro.cells.some((b) => (tocarse ? a === b : Math.abs((a % N) - (b % N)) <= 1 && Math.abs(Math.floor(a / N) - Math.floor(b / N)) <= 1)));
        if (cerca) malos.add(i).add(i + 1 + j);
      });
    });
    return malos;
  }

  function repartir(largos, tocarse) {
    for (;;) {
      const flota = [];
      for (const size of largos) {
        for (let intento = 0; intento < 200; intento += 1) {
          const nuevo = { size, cell: azar(N * N), dir: azar(2) ? 'h' : 'v' };
          nuevo.cells = celdas(nuevo);
          if (!nuevo.cells || chocan([...flota, nuevo], tocarse).size) continue;
          flota.push(nuevo);
          break;
        }
      }
      if (flota.length === largos.length) return flota;
    }
  }

  Duelo.dibujos.flota = { barco, marcar, olas };

  Mesa.registrar('flota', {
    opciones: [
      { id: 'fleet', tipo: 'eleccion', etiqueta: T['flota.o.flota'], valores: Object.keys(FLOTAS).map((valor) => ({ valor, etiqueta: T[`flota.o.flota.${valor}`] })), inicial: 'clasica', ayuda: T['flota.o.flota.ayuda'] },
      { id: 'again', tipo: 'interruptor', etiqueta: T['flota.o.repite'], ayuda: T['flota.o.repite.ayuda'], inicial: true },
      { id: 'salvo', tipo: 'interruptor', etiqueta: T['flota.o.salva'], ayuda: T['flota.o.salva.ayuda'], inicial: false },
      { id: 'touch', tipo: 'interruptor', etiqueta: T['flota.o.tocar'], ayuda: T['flota.o.tocar.ayuda'], inicial: false },
      { id: 'starts', tipo: 'eleccion', etiqueta: T['flota.o.empieza'], valores: ['random', 'seat0', 'seat1'].map((valor) => ({ valor, etiqueta: T[`flota.o.empieza.${valor}`] })), inicial: 'random' },
    ],
    menu: Duelo.menuRendirse,
    motivos: { fleet_sunk: T['flota.fin.hundida'], resign: T['flota.fin.rendicion'], abandon: T['m.motivo.abandono'] },
    errores: Object.fromEntries(['ship_out', 'ship_overlap', 'ship_touch', 'wrong_shots', 'already_shot', 'wrong_phase'].map((codigo) => [codigo, T[`flota.error.${codigo}`]])),
    estado(foto, api) {
      const { view } = foto;
      if (!view || view.over) return '';
      if (view.phase === 'place') return api.texto(view.legal ? 'flota.e.coloca' : 'flota.e.espera');
      if (!view.legal) return '';
      return view.legal.shots > 1 ? api.texto('flota.e.salva', { n: view.legal.shots }) : api.texto('flota.e.dispara');
    },
    montar(raiz, api) {
      const { el, fx, texto } = api;
      const yo = api.yo ?? 0;
      const mares = [0, 1].map((asiento) => {
        const barcos = api.dibujo('<svg viewBox="0 0 400 400" aria-hidden="true"></svg>');
        const marcas = api.dibujo('<svg viewBox="0 0 400 400" aria-hidden="true"></svg>');
        const llamas = el('div', { class: 'fl-llamas', 'aria-hidden': 'true' });
        const casillas = Array.from({ length: N * N }, (_nada, i) => el('button', { type: 'button', class: 'fl-casilla', data: { casilla: i, rotulo: rotulo(i) } }));
        const rejilla = el('div', { class: 'fl-casillas', role: 'group' }, casillas);
        const nodo = el('div', { class: 'fl-mar', data: asiento === yo ? { mio: '' } : { suyo: '' } }, api.dibujo(olas()), barcos, rejilla, marcas, llamas);
        return { asiento, nodo, barcos, marcas, llamas, casillas, rejilla };
      });
      const letras = Array.from({ length: N }, (_nada, i) => [
        el('span', { class: 'fl-letra', 'aria-hidden': 'true', style: { left: `calc(15px + var(--c)*${i})`, top: '0', width: 'var(--c)', height: '15px' } }, String.fromCharCode(65 + i)),
        el('span', { class: 'fl-letra', 'aria-hidden': 'true', style: { top: `calc(15px + var(--c)*${i})`, left: '0', height: 'var(--c)', width: '15px' } }, String(i + 1)),
      ]);
      const ventana = el('div', { class: 'fl-ventana' }, mares.map(({ nodo }) => nodo));
      const marco = el('div', { class: 'fl-marco' }, letras, ventana);
      const otroDibujo = el('div', { style: { display: 'contents' } });
      const otroNombre = el('span', {});
      const otro = el('button', { type: 'button', class: 'fl-otro', onclick: () => alternar() }, otroDibujo, otroNombre);
      const frase = el('p', {});
      const siluetas = el('ul', { class: 'fl-siluetas' });
      const mando = el('div', { class: 'fl-mando' });
      const pie = el('div', { class: 'fl-pie' }, otro, el('div', { class: 'fl-panel' }, frase, siluetas), mando);
      const caja = el('div', { class: 'fl' }, marco, pie);
      raiz.append(caja);

      let vista = null;
      let clave = '';
      let visto = yo;
      let tiros = ['.'.repeat(N * N), '.'.repeat(N * N)];
      let hundidos = [[], []];
      let ultimos = { target: null, casillas: new Set() };
      let flota = null;
      let nodosFlota = [];
      let apuntadas = [];
      let apuntado = 0;
      let ocupado = false;
      let enviando = false;
      let ordenes = [];
      const miras = new Map();

      function mandar(lista) {
        ordenes = lista;
        const bajo = window.innerHeight <= 480 && window.innerWidth >= 560;
        api.acciones(bajo ? [] : lista);
        mando.replaceChildren(...(bajo ? lista.map((orden) => el('button', { type: 'button', class: `mz-boton ${orden.primaria ? 'mz-oro' : ''}`, disabled: Boolean(orden.inactiva), onclick: orden.alPulsar }, orden.etiqueta)) : []));
      }

      function medir() {
        const [w, h] = [raiz.clientWidth, raiz.clientHeight];
        const ancho = w >= h;
        const lado = ancho ? Math.min(h - 26, w - (w >= 760 ? 330 : 145)) : Math.min(w - 12, h - (h > 500 ? 140 : 100));
        for (const nodo of [caja, ...mares.map((mar) => mar.nodo)]) nodo.style.setProperty('--c', `${((lado - 15) / N).toFixed(2)}px`);
      }

      const tira = () => api.meToca && !ocupado && Boolean(vista?.legal?.cells);
      const colocando = () => api.meToca && !ocupado && Boolean(vista?.legal?.place);

      function pintarBarcos(asiento) {
        const { ships } = vista.boards[asiento];
        const hechos = hundidos[asiento].map(deCasillas);
        const caidos = new Set(hechos.map(({ cell }) => cell));
        const vivos = (ships ?? []).map(deCasillas).filter(({ cell }) => !caidos.has(cell));
        return [...vivos.map((uno) => ({ uno, hundido: false })), ...hechos.map((uno) => ({ uno, hundido: true }))].map(({ uno, hundido }) => `<g transform="${puesto(uno)}"><g data-barco="${uno.cell}" style="transform-box:fill-box;transform-origin:center">${barco(uno.size, { hundido })}</g></g>`).join('');
      }

      function pintarMar(asiento) {
        const mar = mares[asiento];
        mar.barcos.innerHTML = vista.phase === 'place' && asiento === yo && flota ? '' : pintarBarcos(asiento);
        mar.marcas.innerHTML = marcar(tiros[asiento], ultimos.target === asiento ? ultimos.casillas : new Set(), '');
        mar.llamas.innerHTML = fuegos(tiros[asiento]);
        mar.casillas.forEach((nodo, i) => {
          const marca = tiros[asiento][i];
          nodo.toggleAttribute('data-libre', marca === '.');
          nodo.setAttribute('aria-label', `${rotulo(i)}, ${texto(`flota.a.${{ '.': 'nada', o: 'agua', x: 'tocado', '#': 'hundido' }[marca]}`)}`);
          nodo.setAttribute('aria-pressed', String(asiento !== yo && apuntadas.includes(i)));
        });
        mar.rejilla.setAttribute('aria-label', texto(asiento === api.yo ? 'flota.mar.tuyo' : 'flota.mar.de', { nombre: api.nombre(asiento) }));
      }

      function pintarPie() {
        const suyo = 1 - visto;
        const place = vista.phase === 'place';
        otro.hidden = place;
        pie.toggleAttribute('data-solo', place);
        if (!place) {
          otroDibujo.replaceChildren(api.dibujo(`<svg viewBox="0 0 400 400" aria-hidden="true"><rect width="400" height="400" fill="${suyo === yo ? '#2499ba' : '#1c5085'}"/>${pintarBarcos(suyo)}<g>${[...tiros[suyo]].map((marca, i) => (marca === '.' ? '' : `<circle cx="${centro(i)[0]}" cy="${centro(i)[1]}" r="${marca === 'o' ? 9 : 16}" fill="${marca === 'o' ? '#fff' : '#ff5a2b'}" ${marca === 'o' ? '' : `stroke="${TINTA}" stroke-width="5"`}/>`)).join('')}</g></svg>`));
          otroNombre.textContent = api.yo === null ? api.nombre(suyo) : texto(suyo === api.yo ? 'flota.mar.tuyo' : 'flota.mar.rival');
          otro.setAttribute('aria-label', texto('flota.b.ver', { mar: texto(suyo === api.yo ? 'flota.mar.tuyo' : 'flota.mar.de', { nombre: api.nombre(suyo) }) }));
        }
        const quedan = new Map();
        for (const { size } of hundidos[visto]) quedan.set(size, (quedan.get(size) ?? 0) + 1);
        const bajas = vista.fleet.map((size) => {
          const n = quedan.get(size) ?? 0;
          if (n) quedan.set(size, n - 1);
          return n > 0;
        });
        siluetas.toggleAttribute('data-muchos', vista.fleet.length > 6);
        siluetas.replaceChildren(...vista.fleet.map((size, i) => el('li', { style: { '--n': size }, 'aria-label': texto(bajas[i] ? 'flota.a.caido' : 'flota.a.vivo', { barco: nombreDe(size, i, vista.fleet) }) }, api.dibujo(`<svg viewBox="0 0 ${size * 40} 40" aria-hidden="true">${barco(size, { hundido: bajas[i] })}${bajas[i] ? `<path d="M4 4L${size * 40 - 4} 36M4 36L${size * 40 - 4} 4" stroke="${TINTA}" stroke-width="10"/><path d="M4 4L${size * 40 - 4} 36M4 36L${size * 40 - 4} 4" stroke="#ff5a3c" stroke-width="5"/>` : ''}</svg>`))));
        siluetas.hidden = place;
      }

      function decir(mensaje) {
        frase.textContent = mensaje;
      }

      function mirarA(asiento) {
        visto = asiento;
        mares.forEach((mar) => {
          mar.nodo.toggleAttribute('data-visto', mar.asiento === asiento);
          mar.nodo.inert = mar.asiento !== asiento;
        });
        pintarPie();
      }

      async function pasarA(asiento) {
        if (visto === asiento) return;
        mirarA(asiento);
        api.sonar('carta');
        await fx.pausa(300);
      }

      function alternar() {
        if (ocupado || vista.phase === 'place') return;
        mirarA(1 - visto);
        api.sonar('carta');
        frasear();
        apuntarBotones();
      }

      function ponerMiras() {
        const mar = mares[1 - yo];
        for (const [casilla, nodo] of miras) if (!apuntadas.includes(casilla)) {
          nodo.remove();
          miras.delete(casilla);
        }
        for (const casilla of apuntadas) {
          if (miras.has(casilla)) continue;
          const [x, y] = centro(casilla);
          const nodo = el('div', { class: 'fl-mira', 'aria-hidden': 'true', style: { left: `${x / 4}%`, top: `${y / 4}%` } }, api.dibujo(MIRA));
          mar.nodo.append(nodo);
          miras.set(casilla, nodo);
          void fx.animar(nodo, [{ scale: 2.2, opacity: 0 }, { scale: 1, opacity: 1 }], { muelle: 'vivo' });
        }
        mar.casillas.forEach((nodo, i) => nodo.setAttribute('aria-pressed', String(apuntadas.includes(i))));
      }

      function apuntarBotones() {
        mares[1 - yo].nodo.toggleAttribute('data-tiro', tira());
        if (!tira()) return mandar([]);
        if (visto === yo) return mandar([{ id: 'apuntar', etiqueta: texto('flota.b.apuntar'), primaria: true, alPulsar: () => alternar() }]);
        const { shots } = vista.legal;
        const lleno = apuntadas.length === shots;
        return mandar([{ id: 'fuego', etiqueta: shots === 1 ? (lleno ? texto('flota.b.disparar', { c: rotulo(apuntadas[0]) }) : texto('flota.b.elige')) : texto('flota.b.salva', { a: apuntadas.length, n: shots }), primaria: true, inactiva: !lleno, alPulsar: () => disparar() }]);
      }

      function frasear() {
        if (vista.phase === 'place') {
          decir(texto(!vista.legal ? 'flota.n.espera' : chocan(flota ?? [], vista.touch).size ? (vista.touch ? 'flota.n.encima' : 'flota.n.pegados') : 'flota.n.coloca', { nombre: api.nombre(1 - yo) }));
          return;
        }
        const { last } = vista;
        if (tira() && visto !== yo) {
          decir(apuntadas.length ? texto('flota.n.apuntas', { c: apuntadas.map(rotulo).join(', ') }) : texto(vista.legal.shots > 1 ? 'flota.n.salva' : 'flota.n.apunta', { n: vista.legal.shots }));
          return;
        }
        if (last && last.target === visto) {
          const { shots } = last;
          const peor = shots.find(({ result }) => result === 'sunk') ?? shots.find(({ result }) => result === 'hit') ?? shots[0];
          decir(texto(`flota.n.${last.seat === api.yo ? 'tu' : 'su'}.${peor.result}`, { nombre: api.nombre(last.seat), c: shots.length > 1 ? shots.map(({ at }) => rotulo(at)).join(', ') : rotulo(peor.at) }));
        } else decir(texto(visto === api.yo ? 'flota.n.mar.tuyo' : 'flota.n.mar.de', { nombre: api.nombre(visto) }));
      }

      function apuntar(casilla) {
        if (!tira() || visto === yo || enviando) return;
        const i = Number(casilla);
        if (tiros[1 - yo][i] !== '.') {
          decir(texto('flota.n.repetida', { c: rotulo(i) }));
          api.sonar('error');
          return;
        }
        const { shots } = vista.legal;
        if (apuntadas.includes(i)) {
          if (shots === 1) {
            if (performance.now() - apuntado > 320) void disparar();
            return;
          }
          apuntadas = apuntadas.filter((otra) => otra !== i);
        } else apuntadas = shots === 1 ? [i] : [...apuntadas, i].slice(-shots);
        apuntado = performance.now();
        api.sonar('tic');
        api.vibrar(8);
        ponerMiras();
        apuntarBotones();
        frasear();
      }

      async function disparar() {
        if (!tira() || enviando || apuntadas.length !== vista.legal.shots) return;
        enviando = true;
        mandar([]);
        const vale = await api.actuar({ type: 'fire', cells: apuntadas });
        enviando = false;
        if (!vale && !ocupado) apuntarBotones();
      }

      function guardar() {
        guardadas.set(clave, flota);
      }

      function pintarFlota() {
        for (const { nodo } of nodosFlota) nodo.remove();
        nodosFlota = [];
        if (!flota || vista.phase !== 'place' || !vista.legal) return;
        nodosFlota = flota.map((uno, i) => {
          const nodo = el('button', { type: 'button', class: 'fl-barco', data: { barco: i } });
          mares[yo].nodo.append(nodo);
          return { nodo, uno };
        });
        vestir();
      }

      function vestir() {
        const malos = chocan(flota, vista.touch);
        nodosFlota.forEach(({ nodo }, i) => {
          const { size, cell, dir } = flota[i];
          const tumbado = dir === 'h';
          for (const [prop, valor] of Object.entries({ '--col': cell % N, '--fila': Math.floor(cell / N), '--an': tumbado ? size : 1, '--al': tumbado ? 1 : size })) nodo.style.setProperty(prop, valor);
          if (nodo.dataset.dir !== dir) {
            nodo.dataset.dir = dir;
            nodo.replaceChildren(el('span', {}, api.dibujo(`<svg viewBox="0 0 ${tumbado ? size * 40 : 40} ${tumbado ? 40 : size * 40}" aria-hidden="true"><g ${tumbado ? '' : 'transform="translate(40 0) rotate(90)"'}>${barco(size)}</g></svg>`)));
          }
          nodo.toggleAttribute('data-mal', malos.has(i));
          nodo.setAttribute('aria-label', texto(malos.has(i) ? 'flota.a.mal' : 'flota.a.barco', { barco: nombreDe(size, i, vista.fleet), c: rotulo(cell), d: texto(tumbado ? 'flota.a.h' : 'flota.a.v') }));
        });
        if (colocando()) mandar([{ id: 'azar', etiqueta: texto('flota.b.azar'), alPulsar: () => alAzar() }, { id: 'listo', etiqueta: texto('flota.b.listo'), primaria: true, inactiva: malos.size > 0, alPulsar: () => confirmarFlota() }]);
        frasear();
      }

      function alAzar() {
        flota = repartir(vista.fleet, vista.touch);
        guardar();
        api.sonar('agua');
        vestir();
        nodosFlota.forEach(({ nodo }, i) => void fx.animar(nodo, [{ scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1 }], { muelle: 'vivo', retraso: i * 45 }));
      }

      async function confirmarFlota() {
        if (!colocando() || enviando || chocan(flota, vista.touch).size) return;
        enviando = true;
        mandar([]);
        const vale = await api.actuar({ type: 'place', ships: flota.map(({ cell, dir }) => ({ cell, dir })) });
        enviando = false;
        if (!vale && !ocupado) vestir();
      }

      const acotar = (size, dir, col, fila) => {
        const c = Math.max(0, Math.min(N - (dir === 'h' ? size : 1), col));
        const f = Math.max(0, Math.min(N - (dir === 'v' ? size : 1), fila));
        return f * N + c;
      };

      function mover(i, cambio) {
        const nuevo = { ...flota[i], ...cambio };
        nuevo.cells = celdas(nuevo);
        flota = flota.map((uno, j) => (j === i ? nuevo : uno));
        guardar();
        vestir();
      }

      function girar(i, agarre = 0) {
        const { size, cell, dir } = flota[i];
        if (size === 1) return;
        const [col, fila] = [cell % N, Math.floor(cell / N)];
        const otra = dir === 'h' ? 'v' : 'h';
        const [c, f] = dir === 'h' ? [col + agarre, fila - agarre] : [col - agarre, fila + agarre];
        mover(i, { dir: otra, cell: acotar(size, otra, c, f) });
        api.sonar('voltear');
        void fx.animar(nodosFlota[i].nodo, [{ rotate: '-50deg' }, { rotate: '0deg' }], { muelle: 'vivo' });
      }

      let gesto = null;
      const alBajar = (evento) => {
        const nodo = evento.target.closest('.fl-barco');
        if (!nodo || gesto || !colocando() || enviando) return;
        const i = Number(nodo.dataset.barco);
        const caja_ = ventana.getBoundingClientRect();
        const c = caja_.width / N;
        const { cell, dir, size } = flota[i];
        const px = (evento.clientX - caja_.left) / c - (cell % N);
        const py = (evento.clientY - caja_.top) / c - Math.floor(cell / N);
        gesto = { id: evento.pointerId, i, nodo, px, py, x: evento.clientX, y: evento.clientY, movido: false, agarre: Math.max(0, Math.min(size - 1, Math.floor(dir === 'h' ? px : py))) };
        nodo.setPointerCapture(evento.pointerId);
      };
      const alMover = (evento) => {
        if (!gesto || evento.pointerId !== gesto.id) return;
        if (!gesto.movido && Math.hypot(evento.clientX - gesto.x, evento.clientY - gesto.y) < 7) return;
        if (!gesto.movido) {
          gesto.movido = true;
          gesto.nodo.classList.add('fl-cogido');
          api.sonar('coger');
        }
        const caja_ = ventana.getBoundingClientRect();
        const c = caja_.width / N;
        const { size, dir, cell } = flota[gesto.i];
        const x = (evento.clientX - caja_.left) / c - gesto.px;
        const y = (evento.clientY - caja_.top) / c - gesto.py;
        const nueva = acotar(size, dir, Math.round(x), Math.round(y));
        if (nueva === cell) return;
        api.vibrar(5);
        mover(gesto.i, { cell: nueva });
      };
      const alSoltar = (evento) => {
        if (!gesto || evento.pointerId !== gesto.id) return;
        const { i, nodo, movido, agarre } = gesto;
        gesto = null;
        nodo.classList.remove('fl-cogido');
        if (movido) {
          api.sonar('agua');
          fx.particulas('agua', nodo, { cuantas: 10, fuerza: 0.5 });
        } else if (evento.type === 'pointerup') girar(i, agarre);
      };
      const alTeclear = (evento) => {
        const nodo = evento.target.closest('.fl-barco');
        if (!nodo || !colocando()) return;
        const i = Number(nodo.dataset.barco);
        const { size, cell, dir } = flota[i];
        const paso = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[evento.key];
        if (paso) mover(i, { cell: acotar(size, dir, (cell % N) + paso[0], Math.floor(cell / N) + paso[1]) });
        else if (evento.key === 'Enter' || evento.key === ' ' || evento.key.toLowerCase() === 'r') girar(i);
        else return;
        evento.preventDefault();
        api.anunciar(nodo.getAttribute('aria-label'));
      };
      ventana.addEventListener('pointerdown', alBajar);
      window.addEventListener('pointermove', alMover);
      window.addEventListener('pointerup', alSoltar);
      window.addEventListener('pointercancel', alSoltar);
      ventana.addEventListener('keydown', alTeclear);

      const rejilla = mares[1 - yo].rejilla;
      const alTocar = (evento) => {
        const nodo = evento.target.closest('.fl-casilla');
        if (nodo) apuntar(nodo.dataset.casilla);
      };
      rejilla.addEventListener('click', alTocar);
      const quitarLupa = api.lupa(rejilla.parentElement, {
        casillas: '.fl-casilla',
        puede: () => tira() && !enviando,
        alElegir: (casilla) => {
          if (!apuntadas.includes(Number(casilla))) apuntar(casilla);
        },
      });
      const pasos = mares.map((mar) => api.flechas(mar.rejilla, '.fl-casilla'));

      async function impacto(evento, rapido) {
        const { target, at, type } = evento;
        const mar = mares[target];
        const casilla = mar.casillas[at];
        if (target !== yo) {
          apuntadas = apuntadas.filter((otra) => otra !== at);
          ponerMiras();
        }
        const [x, y] = centro(at);
        const bala = el('div', { class: 'fl-bala', style: { left: `${x / 4}%`, top: `${y / 4}%` } });
        mar.nodo.append(bala);
        await fx.animar(bala, [{ translate: '-50% -900%', scale: 3.2, opacity: 0.2 }, { translate: '-50% -350%', scale: 2.4, opacity: 1, offset: 0.4 }, { translate: '-50% -50%', scale: 0.7, opacity: 1 }], { ms: rapido ? 170 : 340, curva: 'cubic-bezier(.5,0,.9,.6)' });
        bala.remove();
        tiros[target] = tiros[target].slice(0, at) + (type === 'hit' ? 'x' : 'o') + tiros[target].slice(at + 1);
        pintarMar(target);
        if (type === 'hit') {
          api.sonar('explosion');
          api.vibrar([40, 30, 60]);
          fx.particulas('fuego', casilla, { cuantas: 26 });
          fx.particulas('humo', casilla, { cuantas: 8 });
          void fx.sacudir(marco, 7);
        } else {
          api.sonar('agua');
          fx.particulas('agua', casilla, { cuantas: 24 });
          void fx.onda(casilla, { color: '#dff4ff', tam: 80 });
        }
        await fx.pausa(rapido ? 60 : 260);
      }

      async function hundir({ target, cells, size, seat }) {
        const mar = mares[target];
        api.vibrar([60, 40, 60, 40, 140]);
        cells.forEach((casilla, i) => setTimeout(() => {
          if (!raiz.isConnected) return;
          api.sonar('explosion');
          fx.particulas('fuego', mar.casillas[casilla], { cuantas: 30, fuerza: 1.3 });
          fx.particulas('chispas', mar.casillas[casilla], { cuantas: 12 });
        }, fx.reducido() ? 0 : i * 85));
        await fx.pausa(cells.length * 85);
        hundidos[target] = [...hundidos[target], { size, cells }];
        for (const casilla of cells) tiros[target] = `${tiros[target].slice(0, casilla)}#${tiros[target].slice(casilla + 1)}`;
        pintarMar(target);
        pintarPie();
        const pieza = mar.barcos.querySelector(`[data-barco="${cells[0]}"]`);
        void fx.sacudir(marco, 13);
        for (const casilla of cells) {
          fx.particulas('humo', mar.casillas[casilla], { cuantas: 7 });
          fx.particulas('agua', mar.casillas[casilla], { cuantas: 12 });
        }
        void fx.onda(mar.casillas[cells[Math.floor(cells.length / 2)]], { color: '#ffb14a', tam: 230 });
        if (pieza) void fx.animar(pieza, [{ transform: 'scale(1.5) rotate(-9deg)', filter: 'brightness(3)' }, { transform: 'scale(1.25) rotate(10deg)', filter: 'brightness(1.6)', offset: 0.45 }, { transform: 'none', filter: 'none' }], { ms: 850, curva: 'ease-in-out' });
        const mensaje = texto(seat === api.yo ? 'flota.g.hundes' : target === api.yo ? 'flota.g.hunden' : 'flota.g.hundido', { barco: nombreDe(size, vista.fleet.indexOf(size), vista.fleet) });
        api.anunciar(mensaje);
        await api.cinta(mensaje, { ms: 620 });
      }

      async function animar(eventos) {
        const varios = eventos.filter(({ type }) => type === 'miss' || type === 'hit').length > 1;
        for (const evento of eventos) {
          if (evento.type === 'ready') {
            api.sonar('listo');
            if (evento.seat !== api.yo) api.globo(evento.seat, texto('flota.g.listo'), 1500);
          } else if (evento.type === 'start') {
            await api.cinta(texto(evento.seat === api.yo ? 'flota.g.empiezas' : 'flota.g.empieza', { nombre: api.nombre(evento.seat) }), { ms: 520 });
          } else if (evento.type === 'miss' || evento.type === 'hit') {
            if (ultimos.casillas.size && !varios) ultimos = { target: evento.target, casillas: new Set() };
            await pasarA(evento.target);
            ultimos = { target: evento.target, casillas: varios && ultimos.target === evento.target ? ultimos.casillas.add(evento.at) : new Set([evento.at]) };
            await impacto(evento, varios);
          } else if (evento.type === 'sunk') await hundir(evento);
        }
      }

      function asentar() {
        tiros = vista.boards.map(({ shots }) => shots);
        hundidos = vista.boards.map(({ sunk }) => sunk);
        ultimos = vista.last ? { target: vista.last.target, casillas: new Set(vista.last.shots.map(({ at }) => at)) } : { target: null, casillas: new Set() };
        apuntadas = tira() ? apuntadas.filter((i) => tiros[1 - yo][i] === '.').slice(0, vista.legal.shots) : [];
        ponerMiras();
        [0, 1].forEach(pintarMar);
        pintarPie();
        for (const paso of pasos) paso.repasar();
        if (vista.phase === 'place' && vista.legal) {
          if (nodosFlota.length) vestir();
          else pintarFlota();
          return;
        }
        for (const { nodo } of nodosFlota) nodo.remove();
        nodosFlota = [];
        apuntarBotones();
        frasear();
      }

      async function pintar(foto, eventos) {
        if (!foto.view) return;
        const primera = !vista;
        const cambia = primera || vista.phase !== foto.view.phase || Boolean(vista.legal?.cells) !== Boolean(foto.view.legal?.cells);
        vista = foto.view;
        clave = `${foto.code}:${yo}`;
        ocupado = true;
        mandar([]);
        if (primera) {
          medir();
          tiros = vista.boards.map(({ shots }) => shots);
          hundidos = vista.boards.map(({ sunk }) => sunk);
          if (eventos.length) {
            const quita = new Set(eventos.filter(({ at }) => at !== undefined).map(({ target, at }) => `${target}:${at}`));
            tiros = tiros.map((lista, asiento) => [...lista].map((marca, i) => (quita.has(`${asiento}:${i}`) ? '.' : marca)).join(''));
          }
          visto = vista.phase === 'place' || (!vista.legal && api.yo !== null && !vista.over) ? yo : api.yo === null ? (vista.last?.target ?? 0) : 1 - yo;
          if (vista.phase === 'place' && vista.legal) {
            const previa = guardadas.get(clave);
            flota = previa?.length === vista.fleet.length && previa.every(({ size }, i) => size === vista.fleet[i]) && !chocan(previa, vista.touch).size ? previa : repartir(vista.fleet, vista.touch);
            guardar();
          }
          [0, 1].forEach(pintarMar);
          mirarA(visto);
          frasear();
        }
        if (eventos.some(({ type, seat }) => type === 'ready' && seat === api.yo)) {
          for (const { nodo } of nodosFlota) nodo.remove();
          nodosFlota = [];
          guardadas.delete(clave);
          flota = null;
          pintarMar(yo);
          pintarPie();
        }
        try {
          await animar(eventos);
        } catch (error) {
          console.error(error);
        }
        if (vista.phase === 'fire' && !vista.over && api.yo !== null) {
          const destino = vista.legal?.cells ? 1 - yo : yo;
          if (destino !== visto && eventos.length) {
            frasear();
            await fx.pausa(420);
          }
          if (eventos.length || cambia) await pasarA(destino);
        }
        if (vista !== foto.view) return;
        ocupado = false;
        asentar();
      }

      const mirar = new ResizeObserver(() => medir());
      mirar.observe(raiz);

      return {
        pintar,
        redimensionar: () => mandar(ordenes),
        destruir() {
          mirar.disconnect();
          ventana.removeEventListener('pointerdown', alBajar);
          window.removeEventListener('pointermove', alMover);
          window.removeEventListener('pointerup', alSoltar);
          window.removeEventListener('pointercancel', alSoltar);
          ventana.removeEventListener('keydown', alTeclear);
          rejilla.removeEventListener('click', alTocar);
          quitarLupa();
          for (const paso of pasos) paso.quitar();
        },
      };
    },
  });
}
