const PortadasBaraja = (() => {
  const C = Baraja.colores;
  const naipe = (que, x, y, ancho, giro = 0) => {
    const alto = ancho * 1.54;
    const dentro = Baraja.marcado(que).replace(/width="400" height="616"/, `width="${ancho}" height="${alto}"`);
    return `<g transform="translate(${x} ${y}) rotate(${giro})"><rect x="${-ancho / 2 + 3}" y="${-alto / 2 + 7}" width="${ancho}" height="${alto}" rx="${ancho * 0.075}" fill="#000" opacity=".28"/><g transform="translate(${-ancho / 2} ${-alto / 2})">${dentro}</g></g>`;
  };
  const en = (contenido, x, y, escala = 1, giro = 0) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${escala})">${contenido}</g>`;
  const trazo = (d, relleno, grosor = 4) => `<path d="${d}" fill="${relleno}" stroke="${C.tinta}" stroke-width="${grosor}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const raya = (d, color, grosor = 4) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const letra = (que, x, y, tam, color, giro = 0) => `<text transform="translate(${x} ${y}) rotate(${giro})" text-anchor="middle" font-family="${Baraja.letra}" font-weight="800" font-size="${tam}" letter-spacing="-2" fill="${color}">${que}</text>`;
  const rayos = (x, y, color, n = 16, largo = 420) => Array.from({ length: n }, (_nada, i) => `<path d="M0 0L${-largo * 0.1} ${-largo}H${largo * 0.1}Z" fill="${color}" transform="translate(${x} ${y}) rotate(${(360 / n) * i})"/>`).join('');
  const { oro, copa, espada, basto } = Baraja.pieza;

  function brisca() {
    return `${rayos(150, 170, 'rgb(255 255 255/.06)')}${naipe('o3', 150, 238, 106, 90)}${naipe('dorso', 150, 238, 106, 0)}${naipe('c12', 92, 142, 112, -17)}${naipe('c1', 208, 142, 112, 17)}${naipe('c3', 150, 124, 118, 0)}`;
  }

  function tute() {
    return `${rayos(150, 160, 'rgb(255 220 150/.1)', 20)}<circle cx="150" cy="156" r="132" fill="${C.oro}" opacity=".22"/><circle cx="150" cy="156" r="112" fill="${C.oro}" opacity=".26"/>${naipe('o11', 212, 164, 134, 13)}${naipe('o12', 96, 158, 138, -10)}${en(`${trazo('M0 -52L14 -38L33 -43L38 -24L56 -16L49 2L60 18L45 30L44 50L24 49L12 64L-4 53L-23 60L-31 42L-51 38L-50 18L-63 4L-50 -10L-52 -30L-33 -34L-24 -51L-7 -44Z', C.oro)}${letra('40', -1, 21, 52, C.granate)}`, 226, 268, 0.98, -9)}`;
  }

  function mus() {
    const piedra = (x, y, r, tono) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.72}" fill="${tono}" stroke="${C.tinta}" stroke-width="3.5"/><path d="M${x - r * 0.5} ${y - r * 0.3}Q${x} ${y - r * 0.62} ${x + r * 0.4} ${y - r * 0.36}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`;
    return [
      rayos(150, 150, 'rgb(255 255 255/.05)', 14),
      naipe('o12', 52, 226, 92, -24),
      naipe('b12', 248, 226, 92, 24),
      trazo('M58 330C58 268 102 246 150 246S242 268 242 330Z', C.crema),
      trazo('M112 246L150 286L188 246L180 226H120Z', C.rojo),
      trazo('M88 118C82 186 104 246 150 246S218 186 212 118C200 84 100 84 88 118Z', C.piel, 4.5),
      trazo('M88 142C70 134 66 172 92 178ZM212 142C230 134 234 172 208 178Z', C.piel),
      raya('M102 134Q120 122 134 134', C.tinta, 8),
      raya('M166 128Q184 118 200 132', C.tinta, 8),
      `<circle cx="120" cy="154" r="7.5" fill="${C.tinta}"/>`,
      raya('M170 156Q184 145 197 156', C.tinta, 6),
      raya('M172 164L168 170M184 165V172M195 163L199 169', C.tinta, 3.5),
      raya('M148 150L156 180Q150 186 142 182', C.tinta, 4.5),
      `<circle cx="104" cy="186" r="13" fill="${C.rubor}" opacity=".7"/><circle cx="198" cy="186" r="13" fill="${C.rubor}" opacity=".7"/>`,
      trazo('M122 200Q152 216 184 194Q180 228 152 228Q128 228 122 200Z', '#7c1d1d'),
      trazo('M152 217Q168 208 178 212Q180 234 166 236Q152 234 152 217Z', '#ee7a78', 3.5),
      trazo('M62 106C50 62 112 34 160 36C222 38 258 74 236 104C222 122 200 112 196 118C160 104 120 106 98 122C88 116 68 122 62 106Z', '#1b2030', 4.5),
      raya('M82 84C96 62 130 52 164 54', '#46507a', 6),
      trazo('M150 38Q150 22 160 18', 'none', 7),
      piedra(58, 312, 21, '#e8dcc2'),
      piedra(98, 326, 17, '#c9b48c'),
      piedra(242, 314, 20, '#c9b48c'),
      piedra(204, 328, 16, '#e8dcc2'),
    ].join('');
  }

  function escoba() {
    const cerda = [-46, -30, -14, 2, 18, 34, 48].map((x) => raya(`M${x * 0.55} 34L${x} 98`, C.miel, 4)).join('');
    const palo = `${trazo('M-8 -230H8V20H-8Z', C.cuero)}${raya('M-3 -222V10', '#b8713f', 4)}${trazo('M-32 22C-30 6 30 6 32 22L62 104C22 116 -22 116 -62 104Z', C.oro)}${cerda}${trazo('M-34 20C-20 12 20 12 34 20L38 38C16 30 -16 30 -38 38Z', C.rojo)}${raya('M-26 28C-10 23 10 23 26 28', '#ff9d7c', 3)}`;
    const polvo = [[56, 252, 26], [30, 226, 18], [84, 278, 20], [22, 268, 15]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe2ad" opacity=".45"/>`).join('');
    return `${raya('M26 322C90 300 200 296 280 316', 'rgb(255 240 210/.35)', 10)}${naipe('o7', 78, 118, 106, -15)}${polvo}${en(oro(), 66, 226, 0.62, -20)}${en(oro(), 34, 292, 0.54, 12)}${en(oro(), 112, 292, 0.7)}${en(palo, 196, 176, 1.02, 27)}${letra('15', 238, 312, 66, C.crema, -6)}`;
  }

  function chinchon() {
    const pasos = [['c4', 58, 226, -9], ['c5', 116, 190, -4], ['c6', 178, 152, 2], ['c7', 240, 112, 8]];
    return `${[0, 1, 2, 3].map((i) => `<path d="M${22 + i * 62} ${322 - i * 38}H300V400H${22 + i * 62}Z" fill="rgb(255 255 255/.07)"/>`).join('')}${pasos.map(([que, x, y, giro]) => naipe(que, x, y, 104, giro)).join('')}${en(`<path d="M0 -26L7 -8L26 -8L11 4L16 23L0 12L-16 23L-11 4L-26 -8L-7 -8Z" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3.5" stroke-linejoin="round"/>`, 74, 92, 1.3, -10)}${en(`<path d="M0 -26L7 -8L26 -8L11 4L16 23L0 12L-16 23L-11 4L-26 -8L-7 -8Z" fill="${C.oro}"/>`, 124, 58, 0.55, 14)}${en(`<path d="M0 -26L7 -8L26 -8L11 4L16 23L0 12L-16 23L-11 4L-26 -8L-7 -8Z" fill="${C.oro}"/>`, 34, 142, 0.5, 20)}`;
  }

  function cinquillo() {
    const columna = [['o5', 58], ['c5', 119], ['e5', 181], ['b5', 242]];
    return `${rayos(150, 180, 'rgb(255 255 255/.05)', 12)}${columna.map(([que, x], i) => `${i === 1 || i === 2 ? naipe(`${que[0]}4`, x, 262, 74, i === 1 ? -3 : 2) : ''}${i ? naipe(`${que[0]}6`, x, 96 + (i === 3 ? 12 : 0), 74, i === 2 ? -2 : 3) : ''}${naipe(que, x, 178, 82, [-3, 2, -1, 3][i])}`).join('')}`;
  }

  function sieteymedia() {
    const media = `<g clip-path="url(#mitad)">${oro(2)}</g>${raya('M0 -48V48', C.tinta, 4)}`;
    return `<defs><clipPath id="mitad"><rect x="-50" y="-50" width="50" height="100"/></clipPath></defs>${rayos(150, 170, 'rgb(255 245 200/.09)', 18)}${naipe('b11', 214, 156, 122, 15)}${naipe('o7', 104, 156, 142, -9)}${en(`<circle r="55" fill="${C.crema}" stroke="${C.tinta}" stroke-width="4.5"/>${en(media, -3, 0, 0.92)}${letra('1', 13, -4, 27, C.granate)}${raya('M5 14L31 -12', C.granate, 4)}${letra('2', 26, 29, 27, C.granate)}`, 216, 270, 0.98, 7)}`;
  }

  function subastado() {
    const maza = [
      trazo('M-11 26H11V178Q11 188 0 188T-11 178Z', C.cuero),
      raya('M-4 40V170', '#b8713f', 4),
      trazo('M-66 -34H66V34H-66Z', C.miel, 4.5),
      trazo('M-78 -42H-54V42H-78ZM54 -42H78V42H54Z', C.oro, 4.5),
      raya('M-44 -20H44', '#fff0b0', 5),
    ].join('');
    const golpe = [[-112, -14], [-98, -44], [-120, 18]].map(([x, y]) => raya(`M${x} ${y}L${x * 1.22} ${y * 1.32}`, C.oro, 6)).join('');
    return `${rayos(150, 170, 'rgb(255 255 255/.07)', 18)}${naipe('e1', 62, 150, 104, -20)}${naipe('e3', 118, 128, 108, -5)}${trazo('M70 312Q70 300 82 300H206Q218 300 218 312V326H70Z', C.cuero, 4.5)}${trazo('M88 284H200V302H88Z', C.oro, 4.5)}${en(maza, 172, 232, 0.86, -62)}${en(golpe, 160, 268, 0.9, -18)}${trazo('M196 28H270Q284 28 284 42V92Q284 106 270 106H238L216 128L218 106H196Q182 106 182 92V42Q182 28 196 28Z', C.papel, 4.5)}${letra('100', 232, 84, 46, C.granate)}`;
  }

  function pocha() {
    const estrella = (x, y, r) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${C.oro}"/>`;
    return [
      `<circle cx="150" cy="160" r="142" fill="rgb(255 255 255/.06)"/><circle cx="150" cy="160" r="124" fill="rgb(255 255 255/.06)"/>`,
      trazo('M84 300C92 270 104 262 110 250H190C196 262 208 270 216 300C190 316 110 316 84 300Z', C.oro, 4.5),
      raya('M100 292C124 302 176 302 200 292', C.miel, 5),
      `<circle cx="150" cy="162" r="106" fill="#8fd0e6" stroke="${C.tinta}" stroke-width="5"/><circle cx="150" cy="162" r="102" fill="#3d3f9e" opacity=".5"/>`,
      en(espada(), 98, 182, 0.72, -24),
      en(copa(), 206, 190, 0.6, 14),
      naipe('o1', 150, 158, 86, 4),
      `<path d="M66 138A90 90 0 0 1 116 76" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".85"/><circle cx="62" cy="164" r="6" fill="#fff" opacity=".8"/><path d="M232 204A96 96 0 0 1 184 250" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".4"/>`,
      estrella(42, 62, 24), estrella(262, 50, 18), estrella(278, 104, 11), estrella(22, 118, 10), estrella(270, 268, 15), estrella(36, 276, 13),
    ].join('');
  }

  return {
    brisca: { color: '#1e7a5a', dibujo: brisca },
    tute: { color: '#a5283a', dibujo: tute },
    mus: { color: '#2a62a8', dibujo: mus },
    escoba: { color: '#c96a1b', dibujo: escoba },
    chinchon: { color: '#7b3d94', dibujo: chinchon },
    cinquillo: { color: '#0e7f8b', dibujo: cinquillo },
    sieteymedia: { color: '#a97a12', dibujo: sieteymedia },
    subastado: { color: '#a8346b', dibujo: subastado },
    pocha: { color: '#4b4db5', dibujo: pocha },
  };
})();
