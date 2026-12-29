const PortadasTablero = (() => {
  const T0 = '#1d1a2b';
  const CREMA = '#fff6e3';
  const trazo = (d, relleno, grosor = 4, extra = '') => `<path d="${d}" fill="${relleno}" stroke="${T0}" stroke-width="${grosor}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const raya = (d, color, grosor = 4) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const en = (contenido, x, y, escala = 1, giro = 0) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${escala})">${contenido}</g>`;
  const disco = (x, y, r, relleno, grosor = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${relleno}"${grosor ? ` stroke="${T0}" stroke-width="${grosor}"` : ''}/>`;
  const elipse = (x, y, rx, ry, relleno, grosor = 4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${relleno}"${grosor ? ` stroke="${T0}" stroke-width="${grosor}"` : ''}/>`;

  function ajedrez() {
    const suelo = [];
    const x = (columna, fila) => 150 + (columna - 4) * (26 + fila * 15);
    const y = (fila) => 252 + fila * fila * 5 + fila * 17;
    for (let fila = 0; fila < 5; fila += 1) for (let columna = 0; columna < 8; columna += 1) if ((fila + columna) % 2 === 0) suelo.push(`M${x(columna, fila)} ${y(fila)}H${x(columna + 1, fila)}L${x(columna + 1, fila + 1)} ${y(fila + 1)}H${x(columna, fila + 1)}Z`);
    const caballo = [
      elipse(0, 122, 84, 19, 'rgb(0 0 0/.35)', 0),
      trazo('M-70 112C-70 96 -58 92 -54 82H54C58 92 70 96 70 112C40 126 -40 126 -70 112Z', '#e9d6ae'),
      trazo('M-52 82C-46 40 -6 26 -8 -14C-24 -4 -40 4 -58 6C-76 8 -88 -8 -80 -22C-66 -40 -58 -62 -40 -80C-36 -96 -28 -104 -18 -114L-10 -96C44 -96 74 -48 68 10C66 44 56 64 54 82Z', CREMA),
      `<path d="M6 -90C46 -82 64 -44 60 6C58 40 50 60 46 78H30C50 20 48 -50 6 -90Z" fill="#dcc391"/>`,
      raya('M2 -80C10 -70 16 -60 18 -50M20 -60C28 -48 32 -36 33 -26M32 -30C38 -16 39 -4 38 8', T0, 4),
      disco(-36, -50, 6.5, T0, 0),
      raya('M-74 -14C-66 -8 -60 -8 -54 -12M-46 -66C-40 -70 -34 -70 -30 -66', T0, 4),
      raya('M-54 90H54', '#c7a566', 5),
    ].join('');
    return `${disco(196, 118, 96, 'rgb(255 214 130/.95)', 0)}${disco(196, 118, 118, 'rgb(255 214 130/.16)', 0)}<path d="${suelo.join('')}" fill="rgb(255 246 227/.85)"/>${en(caballo, 142, 190, 1.16)}`;
  }

  function ficha(x, y, r, tono, luz, honda, corona = false) {
    return `${trazo(`M${x - r} ${y}V${y + r * 0.42}A${r} ${r * 0.52} 0 0 0 ${x + r} ${y + r * 0.42}V${y}Z`, honda)}${elipse(x, y, r, r * 0.52, tono)}${`<ellipse cx="${x}" cy="${y}" rx="${r * 0.68}" ry="${r * 0.34}" fill="none" stroke="${luz}" stroke-width="4"/>`}${corona ? en(trazo('M-20 10L-26 -14L-11 -3L0 -20L11 -3L26 -14L20 10Z', '#ffc93d', 3.5), x, y - 2, r / 58, 0) : ''}`;
  }

  function damas() {
    const cuadros = [];
    for (let i = 0; i < 6; i += 1) for (let j = 0; j < 6; j += 1) if ((i + j) % 2) cuadros.push(`M${i * 62} ${j * 62}h62v62h-62Z`);
    const pila = (x, base, n, colores) => Array.from({ length: n }, (_nada, i) => ficha(x, base - i * 26, 58, ...colores, i === n - 1 && n > 3)).join('');
    return `<g transform="translate(150 210) scale(1 .58) rotate(45) translate(-186 -186)"><rect width="372" height="372" fill="#f2d6a4"/><path d="${cuadros.join('')}" fill="#6f241c"/></g>${elipse(100, 288, 76, 30, 'rgb(0 0 0/.3)', 0)}${elipse(218, 238, 72, 28, 'rgb(0 0 0/.3)', 0)}${pila(214, 214, 3, ['#2b2636', '#5e5672', '#14111c'])}${pila(98, 262, 5, [CREMA, '#d9b67a', '#dcbf8c'])}`;
  }

  function flota() {
    const ola = (y, color, fase) => `<path d="M-20 ${y}${Array.from({ length: 8 }, (_nada, i) => `q${11 + (fase ? 2 : 0)} -${15 - fase * 3} 23 0t23 0`).join('')}V420H-20Z" fill="${color}"/>`;
    const barco = [
      trazo('M-116 20H122L98 62H-88Z', '#3c4a5f'),
      `<path d="M-108 36H112L98 62H-88Z" fill="#c5382b"/>`,
      trazo('M-66 20V-6H70V20Z', '#cfd9e2'),
      trazo('M-30 -6V-34H34V-6Z', '#eef3f6'),
      trazo('M-10 -34L-5 -66H12L16 -34Z', '#3c4a5f'),
      raya('M3 -66V-104M-10 -88H17', T0, 4),
      trazo('M3 -104L30 -95L3 -86Z', '#ffc93d', 3),
      trazo('M-62 -6V-20H-42V-6Z', '#8fa1b3'), raya('M-60 -15L-92 -26', T0, 7),
      trazo('M44 -6V-20H64V-6Z', '#8fa1b3'), raya('M62 -15L94 -26', T0, 7),
      [-18, 2, 22].map((x) => disco(x, -20, 5, '#2a86bd', 3)).join(''),
    ].join('');
    const impacto = `${trazo('M0 -44L10 -20L34 -30L22 -6L46 6L20 12L26 38L2 22L-18 42L-20 14L-46 10L-24 -6L-34 -30L-10 -20Z', '#ff8a2b')}${trazo('M0 -20L6 -6L18 -8L10 4L16 16L1 10L-10 18L-9 5L-20 -2L-6 -6Z', '#ffe08a', 3)}`;
    return `${[150, 112, 74, 36].map((r) => `<circle cx="150" cy="140" r="${r}" fill="none" stroke="rgb(170 235 255/.28)" stroke-width="2.5"/>`).join('')}${raya('M150 -10V290M0 140H300', 'rgb(170 235 255/.24)', 2.5)}<path d="M150 140L262 40A150 150 0 0 1 298 116Z" fill="rgb(170 255 230/.2)"/>${ola(226, '#2b8fc4', 0)}${en(barco, 146, 196, 1.08, -3)}${ola(252, '#1b74a8', 1)}${en(impacto, 236, 176, 1.02, 10)}${disco(62, 286, 9, 'rgb(255 255 255/.75)', 0)}${disco(84, 298, 5, 'rgb(255 255 255/.6)', 0)}${ola(300, '#0f5580', 0)}`;
  }

  function cuatro() {
    const R = '#f04a3a';
    const A = '#ffc93d';
    const orden = [[R, A, null], [A, R, R], [A, A, R]];
    const fichas = orden.flatMap((fila, j) => fila.map((color, i) => [color, 72 + i * 78, 128 + j * 78]));
    const chapa = (color, x, y) => `${disco(x, y, 31, color, 4)}<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="rgb(0 0 0/.2)" stroke-width="5"/><path d="M${x - 20} ${y - 12}A23 23 0 0 1 ${x + 2} ${y - 23}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`;
    return `<path d="M228 -10V90" stroke="rgb(255 255 255/.25)" stroke-width="58"/><rect x="20" y="78" width="260" height="262" rx="26" fill="#173a9c" stroke="${T0}" stroke-width="5"/><rect x="24" y="80" width="252" height="244" rx="24" fill="#3f6df0"/>${fichas.map(([color, x, y]) => `${disco(x, y, 33, '#122a70', 4)}${color ? chapa(color, x, y) : ''}`).join('')}${raya('M72 284L228 128', CREMA, 0)}${chapa(R, 228, 54)}${raya('M190 34V62M266 34V62M190 8V18M266 8V18', 'rgb(255 255 255/.6)', 5)}`;
  }

  function reversi() {
    const rejilla = [60, 120, 180, 240].map((v) => `M${v} -10V410M-10 ${v}H310`).join('');
    const chapa = (x, y, r, blanca) => `${disco(x + 3, y + 7, r, 'rgb(0 0 0/.3)', 0)}${disco(x, y, r, blanca ? CREMA : '#262235', 4)}<path d="M${x - r * 0.62} ${y - r * 0.3}A${r * 0.7} ${r * 0.7} 0 0 1 ${x} ${y - r * 0.7}" fill="none" stroke="${blanca ? '#fff' : '#6a6385'}" stroke-width="5" stroke-linecap="round"/>`;
    const giro = `${elipse(8, 92, 88, 16, 'rgb(0 0 0/.3)', 0)}<g transform="rotate(-24)">${trazo('M-100 0A100 44 0 0 0 100 0V20A100 44 0 0 1 -100 20Z', '#17131f', 5)}${elipse(0, 0, 100, 44, CREMA, 5)}<ellipse cx="0" cy="0" rx="74" ry="30" fill="none" stroke="#dcc391" stroke-width="5"/></g>`;
    return `<path d="${rejilla}" stroke="rgb(0 30 10/.35)" stroke-width="4"/>${chapa(90, 60, 24, false)}${chapa(210, 60, 24, true)}${chapa(30, 120, 24, true)}${chapa(270, 240, 24, false)}${chapa(30, 240, 24, false)}${chapa(90, 300, 24, true)}${chapa(270, 300, 24, true)}${en(giro, 150, 170, 1.06)}${raya('M58 116C62 100 92 92 116 96M250 212C246 236 222 256 196 262', '#ffe08a', 7)}${trazo('M112 82L136 98L112 112Z', '#ffe08a', 0)}${trazo('M200 246L176 264L204 278Z', '#ffe08a', 0)}`;
  }

  const peon = (color, luz) => `${elipse(0, 64, 46, 13, 'rgb(0 0 0/.35)', 0)}${trazo('M-42 56C-42 30 -20 26 -15 -14H15C20 26 42 30 42 56C22 68 -22 68 -42 56Z', color)}${elipse(0, -14, 21, 7, luz)}${disco(0, -40, 29, color)}<path d="M-18 -46A20 20 0 0 1 -2 -61" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`;

  function dado(valor, lado = 40) {
    const sitios = { 1: [[0, 0]], 3: [[-1, -1], [0, 0], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[valor];
    return `<rect x="${-lado + 4}" y="${-lado + 9}" width="${lado * 2}" height="${lado * 2}" rx="16" fill="rgb(0 0 0/.3)"/><rect x="${-lado}" y="${-lado}" width="${lado * 2}" height="${lado * 2}" rx="16" fill="${CREMA}" stroke="${T0}" stroke-width="4.5"/>${sitios.map(([x, y]) => disco(x * lado * 0.52, y * lado * 0.52, lado * 0.17, T0, 0)).join('')}`;
  }

  function parchis() {
    const [r, a, v, z] = ['#e5402f', '#ffc42e', '#2fa35c', '#2f78d0'];
    return `<g transform="translate(150 206) scale(1 .74) rotate(45)"><rect x="-150" y="-150" width="300" height="300" rx="22" fill="${CREMA}" stroke="${T0}" stroke-width="5"/>${[[-146, -146, r], [46, -146, a], [-146, 46, z], [46, 46, v]].map(([x, y, color]) => `<rect x="${x + 6}" y="${y + 6}" width="88" height="88" rx="16" fill="${color}" stroke="${T0}" stroke-width="4"/><circle cx="${x + 50}" cy="${y + 50}" r="29" fill="rgb(255 255 255/.4)"/>`).join('')}<path d="M-46 -146V146M46 -146V146M-146 -46H146M-146 46H146" stroke="${T0}" stroke-width="4"/><path d="M-15 -146V-46M15 -146V-46M-15 46V146M15 46V146M-146 -15H-46M-146 15H-46M46 -15H146M46 15H146" stroke="${T0}" stroke-width="3"/><path d="M-15 -146H15V-46H-15Z" fill="${r}"/><path d="M46 -15H146V15H46Z" fill="${a}"/><path d="M-15 46H15V146H-15Z" fill="${v}"/><path d="M-146 -15H-46V15H-146Z" fill="${z}"/>${[[0, r], [90, a], [180, v], [270, z]].map(([giro, color]) => `<path d="M0 0L-46 -46H46Z" fill="${color}" stroke="${T0}" stroke-width="4" transform="rotate(${giro})"/>`).join('')}</g>${raya('M64 190C70 92 122 58 152 76', 'rgb(255 255 255/.7)', 5).replace('/>', ' stroke-dasharray="2 14"/>')}${en(peon(z, '#8cb9ef'), 232, 206, 0.8)}${en(peon(r, '#ff9c8f'), 158, 154, 1.16)}${en(dado(5), 64, 286, 0.9, -14)}`;
  }

  function oca() {
    const espiral = Array.from({ length: 90 }, (_nada, i) => {
      const a = i * 0.19;
      const radio = 168 - i * 1.55;
      return `${i ? 'L' : 'M'}${(150 + Math.cos(a) * radio).toFixed(1)} ${(180 + Math.sin(a) * radio).toFixed(1)}`;
    }).join('');
    const ave = [
      elipse(6, 138, 100, 16, 'rgb(0 0 0/.3)', 0),
      raya('M-8 104V132M26 104V132', '#ff9a2b', 9), trazo('M-30 136C-22 124 -2 124 4 136ZM8 136C14 124 36 124 42 136Z', '#ff9a2b', 3.5),
      trazo('M-54 -96C-66 -58 -30 -30 -44 6C-70 12 -76 60 -46 86C-14 116 62 112 92 78C108 58 112 34 128 20C108 24 92 18 78 8C44 -14 10 -8 -8 4C-6 -30 -2 -58 -10 -92C-14 -128 -46 -126 -54 -96Z', '#fffdf6', 5),
      trazo('M10 36C34 14 78 22 104 44C90 74 46 88 14 72C0 64 0 46 10 36Z', '#e7edf2', 4),
      raya('M34 50C54 56 74 52 88 44M32 64C48 70 64 68 78 60', '#a9b9c6', 4),
      trazo('M-52 -100C-74 -104 -92 -94 -96 -84C-80 -78 -62 -78 -52 -84Z', '#ff9a2b', 4), raya('M-90 -86C-76 -88 -66 -90 -56 -92', T0, 3),
      disco(-34, -98, 6, T0, 0), disco(-36, -100, 2, '#fff', 0),
      trazo('M-42 -34C-32 -26 -16 -26 -6 -34L-4 -16C-16 -8 -32 -8 -42 -16Z', '#e5402f', 4), trazo('M-10 -24L16 -36L20 -14ZM-6 -20L10 6L-10 8Z', '#e5402f', 4),
    ].join('');
    return `<path d="${espiral}" fill="none" stroke="rgb(255 255 255/.5)" stroke-width="29"/><path d="${espiral}" fill="none" stroke="#417a2b" stroke-width="23"/><path d="${espiral}" fill="none" stroke="#ffe08a" stroke-width="23" stroke-dasharray="15 21"/>${en(ave, 142, 186, 1.12)}`;
  }

  function azulejo(a, b, x, y, giro, escala = 1) {
    const sitios = { 0: [], 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
    const puntos = (n, dy) => sitios[n].map((hueco) => disco((((hueco - 1) % 3) - 1) * 21, dy + (Math.ceil(hueco / 3) - 2) * 21, 7.6, T0, 0)).join('');
    return en(`<rect x="-41" y="-74" width="90" height="160" rx="16" fill="rgb(0 0 0/.35)"/><rect x="-45" y="-82" width="90" height="164" rx="16" fill="#e2cfa6" stroke="${T0}" stroke-width="4.5"/><rect x="-43" y="-80" width="86" height="154" rx="14" fill="${CREMA}"/>${raya('M-32 -3H32', T0, 4)}${disco(0, -3, 6, '#e0a93a', 3)}${puntos(a, -42)}${puntos(b, 36)}`, x, y, escala, giro);
  }

  function domino() {
    return `${[60, 105, 150].map((r) => `<circle cx="150" cy="170" r="${r}" fill="none" stroke="rgb(255 255 255/.07)" stroke-width="16"/>`).join('')}${azulejo(3, 1, 226, 104, 38, 0.86)}${azulejo(5, 4, 74, 134, -24, 1.02)}${azulejo(6, 6, 172, 222, 12, 1.2)}`;
  }

  function backgammon() {
    const puas = Array.from({ length: 6 }, (_nada, i) => `<path d="M${i * 50} 0H${i * 50 + 50}L${i * 50 + 25} 158Z" fill="${i % 2 ? '#e9c98c' : '#54201a'}"/><path d="M${i * 50} 400H${i * 50 + 50}L${i * 50 + 25} 236Z" fill="${i % 2 ? '#54201a' : '#e9c98c'}"/>`).join('');
    const chapa = (x, y, clara) => `${disco(x + 3, y + 6, 25, 'rgb(0 0 0/.3)', 0)}${disco(x, y, 25, clara ? CREMA : '#c5382b', 4)}<circle cx="${x}" cy="${y}" r="15" fill="none" stroke="${clara ? '#d9b67a' : '#7d1b14'}" stroke-width="4"/>`;
    return `${puas}${[28, 76, 124].map((y) => chapa(75, y, true)).join('')}${[28, 76].map((y) => chapa(225, y, false)).join('')}${chapa(275, 28, true)}${[322, 274].map((y) => chapa(275, y, false)).join('')}${chapa(25, 322, true)}${en(dado(6, 44), 128, 206, 1.06, -16)}${en(dado(3, 44), 214, 176, 0.92, 21)}`;
  }

  function molino() {
    const aspa = `${trazo('M-5 0L-4 -124H4L5 0Z', '#7a4a2a', 3.5)}${trazo('M5 -28H36V-120H5Z', CREMA, 3.5)}${raya('M5 -51H36M5 -74H36M5 -97H36M20 -28V-120', '#c9a978', 3)}`;
    const tablero = [118, 80, 42].map((m) => `<rect x="${-m}" y="${-m}" width="${m * 2}" height="${m * 2}"/>`).join('');
    const pieza = (x, y, color) => `${elipse(x, y + 5, 15, 9, 'rgb(0 0 0/.35)', 0)}${trazo(`M${x - 15} ${y - 4}V${y + 2}A15 9 0 0 0 ${x + 15} ${y + 2}V${y - 4}Z`, color, 3.5)}${elipse(x, y - 4, 15, 9, color, 3.5)}`;
    return `${disco(226, 74, 40, '#ffe08a', 0)}<path d="M-10 262C60 214 120 226 170 240S270 222 310 246V420H-10Z" fill="#3f5a3a"/><g transform="translate(150 304) scale(1 .42)" fill="none" stroke="#f2dcae" stroke-width="6">${tablero}<path d="M0 -118V-42M0 42V118M-118 0H-42M42 0H118"/></g>${trazo('M104 264L120 116H180L196 264C170 276 130 276 104 264Z', '#fffaf0', 4.5)}<path d="M170 118H180L196 264C188 268 180 270 172 271Z" fill="#dccda9"/>${trazo('M112 118C116 84 134 66 150 58C166 66 184 84 188 118Z', '#b8432f', 4.5)}${trazo('M137 268V234A13 13 0 0 1 163 234V268Z', '#7a4a2a')}${trazo('M141 178H159V198H141Z', '#4b87a8', 3.5)}${en([20, 110, 200, 290].map((giro) => `<g transform="rotate(${giro})">${aspa}</g>`).join(''), 150, 112, 0.92)}${disco(150, 112, 9, '#ffc93d')}${pieza(32, 304, CREMA)}${pieza(70, 337, '#2b2636')}${pieza(268, 304, '#2b2636')}${pieza(230, 271, CREMA)}${pieza(150, 354, '#2b2636')}`;
  }

  function adorno() {
    const torre = `${elipse(0, 66, 50, 13, 'rgb(0 0 0/.35)', 0)}${trazo('M-46 58C-46 44 -36 42 -32 34H32C36 42 46 44 46 58C24 70 -24 70 -46 58Z', '#e9d6ae')}${trazo('M-30 34L-22 -32H22L30 34C16 42 -16 42 -30 34Z', CREMA)}<path d="M8 -30H22L30 34C24 38 18 39 12 40Z" fill="#dcc391"/>${trazo('M-32 -32V-62H-18V-50H-7V-62H7V-50H18V-62H32V-32C16 -24 -16 -24 -32 -32Z', CREMA)}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 230" width="680" height="460">${en(azulejo(6, 3, 0, 0, 0), 292, 100, 0.86, 16)}${en(torre, 220, 134, 1.32)}${en(peon('#e5402f', '#ff9c8f'), 138, 146, 1.2)}${en(dado(5), 62, 168, 1.02, -14)}${en(`${disco(3, 7, 25, 'rgb(0 0 0/.3)', 0)}${disco(0, 0, 25, '#ffc93d', 4)}<circle r="15" fill="none" stroke="#b98412" stroke-width="4"/>`, 288, 202, 0.9)}</svg>`;
  }

  return {
    adorno: { color: '#4a5878', dibujo: adorno, suelto: true },
    ajedrez: { color: '#4a5878', dibujo: ajedrez },
    damas: { color: '#b2402f', dibujo: damas },
    flota: { color: '#14649a', dibujo: flota },
    cuatro: { color: '#5a4fd0', dibujo: cuatro },
    reversi: { color: '#1c8052', dibujo: reversi },
    parchis: { color: '#c9851a', dibujo: parchis },
    oca: { color: '#4f8f36', dibujo: oca },
    domino: { color: '#5b5470', dibujo: domino },
    backgammon: { color: '#96532c', dibujo: backgammon },
    molino: { color: '#4f8a94', dibujo: molino },
  };
})();
