const EstilosUna = (() => {
  const LUGARES = (({ TINTA, PAPEL, NOCHE, ORO, ORDEN, COLORES: C, ESTRELLA, en, forma, linea, disco, figura, centro, suelo, montar, gemelo, dorso }) => {
    const LUCERO = 'M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z';
    const nube = (x, y, e, t) => en(x, y, e, forma('M-30 10C-42 10-42-6-28-6C-26-20-4-22 0-10C10-18 26-10 24 0C36 0 36 10 26 10Z', t));
    const arbol = (x, y, e, t, v = C.g.hondo) => en(x, y, e, linea('M0 0V46', '#0d4a2a', 7) + en(0, -14, 1, forma(C.g.figura, t) + linea('M-30 34L22-22', v, 4), -46));
    const pino = (x, y, e, t) => en(x, y, e, forma('M0-50L16-24H9L24 2H13L30 30H-30L-13 2H-24L-9-24H-16Z', t));
    const girasol = (x, y, e) => en(x, y, e, linea('M0 0C2 24-2 40 0 66M0 40C10 30 18 30 24 34', '#a06a0c', 5) + forma(C.y.figura, '#fff1b4', 4, '#a06a0c') + disco(0, 0, 17, '#a06a0c'));

    const PAISAJES = {
      r: () => forma('M4 128C60 112 150 118 196 104V230H4Z', '#cf3a3a') + nube(92, 40, 0.8, '#d5524b') + nube(30, 138, 0.5, '#e2726a')
        + disco(152, 52, 42, '#d5524b') + figura('r', 152, 54, 0.74, '#ffb347', 6) + figura('r', 152, 65, 0.36, '#fff1b4', 0)
        + suelo('M4 252C54 226 100 166 130 90L140 96L152 89L164 97L174 90C180 134 188 168 196 188', '#7a101c')
        + linea('M152 96C146 126 166 146 158 176S168 210 160 236', '#ffb347', 8) + linea('M139 102C130 128 118 150 106 170', '#e8685a', 5) + linea('M167 102C172 130 182 148 185 172', '#e8685a', 5)
        + suelo('M4 262C40 240 84 262 118 252S176 240 196 250', '#570a16') + linea('M22 276C40 270 54 282 74 276M90 290C104 284 118 292 130 287', '#e8685a', 4),
      y: () => disco(146, 66, 54, '#ffe07a') + figura('y', 146, 66, 0.84, '#fff6cf', 5) + nube(90, 34, 0.62, '#fff1b4')
        + suelo('M4 196C50 168 96 190 130 176S180 160 196 170', '#f5b52c') + suelo('M4 240C60 206 120 236 196 206', '#e59c17') + linea('M26 234C66 216 110 226 150 222', '#f9c84e', 3) + suelo('M4 274C60 252 130 276 196 250', '#c97f0e')
        + girasol(30, 218, 0.52) + girasol(66, 240, 0.42),
      g: () => forma('M4 17A13 13 0 0 1 17 4H183A13 13 0 0 1 196 17V170H4Z', '#56bd7d') + disco(154, 46, 26, '#a9e6ba') + nube(96, 36, 0.6, '#a9e6ba')
        + suelo('M4 150C40 120 76 140 104 126S170 104 196 124', '#45b273') + [[80, 120, 0.5], [176, 104, 0.6], [150, 118, 0.42]].map(([x, y, e]) => pino(x, y, e, '#2a9a5a')).join('')
        + suelo('M4 196C60 168 130 200 196 170', '#34ab68') + suelo('M4 246C60 216 120 250 196 222', '#1f8a50') + arbol(36, 218, 0.74, '#7fd49a') + arbol(82, 244, 0.5, '#6fcb8f') + arbol(168, 166, 0.6, '#7fd49a') + suelo('M4 278C50 258 120 284 196 262', '#14693c'),
      b: () => forma('M4 17A13 13 0 0 1 17 4H183A13 13 0 0 1 196 17V104H4Z', '#1b4796') + disco(144, 66, 46, '#3a70d0') + figura('b', 144, 66, 0.74, '#f4f1dc', 6)
        + [[80, 30, 1], [102, 70, 0.7], [180, 24, 0.9], [22, 122, 0.8], [182, 118, 0.7], [72, 92, 0.6]].map(([x, y, e]) => en(x, y, e, forma(LUCERO, '#f4f1dc'))).join('')
        + suelo('M4 206L40 158L62 186L96 134L132 184L160 152L196 196', '#173f8c') + forma('M96 134L84 153L94 149L100 156L110 153ZM40 158L32 169L41 167L49 170Z', '#8db2f5')
        + suelo('M4 224H196', '#3a70d0') + linea('M18 238H62M84 246H138M30 262H92M26 284H60M70 274H120', '#8db2f5', 4) + linea('M108 234H176M120 258H166', '#f4f1dc', 4),
    };

    const franja = (i) => {
      const x = 4 + i * 48;
      const c = ORDEN[i];
      const t = C[c];
      const y = [214, 226, 208, 222][i];
      const esquinas = i === 0 ? `M52 4H17A13 13 0 0 0 4 17V291A13 13 0 0 0 17 304H52Z` : i === 3 ? `M148 4H183A13 13 0 0 1 196 17V291A13 13 0 0 1 183 304H148Z` : `M${x} 4h48v300h-48z`;
      const tierra = i === 0 ? `M4 246L28 ${y}L52 250V304H17A13 13 0 0 1 4 291Z` : i === 3 ? `M148 240L166 ${y}L180 236L196 220V291A13 13 0 0 1 183 304H148Z` : `M${x} ${y + 20}C${x + 16} ${y - 8} ${x + 34} ${y + 24} ${x + 48} ${y}V304H${x}Z`;
      return forma(esquinas, t.tono) + forma(tierra, t.hondo) + figura(c, x + 24, [134, 52, 52, 52][i], 0.44, [ '#ffb347', '#fff6cf', '#9be0b0', '#f4f1dc'][i], 7) + (i === 2 ? pino(x + 14, 236, 0.5, '#14693c') + pino(x + 34, 250, 0.5, '#14693c') : i === 1 ? girasol(x + 24, 246, 0.42) : i === 0 ? linea('M28 218C24 236 34 246 28 268', '#ffb347', 5) : [[158, 86], [186, 96], [158, 120]].map(([a, b]) => en(a, b, 0.8, forma(LUCERO, '#f4f1dc'))).join(''));
    };

    function comodin(carta) {
      if (carta.cara === 'w') return montar(carta, NOCHE, [0, 1, 2, 3].map(franja).join('') + linea('M52 4V304M100 4V304M148 4V304', TINTA, 4), en(100, 180, 1.3, en(0, 4, 1, forma(ESTRELLA, TINTA, 8)) + forma(ESTRELLA, PAPEL, 8)) + en(100, 181, 0.76, forma(ESTRELLA, ORO)));
      const arco = ORDEN.map((c, i) => { const r = 88 - i * 15; return `<path d="M${100 - r} 246V142A${r} ${r} 0 0 1 ${100 + r} 142V246" fill="none" stroke="${C[c].tono}" stroke-width="15"/>`; }).join('');
      const filo = [95.5, 80.5, 65.5, 50.5, 35.5].map((r) => `<path d="M${100 - r} 246V142A${r} ${r} 0 0 1 ${100 + r} 142V246" fill="none" stroke="${TINTA}" stroke-width="3"/>`).join('');
      return montar(carta, NOCHE, [[74, 22, 1], [116, 28, 1.3], [180, 24, 1], [172, 52, 0.7], [82, 44, 0.6]].map(([x, y, e]) => en(x, y, e, forma(LUCERO, '#f4f1dc'))).join('') + arco + filo + suelo('M4 236C40 212 74 236 104 228S170 216 196 232', '#47346f') + suelo('M4 262C60 240 120 268 196 250', '#3a2a5c') + ORDEN.map((c, i) => figura(c, 28 + i * 35, [246, 262, 248, 264][i], 0.34, C[c].tono, 8)).join(''), centro(carta, 158));
    }

    const anverso = (carta) => (!carta.color ? comodin(carta) : montar(carta, C[carta.color].tono, PAISAJES[carta.color]()));

    const reverso = () => dorso('#0f474d', gemelo(disco(100, 92, 62, '#165a60') + disco(100, 92, 46, '#1c6f74') + disco(100, 92, 30, '#f4f1dc') + [[34, 36, 1.1], [64, 24, 0.7], [142, 26, 0.9], [168, 44, 1.2], [28, 84, 0.7], [172, 88, 0.8]].map(([x, y, e]) => en(x, y, e, forma(LUCERO, ORO))).join('')
      + forma('M13 154V122L36 96L54 116L82 84L108 118L132 92L156 122L172 106L187 120V154Z', '#2b8d8a') + forma('M82 84L72 96L81 94L87 100L94 99ZM132 92L124 101L133 100L140 102Z', PAPEL) + forma('M13 154V138C40 124 62 142 92 132S150 126 187 140V154Z', '#0b363c') + [30, 50, 150, 170].map((x, i) => pino(x, i % 3 ? 134 : 128, 0.4, '#0b363c')).join('')) + linea('M13 154H187', ORO, 3) + en(100, 154, 1, disco(0, 0, 25, PAPEL, 3)) + ORDEN.map((c, i) => figura(c, 90 + (i % 2) * 20, 144 + (i >> 1) * 20, 0.17, C[c].tono, 9)).join(''));

    return { anverso, reverso };
  })(PiezasUna);

  const PERSONAJES = (({ TINTA, PAPEL, NOCHE, ORO, ORDEN, COLORES: C, ESTRELLA, CIFRAS, en, forma, linea, doble, disco, figura, vuelta, centro, montar, dorso }) => {
    const CARAS = { r: [0, 14], y: [0, 0], g: [4, 2], b: [-24, 4] };
    const ojo = (x, y, r, mx, my) => disco(x, y, r, PAPEL, 4) + disco(x + mx, y + my, r * 0.48, TINTA);
    const BOCAS = { rie: forma('M-11 12H11C10 24-10 24-11 12Z', TINTA, 3) + forma('M-5 19C-2 16 3 16 6 19C3 22-3 22-5 19Z', '#ff8d85'), sonrie: linea('M-9 13C-4 20 4 20 9 13', TINTA, 5), oh: disco(0, 17, 6, TINTA) };

    function bicho(c, x, y, escala, { boca = 'sonrie', mira = [2, 1], giro = 0, patas = '', tono = C[c].tono } = {}) {
      const [cx, cy] = CARAS[c];
      const cerca = c === 'b' ? 0.8 : 1;
      const luz = { r: figura('r', 2, 20, 0.58, '#f08a4b', 0), y: disco(0, 0, 25, '#ffe58a'), g: linea('M-30 34L32-34', '#1f8a50', 4), b: '' }[c];
      return en(x, y, escala, patas + forma(C[c].figura, tono, 7) + luz + en(cx, cy, cerca, ojo(-11, -3, 9, ...mira) + ojo(11, -3, 9, ...mira) + BOCAS[boca] + disco(-20, 11, 4.5, '#ff8d85') + disco(20, 11, 4.5, '#ff8d85')), giro);
    }

    const PATAS = { salta: doble('M-14 38C-26 48-38 42-50 50M14 40C26 50 38 44 50 44M-32 6L-52-12M32 6L52-14', PAPEL, 7, 4), luna: doble('M-22 34C-32 44-42 42-52 50M16 40C26 50 38 44 50 44M-40 2L-58-14', PAPEL, 7, 4) };
    const TRAMA = { r: [[78, 26], [24, 128], [176, 132], [22, 190], [178, 186]], y: [[80, 28], [22, 126], [178, 128], [24, 186], [176, 184]] };
    const trama = (c) => (TRAMA[c] ?? TRAMA.r).concat([[56, 282], [110, 286], [90, 62]]).map(([x, y], i) => figura(c, x, y, i % 2 ? 0.26 : 0.34, C[c].hondo, 0, i * 37)).join('');
    const halo = (c) => en(100, 156, 1, vuelta(14, () => forma('M-10-60L0-98L10-60Z', C[c].hondo)) + disco(0, 0, 72, C[c].hondo));

    function especial({ color: c, cara }) {
      if (cara === 's') {
        return linea('M22 236H124', C[c].hondo, 12) + disco(80, 212, 14, PAPEL, 6) + doble('M28 214C30 126 118 124 128 184M104 174L129 196L149 166', PAPEL, 14, 6) + bicho(c, 112, 82, 0.86, { boca: 'rie', giro: 10, patas: c === 'b' ? PATAS.luna : PATAS.salta, tono: c === 'y' ? '#ffe58a' : C[c].claro });
      }
      if (cara === 'v') {
        return en(100, 152, 1.3, [[TINTA, 23], [PAPEL, 12]].map(([color, g]) => linea(CIFRAS.v, color, g)).join('')) + bicho(c, 100, 152, 0.56, { boca: 'oh', mira: [-3, 0], tono: c === 'y' ? '#ffe58a' : C[c].claro });
      }
      return bicho(c, 134, 66, 0.86, { boca: 'rie', mira: [-2, 3], giro: 10, tono: c === 'y' ? '#ffe58a' : C[c].claro }) + bicho(c, 64, 250, 0.86, { boca: 'oh', mira: [2, -3], giro: -10, tono: c === 'y' ? '#ffe58a' : C[c].claro }) + centro({ cara });
    }

    const rayos = en(100, 156, 1, vuelta(16, (i) => forma('M0 0L-19-97L19-97Z', C[ORDEN[i % 4]].tono, 2.5))) ;
    const CAMALEON = linea('M26 236C64 228 130 242 178 228', TINTA, 19) + linea('M26 236C64 228 130 242 178 228', '#a8683a', 11) + forma('M148 236C156 250 172 250 178 242C170 234 158 230 148 236Z', C.g.tono, 4)
      + doble('M50 198C22 206 16 246 42 250S70 222 52 222', C.g.tono, 13, 4)
      + doble('M80 200L72 228M116 196L124 228', C.b.tono, 13, 4)
      + forma('M44 194C42 148 74 120 108 122C118 86 176 90 180 132C182 154 168 166 152 168C146 194 118 206 90 206C64 210 46 212 44 194Z', C.y.tono)
      + linea('M64 150C56 168 58 186 66 202', C.r.tono, 17) + linea('M90 132C82 156 84 182 92 199', C.b.tono, 17) + linea('M116 130C108 152 112 174 120 190', C.g.tono, 17)
      + forma('M44 194C42 148 74 120 108 122C118 86 176 90 180 132C182 154 168 166 152 168C146 194 118 206 90 206C64 210 46 212 44 194Z', 'none', 6)
      + forma('M62 142L60 124L76 130L80 112L94 122L104 104L114 112', C.r.tono, 5) + disco(146, 126, 20, C.g.tono, 5) + disco(146, 126, 13, PAPEL, 4) + disco(150, 124, 6.5, TINTA) + linea('M136 156C150 160 164 156 174 146', TINTA, 5) + disco(132, 148, 5, '#ff8d85');

    function comodin(carta) {
      if (carta.cara === 'w') return montar(carta, NOCHE, en(100, 156, 1, vuelta(16, () => forma('M-12-62L0-97L12-62Z', '#47346f')) + disco(0, 0, 76, '#47346f')) + [[82, 62], [122, 46], [162, 62]].map(([x, y], i) => figura(['r', 'y', 'b'][i], x, y, 0.4, C[['r', 'y', 'b'][i]].tono, 7)).join('') + figura('g', 60, 276, 0.4) + en(104, 280, 0.42, forma(ESTRELLA, ORO, 9)), CAMALEON);
      return montar(carta, NOCHE, rayos + disco(100, 156, 66, NOCHE, 4) + bicho('r', 94, 54, 0.72, { boca: 'rie', giro: -8, mira: [0, 3] }) + bicho('y', 156, 64, 0.72, { mira: [-2, 3], giro: 8 }) + bicho('g', 46, 246, 0.74, { boca: 'oh', mira: [2, -3] }) + bicho('b', 108, 256, 0.74, { boca: 'rie', mira: [0, -3] }), centro(carta));
    }

    function anverso(carta) {
      const { color: c, cara } = carta;
      if (!c) return comodin(carta);
      if (!/\d/.test(cara)) return montar(carta, C[c].tono, halo(c), especial(carta));
      return montar(carta, C[c].tono, trama(c) + halo(c) + bicho(c, 146, 54, 0.78, { mira: [-3, 3], giro: 8, tono: c === 'y' ? '#ffe58a' : C[c].claro }));
    }

    function reverso() {
      let losas = '';
      for (let f = 0; f < 4; f += 1) for (let n = 0; n < 2; n += 1) {
        const [x, y] = [56 + n * 88, 47 + f * 71.5];
        losas += `<rect x="${x - 41}" y="${y - 33}" width="82" height="66" rx="14" fill="${(f + n) % 2 ? '#1c6f74' : '#165a60'}"/>${bicho(ORDEN[(f * 2 + n + (f >> 1)) % 4], x, y, 0.56, { boca: ['sonrie', 'rie', 'oh'][(f + n) % 3], mira: n ? [-3, 1] : [3, 1] })}`;
      }
      return dorso('#0f474d', losas + en(100, 154, 0.44, forma(ESTRELLA, ORO, 9)) + [82.5, 225.5].map((y) => en(100, y, 0.24, forma(ESTRELLA, ORO))).join(''));
    }

    return { anverso, reverso };
  })(PiezasUna);

  const ORNAMENTAL = (({ PAPEL, NOCHE, ORO, ORDEN, COLORES: C, ESTRELLA, en, forma, linea, disco, figura, vuelta, centro, montar, gemelo, dorso }) => {
    const SUAVE = { r: '#d94f40', y: '#fff1b4', g: '#6fcd8e', b: '#5d8ce4' };
    const PETALO = 'M0-92C12-76 12-62 0-46C-12-62-12-76 0-92Z';
    const CHISPA = 'M0-12L3-3L12 0L3 3L0 12L-3 3L-12 0L-3-3Z';
    const marco = (color) => `<rect x="13" y="13" width="174" height="282" rx="9" fill="none" stroke="${color}" stroke-width="2.5"/><rect x="19" y="19" width="162" height="270" rx="5" fill="none" stroke="${color}" stroke-width="1.2"/>`;

    const RUEDAS = {
      r: ({ hondo, claro }) => disco(0, 0, 88, hondo) + vuelta(12, () => en(0, -72, 0.4, forma(C.r.figura, claro))) + vuelta(12, () => disco(0, -88, 3, ORO), 15) + disco(0, 0, 50, C.r.tono) + vuelta(12, () => linea('M-9-46Q0-58 9-46', ORO, 2.5)),
      y: ({ hondo, claro }) => vuelta(12, () => forma('M-13-50L0-92L13-50Z', hondo)) + vuelta(12, () => forma('M-9-50L0-82L9-50Z', claro), 15) + disco(0, 0, 54, hondo) + disco(0, 0, 47, C.y.tono) + vuelta(24, () => disco(0, -50.5, 1.9, PAPEL)),
      g: ({ hondo, claro }) => disco(0, 0, 70, hondo) + vuelta(10, () => en(0, -70, 0.46, forma(C.g.figura, claro) + linea('M-28 32L24-26', hondo, 6), 12)) + vuelta(10, () => disco(0, -88, 3.6, ORO), 20) + disco(0, 0, 47, C.g.tono) + linea('M0-52A52 52 0 1 1-.1-52', ORO, 2),
      b: ({ hondo, claro }) => disco(0, 0, 88, hondo) + vuelta(8, () => en(0, -70, 0.38, forma(C.b.figura, claro), 90)) + vuelta(8, () => en(0, -72, 0.85, forma(CHISPA, ORO)), 22.5) + disco(0, 0, 50, C.b.tono) + vuelta(16, () => disco(0, -50, 1.8, claro)),
    };

    const CANTOS = {
      r: (t) => [[-38, 8, -72], [-28, 30, -45], [-7, 40, -18]].map(([x, y, g]) => en(x, y, 0.36, forma(C.r.figura, t), g + 180)).join('') + disco(-4, 4, 6, ORO) + linea('M-22 1A22 22 0 0 0-1 22', ORO, 2),
      y: (t) => [8, 30, 52, 74].map((g) => `<path d="M0 0L-52-5V5Z" fill="${t}" transform="rotate(${-g})"/>`).join('') + disco(0, 0, 20, t) + disco(-4, 4, 9, C.y.tono),
      g: (t) => linea('M-2 2C-24 6-40 20-46 46', t, 3) + [[-22, 7, -60], [-38, 22, -95], [-8, 24, 10], [-24, 38, 0]].map(([x, y, g]) => en(x, y, 0.2, forma(C.g.figura, t), g)).join(''),
      b: (t) => linea('M-44 2C-44 26-26 46 0 46M-30 2C-30 18-18 30 0 30', t, 3) + en(-12, 12, 0.9, forma(CHISPA, t)) + disco(-36, 40, 3, t) + disco(-50, 24, 2, t),
    };

    const cantos = (c, t) => gemelo(en(177, 24, 1, CANTOS[c](t)));
    const friso = (t) => gemelo(linea('M68 30H116M76 37H108', t, 2) + en(92, 47, 0.5, forma(CHISPA, t)));

    function comodin(carta) {
      const cuarto = (i, d, t) => vuelta(4, (j) => forma(d, t(ORDEN[(i + j) % 4])));
      const rueda = vuelta(16, () => forma('M-10-50L0-99L10-50Z', '#47346f')) + [0, 1, 2].map((i) => `<g transform="rotate(${i * 30 - 30})">${vuelta(4, (j) => forma('M0-97C18-80 16-66 0-50C-16-66-18-80 0-97Z', C[ORDEN[j]].tono, 3, ORO), 45)}</g>`).join('') + vuelta(12, () => disco(0, -92, 3.5, ORO));
      const medio = carta.cara === 'w'
        ? en(100, 154, 1, disco(0, 0, 61, ORO, 3) + disco(0, 0, 55, NOCHE, 3) + ORDEN.map((c, i) => figura(c, i % 2 ? 29 : -29, i < 2 ? -29 : 29, 0.38, C[c].tono, 7)).join('') + en(0, 0, 0.62, forma(ESTRELLA, ORO, 10)))
        : centro(carta, 154);
      return montar(carta, NOCHE, marco(ORO) + gemelo([0, 1].map((i) => figura(ORDEN[i], 100 + i * 46, 42, 0.36, C[ORDEN[i]].tono, 7)).join('')) + en(100, 154, 1, rueda), medio);
    }

    function anverso(carta) {
      if (!carta.color) return comodin(carta);
      const tonos = { ...C[carta.color], claro: SUAVE[carta.color] };
      return montar(carta, tonos.tono, marco(carta.color === 'y' ? '#b97a10' : ORO) + cantos(carta.color, carta.color === 'y' ? '#c98912' : tonos.claro) + friso(carta.color === 'y' ? '#b97a10' : ORO) + en(100, 154, 1, RUEDAS[carta.color](tonos)));
    }

    const reverso = () => dorso('#0f474d', `<rect x="18" y="18" width="164" height="272" rx="5" fill="none" stroke="${ORO}" stroke-width="2"/>` + gemelo(en(177, 23, 1.15, CANTOS.g('#5fb7ae')) + en(23, 23, 1.15, `<g transform="scale(-1 1)">${CANTOS.g('#5fb7ae')}</g>`) + en(100, 48, 1, vuelta(7, () => forma('M0 0C6-10 6-18 0-28C-6-18-6-10 0 0Z', ORO), -90) + disco(0, 0, 5, PAPEL)))
      + en(100, 154, 0.82, vuelta(16, () => forma(PETALO, '#1c6f74', 2, '#9fe0d6')) + vuelta(16, () => disco(0, -95, 3, ORO), 11.25) + disco(0, 0, 54, '#165a60') + vuelta(4, (i) => en(0, -33, 0.4, forma(C[ORDEN[i]].figura, PAPEL))) + vuelta(4, () => forma('M0-30C6-20 6-12 0 0C-6-12-6-20 0-30Z', ORO), 45) + linea('M0-54A54 54 0 1 1-.1-54', ORO, 3)));

    return { anverso, reverso };
  })(PiezasUna);

  const SENCILLA = (({ PAPEL, NOCHE, ORDEN, COLORES: C, en, forma, figura, montar, dorso }) => {
    const azulejo = (c, i) => en(i % 2 ? 129 : 71, i < 2 ? 126 : 188, 1, forma('M-29-31H29V31H-29Z', C[c].tono, 4) + figura(c, 0, 0, 0.46, PAPEL, 8));
    const rincon = (c, i) => figura(c, [92, 152, 48, 108][i], i < 2 ? 78 : 230, 0.5);

    function anverso(carta) {
      if (carta.cara === 'w') return montar(carta, NOCHE, '', ORDEN.map(azulejo).join(''));
      if (!carta.color) return montar(carta, NOCHE, ORDEN.map(rincon).join(''));
      return montar(carta, C[carta.color].tono, figura(carta.color, 100, 154, 1.86, C[carta.color].hondo, 0));
    }

    const rombo = (fila, columna) => en(48 + columna * 52, 50 + fila * 52, 1, `<path d="M0-26L26 0L0 26L-26 0Z" fill="${(fila + columna) % 2 ? '#1c6f74' : '#165a60'}" stroke="#9fe0d6" stroke-opacity=".5" stroke-width="2"/>${figura(ORDEN[(fila * 2 + columna) % 4], 0, 0, 0.24, '#e9fbf4', 0)}`);
    const reverso = () => dorso('#0f474d', [0, 1, 2, 3, 4].flatMap((fila) => [0, 1, 2].map((columna) => rombo(fila, columna))).join(''));

    return { anverso, reverso };
  })(PiezasUna);

  const MEZCLA = {
    anverso: (carta) => (/\d/.test(carta.cara) ? LUGARES : PERSONAJES).anverso(carta),
    reverso: PERSONAJES.reverso,
  };

  return { mezcla: MEZCLA, paisajes: LUGARES, personajes: PERSONAJES, ornamental: ORNAMENTAL, sencilla: SENCILLA };
})();
