const Baraja = (() => {
  const PALOS = ['picas', 'corazones', 'diamantes', 'treboles'];
  const LETRAS = { p: 'picas', h: 'corazones', d: 'diamantes', t: 'treboles', j: 'comodin' };
  const INICIALES = { picas: 'p', corazones: 'h', diamantes: 'd', treboles: 't', comodin: 'j' };
  const FIGURAS = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
  const C = {
    tinta: '#211a2c',
    papel: '#fffdf7',
    crema: '#fbf0d9',
    negro: '#231d30',
    rojo: '#cf2435',
    granate: '#8f1d33',
    oro: '#f2b63c',
    miel: '#c98420',
    azul: '#1f63b5',
    noche: '#26305e',
    cielo: '#9fd0e6',
    verde: '#1c7f4b',
    bosque: '#175239',
    piel: '#f5cfa8',
    rubor: '#e88f77',
    plata: '#dfe7ef',
  };
  const TINTAS = {
    2: { picas: C.negro, corazones: C.rojo, diamantes: C.rojo, treboles: C.negro, comodin: C.negro },
    4: { picas: C.negro, corazones: C.rojo, diamantes: C.azul, treboles: C.verde, comodin: C.negro },
  };
  const ROPAS = {
    picas: { a: C.noche, b: C.oro, c: C.rojo, honda: '#171d3f' },
    corazones: { a: C.rojo, b: C.oro, c: C.noche, honda: C.granate },
    diamantes: { a: '#e07b2c', b: '#2b7d94', c: '#f8dc8c', honda: '#a34f18' },
    treboles: { a: C.verde, b: C.oro, c: '#8d2f55', honda: C.bosque },
  };
  const CABELLOS = {
    picas: { J: '#2d2436', Q: '#2d2436', K: '#c9ced9' },
    corazones: { J: '#d99a3d', Q: '#b5502a', K: '#e7c98d' },
    diamantes: { J: '#a5482a', Q: '#f0c868', K: '#7d4a2c' },
    treboles: { J: '#6d3b22', Q: '#6d3b22', K: '#33283a' },
  };
  const LETRA = "Superclarendon,'Clarendon LT Std','Rockwell Nova',Rockwell,'Bookman Old Style','Roboto Slab','Noto Serif',Georgia,serif";
  const { grupo, vuelta, forma, linea, disco, rama } = Naipes.pinceles(C.tinta);
  const lienzo = (contenido) => Naipes.lienzo(contenido, C.papel, '#cfc8bb');
  let colores = 2;

  const SILUETAS = {
    picas: 'M0 -46C12 -26 43 -11 43 13C43 28 31 36 20 35C13 34 7 30 4 24C5 34 9 41 17 45H-17C-9 41 -5 34 -4 24C-7 30 -13 34 -20 35C-31 36 -43 28 -43 13C-43 -11 -12 -26 0 -46Z',
    corazones: 'M0 44C-13 23 -43 8 -43 -17C-43 -33 -31 -42 -20 -42C-10 -42 -3 -36 0 -27C3 -36 10 -42 20 -42C31 -42 43 -33 43 -17C43 8 13 23 0 44Z',
    diamantes: 'M0 -46C8 -27 20 -12 35 0C20 12 8 27 0 46C-8 27 -20 12 -35 0C-20 -12 -8 -27 0 -46Z',
    treboles: 'M0 -44C13 -44 22 -35 22 -23C22 -17 19 -11 15 -7C19 -9 23 -10 26 -10C37 -10 45 -1 45 10C45 22 36 30 25 30C15 30 8 26 4 19C5 32 9 40 17 45H-17C-9 40 -5 32 -4 19C-8 26 -15 30 -25 30C-36 30 -45 22 -45 10C-45 -1 -37 -10 -26 -10C-23 -10 -19 -9 -15 -7C-19 -11 -22 -17 -22 -23C-22 -35 -13 -44 0 -44Z',
  };
  const BRILLOS = {
    picas: 'M-33 12C-32 -2 -20 -12 -10 -23',
    corazones: 'M-34 -17C-34 -27 -27 -33 -19 -33',
    diamantes: 'M-24 -2C-15 -10 -8 -19 -3 -29',
    treboles: 'M-13 -24C-13 -31 -7 -35 -1 -35',
  };

  const palo = (cual, x, y, escala, color, brillo = true) => grupo(`<path d="${SILUETAS[cual]}" fill="${color}"/>${brillo ? `<path d="${BRILLOS[cual]}" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="6" stroke-linecap="round"/>` : ''}`, `translate(${x} ${y}) scale(${escala})`);

  const IZQ = 71;
  const DER = 129;
  const SITIOS = {
    2: [[100, 62], [100, 246]],
    3: [[100, 62], [100, 154], [100, 246]],
    4: [[IZQ, 66], [DER, 66], [IZQ, 242], [DER, 242]],
    5: [[IZQ, 66], [DER, 66], [100, 154], [IZQ, 242], [DER, 242]],
    6: [[IZQ, 66], [DER, 66], [IZQ, 154], [DER, 154], [IZQ, 242], [DER, 242]],
    7: [[IZQ, 66], [DER, 66], [100, 110], [IZQ, 154], [DER, 154], [IZQ, 242], [DER, 242]],
    8: [[IZQ, 66], [DER, 66], [100, 110], [IZQ, 154], [DER, 154], [100, 198], [IZQ, 242], [DER, 242]],
    9: [[IZQ, 58], [DER, 58], [IZQ, 122], [DER, 122], [100, 154], [IZQ, 186], [DER, 186], [IZQ, 250], [DER, 250]],
    10: [[IZQ, 58], [DER, 58], [100, 90], [IZQ, 122], [DER, 122], [IZQ, 186], [DER, 186], [100, 218], [IZQ, 250], [DER, 250]],
  };

  function numerada(cual, numero, color) {
    const escala = numero < 4 ? 0.64 : numero < 9 ? 0.53 : 0.48;
    return SITIOS[numero].map(([x, y]) => (y > 154 ? grupo(palo(cual, 200 - x, 308 - y, escala, color), 'rotate(180 100 154)') : palo(cual, x, y, escala, color))).join('');
  }

  const voluta = (color) => linea('M0 -58C16 -74 34 -70 34 -56C34 -46 22 -44 20 -53M0 -58C-16 -74 -34 -70 -34 -56C-34 -46 -22 -44 -20 -53', color, 3);

  function as(cual, color) {
    const rayos = vuelta(24, (i) => `<path d="M0 -${i % 2 ? 84 : 78}V-${i % 2 ? 92 : 98}" stroke="${i % 2 ? C.oro : color}" stroke-width="${i % 2 ? 3 : 4}" stroke-linecap="round"/>`);
    const centro = cual === 'picas'
      ? `${grupo(`<path d="${SILUETAS.picas}" fill="none" stroke="${C.oro}" stroke-width="2.4"/>`, 'scale(1.12)')}${palo('picas', 0, -2, 0.5, C.oro, false)}${palo('picas', 0, -2, 0.36, color, false)}`
      : palo(cual, 0, cual === 'corazones' ? -3 : 0, 0.42, C.oro, false) + palo(cual, 0, cual === 'corazones' ? -3 : 0, 0.28, color, false);
    return grupo([
      grupo(rayos, 'scale(.74)'),
      palo(cual, 0, 0, cual === 'picas' ? 1.3 : 1.16, color),
      centro,
      grupo(voluta(C.miel), 'translate(0 -28)'),
      grupo(voluta(C.miel), 'rotate(180) translate(0 -28)'),
    ].join(''), 'translate(100 154)');
  }

  function rostro(pelo, { barba = false, dama = false, mira = 1.5 } = {}) {
    const ojo = (x) => `<ellipse cx="${x + mira}" cy="80" rx="2.3" ry="${dama ? 3 : 2.5}" fill="${C.tinta}"/>${dama ? linea(`M${x + mira - 4} 77Q${x + mira} 73.5 ${x + mira + 4} 77`, C.tinta, 1.8) : ''}`;
    return [
      forma('M82 70C80 92 88 107 100 107S120 92 118 70C114 58 86 58 82 70Z', C.piel, 2.8),
      `<path d="M100 105C111 105 117 91 116 72C113 66 108 63 103 62C110 76 109 94 100 105Z" fill="${C.rubor}" opacity=".32"/>`,
      `<circle cx="${89 + mira}" cy="89" r="3.8" fill="${C.rubor}" opacity=".7"/><circle cx="${110 + mira}" cy="89" r="3.8" fill="${C.rubor}" opacity=".7"/>`,
      ojo(92), ojo(107),
      linea(`M${88 + mira} 73Q${92 + mira} 70.5 ${96 + mira} 73M${103 + mira} 73Q${107 + mira} 70.5 ${111 + mira} 73`, dama ? pelo : C.tinta, 2),
      linea(`M${100 + mira} 81L${102.5 + mira} 88L${99 + mira} 88.6`, '#b8694c', 1.9),
      barba
        ? `${forma('M81 84C78 108 88 128 100 132C112 128 122 108 119 84C116 92 110 92 101 91C90 92 84 92 81 84Z', pelo, 2.8)}${linea('M91 95Q101 90 111 95', C.tinta, 2)}${linea('M95 99Q101 102.5 107 99', C.granate, 3)}${linea('M91 107C92 114 95 120 97 124M109 107C108 114 105 120 103 124M100 109V126', C.tinta, 1.4)}`
        : forma(dama ? `M${95 + mira} 96.5Q${100 + mira} 93.5 ${105 + mira} 96.5Q${100 + mira} 101.5 ${95 + mira} 96.5Z` : `M${95.5 + mira} 97Q${100 + mira} 99.5 ${105 + mira} 96.5`, dama ? C.rojo : 'none', dama ? 1.2 : 2.4),
    ].join('');
  }

  const cenefa = (ropa, cual, color) => [
    `<path d="M42 141L158 127V167L42 181Z" fill="${ropa.b}" stroke="${C.tinta}" stroke-width="2.8"/>`,
    `<path d="M42 146.5L158 132.5M42 175.5L158 161.5" stroke="${ropa.c}" stroke-width="3"/>`,
    [58, 86, 114, 142].map((x) => grupo(palo(cual, 0, 0, 0.17, color, false), `translate(${x} ${(161 - (x - 42) * 0.121 + 2.2).toFixed(1)}) rotate(-7)`)).join(''),
  ].join('');

  function rey(cual, ropa, color) {
    const armas = {
      picas: forma('M139 26L145 40V112H133V40Z', C.plata, 2.6) + linea('M139 40V106', C.azul, 1.8) + forma('M125 110H153V117H125Z', C.oro, 2.4),
      corazones: forma('M137 46H142V126H137Z', C.oro, 2.4) + disco(139.5, 38, 10, ropa.c, 2.6) + linea('M129.5 38H149.5M139.5 28V48', C.oro, 2.6) + forma('M136 20H143V28H136Z', C.oro, 2),
      diamantes: forma('M137 30H142V126H137Z', '#8a5530', 2.4) + forma('M142 34C156 30 160 46 156 62C151 56 146 54 142 55ZM137 38C129 40 129 50 137 52Z', C.plata, 2.6),
      treboles: forma('M137 50H142V126H137Z', C.oro, 2.4) + palo('treboles', 139.5, 38, 0.36, C.tinta, false) + palo('treboles', 139.5, 38, 0.28, C.oro, false),
    }[cual];
    const pelo = CABELLOS[cual].K;
    return [
      forma('M42 172C40 138 58 118 78 112H122C142 118 160 138 158 172Z', ropa.a),
      forma('M84 112L76 172H124L116 112Z', ropa.c),
      [124, 140].map((y) => disco(100, y, 4, C.oro, 2)).join(''),
      linea('M60 128C54 138 50 150 50 166M140 128C146 138 150 150 150 166', ropa.honda, 4),
      forma('M70 112C82 104 118 104 130 112C137 119 134 130 127 131C110 137 90 137 73 131C66 130 63 119 70 112Z', C.papel),
      linea('M75 118v5M84 123v5M116 123v5M125 118v5', C.tinta, 2.8),
      forma('M80 66C70 80 72 104 82 112L90 104V66ZM120 66C130 80 128 104 118 112L110 104V66Z', pelo),
      rostro(pelo, { barba: true }),
      armas,
      rama('M152 160C156 146 152 136 142 130', ropa.a, 15), disco(139.5, 124, 8, C.piel, 2.6),
      forma('M79 66L71 38L87 48L100 27L113 48L129 38L121 66C108 60 92 60 79 66Z', C.oro),
      `<path d="M80 60L75 45L87 53L99 34V57C92 57 86 58 80 60Z" fill="#fff" opacity=".35"/>`,
      disco(71, 37, 4, ropa.a, 2.2), disco(100, 26, 4.6, ropa.a, 2.2), disco(129, 37, 4, ropa.a, 2.2),
      forma('M78 66C92 59 108 59 122 66L121 73C107 67 93 67 79 73Z', ropa.c, 2.6),
      palo(cual, 100, 53, 0.13, color, false),
    ].join('');
  }

  function reina(cual, ropa, color) {
    const pelo = CABELLOS[cual].Q;
    const petalos = (tono, n) => vuelta(n, () => `<ellipse cx="0" cy="-8.5" rx="5.6" ry="7.6" fill="${tono}" stroke="${C.tinta}" stroke-width="2"/>`);
    const flor = {
      picas: grupo(petalos(C.papel, 6), 'translate(58 62)') + disco(58, 62, 4.6, C.oro, 2),
      corazones: grupo(petalos('#f0737a', 5), 'translate(58 62)') + disco(58, 62, 4.6, C.oro, 2),
      diamantes: forma('M58 72C44 66 44 50 48 44L54 51L58 42L62 51L68 44C72 50 72 66 58 72Z', ropa.b, 2.4),
      treboles: grupo(petalos('#e9a3c0', 5), 'translate(58 62)') + disco(58, 62, 4.6, C.oro, 2),
    }[cual];
    return [
      forma('M80 60C62 70 66 100 60 124C76 132 90 126 92 112L108 112C110 126 124 132 140 124C134 100 138 70 120 60Z', pelo),
      linea('M74 82C73 98 71 110 69 119M126 82C127 98 129 110 131 119', C.tinta, 1.6),
      forma('M44 172C44 144 62 126 84 120L100 134L116 120C138 126 156 144 156 172Z', ropa.a),
      forma('M84 119C88 140 92 156 92 172H108C108 156 112 140 116 119L100 134Z', ropa.b),
      forma('M91 104V118C94 126 106 126 109 118V104Z', C.piel, 2.6),
      linea('M86 119C92 130 108 130 114 119', C.oro, 3.6), disco(100, 129, 4.4, ropa.c, 2),
      linea('M62 138C56 146 54 158 54 168M138 138C144 146 146 158 146 168', ropa.honda, 3.4),
      rostro(pelo, { dama: true, mira: -1.5 }),
      forma('M80 78C80 58 92 54 101 56C93 60 88 66 85 76ZM120 78C120 58 108 54 99 56C107 60 112 66 115 76Z', pelo, 2.4),
      linea('M58 70C58 92 61 108 65 122', C.bosque, 3.6), forma('M59 92C50 90 46 84 46 79C54 79 59 84 59 92Z', C.verde, 2),
      flor,
      rama('M52 160C48 146 54 134 62 130', ropa.a, 14), disco(65, 125, 7.4, C.piel, 2.6),
      forma('M80 57C82 48 80 42 77 36L89 42L100 28L111 42L123 36C120 42 118 48 120 57C108 51 92 51 80 57Z', C.oro),
      [[77, 35, 3], [100, 27, 4], [123, 35, 3]].map(([x, y, r]) => disco(x, y, r, C.papel, 2)).join(''),
      palo(cual, 100, 45, 0.13, color, false),
      disco(81, 94, 3, C.oro, 1.8), disco(119, 94, 3, C.oro, 1.8),
    ].join('');
  }

  function jota(cual, ropa, color) {
    const pelo = CABELLOS[cual].J;
    const pluma = { picas: C.rojo, corazones: C.papel, diamantes: C.papel, treboles: '#f3cf73' }[cual];
    return [
      forma('M44 172C44 142 60 122 82 116H118C140 122 156 142 156 172Z', ropa.a),
      `<path d="M100 116H118C140 122 156 142 156 172H100Z" fill="${ropa.b}"/>`,
      linea('M100 116V170', C.tinta, 2.4),
      [[84, 134], [84, 158], [116, 134], [116, 158]].map(([x, y]) => `<path d="M${x} ${y - 9}L${x + 7} ${y}L${x} ${y + 9}L${x - 7} ${y}Z" fill="${x < 100 ? ropa.b : ropa.a}" stroke="${C.tinta}" stroke-width="1.8"/>`).join(''),
      forma('M44 172C44 142 60 122 82 116H118C140 122 156 142 156 172Z', 'none'),
      forma('M80 66C70 78 71 98 76 110C84 112 90 106 90 98V66ZM120 66C130 78 129 98 124 110C116 112 110 106 110 98V66Z', pelo),
      forma('M92 102V116H108V102Z', C.piel, 2.4),
      rostro(pelo, { mira: 1.5 }),
      forma('M74 112C84 118 92 118 100 114C108 118 116 118 126 112L129 122C118 130 108 128 100 124C92 128 82 130 71 122Z', C.papel, 2.6),
      linea('M84 118L82 125M116 118L118 125', C.tinta, 1.6),
      linea('M145 34V134', C.tinta, 8), linea('M145 34V134', '#a5683a', 3.4),
      forma('M145 18L151 36L145 46L139 36Z', C.plata, 2.4),
      forma('M145 46C157 42 160 56 156 66C152 60 149 58 145 58Z', C.plata, 2.4),
      rama('M150 164C156 150 154 138 148 130', ropa.b, 14), disco(145, 124, 7.6, C.piel, 2.6),
      forma('M74 66C68 46 88 34 106 38C124 40 132 54 126 66C110 58 90 58 74 66Z', ropa.a),
      forma('M72 68C90 57 110 57 128 68L126 75C110 66 90 66 74 75Z', ropa.b, 2.6),
      forma('M88 44C78 24 58 22 48 32C52 44 66 52 84 54Z', pluma, 2.6), linea('M82 49C72 40 62 35 54 34', C.tinta, 1.8),
      disco(88, 50, 5, C.oro, 2.2), palo(cual, 110, 50, 0.15, C.papel, false),
    ].join('');
  }

  function figura(cual, letra, color) {
    const ropa = ROPAS[cual];
    const media = { J: jota, Q: reina, K: rey }[letra](cual, ropa, color);
    const mitad = `<g clip-path="url(#m)">${media}</g>`;
    return [
      '<defs><clipPath id="f"><rect x="42" y="16" width="116" height="276" rx="9"/></clipPath><clipPath id="m"><path d="M30 0H170V152L30 168Z"/></clipPath></defs>',
      `<rect x="42" y="16" width="116" height="276" rx="9" fill="${C.crema}"/>`,
      `<g clip-path="url(#f)">${vuelta(16, (i) => (i % 2 ? '' : `<path d="M-22 -170H22L0 0Z" fill="${ropa.b}" opacity=".16"/>`)).replace(/^/, '<g transform="translate(100 154)">').concat('</g>')}${mitad}<g transform="rotate(180 100 154)">${mitad}</g>${cenefa(ropa, cual, color)}</g>`,
      `<rect x="42" y="16" width="116" height="276" rx="9" fill="none" stroke="${color}" stroke-width="2.6"/>`,
    ].join('');
  }

  const estrella = (x, y, radio, color, borde = 0) => `<path d="${Array.from({ length: 10 }, (_nada, i) => {
    const lejos = i % 2 ? radio * 0.44 : radio;
    const angulo = (i * Math.PI) / 5;
    return `${i ? 'L' : 'M'}${(x + Math.sin(angulo) * lejos).toFixed(1)} ${(y - Math.cos(angulo) * lejos).toFixed(1)}`;
  }).join('')}Z" fill="${color}" stroke="${borde ? C.tinta : color}" stroke-width="${borde || 2}" stroke-linejoin="round"/>`;

  function comodin(cual) {
    const [a, b, c] = cual === 2 ? [C.noche, C.azul, C.cielo] : [C.rojo, '#7a2f8f', C.oro];
    return [
      `<circle cx="100" cy="154" r="74" fill="${c}" opacity=".3"/>`,
      grupo(vuelta(12, (i) => `<path d="M-10 -74L0 -96L10 -74Z" fill="${i % 2 ? a : b}"/>`), 'translate(100 154)'),
      grupo(vuelta(9, (i) => forma('M-11 10L0 42L11 10Z', i % 2 ? c : C.papel, 2.4)), 'translate(100 196) scale(1.3 .7)'),
      grupo(rostro(C.tinta, { mira: cual === 2 ? -2 : 2 }), 'translate(-15 53) scale(1.15)'),
      linea('M86 163Q101 178 116 163', C.granate, 3.4),
      forma('M78 134C52 118 34 132 32 162C24 122 50 92 88 114Z', a),
      forma('M122 134C148 118 166 132 168 162C176 122 150 92 112 114Z', b),
      forma('M76 136C72 104 84 80 100 58C116 80 128 104 124 136C108 126 92 126 76 136Z', c),
      forma('M74 140C90 128 110 128 126 140L125 148C110 137 90 137 75 148Z', C.papel, 2.6),
      disco(32, 166, 7, C.oro, 2.6), disco(168, 166, 7, C.oro, 2.6), disco(100, 56, 7, C.oro, 2.6),
      estrella(100, 108, 11, cual === 2 ? C.papel : a, 2.2),
      estrella(54, 252, 8, a), estrella(100, 266, 10, c, 2), estrella(146, 252, 8, b),
      estrella(146, 56, 8, a), estrella(100, 36, 8, b),
    ].join('');
  }

  function indice(leida, color) {
    const letra = FIGURAS[leida.numero] ?? String(leida.numero);
    const marca = leida.palo === 'comodin'
      ? estrella(25, 28, 17, leida.numero === 2 ? C.noche : C.rojo)
      : `<text x="24" y="43" text-anchor="middle" font-family="${LETRA}" font-weight="800" font-size="${letra === '10' ? 40 : 42}" letter-spacing="${letra === '10' ? -5 : 0}" fill="${color}"${letra === '10' ? ' textLength="40" lengthAdjust="spacingAndGlyphs"' : ''}>${letra}</text>${palo(leida.palo, 24, 64, 0.33, color, false)}`;
    return `${marca}<g transform="rotate(180 100 154)">${marca}</g>`;
  }

  function anverso(leida) {
    const color = TINTAS[colores][leida.palo];
    const letra = FIGURAS[leida.numero];
    const dibujo = leida.palo === 'comodin' ? comodin(leida.numero) : letra === 'A' ? as(leida.palo, color) : letra ? grupo(figura(leida.palo, letra, color), 'translate(100 154) scale(.9 .98) translate(-100 -154)') : numerada(leida.palo, leida.numero, color);
    return lienzo(`${dibujo}${indice(leida, color)}`);
  }

  const REVERSOS = { azul: ['#24457f', '#f2c14e', '#162c57'], rojo: ['#a62436', '#f6cf7a', '#701326'], verde: ['#1d6149', '#f2d083', '#103c2d'], tinta: ['#3a2f55', '#e6a94a', '#221a36'] };

  function reverso(tinta = 'azul') {
    const [base, luz, honda] = REVERSOS[tinta] ?? REVERSOS.azul;
    const trama = `<pattern id="a" width="28" height="28" patternUnits="userSpaceOnUse" x="16" y="14"><rect width="28" height="28" fill="${base}"/><path d="M14 0L28 14L14 28L0 14Z" fill="${honda}"/><path d="M14 0L28 14L14 28L0 14Z" fill="none" stroke="${luz}" stroke-width="1.6" stroke-opacity=".75"/><circle cx="14" cy="14" r="3" fill="${luz}"/><circle r="2.2" fill="${luz}"/><circle cx="28" r="2.2" fill="${luz}"/><circle cy="28" r="2.2" fill="${luz}"/><circle cx="28" cy="28" r="2.2" fill="${luz}"/></pattern>`;
    const cuatro = vuelta(4, (i) => palo(PALOS[i], 0, -21, 0.29, i % 2 ? '#f08b7c' : C.papel, false));
    return lienzo(`<defs>${trama}</defs><rect x="11" y="11" width="178" height="286" rx="10" fill="${honda}"/><rect x="16" y="16" width="168" height="276" rx="6" fill="url(#a)" stroke="${luz}" stroke-width="2.6"/><circle cx="100" cy="154" r="47" fill="${honda}" stroke="${luz}" stroke-width="3"/><circle cx="100" cy="154" r="40" fill="${base}" stroke="${luz}" stroke-width="1.4"/><g transform="translate(100 154)">${cuatro}${disco(0, 0, 4.5, luz, 0)}</g>`);
  }

  function leer(carta) {
    if (carta && typeof carta === 'object') return PALOS.includes(carta.palo) || carta.palo === 'comodin' ? { palo: carta.palo, numero: Number(carta.numero ?? 1), copia: carta.copia ?? '' } : null;
    const partes = /^([phdtj])(\d{1,2})([a-z]?)$/.exec(String(carta));
    const numero = Number(partes?.[2]);
    return partes && numero >= 1 && numero <= (partes[1] === 'j' ? 2 : 13) ? { palo: LETRAS[partes[1]], numero, copia: partes[3] } : null;
  }

  const idDe = (carta) => {
    const { palo: cual, numero, copia } = leer(carta);
    return `${INICIALES[cual]}${numero}${copia}`;
  };

  function nombre(carta) {
    const leida = leer(carta);
    if (!leida) return '';
    if (leida.palo === 'comodin') return Nucleo.texto('b.comodin');
    const clave = leida.numero === 1 ? 'b.n1' : `b.f${leida.numero}`;
    return Nucleo.texto('b.carta', { numero: Nucleo.hay(clave) ? Nucleo.texto(clave) : leida.numero, palo: Nucleo.texto(`b.${leida.palo}`) });
  }

  const naipes = Naipes.crear({ leer, id: idDe, molde: ({ palo: cual, numero }) => `${colores}-${cual}-${numero}`, nombre, anverso, reverso, tintas: Object.keys(REVERSOS) });

  function pintarDe(cuantos) {
    colores = Number(cuantos) === 4 ? 4 : 2;
    document.documentElement.toggleAttribute('data-cuatro-colores', colores === 4);
    naipes.redibujar();
  }

  async function recordar() {
    try {
      pintarDe(await trebello.prefs.get('baraja.colores'));
    } catch {
      pintarDe(2);
    }
  }

  function cambiarColores() {
    pintarDe(colores === 4 ? 2 : 4);
    Sonido.tocar('voltear');
    Promise.resolve(trebello.prefs.set('baraja.colores', colores)).catch(() => {});
  }

  return {
    PALOS,
    letra: LETRA,
    colores: C,
    leer,
    id: idDe,
    nombre,
    ...naipes,
    abanico: Naipes.abanico,
    filasDe: Naipes.filasDe,
    simbolo: (cual, tam = 28) => Nucleo.dibujo(`<svg viewBox="-50 -50 100 100" width="${Number(tam)}" height="${Number(tam)}" aria-hidden="true" class="naipe-palo naipe-palo-${cual}"><path d="${SILUETAS[cual]}" fill="currentColor"/></svg>`),
    marcado: (que, tinta) => Naipes.limpiar(que === 'dorso' ? reverso(tinta) : anverso(leer(que))),
    pieza: { palo, estrella, figura: (cual, letra) => figura(cual, letra, TINTAS[colores][cual]) },
    tintaDe: (cual) => TINTAS[colores][cual],
    cuantosColores: () => colores,
    pintarDe,
    recordar,
    menu: () => ({ icono: 'mazo', etiqueta: Nucleo.texto(colores === 4 ? 'b.colores.dos' : 'b.colores.cuatro'), alPulsar: cambiarColores }),
    css: `${Naipes.css}
.naipe-palo-picas,.naipe-palo-treboles{color:${C.negro}}
.naipe-palo-corazones,.naipe-palo-diamantes{color:${C.rojo}}
[data-cuatro-colores] .naipe-palo-treboles{color:${C.verde}}
[data-cuatro-colores] .naipe-palo-diamantes{color:${C.azul}}
`,
  };
})();
