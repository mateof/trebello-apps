{
  const TINTA = '#1d1a2b';
  const ANCHO = 108;
  const CENTRO = ANCHO * 1.5;
  const ALTO = (500 - CENTRO) / 7;
  const META = CENTRO - ALTO;
  const COLORES = ['yellow', 'blue', 'red', 'green'];
  const TONOS = { yellow: ['#f6b81f', '#ffe08a', '#a86c06'], blue: ['#2f74d0', '#9cc6f7', '#173f80'], red: ['#de4130', '#ffab9b', '#831d12'], green: ['#2b9a57', '#9fe0b5', '#0f5530'] };
  const SELLOS = {
    yellow: '<circle r="9"/><path d="M0-17V-13M0 13V17M-17 0H-13M13 0H17M-12-12L-9-9M9 9L12 12M-12 12L-9 9M9-9L12-12" fill="none" stroke-width="4.5" stroke-linecap="round"/>',
    blue: '<path d="M0-16L16 0L0 16L-16 0Z"/>',
    red: '<path d="M0-17L4.8-5.5L17-4.6L7.6 3.2L10.6 15L0 8.6L-10.6 15L-7.6 3.2L-17-4.6L-4.8-5.5Z"/>',
    green: '<path d="M0-16L16 13H-16Z"/>',
  };
  const SALIDAS = [5, 22, 39, 56];

  Nucleo.estilo('pc-estilo', `
.pc{position:absolute;inset:0;display:grid;grid-template:minmax(0,1fr) auto/minmax(0,1fr);place-items:center;gap:4px;padding:3px 3px 8px;--pc-lado:min(97.5cqw,100cqh - 82px)}
.pc-tablero{position:relative;width:var(--pc-lado);aspect-ratio:1;touch-action:none;border-radius:5%;filter:drop-shadow(0 12px 12px rgb(0 0 0/.45))}
.pc-tablero>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.pc-ficha{position:absolute;width:6.1%;aspect-ratio:60/70;margin:-3.9% 0 0 -3.05%;pointer-events:none;z-index:2;transition:left .22s,top .22s,width .22s,margin .22s}
.pc-ficha svg,.pc-chip svg,.pc-insignia svg{display:block;width:100%;height:100%;overflow:visible}
.pc-ficha.pc-casa{width:9.4%;margin:-6% 0 0 -4.7%}
.pc-ficha.pc-final{width:4.7%;margin:-3% 0 0 -2.35%}
.pc-ficha.pc-salta{transition:none;z-index:9}
.pc-ficha.pc-puede{z-index:4;pointer-events:auto;cursor:grab}
.pc-ficha.pc-puede::before,.pc-destino::before{content:"";position:absolute;inset:-22%;border-radius:50%;border:2.5px solid #fff;box-shadow:0 0 0 2px #1d1a2b,0 0 12px 4px #ffd668}
.pc-ficha.pc-puede::after{content:"";position:absolute;inset:-80%}
.pc-ficha.fx-elegida{z-index:8}
.pc-ficha.fx-elegida svg{scale:1.45;translate:0 -16%;filter:drop-shadow(0 5px 3px rgb(0 0 0/.5));transition:scale .18s,translate .18s}
.pc-ficha.fx-elegida::before{border-color:#ffd668}
.pc-ficha.pc-apagada{filter:saturate(.75) brightness(.88)}
.pc-barrera{position:absolute;z-index:1;border-radius:99px;background:#1d1a2b;box-shadow:0 0 0 1.5px #ffd668,0 2px 4px 1px rgb(0 0 0/.5);translate:-50% -50%}
.pc-paso{position:absolute;width:2.1%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;background:#1d1a2b;box-shadow:0 0 0 1.5px #ffd668;z-index:5;pointer-events:none}
.pc-huella{opacity:.5;background:var(--c);box-shadow:0 0 0 1px #1d1a2b;z-index:1}
.pc .pc-destino{position:absolute;width:8.4%;min-height:0;aspect-ratio:1;translate:-50% -50%;z-index:10;padding:0;border:0;border-radius:50%;background:rgb(29 26 43/.9);color:#ffd668;display:grid;place-items:center;font:800 clamp(11px,3.7cqw,20px)/1 var(--display)}
.pc-destino::before{inset:-6%}
.pc-destino::after{content:"";position:absolute;inset:-60%}
.pc-destino.fx-encima{scale:1.35}
.pc-destino[data-tipo=come]{background:#b3261a;color:#fff}
.pc-bandeja{width:100%;min-height:67px;display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px;align-items:center;padding:0 4px}
.pc .pc-dados{position:relative;display:flex;gap:15px;align-items:center;justify-content:center;min-width:68px;min-height:60px;padding:4px 13px;border:0;border-radius:18px;background:rgb(20 10 4/.36);box-shadow:inset 0 2px 7px rgb(0 0 0/.5),0 1px 0 rgb(255 255 255/.2)}
.pc .pc-dados:disabled{opacity:1;cursor:default}
.pc .pc-dados:enabled{box-shadow:inset 0 2px 7px rgb(0 0 0/.5),0 0 0 3px #ffd668}
.pc-dados .fx-dado[data-gastado]{opacity:.38}
.pc-lista{display:flex;gap:5px;justify-content:center;min-width:0}
.pc .pc-chip{flex:1 1 0;max-width:78px;min-width:0;height:64px;padding:3px 1px 2px;display:grid;grid-template-rows:24px auto;justify-items:center;align-content:center;gap:4px;border-radius:16px;border:0;background:#fff6e3;color:#1d1a2b;font:750 .74rem/1.12 var(--t-font);box-shadow:0 3px 0 #c9a566,0 8px 12px -5px rgb(0 0 0/.6);text-align:center;position:relative}
.pc .pc-chip>i{width:20px;font-style:normal}
.pc .pc-chip[aria-pressed=true]{background:#ffd668;box-shadow:0 3px 0 #a86c10,0 0 0 3px #1d1a2b,0 0 0 5px #ffd668}
.pc-chip small{display:block;font:800 .68rem/1.1 var(--t-font);color:#831d12}
.pc-chip small[data-tipo=seguro],.pc-chip small[data-tipo=meta],.pc-chip small[data-tipo=sale]{color:#0f5530}
.pc-cuento{margin:0;padding:.55rem .8rem;border-radius:16px;background:rgb(20 10 4/.62);color:#fff8e8;font-weight:650;font-size:.9rem;line-height:1.28;text-wrap:balance}
.pc-insignia{position:absolute;left:-13px;bottom:6px;width:20px;z-index:3;filter:drop-shadow(0 0 1.5px #fff6e3) drop-shadow(0 0 1px #fff6e3)}
.pc-mando{display:flex;gap:8px;justify-content:center;min-height:46px}
.pc .pc-mando .mz-boton{padding:.4rem .7rem;white-space:nowrap;font-size:.9rem}
.pc-mando:empty{display:none}
@container (min-aspect-ratio:1/1){
.pc{grid-template:minmax(0,1fr)/auto minmax(130px,340px);justify-content:center;column-gap:10px;--pc-lado:min(98cqh,100cqw - 146px);padding:2px 6px}
.pc-bandeja{grid-template:auto auto auto/minmax(0,1fr);justify-items:center;align-content:center;gap:10px;height:100%;max-width:300px}
.pc-lista{flex-wrap:wrap;width:100%}
.pc .pc-chip{flex:0 1 calc(50% - 5px);height:62px;font-size:.68rem}
.pc .pc-chip>i{width:19px}
.pc-chip{grid-template-rows:22px auto!important;gap:2px!important}
.pc-cuento{font-size:.8rem;padding:.5rem .6rem;text-align:center}
}
@container (min-width:760px){.pc-bandeja{gap:22px}.pc .pc-chip{height:86px;font-size:.86rem}.pc-cuento{font-size:1.05rem}}
@media (prefers-reduced-motion:no-preference){
@keyframes pc-late{50%{scale:1.16;opacity:.75}}
.pc-ficha.pc-puede:not(.fx-elegida)::before,.pc-destino::before{animation:pc-late 1.1s ease-in-out infinite}
.pc .pc-dados:enabled .fx-dado{animation:pc-mece 1.4s ease-in-out infinite}
@keyframes pc-mece{50%{transform:translateY(-5px) rotate(6deg)}}
}
`);

  const ficha = (color) => {
    const [tono, luz, honda] = TONOS[color];
    return `<svg viewBox="0 0 60 70" aria-hidden="true"><ellipse cx="31" cy="60" rx="28" ry="9" fill="rgb(0 0 0/.35)"/><path d="M2 30V41A28 27 0 0 0 58 41V30Z" fill="${honda}" stroke="${TINTA}" stroke-width="3.4"/><circle cx="30" cy="30" r="28" fill="${tono}" stroke="${TINTA}" stroke-width="3.4"/><circle cx="30" cy="30" r="21.5" fill="none" stroke="${luz}" stroke-width="3"/><g transform="translate(30 30) scale(.86)" fill="#fffaf0" stroke="${honda}" stroke-width="0">${SELLOS[color].replace('fill="none"', 'fill="none" stroke="#fffaf0"')}</g><path d="M10 22A22 22 0 0 1 25 8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/></svg>`;
  };

  function girar(x, y, cuartos) {
    let punto = [x, y];
    for (let i = 0; i < cuartos; i += 1) punto = [punto[1], -punto[0]];
    return punto;
  }

  function sitio(codigo, brazoColor, hueco, total) {
    const lado = total === 2 ? (hueco ? 1 : -1) : 0;
    if (codigo === 0) return { brazo: brazoColor, x: 331 + (hueco % 2 ? 58 : -58), y: 331 + (hueco > 1 ? 58 : -58) };
    if (codigo === 76) return { brazo: brazoColor, x: [0, -56, 56, 0][hueco], y: [META - 28, META - 24, META - 24, META - 70][hueco] };
    if (codigo > 68) return { brazo: brazoColor, x: lado * 27, y: 500 - (codigo - 67.5) * ALTO };
    const indice = (codigo + 8) % 68;
    const local = indice % 17;
    const brazo = Math.floor(indice / 17);
    if (local === 8) return { brazo, x: lado * 27, y: 500 - ALTO / 2 };
    const fila = local < 8 ? 8 - local : local - 8;
    const estrecha = fila === 8 ? 14 : 0;
    return { brazo, x: (local < 8 ? -1 : 1) * (ANCHO - estrecha + (local < 8 ? -1 : 1) * lado * (fila === 8 ? 25 : 27)), y: 500 - (fila - 0.5) * ALTO };
  }

  function tablero(frente, usados) {
    const partes = [];
    const casilla = (d, relleno) => partes.push(`<path d="${d}" fill="${relleno}" stroke="${TINTA}" stroke-width="3.2" stroke-linejoin="round"/>`);
    const poligono = (puntos, cuartos) => `M${puntos.map(([x, y]) => girar(x, y, cuartos).map((v) => (v + 500).toFixed(1)).join(' ')).join('L')}Z`;
    const rotulos = [];
    COLORES.forEach((color, indice) => {
      const q = (indice - frente + 4) % 4;
      const [tono, luz, honda] = TONOS[color];
      const vivo = usados.has(color);
      const [cx, cy] = girar(331, 331, q).map((v) => v + 500);
      const lado = 500 - CENTRO;
      partes.push(`<g ${vivo ? '' : 'opacity=".45"'}><path d="${poligono([[CENTRO, CENTRO], [500, CENTRO], [500, 500], [CENTRO, 500]], q)}" fill="${tono}" stroke="${TINTA}" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="${lado * 0.43}" fill="${luz}" stroke="${TINTA}" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="${lado * 0.37}" fill="#fff6e3" stroke="${honda}" stroke-width="3"/><g transform="translate(${cx} ${cy}) scale(2.1)" fill="${luz}">${SELLOS[color].replace('fill="none"', `fill="none" stroke="${luz}"`)}</g>${[[-58, -58], [58, -58], [-58, 58], [58, 58]].map(([x, y]) => `<circle cx="${cx + x}" cy="${cy + y + 6}" r="40" fill="rgb(29 26 43/.13)"/>`).join('')}</g>`);
      for (let fila = 1; fila <= 8; fila += 1) {
        const y1 = 500 - (fila - 1) * ALTO;
        const y0 = 500 - fila * ALTO;
        const fin = fila === 8 ? META : CENTRO;
        const inicio = CENTRO;
        const izquierda = (indice * 17 + 60 + 8 - fila - 1) % 68 + 1;
        const derecha = (indice * 17 + fila - 1) % 68 + 1;
        const tonoDe = (n) => (SALIDAS.includes(n) ? TONOS[COLORES[SALIDAS.indexOf(n)]][0] : '#fff6e3');
        casilla(poligono([[-inicio, y1], [-ANCHO / 2, y1], [-ANCHO / 2, y0], [-fin, y0]], q), tonoDe(izquierda));
        casilla(poligono([[inicio, y1], [ANCHO / 2, y1], [ANCHO / 2, y0], [fin, y0]], q), tonoDe(derecha));
        casilla(poligono([[-ANCHO / 2, y1], [ANCHO / 2, y1], [ANCHO / 2, y0], [-ANCHO / 2, y0]], q), fila === 1 ? '#fff6e3' : tono);
        for (const n of fila === 1 ? [izquierda, derecha, indice * 17 || 68] : [izquierda, derecha]) rotulos.push(n);
      }
      casilla(poligono([[0, 0], [META, META], [-META, META]], q), tono);
      const [fx, fy] = girar(0, 500 - ALTO * 4.5, q).map((v) => v + 500);
      partes.push(`<path d="M-12 14L0 -14L12 14" transform="translate(${fx} ${fy}) rotate(${-90 * q})" fill="none" stroke="#fffaf0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`);
    });
    const seguras = [5, 12, 17, 22, 29, 34, 39, 46, 51, 56, 63, 68];
    for (const n of rotulos) {
      const { brazo, x, y } = sitio(n, 0, 0, 1);
      const [px, py] = girar(x, y, (brazo - frente + 4) % 4).map((v) => v + 500);
      const salida = SALIDAS.indexOf(n);
      if (seguras.includes(n)) partes.push(`<circle cx="${px}" cy="${py}" r="21" fill="${salida >= 0 ? '#fff6e3' : '#d9d2e6'}" stroke="${TINTA}" stroke-width="3"/>`);
      partes.push(`<text x="${px}" y="${py + 8.5}" text-anchor="middle" font-size="24" font-weight="750" fill="${TINTA}" opacity="${seguras.includes(n) ? 0.95 : 0.62}">${n}</text>`);
    }
    return `<svg viewBox="-12 -12 1024 1024" aria-hidden="true" font-family="Avenir Next,Avenir,Century Gothic,Trebuchet MS,sans-serif"><rect x="-10" y="-10" width="1020" height="1020" rx="46" fill="#7a4a26" stroke="${TINTA}" stroke-width="5"/><clipPath id="pc-recorte"><rect width="1000" height="1000" rx="38"/></clipPath><g clip-path="url(#pc-recorte)">${partes.join('')}</g><rect width="1000" height="1000" rx="38" fill="none" stroke="${TINTA}" stroke-width="5"/></svg>`;
  }

  const unicas = (jugadas) => [...new Map(jugadas.map((jugada) => [`${jugada.owner}|${jugada.from}|${jugada.value}`, jugada])).values()];
  const tipoDe = (jugada, segura) => (jugada.to === 76 ? 'meta' : jugada.hit ? 'come' : jugada.exit ? 'sale' : jugada.to > 68 ? 'pasillo' : segura.includes(jugada.to) ? 'seguro' : '');

  Duelo.dibujos.parchis = { ficha, girar, sitio, tablero };

  Mesa.registrar('parchis', {
    antihorario: true,
    opciones: [
      { id: 'dice', tipo: 'eleccion', etiqueta: T['parchis.o.dados'], valores: [{ valor: 1, etiqueta: T['parchis.o.uno'] }, { valor: 2, etiqueta: T['parchis.o.dos'] }], inicial: 1 },
      { id: 'teams', tipo: 'interruptor', etiqueta: T['parchis.o.parejas'], ayuda: T['parchis.o.parejas.ayuda'], inicial: false, si: (_opciones, asientos) => asientos === 4 },
    ],
    equipos: (asiento, asientos, opciones) => (asientos === 4 && opciones.teams ? asiento % 2 : null),
    motivos: { all_home: T['parchis.fin.casa'], abandon: T['m.motivo.abandono'] },
    errores: { value_required: T['parchis.error.valor'], wrong_phase: T['parchis.error.fase'], illegal_move: T['parchis.error.jugada'] },
    estado(foto, api) {
      const { view } = foto;
      if (!view?.legal || !api.meToca) return '';
      if (view.legal.roll) return api.texto(view.streak ? 'parchis.e.repite' : 'parchis.e.tira');
      if (view.bonus.length) return api.texto('parchis.e.cuenta', { n: view.bonus[0] });
      return api.texto('parchis.e.mueve', { n: [...new Set(view.legal.moves.map(({ value }) => value))].join(` ${T['parchis.o']} `) });
    },
    montar(raiz, api) {
      const { el, fx, texto } = api;
      const mesa = el('div', { class: 'pc' });
      const tablero_ = el('div', { class: 'pc-tablero', role: 'group' });
      const dados = el('button', { type: 'button', class: 'pc-dados', onclick: () => tirar() });
      const lado = el('div', { class: 'pc-lista' });
      const cuento = el('p', { class: 'pc-cuento' });
      const mando = el('div', { class: 'pc-mando' });
      mesa.append(tablero_, el('div', { class: 'pc-bandeja' }, dados, lado, mando));
      raiz.append(mesa);
      const fichas = new Map();
      let cubos = [];
      let vista = null;
      let codigos = [];
      let frente = 0;
      let elegida = null;
      let ocupado = false;
      let enviando = false;
      let ordenes = [];

      function mandar(lista) {
        ordenes = lista;
        const bajo = window.innerHeight <= 480 && window.innerWidth >= 560;
        api.acciones(bajo ? [] : lista);
        mando.replaceChildren(...(bajo ? lista.map((orden) => el('button', { type: 'button', class: 'mz-boton mz-oro', onclick: orden.alPulsar }, orden.etiqueta)) : []));
      }

      const colorDe = (asiento) => COLORES.indexOf(vista.players[asiento].color);
      const tono = (asiento) => TONOS[vista.players[asiento].color][0];

      function montarTablero() {
        frente = colorDe(api.yo ?? 0);
        tablero_.append(api.dibujo(tablero(frente, new Set(vista.players.map(({ color }) => color)))));
        vista.players.forEach((jugador, asiento) => {
          api.avatar(asiento)?.closest('.mz-asiento')?.style.setProperty('--a', TONOS[jugador.color][0]);
          api.avatar(asiento)?.append(el('span', { class: 'pc-insignia' }, api.dibujo(ficha(jugador.color))));
          jugador.pieces.forEach((_codigo, pieza) => {
            const nodo = el('div', { class: 'pc-ficha', data: { ficha: `${asiento}-${pieza}` } }, api.dibujo(ficha(jugador.color)));
            fichas.set(`${asiento}-${pieza}`, nodo);
            tablero_.append(nodo);
          });
        });
        cubos = Array.from({ length: api.foto.options?.dice === 2 ? 2 : 1 }, () => fx.dado({ tam: 36, valor: 1 }));
        dados.append(...cubos.map(({ nodo }) => nodo));
      }

      function punto(codigo, asiento, hueco = 0, total = 1) {
        const { brazo, x, y } = sitio(codigo, colorDe(asiento), hueco, total);
        const [px, py] = girar(x, y, (brazo - frente + 4) % 4);
        return { x: ((px + 512) / 1024) * 100, y: ((py + 512) / 1024) * 100 };
      }

      const claveLugar = (codigo, asiento) => (codigo > 0 && codigo < 69 ? `t${codigo}` : `${colorDe(asiento)}:${codigo}`);

      function colocar() {
        const grupos = new Map();
        codigos.forEach((lista, asiento) => lista.forEach((codigo, pieza) => {
          const clave = claveLugar(codigo, asiento);
          if (!grupos.has(clave)) grupos.set(clave, []);
          grupos.get(clave).push({ asiento, pieza, codigo });
        }));
        for (const nodo of tablero_.querySelectorAll('.pc-barrera')) nodo.remove();
        for (const grupo of grupos.values()) {
          const fijo = grupo[0].codigo === 0;
          grupo.forEach(({ asiento, pieza, codigo }, orden) => {
            const { x, y } = punto(codigo, asiento, fijo ? pieza : orden, grupo.length);
            const nodo = fichas.get(`${asiento}-${pieza}`);
            Object.assign(nodo.style, { left: `${x}%`, top: `${y}%` });
            nodo.classList.toggle('pc-casa', codigo === 0);
            nodo.classList.toggle('pc-final', codigo === 76);
            nodo.hidden = !vista.players[asiento].active;
          });
          const { asiento, codigo } = grupo[0];
          if (grupo.length !== 2 || codigo === 0 || codigo > 68) continue;
          if (grupo[0].asiento !== grupo[1].asiento && (vista.players[asiento].team === null || vista.players[asiento].team !== vista.players[grupo[1].asiento].team)) continue;
          const [a, b] = [punto(codigo, asiento, 0, 2), punto(codigo, asiento, 1, 2)];
          const largo = Math.hypot(a.x - b.x, a.y - b.y);
          const tumbada = Math.abs(a.x - b.x) > Math.abs(a.y - b.y);
          tablero_.append(el('span', { class: 'pc-barrera', style: { left: `${(a.x + b.x) / 2}%`, top: `${(a.y + b.y) / 2}%`, width: `${tumbada ? largo + 7 : 6.6}%`, height: `${tumbada ? 6.6 : largo + 7}%` } }));
        }
      }

      const px = (p) => ({ x: (p.x / 100) * tablero_.clientWidth, y: (p.y / 100) * tablero_.clientHeight });

      async function saltar(clave, desde, camino, asiento, { gordo = false } = {}) {
        const nodo = fichas.get(clave);
        nodo.classList.add('pc-salta');
        const [, pieza] = clave.split('-').map(Number);
        const origen = { x: parseFloat(nodo.style.left), y: parseFloat(nodo.style.top) };
        codigos[asiento][pieza] = camino.at(-1);
        colocar();
        const llegada = px({ x: parseFloat(nodo.style.left), y: parseFloat(nodo.style.top) });
        const puntos = [origen, ...camino.slice(0, -1).map((codigo) => punto(codigo, asiento))].map(px).concat(llegada);
        const paso = Math.min(150, Math.max(48, 950 / camino.length));
        const alto = tablero_.clientWidth * 0.045;
        const cuadros = [];
        for (let i = 0; i < puntos.length; i += 1) {
          const { x, y } = puntos[i];
          cuadros.push({ translate: `${x - llegada.x}px ${y - llegada.y}px`, scale: '1 1', easing: 'ease-out' });
          if (i === puntos.length - 1) break;
          const ultimo = gordo && i === puntos.length - 2;
          const salto = ultimo ? alto * 3.4 : alto;
          cuadros.push({ translate: `${(x + puntos[i + 1].x) / 2 - llegada.x}px ${(y + puntos[i + 1].y) / 2 - llegada.y - salto}px`, scale: ultimo ? '1.7 1.7' : '1.16 1.16', easing: 'ease-in' });
        }
        const ms = paso * camino.length + (gordo ? 170 : 0);
        const sonar = (async () => {
          for (let i = 0; i < camino.length; i += 1) {
            await fx.pausa(paso);
            if (i % (paso < 90 ? 2 : 1) === 0) api.sonar('ficha');
          }
        })();
        await Promise.all([fx.animar(nodo, cuadros, { ms, curva: 'linear' }), sonar]);
        nodo.classList.remove('pc-salta');
      }

      async function aCasa(asiento, pieza, desde) {
        const nodo = fichas.get(`${asiento}-${pieza}`);
        nodo.classList.add('pc-salta');
        const antes = px({ x: parseFloat(nodo.style.left), y: parseFloat(nodo.style.top) });
        const ancho = nodo.offsetWidth;
        codigos[asiento][pieza] = 0;
        colocar();
        const fin = px({ x: parseFloat(nodo.style.left), y: parseFloat(nodo.style.top) });
        const escala = ancho / nodo.offsetWidth;
        const [dx, dy] = [antes.x - fin.x, antes.y - fin.y];
        const cumbre = Math.min(antes.y, fin.y) - tablero_.clientHeight * 0.16 - fin.y;
        await fx.animar(nodo, [
          { translate: `${dx}px ${dy}px`, rotate: '0deg', scale: `${escala * 1.35} ${escala * 0.4}`, easing: 'ease-out' },
          { translate: `${dx * 0.5}px ${cumbre}px`, rotate: '420deg', scale: '1.5', offset: 0.5, easing: 'ease-in' },
          { translate: '0px 0px', rotate: '720deg', scale: '1', offset: 0.84, easing: 'ease-out' },
          { translate: '0px -9px', rotate: '720deg', scale: '1.04', offset: 0.92, easing: 'ease-in' },
          { translate: '0px 0px', rotate: '720deg', scale: '1' },
        ], { ms: 760, curva: 'linear' });
        nodo.classList.remove('pc-salta');
        fx.particulas('polvo', nodo);
        api.sonar('ficha');
        return desde;
      }

      function limpiarMarcas() {
        elegida = null;
        for (const nodo of tablero_.querySelectorAll('.pc-paso,.pc-destino')) nodo.remove();
        for (const nodo of fichas.values()) nodo.classList.remove('fx-elegida', 'pc-puede', 'pc-apagada');
      }

      const jugadas = () => (api.meToca && !ocupado ? unicas(vista?.legal?.moves ?? []) : []);
      const nombreLugar = (codigo) => (codigo === 0 ? texto('parchis.l.casa') : codigo === 76 ? texto('parchis.l.meta') : codigo > 68 ? texto('parchis.l.pasillo', { n: codigo - 68 }) : String(codigo));

      async function mover(jugada) {
        if (enviando || !jugada) return false;
        enviando = true;
        const vale = await api.actuar({ type: 'move', piece: jugada.piece, value: jugada.value });
        enviando = false;
        if (!vale) pintarTurno();
        return vale;
      }

      async function tirar() {
        if (enviando || !api.meToca || !vista?.legal?.roll) return;
        enviando = true;
        dados.disabled = true;
        await api.actuar({ type: 'roll' });
        enviando = false;
        if (!ocupado) pintarTurno();
      }

      function elegir(clave, callado = false) {
        const propias = jugadas().filter((jugada) => `${jugada.owner}:${jugada.from}` === clave);
        for (const nodo of tablero_.querySelectorAll('.pc-paso,.pc-destino')) nodo.remove();
        for (const nodo of fichas.values()) nodo.classList.remove('fx-elegida');
        if (!propias.length) return;
        elegida = clave;
        if (!callado) api.sonar('coger');
        fichas.get(`${propias[0].owner}-${propias[0].piece}`).classList.add('fx-elegida');
        for (const jugada of propias) {
          for (const codigo of jugada.path.slice(0, -1)) {
            const { x, y } = punto(codigo, jugada.owner);
            tablero_.append(el('i', { class: 'pc-paso', style: { left: `${x}%`, top: `${y}%` } }));
          }
          const { x, y } = punto(jugada.to, jugada.owner);
          const tipo = tipoDe(jugada, vista.safe);
          tablero_.append(el('button', { type: 'button', class: 'pc-destino', style: { left: `${x}%`, top: `${y}%` }, data: { valor: jugada.value, tipo }, 'aria-label': texto('parchis.a.destino', { n: jugada.value, a: nombreLugar(jugada.to) }), onclick: (evento) => { evento.stopPropagation(); void mover(jugada); } }, String(jugada.value)));
        }
        mandar(propias.map((jugada) => ({ id: `m${jugada.value}`, etiqueta: texto(propias.length > 1 ? 'parchis.b.corto' : 'parchis.b.mover', { n: jugada.value }), primaria: true, alPulsar: () => mover(jugada) })));
        for (const chip of lado.querySelectorAll('.pc-chip')) chip.setAttribute('aria-pressed', String(chip.dataset.clave === clave));
      }

      function narrar() {
        const { roll, last, phase, streak, turn } = vista;
        const quien = turn[0];
        const bien = (asiento, clave, datos) => texto(asiento === api.yo ? `parchis.n.${clave}.tu` : `parchis.n.${clave}`, { nombre: api.nombre(asiento), ...datos });
        if (vista.over) return texto('parchis.n.fin');
        if (phase === 'roll' && streak === 2) return bien(quien, 'dos');
        if (phase === 'roll' && streak === 1) return bien(quien, 'repite');
        if (phase === 'roll' && last && roll && last.seat === roll.seat) return bien(last.seat, 'movio', { n: last.value, a: nombreLugar(last.to) });
        if (roll) return bien(roll.seat, 'saco', { n: roll.dice.join(` ${texto('parchis.y')} `) });
        return bien(quien, 'empieza');
      }

      function pintarTurno() {
        limpiarMarcas();
        const lista = jugadas();
        const puedeTirar = api.meToca && Boolean(vista.legal?.roll) && !ocupado;
        dados.disabled = !puedeTirar;
        dados.setAttribute('aria-label', puedeTirar ? texto('parchis.b.tirar') : texto('parchis.a.dados', { n: (vista.roll?.dice ?? []).join(` ${texto('parchis.y')} `) }));
        const quedan = [...vista.dice];
        cubos.forEach(({ nodo }, i) => {
          const valor = vista.roll?.dice[i];
          const sigue = vista.phase !== 'move' || cubos.length === 1 || quedan.includes(valor);
          if (sigue) quedan.splice(quedan.indexOf(valor), 1);
          nodo.toggleAttribute('data-gastado', !sigue);
        });
        if (!lista.length) {
          cuento.textContent = narrar();
          lado.replaceChildren(cuento);
          mandar(puedeTirar ? [{ id: 'tirar', etiqueta: texto('parchis.b.tirar'), primaria: true, alPulsar: tirar }] : []);
          return;
        }
        mandar([]);
        const porFicha = new Map();
        for (const jugada of lista) {
          const clave = `${jugada.owner}:${jugada.from}`;
          porFicha.set(clave, [...(porFicha.get(clave) ?? []), jugada]);
        }
        for (const [id, nodo] of fichas) {
          const [asiento, pieza] = id.split('-').map(Number);
          const puede = lista.some((jugada) => jugada.owner === asiento && jugada.from === codigos[asiento][pieza]);
          nodo.classList.toggle('pc-puede', puede);
        }
        lado.replaceChildren(...[...porFicha].map(([clave, propias]) => {
          const [primera] = propias;
          const tipo = propias.map((jugada) => tipoDe(jugada, vista.safe)).find(Boolean) ?? '';
          const destinos = propias.map((jugada) => nombreLugar(jugada.to)).join(` ${texto('parchis.o')} `);
          return el(
            'button',
            { type: 'button', class: 'pc-chip', data: { clave }, 'aria-pressed': 'false', 'aria-label': texto('parchis.a.chip', { de: nombreLugar(primera.from), a: destinos, extra: tipo ? texto(`parchis.t.${tipo}`) : '' }), onclick: () => (elegida === clave && propias.length === 1 ? mover(primera) : elegir(clave)) },
            el('i', { 'aria-hidden': 'true' }, api.dibujo(ficha(vista.players[primera.owner].color))),
            el('span', {}, primera.from === 0 ? texto('parchis.c.sale', { a: destinos }) : `${primera.from > 68 ? texto('parchis.c.pasillo') : primera.from} → ${propias.length > 1 ? propias.map((jugada) => (jugada.to > 68 ? '★' : jugada.to)).join('/') : primera.to === 76 ? texto('parchis.c.meta') : primera.to > 68 ? texto('parchis.c.pasillo') : primera.to}`, tipo && tipo !== 'sale' && tipo !== 'meta' ? el('small', { data: { tipo } }, texto(`parchis.t.${tipo}`)) : null),
          );
        }));
        if (porFicha.size === 1) elegir([...porFicha.keys()][0], true);
      }

      function huella() {
        for (const nodo of tablero_.querySelectorAll('.pc-huella')) nodo.remove();
        const { last } = vista;
        if (!last || last.from === 0) return;
        const { x, y } = punto(last.from, last.owner);
        tablero_.append(el('i', { class: 'pc-paso pc-huella', style: { left: `${x}%`, top: `${y}%`, '--c': tono(last.owner) } }));
      }

      function decir(mensaje, urgente) {
        cuento.textContent = mensaje;
        api.anunciar(mensaje, urgente);
      }

      function describir() {
        const trozos = vista.players.map((jugador, asiento) => texto('parchis.a.jugador', { nombre: api.nombre(asiento), fichas: jugador.pieces.map(nombreLugar).join(', ') }));
        tablero_.setAttribute('aria-label', `${texto('parchis.a.tablero')}. ${trozos.join('. ')}`);
      }

      async function animarEvento(evento, siguiente) {
        const { type, seat } = evento;
        if (type === 'roll') {
          dados.disabled = true;
          for (const { nodo } of cubos) nodo.removeAttribute('data-gastado');
          await Promise.all(cubos.map((cubo, i) => cubo.tirar(evento.dice[i] ?? vista.roll?.dice[i] ?? 1, { retraso: i * 70 })));
          decir(texto(seat === api.yo ? 'parchis.n.saco.tu' : 'parchis.n.saco', { nombre: api.nombre(seat), n: evento.dice.join(` ${texto('parchis.y')} `) }));
          if (evento.streak && evento.streak < 3) api.globo(seat, texto('parchis.g.repite'), 1300);
        } else if (type === 'enter' || type === 'move') {
          const gordo = siguiente?.type === 'capture';
          await saltar(`${evento.owner}-${evento.piece}`, evento.from, evento.path, evento.owner, { gordo });
          const nodo = fichas.get(`${evento.owner}-${evento.piece}`);
          if (!gordo) fx.particulas(type === 'enter' ? 'chispas' : 'polvo', nodo, type === 'enter' ? { cuantas: 14, fuerza: 0.5 } : {});
          decir(texto(seat === api.yo ? 'parchis.n.movio.tu' : 'parchis.n.movio', { nombre: api.nombre(seat), n: evento.value, a: nombreLugar(evento.dest) }));
        } else if (type === 'capture') {
          const donde = fichas.get(`${evento.owner}-${evento.piece}`);
          api.sonar('comer');
          api.sonar('explosion');
          fx.particulas('chispas', donde, { cuantas: 46, fuerza: 1.1 });
          fx.particulas('confeti', donde, { colores: TONOS[vista.players[evento.owner].color], cuantas: 26, fuerza: 0.45 });
          void fx.onda(donde, { color: '#ffd668', tam: 130 });
          void fx.sacudir(tablero_, 8);
          void api.cinta(texto('parchis.g.come'), { ms: 420 });
          api.globo(evento.owner, texto('parchis.g.ay'), 1500);
          decir(texto(seat === api.yo ? 'parchis.n.come.tu' : evento.owner === api.yo ? 'parchis.n.come.mia' : 'parchis.n.come', { nombre: api.nombre(seat), otro: api.nombre(evento.owner) }), evento.owner === api.yo);
          await aCasa(evento.owner, evento.piece, evento.at);
        } else if (type === 'home') {
          const nodo = fichas.get(`${evento.owner}-${evento.piece}`);
          api.sonar('listo');
          fx.particulas('confeti', nodo, { cuantas: 44, fuerza: 0.7 });
          void fx.onda(nodo, { color: '#ffd668', tam: 120 });
          await api.cinta(texto('parchis.g.meta'), { ms: 260 });
        } else if (type === 'penalty') {
          api.sonar('error');
          void api.cinta(texto('parchis.g.tres'), { ms: 700 });
          if (evento.owner !== null) await aCasa(evento.owner, evento.piece, evento.from);
          else await fx.pausa(500);
        } else if (type === 'pass') {
          api.globo(seat, texto('parchis.g.pasa'), 1400);
          decir(texto(seat === api.yo ? 'parchis.n.pasa.tu' : 'parchis.n.pasa', { nombre: api.nombre(seat) }));
          await fx.pausa(420);
        } else if (type === 'bonus-lost') {
          api.globo(seat, texto('parchis.g.perdida', { n: evento.value }), 1600);
          await fx.pausa(300);
        }
      }

      const alTocar = (evento) => {
        const lista = jugadas();
        if (!lista.length || evento.target.closest('.pc-destino')) return;
        const caja = tablero_.getBoundingClientRect();
        const dedo = { x: evento.clientX - caja.left, y: evento.clientY - caja.top };
        const candidatos = [...new Set(lista.map((jugada) => `${jugada.owner}:${jugada.from}`))].flatMap((clave) => {
          const [asiento, desde] = clave.split(':').map(Number);
          return codigos[asiento].flatMap((codigo, pieza) => {
            if (codigo !== desde) return [];
            const nodo = fichas.get(`${asiento}-${pieza}`);
            return [{ clave, ...px({ x: parseFloat(nodo.style.left), y: parseFloat(nodo.style.top) }) }];
          });
        });
        const cerca = Nucleo.masCerca(dedo, candidatos, 36);
        if (cerca === null) return;
        const { clave } = candidatos[cerca];
        const propias = lista.filter((jugada) => `${jugada.owner}:${jugada.from}` === clave);
        if (clave === elegida && propias.length === 1) void mover(propias[0]);
        else elegir(clave);
      };
      tablero_.addEventListener('click', alTocar);
      const quitarArrastre = api.arrastrar(tablero_, {
        selector: '.pc-ficha',
        puede: (nodo) => nodo.classList.contains('pc-puede') && !enviando,
        elevar: 34,
        destinos: (nodo) => {
          const [asiento, pieza] = nodo.dataset.ficha.split('-').map(Number);
          elegir(`${asiento}:${codigos[asiento][pieza]}`);
          return [...tablero_.querySelectorAll('.pc-destino')];
        },
        alSoltar: (nodo, destino) => {
          const [asiento, pieza] = nodo.dataset.ficha.split('-').map(Number);
          return mover(jugadas().find((jugada) => jugada.owner === asiento && jugada.from === codigos[asiento][pieza] && String(jugada.value) === destino.dataset.valor));
        },
      });

      async function pintar(foto, eventos, { entrada } = {}) {
        if (!foto.view) return;
        const primera = !vista;
        vista = foto.view;
        ocupado = true;
        if (primera) {
          montarTablero();
          codigos = vista.players.map(({ pieces }) => [...pieces]);
          vista.roll?.dice.forEach((valor, i) => cubos[i]?.fijar(valor));
          colocar();
        }
        limpiarMarcas();
        mandar([]);
        lado.replaceChildren(cuento);
        for (const nodo of fichas.values()) nodo.style.translate = '';
        if (entrada) {
          api.sonar('barajar');
          await Promise.all([...fichas.values()].map((nodo, i) => fx.animar(nodo, [{ translate: '0px -140px', opacity: 0, scale: 1.6 }, { translate: '0px 0px', opacity: 1, scale: 1 }], { muelle: 'rebote', retraso: i * 38 })));
        }
        try {
          for (const [i, evento] of eventos.entries()) await animarEvento(evento, eventos[i + 1]);
        } catch (error) {
          console.error(error);
        }
        if (vista !== foto.view) return;
        ocupado = false;
        codigos = vista.players.map(({ pieces }) => [...pieces]);
        vista.roll?.dice.forEach((valor, i) => cubos[i]?.fijar(valor));
        colocar();
        huella();
        describir();
        pintarTurno();
      }

      return {
        pintar,
        redimensionar: () => mandar(ordenes),
        destruir() {
          tablero_.removeEventListener('click', alTocar);
          quitarArrastre();
        },
      };
    },
  });
}
