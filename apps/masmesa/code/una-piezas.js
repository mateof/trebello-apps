const PiezasUna = (() => {
  const TINTA = '#1d1a2b';
  const PAPEL = '#fffaf0';
  const NOCHE = '#2c2145';
  const ORO = '#ffd668';
  const ORDEN = ['r', 'y', 'g', 'b'];
  const COLORES = {
    r: { tono: '#b3202c', hondo: '#8c1420', claro: '#e8685a', figura: 'M2-48C8-30 34-18 34 12C34 34 19 47 0 47S-34 34-34 12C-34-2-27-12-20-20C-18-10-14-6-8-5C-13-22-8-38 2-48Z' },
    y: { tono: '#ffcf3f', hondo: '#eda81c', claro: '#fff1b4', figura: 'M0-48L12-29L34-34L29-12L48 0L29 12L34 34L12 29L0 48L-12 29L-34 34L-29 12L-48 0L-29-12L-34-34L-12-29Z' },
    g: { tono: '#34ab68', hondo: '#1f8a50', claro: '#9be0b0', figura: 'M-40 46L-30 34C-48 2-22-40 42-44C48 18 10 46-22 40L-32 50Z' },
    b: { tono: '#2459b8', hondo: '#173f8c', claro: '#8db2f5', figura: 'M16-46C-14-50-44-28-44 2S-16 50 14 46C26 44 36 38 43 28C10 34-12 16-10-10C-9-26 0-38 16-46Z' },
  };
  const CIFRAS = {
    0: 'M0-50C22-50 29-28 29 0S22 50 0 50S-29 28-29 0S-22-50 0-50Z',
    1: 'M-19-33L5-50V50M-19 50H27',
    2: 'M-27-27C-24-42-13-50 1-50C18-50 28-40 28-25C28-2-8 16-28 50H30',
    3: 'M-26-38C-19-46-10-50 1-50C17-50 27-41 27-28S16-5-6-5C17-5 30 5 30 22S17 50 0 50C-14 50-24 45-30 35',
    4: 'M13 50V-50L-32 21H33',
    5: 'M25-50H-19L-23-7C-16-13-8-16 2-16C20-16 30-3 30 16S18 50-1 50C-14 50-23 46-29 38',
    6: 'M19-49C-11-40-30-14-30 17C-30 38-18 50 0 50S30 37 30 18S18-13 0-13S-30 1-30 18',
    7: 'M-29-50H29L-7 50',
    8: 'M0-5C-16-5-25-15-25-28S-15-50 0-50S25-41 25-28S16-5 0-5C-19-5-30 6-30 22S-18 50 0 50S30 38 30 22S19-5 0-5Z',
    9: 'M-19 49C11 40 30 14 30-17C30-38 18-50 0-50S-30-37-30-18S-18 13 0 13S30-1 30-18',
    '+': 'M-22 4H22M0-18V26',
    s: 'M-50 24C-42-32 24-42 42 4M15-5L43 12L57-19',
    v: 'M-44-8C-38-40 10-54 38-24M44-54L40-20L6-22M44 8C38 40-10 54-38 24M-44 54L-40 20L-6 22',
  };
  const ESTRELLA = 'M0-48L14-16L48-14L21 8L31 42L0 22L-31 42L-21 8L-48-14L-14-16Z';
  const en = (x, y, escala, dentro, giro = 0) => `<g transform="translate(${x} ${y})${giro ? ` rotate(${giro})` : ''}${escala === 1 ? '' : ` scale(${escala})`}">${dentro}</g>`;
  const forma = (d, relleno, trazo = 0, borde = TINTA) => `<path d="${d}" fill="${relleno}"${trazo ? ` stroke="${borde}" stroke-width="${trazo}" stroke-linejoin="round"` : ''}/>`;
  const linea = (d, color, grosor) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const doble = (d, color, grosor, borde = 5) => linea(d, TINTA, grosor + borde * 2) + linea(d, color, grosor);
  const disco = (x, y, r, relleno, trazo = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${relleno}"${trazo ? ` stroke="${TINTA}" stroke-width="${trazo}"` : ''}/>`;
  const figura = (c, x, y, escala, relleno = COLORES[c].tono, trazo = 7, giro = 0) => en(x, y, escala, forma(COLORES[c].figura, relleno, trazo), giro);
  const vuelta = (n, hacer, desde = 0) => Array.from({ length: n }, (_nada, i) => `<g transform="rotate(${+(desde + (360 / n) * i).toFixed(1)})">${hacer(i)}</g>`).join('');
  const PUNTO = { s: disco(-4, 32, 13, PAPEL, 7) };

  function cifra(cara, x, y, escala, grosor = 21) {
    const d = CIFRAS[cara];
    const raya = cara === '6' || cara === '9' ? 'M-20 80H20' : '';
    const borde = linea(d, TINTA, grosor + 15) + (raya && linea(raya, TINTA, 23));
    return en(x, y, escala, `${en(0, 7, 1, borde)}${borde}${PUNTO[cara] ?? ''}${linea(d, PAPEL, grosor)}${raya && linea(raya, PAPEL, 9)}`);
  }

  function mas(n, x, y, escala) {
    const d = [['+', -42], [n, 32]];
    return en(x, y, escala, [[TINTA, 36, 7], [TINTA, 36, 0], [PAPEL, 21, 0]].map(([color, grosor, baja]) => d.map(([cual, dx]) => en(dx, baja, 1, linea(CIFRAS[cual], color, grosor))).join('')).join(''));
  }

  function centro({ cara }, y = 156) {
    if (cara === 'd') return mas('2', 93, y - 5, 0.88);
    if (cara === 'f') return mas('4', 93, y - 5, 0.88);
    if (cara === 's' || cara === 'v') return cifra(cara, 100, y, 1.12, 17);
    return cifra(cara, 100, y - (cara === '6' || cara === '9' ? 10 : 0), 1.04);
  }

  function esquina({ color, cara }) {
    const trazo = (cual, x, y, escala, grosor) => en(x, y, escala, linea(CIFRAS[cual], TINTA, grosor));
    const arriba = cara === 'w' ? en(32, 33, 0.47, forma(ESTRELLA, TINTA)) : cara === 'd' || cara === 'f' ? trazo('+', 18, 36, 0.24, 27) + trazo(cara === 'd' ? '2' : '4', 41, 35, 0.29, 25) : cara === 's' || cara === 'v' ? en(32, 34, 0.35, linea(CIFRAS[cara], TINTA, 19) + (cara === 's' ? disco(-4, 32, 15, TINTA) : '')) : trazo(cara, 32, cara === '6' || cara === '9' ? 31 : 34, 0.34, 25) + (cara === '6' || cara === '9' ? linea('M24 56H40', TINTA, 4) : '');
    const abajo = !color ? ORDEN.map((c, i) => `<path d="M${i % 2 ? 32 : 16} ${i < 2 ? 64 : 80}h16v16h-16z" fill="${COLORES[c].tono}" stroke="${TINTA}" stroke-width="2.5"/>`).join('') : figura(color, 32, 81, 0.35, COLORES[color].tono, 9);
    return `<path d="M6 20C6 11 11 6 20 6H46C54 6 58 11 58 19V92C58 100 53 104 45 104H20C11 104 6 99 6 91Z" fill="${PAPEL}" stroke="${TINTA}" stroke-width="3.5"/>${arriba}${abajo}`;
  }

  const base = (fondo) => `<rect x="2" y="2" width="196" height="304" rx="15" fill="${fondo}"/>`;
  const orilla = `<rect x="2" y="2" width="196" height="304" rx="15" fill="none" stroke="${TINTA}" stroke-width="4"/>`;
  const suelo = (cima, relleno) => forma(`${cima}V291A13 13 0 0 1 183 304H17A13 13 0 0 1 4 291Z`, relleno);
  const montar = (carta, fondo, dibujo, medio = centro(carta)) => `${base(fondo)}${dibujo}${orilla}${medio}${esquina(carta)}<g transform="rotate(180 100 154)">${esquina(carta)}</g>`;
  const gemelo = (dentro) => `${dentro}<g transform="rotate(180 100 154)">${dentro}</g>`;
  const dorso = (fondo, dibujo) => `${base(PAPEL)}<rect x="11" y="11" width="178" height="286" rx="9" fill="${fondo}" stroke="${TINTA}" stroke-width="3"/>${dibujo}${orilla}`;

  return { TINTA, PAPEL, NOCHE, ORO, ORDEN, COLORES, ESTRELLA, CIFRAS, en, forma, linea, doble, disco, figura, vuelta, centro, suelo, montar, gemelo, dorso };
})();
