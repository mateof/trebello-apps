const Baraja = (() => {
  const PALOS = ['oros', 'copas', 'espadas', 'bastos'];
  const ANCHO = 200;
  const ALTO = 308;
  const C = {
    tinta: '#241a2e',
    papel: '#fdf6e4',
    rojo: '#d63d2a',
    granate: '#9c2320',
    oro: '#f4b32f',
    miel: '#d88a1c',
    azul: '#25589a',
    noche: '#1b3560',
    cielo: '#a8d2e4',
    verde: '#3f8f56',
    bosque: '#22613c',
    piel: '#f3cba0',
    rubor: '#e79a78',
    crema: '#fff9ec',
    cuero: '#8a4a26',
    plata: '#dfe9ee',
  };
  const TONOS = {
    oros: { a: C.oro, b: C.rojo, c: C.azul, sombra: C.miel, tinta: '#b5651a' },
    copas: { a: C.rojo, b: C.azul, c: C.oro, sombra: C.granate, tinta: '#b32c20' },
    espadas: { a: C.azul, b: C.rojo, c: C.oro, sombra: C.noche, tinta: '#1f4c86' },
    bastos: { a: C.verde, b: C.oro, c: C.rojo, sombra: C.bosque, tinta: '#28693f' },
  };
  const PELAJES = { oros: ['#f7e6c4', '#d9b06a'], copas: ['#b4632f', '#5a2c18'], espadas: ['#e4e6ec', '#8b93a8'], bastos: ['#4a3a44', '#241a2e'] };
  const LETRA = "Superclarendon,'Clarendon LT Std','Rockwell Nova',Rockwell,'Bookman Old Style','Roboto Slab','Noto Serif',Georgia,serif";

  const grupo = (contenido, movimiento) => `<g transform="${movimiento}">${contenido}</g>`;
  const forma = (d, relleno, grosor = 3, extra = '') => `<path d="${d}" fill="${relleno}" stroke="${C.tinta}" stroke-width="${grosor}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const linea = (d, color = C.tinta, grosor = 2.4) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const disco = (x, y, r, relleno, grosor = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${relleno}"${grosor ? ` stroke="${C.tinta}" stroke-width="${grosor}"` : ''}/>`;
  const rama = (d, color, ancho, borde = 3) => `${linea(d, C.tinta, ancho + borde * 2)}${linea(d, color, ancho)}`;
  const vuelta = (n, trazo) => Array.from({ length: n }, (_nada, i) => grupo(trazo(i), `rotate(${(360 / n) * i})`)).join('');

  function oro(detalle = 1) {
    return [
      disco(0, 0, 46, C.miel, 4),
      disco(-1, -2, 42.5, C.oro, 0),
      `<circle r="35" fill="none" stroke="${C.rojo}" stroke-width="4" stroke-dasharray="${detalle > 1 ? '3.6 5.56' : '6.2 7.55'}"/>`,
      disco(0, 0, 28, C.crema, 3),
      vuelta(8, (i) => `<path d="M0 -5C6 -12 6 -19 0 -25C-6 -19 -6 -12 0 -5Z" fill="${i % 2 ? C.azul : C.rojo}"/>`),
      disco(0, 0, 7.5, C.oro, 2.6),
      `<path d="M-33 -23A41 41 0 0 1 -8 -40" fill="none" stroke="#fff3cd" stroke-width="4.5" stroke-linecap="round"/>`,
    ].join('');
  }

  function copa(detalle = 1) {
    return [
      forma('M-23 43C-23 35 -10 33 -7 26L7 26C10 33 23 35 23 43Z', C.oro),
      forma('M-7 27C-10 20 -10 16 -6 12L6 12C10 16 10 20 7 27Z', C.azul),
      forma('M-33 -34C-35 -2 -22 14 0 14S35 -2 33 -34Z', C.rojo),
      `<path d="M-26 -30C-27 -8 -19 5 -7 9C-16 -2 -19 -14 -18 -30Z" fill="#f07a5e"/>`,
      forma('M-34 -10C-20 -3 20 -3 34 -10L32 0C18 7 -18 7 -32 0Z', C.oro, 2.6),
      [-18, 0, 18].map((x) => disco(x, x ? -1.6 : 0.4, 3.4, C.azul, 1.6)).join(''),
      `<ellipse cx="0" cy="-34" rx="34" ry="9.5" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3"/>`,
      `<ellipse cx="0" cy="-33.4" rx="25" ry="5" fill="${C.granate}"/>`,
      detalle > 1 ? forma('M-33 -22C-54 -28 -52 4 -27 -2M33 -22C54 -28 52 4 27 -2', 'none', 5) : '',
    ].join('');
  }

  function espada(largo = 100) {
    const punta = -largo / 2;
    const guarda = largo / 2 - 27;
    return [
      forma(`M0 ${punta}L8.6 ${punta + 15}L7 ${guarda}H-7L-8.6 ${punta + 15}Z`, C.plata),
      `<path d="M0 ${punta + 3}L-6.4 ${punta + 15.5}L-5.2 ${guarda - 1.5}H0Z" fill="#fff"/><path d="M0 ${punta + 3}L6.4 ${punta + 15.5}L5.2 ${guarda - 1.5}H1.5Z" fill="${C.cielo}"/>`,
      linea(`M0 ${punta + 14}V${guarda - 6}`, C.azul, 2),
      forma(`M-19 ${guarda - 5}C-12 ${guarda + 2} 12 ${guarda + 2} 19 ${guarda - 5}C23 ${guarda + 3} 14 ${guarda + 9} 7 ${guarda + 8}H-7C-14 ${guarda + 9} -23 ${guarda + 3} -19 ${guarda - 5}Z`, C.oro),
      forma(`M-4.5 ${guarda + 8}H4.5V${guarda + 20}H-4.5Z`, C.rojo, 2.6),
      linea(`M-4 ${guarda + 12}L4 ${guarda + 10}M-4 ${guarda + 17}L4 ${guarda + 15}`, C.oro, 1.8),
      disco(0, guarda + 22.5, 5.4, C.oro, 2.6),
    ].join('');
  }

  function basto(largo = 100) {
    const m = largo / 2;
    const alto = (parte) => (parte * m).toFixed(1);
    const tocon = (x, parte, giro, tam = 1) => grupo(`${forma('M-6.5 6L-5.5 -8H5.5L6.5 6Z', C.verde, 2.8)}<ellipse cx="0" cy="-8.5" rx="6.6" ry="4.2" fill="${C.oro}" stroke="${C.tinta}" stroke-width="2.4"/><ellipse cx="0" cy="-8.5" rx="2.4" ry="1.4" fill="${C.rojo}"/>`, `translate(${x} ${alto(parte)}) rotate(${giro}) scale(${tam})`);
    return [
      tocon(-13, -0.44, -62),
      tocon(13.5, -0.2, 60),
      tocon(-8.5, 0.18, -66, 0.85),
      forma(`M-15 ${alto(-0.84)}C-20 ${alto(-0.6)} -14 ${alto(-0.52)} -15.5 ${alto(-0.36)}C-17 ${alto(-0.22)} -10 ${alto(-0.1)} -9.5 ${alto(0.12)}C-10 ${alto(0.34)} -6 ${alto(0.5)} -5.5 ${alto(0.9)}C-5 ${m} 5 ${m} 5.5 ${alto(0.9)}C6 ${alto(0.56)} 9 ${alto(0.3)} 8.5 ${alto(0.1)}C9 ${alto(-0.06)} 17 ${alto(-0.16)} 15.5 ${alto(-0.36)}C14 ${alto(-0.52)} 20 ${alto(-0.62)} 16 ${alto(-0.84)}Z`, C.verde),
      `<path d="M-11 ${alto(-0.74)}C-14 ${alto(-0.56)} -9 ${alto(-0.44)} -10.5 ${alto(-0.32)}C-11 ${alto(-0.16)} -5.5 ${alto(0)} -5.5 ${alto(0.16)}C-5 ${alto(0.4)} -3 ${alto(0.6)} -2.5 ${alto(0.86)}C-.5 ${alto(0.5)} -1 ${alto(0.1)} -4 ${alto(-0.2)}C-6 ${alto(-0.4)} -4 ${alto(-0.6)} -5 ${alto(-0.72)}Z" fill="#7fc47f"/>`,
      `<ellipse cx=".5" cy="${alto(-0.85)}" rx="16" ry="7" fill="${C.oro}" stroke="${C.tinta}" stroke-width="2.8"/><ellipse cx=".5" cy="${alto(-0.85)}" rx="9" ry="3.6" fill="none" stroke="${C.miel}" stroke-width="1.8"/><ellipse cx=".5" cy="${alto(-0.85)}" rx="3" ry="1.3" fill="${C.rojo}"/>`,
      linea(`M7 ${alto(-0.56)}C10 ${alto(-0.46)} 8 ${alto(-0.36)} 7 ${alto(-0.26)}M3 ${alto(0.02)}C5 ${alto(0.16)} 4 ${alto(0.28)} 3 ${alto(0.4)}`, C.bosque, 2.4),
    ].join('');
  }

  const TRAZO = { oros: () => oro(), copas: () => copa(), espadas: (largo) => espada(largo), bastos: (largo) => basto(largo) };
  const redondo = (palo) => palo === 'oros' || palo === 'copas';

  const SITIOS_REDONDOS = {
    2: [0.9, [[100, 92], [100, 216]]],
    3: [0.76, [[100, 76], [100, 154], [100, 232]]],
    4: [0.74, [[62, 96], [138, 96], [62, 212], [138, 212]]],
    5: [0.7, [[62, 88], [138, 88], [100, 154], [62, 220], [138, 220]]],
    6: [0.68, [[62, 78], [138, 78], [62, 154], [138, 154], [62, 230], [138, 230]]],
    7: [0.55, [[62, 76], [138, 76], [100, 115], [62, 154], [138, 154], [62, 232], [138, 232]]],
    8: [0.55, [[62, 76], [138, 76], [100, 115], [62, 154], [138, 154], [100, 193], [62, 232], [138, 232]]],
    9: [0.5, [[50, 78], [100, 78], [150, 78], [50, 154], [100, 154], [150, 154], [50, 230], [100, 230], [150, 230]]],
  };
  const SITIOS_LARGOS = {
    2: [200, 1.12, [[68, 154], [132, 154]]],
    3: [190, 1, [[51, 154], [100, 154], [149, 154]]],
    4: [100, 1.12, [[66, 94], [134, 94], [66, 214], [134, 214]]],
    5: [98, 1.02, [[52, 92], [148, 92], [100, 154], [52, 216], [148, 216]]],
    6: [100, 1.02, [[52, 94], [100, 94], [148, 94], [52, 214], [100, 214], [148, 214]]],
    7: [98, 0.78, [[43, 98], [81, 98], [119, 98], [157, 98], [58, 214], [100, 214], [142, 214]]],
    8: [98, 0.78, [[43, 95], [81, 95], [119, 95], [157, 95], [43, 213], [81, 213], [119, 213], [157, 213]]],
    9: [71, 0.82, [[52, 76], [100, 76], [148, 76], [52, 155], [100, 155], [148, 155], [52, 234], [100, 234], [148, 234]]],
  };

  const COPAS = { 2: 1.32, 4: 1.2, 6: 1.04, 9: 1.06 };

  function numerada(palo, numero) {
    if (redondo(palo)) {
      const [escala, puntos] = SITIOS_REDONDOS[numero];
      return puntos.map(([x, y]) => grupo(TRAZO[palo](), `translate(${x} ${y}) scale(${palo === 'copas' ? escala * (COPAS[numero] ?? 1) : escala})`)).join('');
    }
    const [largo, escala, puntos] = SITIOS_LARGOS[numero];
    return puntos.map(([x, y]) => grupo(TRAZO[palo](largo / escala), `translate(${x} ${y}) scale(${escala})`)).join('');
  }

  const hoja = (x, y, giro, color = C.verde) => grupo(`${forma('M0 0C-9 -8 -9 -20 0 -30C9 -20 9 -8 0 0Z', color, 2.6)}${linea('M0 -4V-22', C.bosque, 1.8)}`, `translate(${x} ${y}) rotate(${giro})`);

  function as(palo) {
    if (palo === 'oros') {
      const laurel = [-1, 1].map((lado) => [0, 1, 2, 3, 4, 5].map((i) => {
        const a = (100 + i * 27) * (Math.PI / 180);
        return hoja(100 + lado * -Math.cos(a) * -75, 154 + Math.sin(a) * 75, lado * (-128 + i * 27) + (lado > 0 ? 0 : 0), i % 2 ? C.verde : '#6bb06c');
      }).join('')).join('');
      return `${laurel}${grupo(oro(2), 'translate(100 150) scale(1.34)')}${forma('M58 236C80 222 120 222 142 236L150 262C124 247 76 247 50 262Z', C.rojo)}${linea('M66 240C84 232 116 232 134 240', '#f58a6c', 2.6)}`;
    }
    if (palo === 'copas') {
      return [
        hoja(56, 236, -62), hoja(144, 236, 62), hoja(50, 214, -30, '#6bb06c'), hoja(150, 214, 30, '#6bb06c'),
        grupo(copa(2), 'translate(100 166) scale(1.86)'),
        forma('M100 98C84 90 82 70 100 52C118 70 116 90 100 98Z', C.oro),
        `<path d="M100 93C91 87 91 76 100 66C109 76 109 87 100 93Z" fill="${C.rojo}"/>`,
        linea('M72 78L64 68M128 78L136 68M66 94L54 90M134 94L146 90', C.miel, 4),
      ].join('');
    }
    if (palo === 'espadas') {
      return [
        forma('M52 182L30 196L42 206L34 222L64 208Z', C.granate),
        forma('M148 182L170 196L158 206L166 222L136 208Z', C.granate),
        grupo(espada(124), 'translate(100 154) scale(1.84)'),
        forma('M46 178C80 162 120 162 154 178L150 206C118 191 82 191 50 206Z', C.rojo),
        linea('M56 184C84 172 116 172 144 184', '#f58a6c', 2.6),
        hoja(62, 262, -48), hoja(138, 262, 48),
      ].join('');
    }
    return [
      grupo(basto(122), 'translate(102 156) rotate(13) scale(1.8)'),
      hoja(60, 124, -40, '#6bb06c'), hoja(62, 128, -92), hoja(150, 146, 58, '#6bb06c'), hoja(150, 152, 108), hoja(62, 262, -48), hoja(118, 266, 58),
    ].join('');
  }

  function cara(x, y, { barba, pelo = C.cuero, mira = 0 } = {}) {
    return [
      forma(`M${x - 17} ${y - 8}C${x - 18} ${y + 14} ${x - 9} ${y + 24} ${x} ${y + 24}S${x + 18} ${y + 14} ${x + 17} ${y - 8}C${x + 12} ${y - 22} ${x - 12} ${y - 22} ${x - 17} ${y - 8}Z`, C.piel, 2.8),
      `<circle cx="${x - 10 + mira}" cy="${y + 8}" r="4" fill="${C.rubor}" opacity=".75"/><circle cx="${x + 10 + mira}" cy="${y + 8}" r="4" fill="${C.rubor}" opacity=".75"/>`,
      `<circle cx="${x - 6.5 + mira}" cy="${y}" r="2.2" fill="${C.tinta}"/><circle cx="${x + 6.5 + mira}" cy="${y}" r="2.2" fill="${C.tinta}"/>`,
      linea(`M${x - 11 + mira} ${y - 5.5}Q${x - 6.5 + mira} ${y - 8.5} ${x - 3 + mira} ${y - 5.5}M${x + 3 + mira} ${y - 5.5}Q${x + 6.5 + mira} ${y - 8.5} ${x + 11 + mira} ${y - 5.5}`, C.tinta, 2),
      barba
        ? `${forma(`M${x - 17} ${y + 4}C${x - 19} ${y + 26} ${x - 8} ${y + 42} ${x} ${y + 42}S${x + 19} ${y + 26} ${x + 17} ${y + 4}C${x + 12} ${y + 12} ${x + 6} ${y + 9} ${x} ${y + 9}S${x - 12} ${y + 12} ${x - 17} ${y + 4}Z`, barba, 2.8)}${linea(`M${x - 5} ${y + 15.5}Q${x} ${y + 18.5} ${x + 5} ${y + 15.5}`, C.granate, 2.8)}${linea(`M${x - 8} ${y + 24}L${x - 5} ${y + 33}M${x} ${y + 25}V${y + 36}M${x + 8} ${y + 24}L${x + 5} ${y + 33}`, C.tinta, 1.5)}`
        : linea(`M${x - 4 + mira} ${y + 13}Q${x + mira} ${y + 16.5} ${x + 4 + mira} ${y + 13}`, C.granate, 2.6),
      linea(`M${x + mira} ${y + 1}L${x + 2 + mira} ${y + 7}L${x - 1 + mira} ${y + 7.5}`, C.tinta, 1.7),
    ].join('');
  }

  const emblema = (palo, x, y, escala, giro = 0) => grupo(redondo(palo) ? TRAZO[palo]() : TRAZO[palo](118), `translate(${x} ${y}) rotate(${giro}) scale(${escala})`);

  const suelo = (tono) => `<path d="M24 276C52 266 148 266 176 276L176 284H24Z" fill="${tono}" opacity=".22"/>${linea('M30 279H170', C.tinta, 2.4)}${linea('M44 279l-5 -8M50 279l1 -9M150 279l5 -8M156 279l6 -5', C.bosque, 2.4)}`;

  function sota(palo) {
    const t = TONOS[palo];
    const rombos = [[82, 142], [82, 170], [118, 142], [118, 170]].map(([x, y]) => `<path d="M${x} ${y - 9}L${x + 7} ${y}L${x} ${y + 9}L${x - 7} ${y}Z" fill="${x < 100 ? t.c : C.crema}" stroke="${C.tinta}" stroke-width="1.6"/>`).join('');
    const pluma = `${forma('M118 52C132 40 152 38 160 50C152 58 134 64 120 62Z', palo === 'espadas' ? C.oro : C.crema, 2.6)}${linea('M122 58C134 52 146 49 155 51', C.tinta, 1.7)}`;
    return [
      suelo(t.a),
      forma('M70 118C44 150 42 214 52 250L78 236L122 236L150 250C158 212 156 150 130 118Z', t.sombra),
      linea('M58 160C54 190 56 216 60 238M142 160C146 190 144 216 140 238', C.tinta, 1.8),
      rama('M86 204L84 236L83 266', t.b, 15),
      rama('M114 204L116 236L117 266', t.c, 15),
      forma('M92 262L91 279H62C62 270 72 268 76 262Z', C.cuero, 2.8),
      forma('M108 262L109 279H138C138 270 128 268 124 262Z', C.cuero, 2.8),
      forma('M72 116C64 146 66 172 60 208C74 216 88 214 100 210V112Z', t.a),
      forma('M128 116C136 146 134 172 140 208C126 216 112 214 100 210V112Z', t.b),
      rombos,
      forma('M66 178C88 184 112 184 134 178L135 188C112 195 88 195 65 188Z', C.oro, 2.6),
      forma('M93 180H107V193H93Z', C.crema, 2.2),
      rama('M126 124C148 136 154 156 134 176', t.b, 15),
      disco(132, 179, 7.5, C.piel, 2.6),
      emblema(palo, palo === 'oros' ? 46 : palo === 'copas' ? 46 : 44, redondo(palo) ? 96 : 118, redondo(palo) ? 0.6 : 0.98, redondo(palo) ? 0 : -6),
      rama('M75 124C64 138 56 142 50 138', t.a, 15),
      disco(47, redondo(palo) ? 130 : 138, 8, C.piel, 2.6),
      forma('M76 114C86 122 114 122 124 114L122 126C110 134 90 134 78 126Z', C.crema, 2.6),
      linea('M88 122L86 130M100 124V132M112 122L114 130', C.tinta, 1.6),
      forma('M80 76C70 88 72 108 80 116L90 106V76ZM120 76C130 88 128 108 120 116L110 106V76Z', PELOS[palo]),
      cara(100, 88, {}),
      forma('M76 74C74 54 92 46 104 48C122 48 130 60 126 74C110 66 92 66 76 74Z', t.b),
      forma('M74 76C90 66 112 66 128 75L127 82C110 73 92 73 75 83Z', t.c, 2.6),
      pluma,
    ].join('');
  }

  const PELOS = { oros: '#c8792b', copas: '#5a2c1c', espadas: '#2c2231', bastos: '#a04a22' };

  function caballo(palo) {
    const t = TONOS[palo];
    const [pelaje, crin] = PELAJES[palo];
    return [
      suelo(t.a),
      forma('M154 190C174 192 178 222 168 252C162 244 164 236 158 232C160 220 158 210 150 206Z', crin),
      rama('M136 212C146 224 142 238 136 246L138 266', crin === C.tinta ? '#3a2d36' : crin, 11),
      rama('M88 212L92 238L88 266', crin === C.tinta ? '#3a2d36' : crin, 11),
      forma('M64 176C78 168 130 172 150 178C164 186 164 210 152 222C132 228 92 228 74 218C60 208 58 188 64 176Z', pelaje),
      rama('M148 212C156 228 150 240 146 248L150 268', pelaje, 12),
      rama('M72 210C62 220 50 220 46 230L54 246', pelaje, 12),
      forma('M144 264H157L161 278H142Z', C.tinta, 2),
      forma('M132 263H144L147 277H130Z', C.tinta, 2),
      forma('M82 263H94L97 277H79Z', C.tinta, 2),
      forma('M48 242L60 239L65 252L52 257Z', C.tinta, 2),
      forma('M96 180C92 158 82 138 66 122L60 106L52 118C42 122 34 136 24 152C20 160 24 168 32 168C40 168 46 160 54 158C56 170 58 184 66 204Z', pelaje),
      forma('M60 108C78 110 98 136 104 172C96 176 92 176 88 172C92 164 84 162 82 158C86 150 76 148 74 144C76 136 68 134 64 130C66 122 60 120 58 118Z', crin, 2.8),
      `<circle cx="47" cy="134" r="3" fill="${C.tinta}"/>`,
      linea('M29 157L31 160M27 163C31 164 34 163 37 161', C.tinta, 2.2),
      linea('M39 140L48 158M33 148C42 154 50 152 58 146', t.b, 4.2),
      linea('M58 148C72 160 86 162 104 152', t.b, 4.2),
      forma('M88 172C104 166 128 168 140 176L144 208C124 214 104 212 90 206Z', t.b),
      linea('M93 200C108 206 126 207 142 202', C.oro, 4),
      forma('M132 116C156 128 166 158 164 188C152 184 142 184 134 178Z', t.sombra),
      rama('M112 170C108 188 104 198 100 212', t.c, 17),
      forma('M108 210L106 232H82C82 224 92 222 94 208Z', C.cuero, 2.8),
      forma('M92 116C86 136 92 154 90 176C104 184 126 184 138 176C138 154 142 134 134 116C122 110 104 110 92 116Z', t.a),
      linea('M113 116V178', C.tinta, 2),
      [128, 142, 156].map((y) => disco(113, y, 3.2, C.oro, 1.8)).join(''),
      forma('M89 164C104 170 124 170 138 164L138 173C124 179 104 179 89 173Z', C.oro, 2.6),
      emblema(palo, redondo(palo) ? 156 : 158, redondo(palo) ? 84 : 92, redondo(palo) ? 0.54 : 0.92, redondo(palo) ? 0 : 8),
      rama('M130 124C142 132 150 130 154 120', t.a, 14),
      disco(156, redondo(palo) ? 114 : 118, 7.5, C.piel, 2.6),
      rama('M96 126C88 138 88 146 98 152', t.a, 14),
      disco(101, 153, 7, C.piel, 2.6),
      forma('M94 112C104 120 122 120 132 112L131 122C120 129 106 129 96 122Z', C.crema, 2.4),
      forma('M96 74C88 86 90 102 96 110L104 102V74ZM130 74C138 86 136 102 130 110L122 102V74Z', PELOS[palo]),
      grupo(cara(100, 88, { mira: -2 }), 'translate(23 9) scale(.9)'),
      forma('M88 72C96 62 130 62 138 72C142 76 138 80 132 78C122 73 104 73 94 78C88 80 84 76 88 72Z', t.b, 2.8),
      forma('M96 68C96 48 130 48 130 68C120 63 106 63 96 68Z', t.b, 2.8),
      forma('M98 60C86 46 68 48 62 58C70 66 86 68 97 66Z', palo === 'oros' ? C.crema : C.oro, 2.6),
      linea('M93 62C84 56 74 55 67 58', C.tinta, 1.7),
    ].join('');
  }

  function rey(palo) {
    const t = TONOS[palo];
    const barbas = { oros: '#e9d9b8', copas: '#7a3b1f', espadas: '#d9dde6', bastos: '#2f2430' };
    const colas = [[60, 262], [80, 266], [120, 266], [140, 262]].map(([x, y]) => linea(`M${x} ${y}v7`, C.tinta, 3.4)).join('');
    const borde = [148, 176, 204, 232].map((y, i) => linea(`M${84 - i * 1.5} ${y}v7M${116 + i * 1.5} ${y}v7`, C.tinta, 3)).join('');
    return [
      suelo(t.a),
      forma('M70 118C46 148 36 220 34 272C60 284 140 284 166 272C164 220 154 148 130 118Z', t.a),
      linea('M58 156C50 190 46 226 45 256M142 156C150 190 154 226 155 256', t.sombra, 4),
      forma('M88 120C84 170 78 220 74 280H126C122 220 116 170 112 120Z', t.b),
      [168, 198, 228].map((y) => grupo(`<path d="M0 -11L8 0L0 11L-8 0Z" fill="${t.c}" stroke="${C.tinta}" stroke-width="2"/>`, `translate(100 ${y})`)).join(''),
      forma('M80 122C78 170 70 226 64 276L78 280C84 226 90 170 91 122ZM120 122C122 170 130 226 136 276L122 280C116 226 110 170 109 122Z', C.crema, 2.6),
      borde,
      forma('M34 262C62 274 138 274 166 262L167 275C140 287 60 287 33 275Z', C.crema, 2.8),
      colas,
      forma('M92 268L90 281H72C72 274 80 274 82 268ZM108 268L110 281H128C128 274 120 274 118 268Z', C.cuero, 2.4),
      emblema(palo, redondo(palo) ? 152 : 156, redondo(palo) ? 108 : 122, redondo(palo) ? 0.62 : 1.06, redondo(palo) ? 0 : 5),
      rama('M128 132C140 148 150 152 154 144', t.a, 18),
      disco(155, redondo(palo) ? 141 : 146, 8.5, C.piel, 2.6),
      rama('M72 132C56 150 58 168 82 172', t.a, 18),
      forma('M76 163L84 162L86 180L77 181Z', C.crema, 2.4),
      disco(90, 172, 8.5, C.piel, 2.6),
      forma('M66 118C78 108 122 108 134 118C140 128 134 138 126 142C112 150 88 150 74 142C66 138 60 128 66 118Z', C.crema),
      linea('M76 126v6M90 134v7M110 134v7M124 126v6', C.tinta, 3),
      forma('M80 70C68 84 70 108 80 118L92 108V72ZM120 70C132 84 130 108 120 118L108 108V72Z', barbas[palo]),
      cara(100, 86, { barba: barbas[palo] }),
      forma('M76 72L68 40L86 54L100 32L114 54L132 40L124 72C108 65 92 65 76 72Z', C.oro),
      [[68, 39], [100, 31], [132, 39]].map(([x, y]) => disco(x, y, 4.6, t.b === C.oro ? C.rojo : t.b, 2.4)).join(''),
      forma('M75 72C92 63 108 63 125 72L124 80C108 72 92 72 76 80Z', C.miel, 2.6),
      [[86, 71.5], [100, 69.5], [114, 71.5]].map(([x, y], i) => disco(x, y, 3, i === 1 ? C.rojo : C.azul, 1.6)).join(''),
    ].join('');
  }

  function comodin(cual) {
    const [a, b, c] = cual === 2 ? [C.azul, C.oro, C.verde] : [C.rojo, C.verde, C.oro];
    const pico = (d, color, x, y) => `${forma(d, color)}${disco(x, y, 6, C.oro, 2.6)}`;
    return [
      vuelta(12, (i) => `<path d="M-9 0L0 -92L9 0Z" fill="${i % 2 ? c : a}" opacity=".16"/>`).replace(/^/, '<g transform="translate(100 150)">').concat('</g>'),
      grupo(oro(), 'translate(44 218) scale(.44)'), grupo(copa(), 'translate(156 220) scale(.46)'), grupo(espada(80), 'translate(38 124) rotate(-20) scale(.7)'), grupo(basto(80), 'translate(162 124) rotate(20) scale(.7)'),
      rama('M88 206L78 238L84 268', a, 15), rama('M112 206L122 238L116 268', b, 15),
      pico('M76 262C88 262 92 270 90 279H64C54 280 50 270 58 264C62 270 70 268 76 262Z', b, 55, 262),
      pico('M124 262C112 262 108 270 110 279H136C146 280 150 270 142 264C138 270 130 268 124 262Z', a, 145, 262),
      forma('M100 126C84 124 76 132 74 148L66 206L78 218L88 206L100 220Z', b), forma('M100 126C116 124 124 132 126 148L134 206L122 218L112 206L100 220Z', a),
      [150, 170, 190].map((y) => disco(100, y, 4, C.oro, 2)).join(''),
      rama('M78 140C62 150 56 166 62 180', a, 14), rama('M122 140C138 150 144 166 138 180', b, 14),
      disco(62, 184, 7.5, C.piel, 2.6), disco(138, 184, 7.5, C.piel, 2.6),
      vuelta(8, (i) => forma('M-9 8L0 32L9 8Z', i % 2 ? c : C.crema, 2.4)).replace(/^/, '<g transform="translate(100 122) scale(1 .62)">').concat('</g>'),
      cara(100, 92, { mira: cual === 2 ? 2 : -2 }),
      linea('M91 104Q100 114 109 104', C.granate, 3),
      forma('M80 82C64 76 50 82 44 100C40 70 60 52 84 60Z', a), forma('M120 82C136 76 150 82 156 100C160 70 140 52 116 60Z', b), forma('M78 82C76 58 88 40 108 30C102 48 124 58 122 82C108 74 92 74 78 82Z', c),
      disco(44, 103, 6, C.oro, 2.6), disco(156, 103, 6, C.oro, 2.6), disco(110, 28, 6, C.oro, 2.6),
    ].join('');
  }

  const CORTES = { oros: [], copas: [100], espadas: [76, 124], bastos: [58, 100, 142] };

  function marco(palo, color) {
    const huecos = CORTES[palo] ?? [];
    const lado = (y) => {
      let x = 23;
      let d = '';
      for (const corte of huecos) {
        d += `M${x} ${y}H${corte - 7}`;
        x = corte + 7;
      }
      return `${d}M${x} ${y}H177`;
    };
    return `<g fill="none" stroke="${color}" stroke-width="3.2" stroke-linecap="round"><path d="${lado(12)}"/><path d="${lado(296)}"/><path d="M23 12A11 11 0 0 0 12 23V285A11 11 0 0 0 23 296M177 12A11 11 0 0 1 188 23V285A11 11 0 0 1 177 296"/></g>`;
  }

  function indice(numero, color) {
    const ancho = numero > 9 ? 51 : 36;
    const marca = (movimiento) => `<g transform="${movimiento}"><path d="M8 8H${ancho}V43Q${ancho} 49 ${ancho - 6} 49H8Z" fill="${C.papel}"/><text x="${numero > 9 ? 28 : 21}" y="44" text-anchor="middle" font-family="${LETRA}" font-weight="800" font-size="40" letter-spacing="-3" fill="${color}">${numero}</text></g>`;
    return `${marca('')}${marca('rotate(180 100 154)')}`;
  }

  function lienzo(contenido, fondo = C.papel) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ANCHO} ${ALTO}" width="${ANCHO * 2}" height="${ALTO * 2}"><rect x=".75" y=".75" width="198.5" height="306.5" rx="15" fill="${fondo}" stroke="#cbbb98" stroke-width="1.5"/>${contenido}</svg>`;
  }

  function anverso(palo, numero) {
    if (palo === 'comodin') return lienzo(`${marco('oros', C.tinta)}${comodin(numero)}`);
    const color = TONOS[palo].tinta;
    const personaje = { 1: as, 10: sota, 11: caballo, 12: rey }[numero];
    const figura = personaje ? grupo(personaje(palo), 'translate(100 153) scale(.9) translate(-100 -156)') : numerada(palo, numero);
    return lienzo(`${marco(palo, color)}${figura}${indice(numero, color)}`);
  }

  const REVERSOS = { rojo: ['#a92a22', '#f4b32f', '#7f1b1a'], azul: ['#214f8a', '#a8d2e4', '#16355f'], verde: ['#22613c', '#f4d58a', '#154428'], tinta: ['#33273f', '#d88a1c', '#1f1628'] };

  function reverso(tinta = 'rojo') {
    const [base, luz, honda] = REVERSOS[tinta] ?? REVERSOS.rojo;
    const azulejo = `<pattern id="a" width="44" height="44" patternUnits="userSpaceOnUse" x="12" y="22"><rect width="44" height="44" fill="${base}"/><path d="M22 3L27.5 13.5L38 8.5L32.5 18.5L42 22L32.5 25.5L38 35.5L27.5 30.5L22 41L16.5 30.5L6 35.5L11.5 25.5L2 22L11.5 18.5L6 8.5L16.5 13.5Z" fill="${C.papel}"/><circle cx="22" cy="22" r="7.5" fill="${luz}"/><circle cx="22" cy="22" r="3" fill="${base}"/><circle r="8" fill="${honda}"/><circle cx="44" r="8" fill="${honda}"/><circle cy="44" r="8" fill="${honda}"/><circle cx="44" cy="44" r="8" fill="${honda}"/><path d="M0 -4.5L4.5 0L0 4.5M44 -4.5L39.5 0L44 4.5M0 39.5L4.5 44L0 48.5M44 39.5L39.5 44L44 48.5" fill="${luz}"/></pattern>`;
    return lienzo(`<defs>${azulejo}</defs><rect x="11" y="11" width="178" height="286" rx="9" fill="${honda}"/><rect x="15" y="15" width="170" height="278" rx="6" fill="url(#a)"/><rect x="15" y="15" width="170" height="278" rx="6" fill="none" stroke="${luz}" stroke-width="2.5"/>`);
  }

  const limpiar = (marcado) => marcado.replace(/\s{2,}/g, ' ');
  const guardadas = new Map();

  function direccion(clave, crear) {
    if (!guardadas.has(clave)) guardadas.set(clave, `data:image/svg+xml,${encodeURIComponent(limpiar(crear()))}`);
    return guardadas.get(clave);
  }

  const LETRAS = { o: 'oros', c: 'copas', e: 'espadas', b: 'bastos', j: 'comodin', x: 'comodin' };

  function leer(carta) {
    if (carta && typeof carta === 'object') {
      const palo = carta.palo ?? carta.suit ?? carta.p;
      const numero = Number(carta.numero ?? carta.valor ?? carta.num ?? carta.rank ?? carta.n ?? 1);
      return { palo: PALOS.includes(palo) || palo === 'comodin' ? palo : LETRAS[String(palo)[0]?.toLowerCase()], numero };
    }
    const partes = /^([a-z]+)[-_:]?(\d{1,2})?$/i.exec(String(carta)) ?? /^(\d{1,2})[-_:]?([a-z]+)$/i.exec(String(carta));
    if (!partes) return null;
    const [nombre, cifra] = /^\d/.test(partes[1]) ? [partes[2], partes[1]] : [partes[1], partes[2]];
    const palo = PALOS.includes(nombre.toLowerCase()) ? nombre.toLowerCase() : LETRAS[nombre[0].toLowerCase()];
    return palo ? { palo, numero: Number(cifra ?? 1) } : null;
  }

  const idDe = (carta) => {
    const { palo, numero } = leer(carta);
    return palo === 'comodin' ? `j${numero}` : `${palo[0]}${numero}`;
  };

  function nombre(carta) {
    const leida = leer(carta);
    if (!leida) return '';
    if (leida.palo === 'comodin') return Nucleo.texto('b.comodin');
    return Nucleo.texto('b.carta', { numero: Nucleo.hay(`b.n${leida.numero}`) ? Nucleo.texto(`b.n${leida.numero}`) : leida.numero, palo: Nucleo.texto(`b.${leida.palo}`) });
  }

  function imagen(fuente) {
    return Nucleo.el('img', { src: fuente, alt: '', draggable: 'false', decoding: 'sync' });
  }

  function carta(que, { boton = false, clave = true, tapada = false } = {}) {
    const leida = tapada ? null : leer(que);
    if (!leida) return dorso();
    const nodo = Nucleo.el(boton ? 'button' : 'span', { class: 'naipe', ...(boton ? { type: 'button', 'aria-label': nombre(leida) } : { role: 'img', 'aria-label': nombre(leida) }) }, imagen(direccion(idDe(leida), () => anverso(leida.palo, leida.numero))));
    nodo.dataset.carta = idDe(leida);
    if (clave) nodo.dataset.fx = `carta-${idDe(leida)}`;
    return nodo;
  }

  let tintaActual = 'rojo';

  function dorso({ clave } = {}) {
    const nodo = Nucleo.el('span', { class: 'naipe naipe-dorso', 'aria-hidden': 'true' }, imagen(direccion(`dorso-${tintaActual}`, () => reverso(tintaActual))));
    if (clave) nodo.dataset.fx = clave;
    return nodo;
  }

  async function descubrir(nodo, que) {
    const nueva = carta(que, { boton: nodo.tagName === 'BUTTON' });
    Sonido.tocar('voltear');
    await Efectos.voltear(nodo, () => {
      nodo.classList.remove('naipe-dorso');
      nodo.replaceChildren(...nueva.childNodes);
      nodo.removeAttribute('aria-hidden');
      nodo.setAttribute('aria-label', nueva.getAttribute('aria-label'));
      if (nodo.tagName !== 'BUTTON') nodo.setAttribute('role', 'img');
      nodo.dataset.carta = nueva.dataset.carta;
      nodo.dataset.fx = nueva.dataset.fx;
    });
  }

  async function tapar(nodo) {
    Sonido.tocar('voltear');
    await Efectos.voltear(nodo, () => {
      const vacia = dorso();
      nodo.classList.add('naipe-dorso');
      nodo.replaceChildren(...vacia.childNodes);
      nodo.setAttribute('aria-hidden', 'true');
      nodo.removeAttribute('aria-label');
      delete nodo.dataset.carta;
      delete nodo.dataset.fx;
    });
  }

  const giroDe = (total, abierto = 1) => Math.min(4.6, 18 / total) * abierto;
  const vueloDe = (total, naipe, abierto) => Math.sin((giroDe(total, abierto) * (total - 1) * Math.PI) / 360) * naipe * 1.85;
  const huecoDe = (total, ancho, naipe, abierto) => ancho - naipe - 8 - vueloDe(total, naipe, abierto) * 2;
  const filasDe = (total, ancho, naipe) => (total > 1 && huecoDe(total, ancho, naipe) / (total - 1) < 17 ? 2 : 1);

  function abanico(total, ancho, naipe, { abierto = 1, minimo = 22, maximo = 0.86, alzada = -1 } = {}) {
    if (total <= 0) return [];
    const entero = huecoDe(total, ancho, naipe, abierto);
    const justo = total > 1 && entero / (total - 1) < naipe * 0.62;
    const aparte = alzada >= 0 && justo ? naipe * 0.17 : 0;
    const holgura = entero - aparte * 2;
    const paso = total > 1 ? Math.min(naipe * maximo, Math.max(minimo, holgura / (total - 1))) : 0;
    const apretado = total > 1 && paso * (total - 1) > holgura ? holgura / (total - 1) : paso;
    const angulo = giroDe(total, abierto);
    return Array.from({ length: total }, (_nada, i) => {
      const lugar = i - (total - 1) / 2;
      const giro = lugar * angulo;
      return { x: lugar * apretado + (i === alzada ? 0 : Math.sign(i - alzada) * aparte), y: Math.abs(lugar) ** 1.7 * angulo * 0.42, giro };
    });
  }

  function mano(nodo, { alJugar, alCambiar, multiple = false, maximo = Infinity, destinos, nivel = 'grupo' } = {}) {
    nodo.classList.add('naipes-mano');
    nodo.setAttribute('role', nivel === 'grupo' ? 'group' : nivel);
    nodo.setAttribute('aria-label', Nucleo.texto('b.mano'));
    let elegidas = new Set();
    let legales = null;
    let activa = true;
    let cartas = [];
    let alzadaEn = 0;
    let roce = null;
    let callar = false;
    const pasos = Nucleo.flechas(nodo, '.naipe');
    const vale = (id) => activa && (!legales || legales.has(id));
    const avisar = () => {
      for (const naipe of nodo.children) {
        const sube = elegidas.has(naipe.dataset.carta);
        naipe.classList.toggle('naipe-alzado', sube);
        naipe.setAttribute('aria-pressed', String(sube));
      }
      alCambiar?.([...elegidas]);
    };
    const jugar = (id) => {
      elegidas.delete(id);
      return Promise.resolve(alJugar?.(id)).then((vale2) => {
        if (vale2 === false) Efectos.sacudir([...nodo.children].find((naipe) => naipe.dataset.carta === id));
        return vale2;
      });
    };
    nodo.addEventListener('click', (evento) => {
      const naipe = evento.target.closest('.naipe');
      if (!naipe) return;
      const id = naipe.dataset.carta;
      if (callar) return;
      if (!vale(id)) {
        Sonido.tocar('error');
        Efectos.sacudir(naipe, 4);
        return;
      }
      if (multiple) {
        if (elegidas.has(id)) elegidas.delete(id);
        else if (elegidas.size < maximo) elegidas.add(id);
        Sonido.tocar('coger');
        avisar();
        return;
      }
      if (evento.detail === 0 || (elegidas.has(id) && performance.now() - alzadaEn > 260)) {
        void jugar(id);
        return;
      }
      alzar(id);
    });
    const alzar = (id) => {
      if (elegidas.has(id)) return;
      elegidas = new Set([id]);
      alzadaEn = performance.now();
      Sonido.tocar('coger');
      avisar();
      colocar();
    };
    const alBajar = (evento) => {
      if (!multiple && activa && !evento.button) roce = { id: evento.pointerId, x: evento.clientX, y: evento.clientY, pasea: false };
    };
    const alPasear = (evento) => {
      if (!roce || evento.pointerId !== roce.id || nodo.querySelector('.fx-cogida')) return;
      const lado = Math.abs(evento.clientX - roce.x);
      if (evento.pointerType === 'mouse' || lado < (roce.pasea ? 3 : 10) || lado <= roce.y - evento.clientY) return;
      Object.assign(roce, { x: evento.clientX, y: evento.clientY, pasea: true });
      const debajo = document.elementFromPoint(evento.clientX, evento.clientY)?.closest('.naipe');
      if (debajo && nodo.contains(debajo) && vale(debajo.dataset.carta)) alzar(debajo.dataset.carta);
    };
    const alLevantar = (evento) => {
      if (!roce || evento.pointerId !== roce.id) return;
      callar = roce.pasea;
      roce = null;
      if (callar) setTimeout(() => (callar = false), 60);
    };
    nodo.addEventListener('pointerdown', alBajar);
    window.addEventListener('pointermove', alPasear);
    window.addEventListener('pointerup', alLevantar);
    window.addEventListener('pointercancel', alLevantar);
    const quitarArrastre = Nucleo.arrastrar(nodo, {
      selector: '.naipe',
      inicio: (dx, dy, evento, naipe) => {
        if (evento.pointerType === 'mouse') return Math.hypot(dx, dy) < 7 ? null : naipe;
        const sube = roce ? roce.y - evento.clientY : -dy;
        if (sube < 16 || sube < Math.abs(evento.clientX - (roce?.x ?? evento.clientX)) * 0.55) return null;
        return [...nodo.children].find((otro) => elegidas.has(otro.dataset.carta) && roce?.pasea) ?? naipe;
      },
      puede: (naipe) => Boolean(alJugar) && vale(naipe.dataset.carta),
      destinos: () => [destinos?.() ?? []].flat().filter(Boolean),
      alSoltar: (naipe) => jugar(naipe.dataset.carta),
    });
    function colocar() {
      const muestra = nodo.firstElementChild;
      if (!muestra) return;
      const total = nodo.childElementCount;
      const ancho = muestra.offsetWidth;
      const filas = filasDe(total, nodo.clientWidth, ancho);
      const porFila = Math.ceil(total / filas);
      nodo.style.setProperty('--filas', String(filas));
      const subida = multiple ? -1 : [...nodo.children].findIndex((naipe) => elegidas.has(naipe.dataset.carta));
      const sitios = Array.from({ length: filas }, (_nada, fila) => abanico(Math.min(porFila, total - fila * porFila), nodo.clientWidth, ancho, { abierto: filas > 1 ? 0.5 : 1, alzada: Math.floor(subida / porFila) === fila ? subida % porFila : -1 }).map((sitio) => ({ ...sitio, y: sitio.y + fila * ancho * 0.66 }))).flat();
      [...nodo.children].forEach((naipe, i) => {
        naipe.style.left = `calc(50% + ${sitios[i].x.toFixed(1)}px)`;
        naipe.style.top = `${sitios[i].y.toFixed(1)}px`;
        naipe.style.rotate = `${sitios[i].giro.toFixed(2)}deg`;
        naipe.style.zIndex = String(i + 1);
      });
    }
    function pintar(nuevas, { legales: permitidas = null, activa: puede = true } = {}) {
      cartas = nuevas.map(idDe);
      legales = permitidas ? new Set(permitidas.map(idDe)) : null;
      activa = puede;
      const viejas = new Map([...nodo.children].map((naipe) => [naipe.dataset.carta, naipe]));
      const orden = cartas.map((id) => viejas.get(id) ?? carta(id, { boton: true }));
      const enfocada = nodo.contains(document.activeElement);
      if (orden.length !== nodo.childElementCount || orden.some((naipe, i) => nodo.children[i] !== naipe)) nodo.replaceChildren(...orden);
      elegidas = new Set([...elegidas].filter((id) => cartas.includes(id)));
      for (const naipe of orden) {
        naipe.classList.toggle('naipe-vetado', puede && !vale(naipe.dataset.carta));
        naipe.classList.toggle('naipe-legal', puede && vale(naipe.dataset.carta));
        naipe.setAttribute('aria-disabled', String(!vale(naipe.dataset.carta)));
      }
      avisar();
      colocar();
      pasos.repasar();
      if (enfocada && !nodo.contains(document.activeElement)) nodo.querySelector('.naipe[tabindex="0"]')?.focus({ preventScroll: true });
    }
    const vigia = new ResizeObserver(colocar);
    vigia.observe(nodo);
    return {
      pintar,
      elegidas: () => [...elegidas],
      limpiar: () => {
        elegidas.clear();
        avisar();
        colocar();
      },
      quitar: () => {
        vigia.disconnect();
        window.removeEventListener('pointermove', alPasear);
        window.removeEventListener('pointerup', alLevantar);
        window.removeEventListener('pointercancel', alLevantar);
        pasos.quitar();
        quitarArrastre();
      },
    };
  }

  function mazo(nodo) {
    nodo.classList.add('naipes-mazo');
    const cuenta = Nucleo.el('span', { class: 'naipes-cuenta' });
    return {
      nodo,
      pintar(cuantas) {
        const capas = cuantas <= 0 ? 0 : Math.min(6, Math.ceil(cuantas / 6));
        while (nodo.querySelectorAll('.naipe').length > capas) nodo.querySelector('.naipe').remove();
        while (nodo.querySelectorAll('.naipe').length < capas) nodo.prepend(dorso());
        nodo.querySelectorAll('.naipe').forEach((naipe, i) => {
          naipe.style.left = `${i * -1.2}px`;
          naipe.style.top = `${i * -1.6}px`;
        });
        cuenta.textContent = String(cuantas);
        nodo.append(cuenta);
        nodo.setAttribute('role', 'img');
        nodo.setAttribute('aria-label', Nucleo.cuantos('b.mazo', cuantas));
        nodo.classList.toggle('naipes-vacio', cuantas <= 0);
      },
    };
  }

  const CSS_NAIPES = `
.naipe{position:relative;display:inline-block;width:var(--naipe,72px);aspect-ratio:200/308;padding:0;min-height:0;border:0;border-radius:7.5%/4.9%;background:none;box-shadow:0 1px 1px rgb(20 10 0/.28),0 5px 10px -4px rgb(20 10 0/.45);transition:translate .22s cubic-bezier(.2,1.4,.4,1),filter .2s,box-shadow .2s;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;flex:none}
.naipe img{display:block;width:100%;height:100%;pointer-events:none;border-radius:inherit}
.naipe.fx-alto,.naipe.fx-cogida{box-shadow:0 2px 2px rgb(20 10 0/.2),0 24px 30px -10px rgb(20 10 0/.6)}
button.naipe:hover{background:none}
button.naipe:active{transform:none}
button.naipe:focus-visible{outline:3px solid #fff;outline-offset:2px;box-shadow:0 0 0 6px var(--j-honda,#222)}
.naipes-mano{position:relative;width:100%;height:calc(var(--naipe,84px)*(1.72 + (var(--filas,1) - 1)*.66));touch-action:none}
.naipes-mano .naipe{position:absolute;margin-left:calc(var(--naipe,84px)/-2);cursor:pointer;transform-origin:50% 120%}
.naipes-mano .naipe-legal{margin-top:calc(var(--naipe,84px)*.1)}
.naipes-mano .naipe-vetado{filter:brightness(.68) saturate(.7);margin-top:calc(var(--naipe,84px)*.2)}
.naipes-mano .naipe:not(.naipe-legal):not(.naipe-vetado){margin-top:calc(var(--naipe,84px)*.16)}
.naipes-mano .naipe-alzado{translate:0 calc(var(--naipe,84px)*-.26);box-shadow:0 0 0 3px #ffd668,0 18px 24px -8px rgb(20 10 0/.6)}
@media (hover:hover){.naipes-mano .naipe-legal:not(.naipe-alzado):hover{translate:0 calc(var(--naipe,84px)*-.12)}}
.naipes-mazo{position:relative;width:var(--naipe,72px);aspect-ratio:200/308}
.naipes-mazo .naipe{position:absolute}
.naipes-cuenta{position:absolute;right:-8px;bottom:-8px;min-width:26px;height:26px;padding:0 7px;border-radius:99px;display:grid;place-items:center;background:#241a2e;color:#fff;font:700 13px/1 var(--t-font);font-variant-numeric:tabular-nums;border:2px solid rgb(255 255 255/.85)}
.naipes-vacio{border:2px dashed rgb(255 255 255/.35);border-radius:8px}
.naipes-vacio .naipes-cuenta{display:none}
`;

  return {
    PALOS,
    letra: LETRA,
    colores: C,
    leer,
    id: idDe,
    nombre,
    carta,
    dorso,
    descubrir,
    tapar,
    mano,
    mazo,
    abanico,
    filasDe,
    tintar: (tinta) => (tintaActual = REVERSOS[tinta] ? tinta : 'rojo'),
    simbolo: (palo, tam = 28) => Nucleo.dibujo(limpiar(`<svg viewBox="-50 -50 100 100" width="${Number(tam)}" height="${Number(tam)}" aria-hidden="true" class="naipe-palo">${TRAZO[palo](96)}</svg>`)),
    marcado: (que, tinta) => limpiar(que === 'dorso' ? reverso(tinta) : anverso(leer(que).palo, leer(que).numero)),
    pieza: { oro, copa, espada, basto },
    css: CSS_NAIPES,
  };
})();
