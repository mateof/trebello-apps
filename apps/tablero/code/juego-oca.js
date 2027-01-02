{
  const TINTA = '#1d1a2b';
  const LINEA = `stroke="${TINTA}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const OCAS = [5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59];
  const ESPECIALES = { 6: 'puente', 12: 'puente', 19: 'posada', 26: 'dados', 53: 'dados', 31: 'pozo', 42: 'laberinto', 56: 'carcel', 58: 'muerte' };
  const COLUMNAS = 7;
  const FILAS = 10;

  const pintas = (x, y, giro, puntos) => `<g transform="translate(${x} ${y}) rotate(${giro})"><rect x="-17" y="-17" width="34" height="34" rx="8" fill="#fffaf0" ${LINEA}/>${puntos.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.6" fill="${TINTA}"/>`).join('')}</g>`;
  const ARTE = {
    oca: '',
    puente: `<g class="oc-agua"><path d="M-10 68q10-7 20 0t20 0t20 0t20 0t20 0t20 0t20 0V96H-10Z" fill="#4fa8dc" ${LINEA}/><path d="M6 80h18M50 84h20M88 78h16" stroke="#d9f2ff" stroke-width="3" stroke-linecap="round"/></g><path d="M4 66V50Q60 8 116 50V66H96Q92 40 60 40Q28 40 24 66Z" fill="#d98a4e" ${LINEA}/><path d="M12 44V28M36 31V16M60 27V11M84 31V16M108 44V28M8 32Q60-8 112 32" fill="none" stroke="#7d3f1a" stroke-width="5" stroke-linecap="round"/>`,
    posada: `<circle class="oc-luna" cx="98" cy="18" r="11" fill="#ffe08a" ${LINEA}/><path d="M22 46H92V86H22Z" fill="#f7dcae" ${LINEA}/><path d="M12 48L57 12L102 48Z" fill="#c9472f" ${LINEA}/><path d="M48 86V64a9 9 0 0 1 18 0V86Z" fill="#7a4a26" ${LINEA}/><g class="oc-luz" fill="#ffd34d" ${LINEA}><rect x="29" y="55" width="13" height="13" rx="2"/><rect x="72" y="55" width="13" height="13" rx="2"/></g><g class="oc-zetas" fill="none" stroke="#5a4bd1" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M88 40h9l-9 10h9"/><path d="M103 24h7l-7 8h7"/></g>`,
    dados: `<g class="oc-rueda">${pintas(42, 50, -14, [[-8, -8], [8, -8], [0, 0], [-8, 8], [8, 8]])}</g><g class="oc-rueda oc-contra">${pintas(82, 44, 18, [[-8, -8], [0, 0], [8, 8]])}</g>`,
    pozo: `<path d="M26 44V16M94 44V16" stroke="#7a4a26" stroke-width="7" stroke-linecap="round"/><path d="M14 20L60 2L106 20Z" fill="#c9472f" ${LINEA}/><path d="M60 14V36" stroke="${TINTA}" stroke-width="3"/><path d="M20 48V74Q60 98 100 74V48Z" fill="#a9b3bf" ${LINEA}/><path d="M20 62Q60 84 100 62M42 57V71M60 60V88M78 57V71" fill="none" stroke="#6c7683" stroke-width="3"/><ellipse cx="60" cy="48" rx="40" ry="12" fill="#1c3b5c" ${LINEA}/><ellipse class="oc-onda" cx="60" cy="50" rx="24" ry="6" fill="none" stroke="#7fd0f5" stroke-width="3"/><path class="oc-cubo" d="M51 34H69L66 48H54Z" fill="#d98a4e" ${LINEA}/>`,
    laberinto: `<rect x="20" y="4" width="80" height="80" rx="10" fill="#6cb04e" ${LINEA}/><g class="oc-gira"><path d="M60 44h8v-8H48v18h30V26H38v38h50M30 74V16h30M70 16h20v36M30 74h36" fill="none" stroke="#1f4f1c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`,
    carcel: `<path d="M16 86V22Q60-6 104 22V86Z" fill="#8d95a6" ${LINEA}/><path d="M30 86V36Q60 14 90 36V86Z" fill="#23263a" ${LINEA}/><circle cx="60" cy="58" r="11" fill="#ffd9b0"/><path d="M55 57v.1M65 57v.1M55 65q5-4 10 0" stroke="${TINTA}" stroke-width="3.4" fill="none" stroke-linecap="round"/><g class="oc-rejas"><path d="M40 30V86M53 24V86M67 24V86M80 30V86M31 52H89M31 72H89" stroke="#d6dbe6" stroke-width="5"/></g>`,
    muerte: `<path d="M60 4C28 4 16 26 20 46C22 56 30 58 32 66V78H88V66C90 58 98 56 100 46C104 26 92 4 60 4Z" fill="#fffaf0" ${LINEA}/><g class="oc-ojos"><path d="M34 40q12-10 20 2q-2 14-12 13q-10-3-8-15ZM86 40q-12-10-20 2q2 14 12 13q10-3 8-15Z" fill="${TINTA}"/><circle cx="44" cy="46" r="3.6" fill="#ff5a3c"/><circle cx="76" cy="46" r="3.6" fill="#ff5a3c"/></g><path d="M60 54l5 9H55Z" fill="${TINTA}"/><path class="oc-boca" d="M36 74H84V84Q60 94 36 84ZM48 74V87M60 74V90M72 74V87" fill="#fffaf0" ${LINEA}/>`,
  };
  const MOTIVOS = [
    '<path d="M60 50V84" stroke="#2f7a36" stroke-width="6"/><g fill="#f0739a" stroke="#8c2350" stroke-width="3"><circle cx="60" cy="26" r="11"/><circle cx="44" cy="38" r="11"/><circle cx="76" cy="38" r="11"/><circle cx="50" cy="55" r="11"/><circle cx="70" cy="55" r="11"/></g><circle cx="60" cy="42" r="9" fill="#ffd34d"/>',
    '<path d="M50 48H70L74 82H46Z" fill="#fff0d2" stroke="#7d3f1a" stroke-width="3"/><path d="M20 50Q24 12 60 12Q96 12 100 50Z" fill="#dd4a36" stroke="#7d1b14" stroke-width="3"/><circle cx="44" cy="34" r="7" fill="#fff"/><circle cx="70" cy="26" r="6" fill="#fff"/><circle cx="82" cy="42" r="5" fill="#fff"/>',
    '<path d="M54 58H66V86H54Z" fill="#8a5a2e"/><path d="M60 6L92 42H78L98 66H22L42 42H28Z" fill="#48a05a" stroke="#1f5a2c" stroke-width="3" stroke-linejoin="round"/>',
    '<g stroke="#e09a1a" stroke-width="6" stroke-linecap="round"><path d="M60 4V14M60 76V86M20 45H30M90 45H100M32 17L39 24M81 66L88 73M32 73L39 66M81 24L88 17"/></g><circle cx="60" cy="45" r="21" fill="#ffcf3f" stroke="#a86c06" stroke-width="3"/>',
    '<path d="M18 46Q50 12 84 46Q50 80 18 46Z" fill="#5aa9e6" stroke="#17508a" stroke-width="3"/><path d="M80 46L104 28V64Z" fill="#5aa9e6" stroke="#17508a" stroke-width="3" stroke-linejoin="round"/><circle cx="38" cy="42" r="4" fill="#12304f"/>',
    '<path d="M22 74H98Q92 60 80 62Q84 26 54 26Q30 28 32 50Q36 66 52 62Q62 54 54 46" fill="#e9b06c" stroke="#7d4a16" stroke-width="4" stroke-linejoin="round"/><path d="M24 74Q16 62 22 50M22 50L14 40M22 50L28 38" fill="none" stroke="#7d4a16" stroke-width="4" stroke-linecap="round"/>',
    '<path d="M60 48V84" stroke="#2f7a36" stroke-width="5"/><g fill="#57b05f" stroke="#1f5a2c" stroke-width="3"><circle cx="60" cy="24" r="15"/><circle cx="42" cy="48" r="15"/><circle cx="78" cy="48" r="15"/></g>',
    '<path d="M74 10A36 36 0 1 0 96 62A30 30 0 0 1 74 10Z" fill="#b7a6f0" stroke="#4a3a90" stroke-width="3" stroke-linejoin="round"/><path d="M88 22l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#ffcf3f"/>',
  ];
  const ave = `<path d="M28 34C24 50 38 58 36 66C30 72 34 84 54 84C78 86 92 74 100 54C90 60 82 60 74 58C64 54 54 58 48 60C46 50 48 42 46 32C44 20 30 22 28 34Z" fill="#fff" ${LINEA}/><path d="M56 66C66 60 80 62 90 64C82 76 66 80 56 74Z" fill="#dfe7ee" ${LINEA}/><path d="M28 30L12 36L28 40Z" fill="#ff9a2b" ${LINEA}/><circle cx="36" cy="32" r="2.8" fill="${TINTA}"/><path d="M34 52H48" stroke="#e5402f" stroke-width="7" stroke-linecap="round"/>`;
  ARTE.oca = ave;
  const VOLANDO = `<svg viewBox="0 0 140 100" aria-hidden="true"><g class="oc-ala oc-ala-atras"><path d="M70 50C62 26 46 12 26 6C34 24 40 42 56 56Z" fill="#cfd9e2" ${LINEA}/></g><path d="M134 40L118 34C112 30 104 32 100 40C86 46 70 42 54 46C40 48 26 54 14 50C22 66 44 72 66 68C86 66 98 58 108 48C114 48 118 46 120 42Z" fill="#fff" ${LINEA}/><path d="M120 34L138 41L119 44Z" fill="#ff9a2b" ${LINEA}/><circle cx="112" cy="37" r="2.8" fill="${TINTA}"/><path d="M98 40L104 52" stroke="#e5402f" stroke-width="6" stroke-linecap="round"/><g class="oc-ala"><path d="M82 50C78 24 62 6 40 0C44 22 48 44 64 58C70 60 80 58 82 50Z" fill="#fff" ${LINEA}/><path d="M50 14C54 28 60 40 68 50M62 16C64 28 70 40 74 48" fill="none" stroke="#a9b9c6" stroke-width="3" stroke-linecap="round"/></g></svg>`;

  const cartel = (x, y) => `<rect x="${x - 17}" y="${y}" width="34" height="21" rx="5" fill="#d98a4e" stroke="${TINTA}" stroke-width="2"/><text x="${x}" y="${y + 16}" text-anchor="middle" font-family="Avenir Next,Avenir,Trebuchet MS,sans-serif" font-size="16" font-weight="800" fill="#fffaf0">63</text>`;
  const charca = (x, y, a, b) => `<ellipse cx="${x}" cy="${y + 3}" rx="${a + 6}" ry="${b + 6}" fill="#4f8f36" opacity=".35"/><ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#6cc3ea" stroke="${TINTA}" stroke-width="2"/><path d="M${x - a * 0.7} ${y + 8}q8-5 16 0M${x + a * 0.36} ${y + 18}q8-5 16 0M${x + 8} ${y - b * 0.6}q6-4 12 0" fill="none" stroke="#e5f7ff" stroke-width="2.4" stroke-linecap="round"/>`;
  const flores = (puntos) => puntos.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${i % 2 ? '#ffd34d' : '#f0739a'}" stroke="#8c2350" stroke-width="1"/>`).join('');
  const PRADO_ALTO = `<svg class="oc-alto" viewBox="0 8 100 156" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${charca(50, 116, 54, 38)}<g transform="translate(6 4) scale(.74)">${ave}</g>${flores([[12, 150], [22, 157], [86, 154], [80, 148], [91, 40]])}${cartel(50, 140)}</svg>`;
  const PRADO_ANCHO = `<svg class="oc-ancho" viewBox="0 0 200 92" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${charca(140, 48, 56, 36)}<g transform="translate(-4 -12) scale(.86)">${ave}</g>${flores([[12, 80], [80, 84], [92, 78], [90, 12], [190, 84]])}${cartel(44, 66)}</svg>`;

  Nucleo.estilo('oc-estilo', `
.oc{position:absolute;inset:0;display:grid;grid-template:minmax(0,1fr) auto/minmax(0,1fr);place-items:center;gap:8px;padding:15px 5px 9px}
.oc-tablero{position:relative;width:min(100%,(100cqh - 78px)*.95);height:min(100%,(100cqw - 10px)*1.42);border-radius:16px;background:#2f5e22;box-shadow:0 0 0 3px #1d1a2b,0 0 0 6px #8a5a2e,0 14px 18px 2px rgb(0 0 0/.5);overflow:clip}
.oc-casilla{position:absolute;overflow:clip;background:var(--f);color:#1d1a2b;border:0 solid #2f5e22;container-type:size}
.oc-casilla>b{position:absolute;left:3px;top:1px;font:800 max(9px,24cqh)/1 var(--display);z-index:1;text-shadow:0 0 2px var(--f),0 0 2px var(--f)}
.oc-casilla>svg{position:absolute;right:2%;bottom:3%;width:78%;height:78%}
.oc-casilla.oc-motivo>svg{opacity:.62;width:60%;height:64%;right:7%;bottom:7%}
.oc-casilla.oc-ultima::after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 0 2.5px #1d1a2b,inset 0 0 0 5px #ffd668}
.oc-jardin{position:absolute;overflow:clip;background:radial-gradient(90% 60% at 50% 15%,#bfe6a0,#7cbd58);border:3px solid #2f5e22;container-type:size;display:grid;place-items:center}
.oc-jardin>svg{position:absolute;inset:0;width:100%;height:100%}
.oc-jardin>svg.oc-ancho{display:none}
.oc .oc-dados{position:relative;display:flex;gap:16px;padding:8px;min-width:58px;min-height:58px;border:0;border-radius:50%;background:none;align-items:center;justify-content:center;flex-direction:column;translate:0 8%}
.oc .oc-dados:disabled{opacity:1;cursor:default}
.oc .oc-dados:enabled{background:rgb(255 255 255/.4);box-shadow:0 0 0 3px #ffd668,0 0 0 5px #1d1a2b}
.oc .oc-dados:has(.fx-dado+.fx-dado){border-radius:26px;gap:12px;translate:0 16%}
.oc-ficha{position:absolute;width:var(--w);aspect-ratio:1;translate:-50% -50%;z-index:3;transition:left .22s,top .22s,width .22s;pointer-events:none;container-type:inline-size}
.oc-ficha i{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center;font:800 42cqw/1 var(--t-font);color:#fff;background:radial-gradient(circle at 34% 26%,color-mix(in oklab,var(--c) 62%,#fff),var(--c) 55%);box-shadow:0 0 0 1.6px #1d1a2b,0 max(2px,12cqw) 0 1.6px color-mix(in oklab,var(--c) 50%,#000),0 max(4px,22cqw) 5px rgb(0 0 0/.5);text-shadow:0 1px 1px rgb(0 0 0/.45)}
.oc-ficha.oc-mia i{box-shadow:0 0 0 1.6px #1d1a2b,0 0 0 3.6px #ffd668,0 max(3px,13cqw) 0 3px color-mix(in oklab,var(--c) 50%,#000),0 max(5px,24cqw) 6px 1px rgb(0 0 0/.5)}
.oc-ficha.oc-salta{transition:none;z-index:8}
.oc-ficha.oc-quieta::after{content:attr(data-faltan);position:absolute;right:-22%;top:-26%;min-width:13px;height:13px;border-radius:99px;display:grid;place-items:center;background:#1d1a2b;color:#ffd668;font:800 9px/1 var(--t-font)}
.oc-pie{width:100%;min-height:46px;display:flex;gap:8px;align-items:center;justify-content:center;padding:0 6px}
.oc-salida{position:relative;flex:none;width:calc(18px + var(--n)*24px);height:42px;border-radius:14px;background:#7cbd58;box-shadow:0 0 0 2px #1d1a2b,0 0 0 4px #8a5a2e;display:none}
.oc-salida[data-hay]{display:block}
.oc-salida>span{position:absolute;left:0;right:0;bottom:1px;text-align:center;font:800 9px/1.1 var(--t-font);color:#1d1a2b}
.oc-cuento{margin:0;padding:.45rem .8rem;border-radius:14px;background:rgb(12 24 6/.66);color:#fff8e8;font-weight:650;font-size:.86rem;line-height:1.24;text-wrap:balance;min-width:0}
.oc-insignia{position:absolute;right:-10px;top:-4px;min-width:22px;height:22px;padding:0 5px;border-radius:99px;display:grid;place-items:center;background:#1d1a2b;color:#ffd668;font:800 .76rem/1 var(--t-font);z-index:3;box-shadow:0 0 0 2px #ffd668}
.oc-ave{position:absolute;width:36%;aspect-ratio:1.4;z-index:7;pointer-events:none;filter:drop-shadow(0 14px 7px rgb(0 0 0/.35))}
.oc-ave svg{width:100%;height:100%;overflow:visible}
.oc-ala{transform-box:fill-box;transform-origin:100% 100%;animation:oc-aletea .17s ease-in-out infinite alternate}
.oc-ala-atras{animation-delay:-.05s}
@keyframes oc-aletea{from{transform:rotate(12deg) scaleY(1.05)}to{transform:rotate(-42deg) scaleY(.55)}}
.oc-escena{position:absolute;left:50%;top:50%;width:min(76%,300px);aspect-ratio:1.25;translate:-50% -50%;z-index:10;border-radius:26px;overflow:clip;background:radial-gradient(circle at 50% 30%,var(--a),var(--b));box-shadow:0 0 0 3px #1d1a2b,0 0 0 7px #ffd668,0 24px 40px 4px rgb(0 0 0/.6);display:grid;grid-template-rows:minmax(0,1fr) auto}
.oc-escena>svg{width:100%;height:100%;padding:6% 10% 0;overflow:visible}
.oc-escena p{margin:0;padding:.35rem .6rem .6rem;text-align:center;font:800 1.02rem/1.2 var(--display);color:#fff8e8;text-shadow:0 1px 2px rgb(0 0 0/.6);text-wrap:balance}
.oc-actor{position:absolute;left:50%;top:0;width:15%;aspect-ratio:1;margin-left:-7.5%;border-radius:50%;background:radial-gradient(circle at 34% 26%,color-mix(in oklab,var(--c) 62%,#fff),var(--c) 55%);box-shadow:0 0 0 2.5px #1d1a2b;display:grid;place-items:center;font:800 .95rem/1 var(--t-font);color:#fff}
.oc-mando{display:contents}
.oc-mando .mz-boton{flex:none}
@container (min-aspect-ratio:1/1){
.oc{padding:4px 6px 6px;gap:4px}
.oc-tablero{width:min(100%,(100cqh - 56px)*1.5);height:min(100%,100cqw*.7)}
.oc .oc-dados{flex-direction:row;translate:0 0}
.oc-jardin>svg.oc-alto{display:none}.oc-jardin>svg.oc-ancho{display:block}
.oc-jardin{justify-items:end;padding-right:9%}
.oc-escena{width:min(56%,360px)}
}
@container (min-width:760px){.oc-cuento{font-size:1.05rem}}
@media (prefers-reduced-motion:no-preference){
.oc .oc-dados:enabled .fx-dado{animation:oc-mece 1.4s ease-in-out infinite}
@keyframes oc-mece{50%{transform:translateY(-5px) rotate(7deg)}}
.oc-escena .oc-agua{animation:oc-corre 1s linear infinite}@keyframes oc-corre{to{transform:translateX(-20px)}}
.oc-escena .oc-zetas path{animation:oc-sube 1s ease-out infinite}.oc-escena .oc-zetas path+path{animation-delay:.3s}@keyframes oc-sube{from{transform:translate(-8px,14px);opacity:0}60%{opacity:1}to{transform:translate(4px,-10px);opacity:0}}
.oc-escena .oc-luz{animation:oc-parpadea .5s steps(2) 3}@keyframes oc-parpadea{50%{fill:#8a6a2a}}
.oc-escena :is(.oc-rueda,.oc-gira){transform-box:fill-box;transform-origin:50% 50%;animation:oc-rueda .9s cubic-bezier(.2,.7,.3,1)}.oc-escena .oc-contra{animation-direction:reverse}@keyframes oc-rueda{from{transform:rotate(-540deg) scale(.4)}}
.oc-escena .oc-onda{transform-box:fill-box;transform-origin:50% 50%;animation:oc-onda .6s ease-out .4s 2 both}@keyframes oc-onda{from{transform:scale(.2);opacity:1}to{transform:scale(1.5);opacity:0}}
.oc-escena .oc-rejas{animation:oc-cae .42s cubic-bezier(.5,0,.9,.6) .25s both}@keyframes oc-cae{from{transform:translateY(-90px)}80%{transform:translateY(0)}90%{transform:translateY(-5px)}}
.oc-escena .oc-boca{animation:oc-rie .16s ease-in-out infinite alternate}@keyframes oc-rie{to{transform:translateY(6px)}}
.oc-escena .oc-ojos circle{animation:oc-parpadeo .3s ease-in-out infinite alternate}@keyframes oc-parpadeo{to{fill:#ffd668}}
}
`);

  const RUTA = (() => {
    const celdas = [];
    let [c0, c1, f0, f1] = [0, COLUMNAS - 1, 0, FILAS - 1];
    while (celdas.length < 62) {
      for (let c = c0; c <= c1; c += 1) celdas.push([c, f0]);
      for (let f = f0 + 1; f <= f1; f += 1) celdas.push([c1, f]);
      for (let c = c1 - 1; c >= c0; c -= 1) celdas.push([c, f1]);
      for (let f = f1 - 1; f > f0; f -= 1) celdas.push([c0, f]);
      c0 += 1;
      c1 -= 1;
      f0 += 1;
      f1 -= 1;
    }
    return celdas.slice(0, 62);
  })();
  const JARDIN = { c: 2, f: 3, ancho: 2, alto: 4 };
  const FONDOS = { oca: '#ffd45c', puente: '#a9dcf5', posada: '#c9bdf5', dados: '#ffc0a3', pozo: '#9cc4e6', laberinto: '#b9e39a', carcel: '#c3c8d4', muerte: '#4b3c63' };
  const lienzo = (contenido) => `<svg viewBox="0 0 120 92" aria-hidden="true">${contenido}</svg>`;

  function casilla(n) {
    const clase = OCAS.includes(n) ? 'oca' : (ESPECIALES[n] ?? null);
    const fondo = clase ? FONDOS[clase] : ['#fff6e3', '#fdebc6', '#f4f0d2'][(n - 1) % 3];
    return Nucleo.el('div', { class: `oc-casilla ${clase ? '' : 'oc-motivo'}`, style: { '--f': fondo, color: clase === 'muerte' ? '#fff' : TINTA } }, Nucleo.el('b', {}, String(n)), Nucleo.dibujo(lienzo(clase ? ARTE[clase] : MOTIVOS[((n - 1) * 5) % MOTIVOS.length])));
  }

  function bordear(nodo, i, girada = (c, f) => [c, f]) {
    const [c, f] = girada(...RUTA[i]);
    const unida = (dc, df) => [i - 1, i + 1].some((otra) => {
      if (!RUTA[otra]) return false;
      const [oc, of] = girada(...RUTA[otra]);
      return oc === c + dc && of === f + df;
    });
    const lados = { Top: unida(0, 1), Right: unida(1, 0), Bottom: unida(0, -1), Left: unida(-1, 0) };
    for (const [lado, abierta] of Object.entries(lados)) {
      nodo.style[`border${lado}Width`] = abierta ? '1px' : '2.5px';
      nodo.style[`border${lado}Color`] = abierta ? 'rgb(47 94 34/.4)' : '#2f5e22';
    }
    const redondo = [[lados.Top, lados.Left], [lados.Top, lados.Right], [lados.Bottom, lados.Right], [lados.Bottom, lados.Left]];
    nodo.style.borderRadius = redondo.map(([a, b]) => (a || b ? '0' : '13px')).join(' ');
  }

  Duelo.dibujos.oca = { ARTE, FONDOS, JARDIN, PRADO_ALTO, RUTA, VOLANDO, bordear, casilla, lienzo };

  Mesa.registrar('oca', {
    azar: true,
    antihorario: true,
    opciones: [
      { id: 'dice', tipo: 'eleccion', etiqueta: T['oca.o.dados'], valores: [{ valor: 1, etiqueta: T['oca.o.uno'] }, { valor: 2, etiqueta: T['oca.o.dos'] }], inicial: 1 },
      { id: 'well', tipo: 'eleccion', etiqueta: T['oca.o.pozo'], valores: [{ valor: 'turns', etiqueta: T['oca.o.pozo.turnos'] }, { valor: 'rescue', etiqueta: T['oca.o.pozo.rescate'] }], inicial: 'turns', ayuda: T['oca.o.pozo.ayuda'] },
      { id: 'jail', tipo: 'eleccion', etiqueta: T['oca.o.carcel'], valores: [{ valor: 2, etiqueta: T['oca.o.turnos2'] }, { valor: 3, etiqueta: T['oca.o.turnos3'] }], inicial: 2 },
    ],
    motivos: { goal: T['oca.fin.meta'], abandon: T['m.motivo.abandono'] },
    errores: { wrong_phase: T['oca.error.fase'] },
    estado: (foto, api) => (api.meToca && foto.view?.legal ? api.texto('oca.e.tira') : ''),
    montar(raiz, api) {
      const { el, fx, texto } = api;
      const tablero = el('div', { class: 'oc-tablero', role: 'group' });
      const cuento = el('p', { class: 'oc-cuento' });
      const salida = el('div', { class: 'oc-salida', style: { '--n': 1 } }, el('span', {}, texto('oca.salida')));
      const mando = el('div', { class: 'oc-mando' });
      const dados = el('button', { type: 'button', class: 'oc-dados', onclick: () => tirar() });
      const jardin = el('div', { class: 'oc-jardin' }, api.dibujo(PRADO_ALTO), api.dibujo(PRADO_ANCHO), dados);
      const casillas = new Map();
      const fichas = [];
      let cubos = [];
      let vista = null;
      let puestos = [];
      let ocupado = false;
      let enviando = false;
      let tumbado = false;
      let ordenes = [];

      RUTA.forEach((_celda, i) => {
        const n = i + 1;
        const nodo = casilla(n);
        casillas.set(n, nodo);
        tablero.append(nodo);
      });
      tablero.append(jardin);
      raiz.append(el('div', { class: 'oc' }, tablero, el('div', { class: 'oc-pie' }, salida, cuento, mando)));

      const girada = (c, f) => (tumbado ? [f, c] : [c, f]);
      const medidas = () => (tumbado ? [FILAS, COLUMNAS] : [COLUMNAS, FILAS]);

      function disponer() {
        tumbado = raiz.clientWidth > raiz.clientHeight;
        const [columnas, filas] = medidas();
        RUTA.forEach((celda, i) => {
          const nodo = casillas.get(i + 1);
          const [c, f] = girada(...celda);
          Object.assign(nodo.style, { left: `${(c / columnas) * 100}%`, bottom: `${(f / filas) * 100}%`, width: `${100 / columnas}%`, height: `${100 / filas}%` });
          bordear(nodo, i, girada);
        });
        const [c, f] = girada(JARDIN.c, JARDIN.f);
        const [ancho, alto] = tumbado ? [JARDIN.alto, JARDIN.ancho] : [JARDIN.ancho, JARDIN.alto];
        Object.assign(jardin.style, { left: `${(c / columnas) * 100}%`, bottom: `${(f / filas) * 100}%`, width: `${(ancho / columnas) * 100}%`, height: `${(alto / filas) * 100}%` });
      }

      function punto(n) {
        const [columnas, filas] = medidas();
        const { clientWidth: ancho, clientHeight: alto } = tablero;
        if (n >= 63) {
          const [c, f] = girada(JARDIN.c, JARDIN.f);
          const [w, h] = tumbado ? [JARDIN.alto, JARDIN.ancho] : [JARDIN.ancho, JARDIN.alto];
          return { x: ((c + w / 2) / columnas) * ancho, y: alto - ((f + h * 0.36) / filas) * alto, w: ancho / columnas, h: alto / filas };
        }
        if (n < 1) {
          const marco = tablero.getBoundingClientRect();
          const caja = salida.getBoundingClientRect();
          return { x: (caja.width ? caja.left : marco.left) + 22 - marco.left, y: (caja.width ? caja.top + 17 : marco.bottom + 24) - marco.top, w: 26, h: 26 };
        }
        const [c, f] = girada(...RUTA[n - 1]);
        return { x: ((c + 0.5) / columnas) * ancho, y: alto - ((f + 0.5) / filas) * alto, w: ancho / columnas, h: alto / filas };
      }

      function colocar() {
        const grupos = new Map();
        puestos.forEach((n, i) => {
          if (!vista.players[i].active) return;
          grupos.set(n, [...(grupos.get(n) ?? []), i]);
        });
        const enSalida = grupos.get(0)?.length ?? 0;
        salida.toggleAttribute('data-hay', enSalida > 0);
        salida.style.setProperty('--n', Math.max(1, enSalida));
        fichas.forEach((nodo, i) => (nodo.hidden = !vista.players[i].active));
        for (const [n, grupo] of grupos) {
          const { x, y, w, h } = punto(n);
          const menor = Math.min(w, h);
          grupo.forEach((i, orden) => {
            const total = grupo.length;
            const nodo = fichas[i];
            let [dx, dy, lado] = [0, 0, menor * 0.66];
            if (n < 1) [dx, lado] = [orden * 24, 21];
            else if (total === 2) [dx, lado] = [(orden - 0.5) * w * 0.44, menor * 0.52];
            else if (total > 2) {
              const columnas = Math.ceil(total / 2);
              const arriba = orden < columnas;
              const enFila = arriba ? columnas : total - columnas;
              const puesto = arriba ? orden : orden - columnas;
              lado = Math.min(menor * 0.44, (w / columnas) * 0.86);
              dx = (puesto - (enFila - 1) / 2) * (w / columnas) * 0.94;
              dy = (arriba ? -0.24 : 0.2) * h;
            }
            nodo.style.setProperty('--w', `${lado.toFixed(1)}px`);
            Object.assign(nodo.style, { left: `${(x + dx).toFixed(1)}px`, top: `${(y + dy - (n > 0 ? 2 : 0)).toFixed(1)}px` });
          });
        }
      }

      const lugar = (i) => ({ x: parseFloat(fichas[i].style.left), y: parseFloat(fichas[i].style.top) });

      async function andar(i, camino) {
        const nodo = fichas[i];
        nodo.classList.add('oc-salta');
        const desde = lugar(i);
        puestos[i] = camino.at(-1);
        colocar();
        const fin = lugar(i);
        const puntos = [desde, ...camino.slice(0, -1).map(punto), fin];
        const paso = Math.max(80, Math.min(150, 1000 / camino.length));
        const cuadros = [];
        puntos.forEach(({ x, y }, orden) => {
          cuadros.push({ translate: `calc(-50% + ${x - fin.x}px) calc(-50% + ${y - fin.y}px)`, scale: '1', easing: 'ease-out' });
          const otro = puntos[orden + 1];
          if (otro) cuadros.push({ translate: `calc(-50% + ${(x + otro.x) / 2 - fin.x}px) calc(-50% + ${(y + otro.y) / 2 - fin.y - 15}px)`, scale: '1.25', easing: 'ease-in' });
        });
        const pasos = (async () => {
          for (let k = 0; k < camino.length; k += 1) {
            await fx.pausa(paso);
            api.sonar('ficha');
          }
        })();
        await Promise.all([fx.animar(nodo, cuadros, { ms: paso * camino.length, curva: 'linear' }), pasos]);
        nodo.classList.remove('oc-salta');
        fx.particulas('polvo', nodo, { cuantas: 8 });
      }

      async function volar(i, destino, { conOca = false, ms = 900 } = {}) {
        const nodo = fichas[i];
        nodo.classList.add('oc-salta');
        const desde = lugar(i);
        puestos[i] = destino;
        colocar();
        const fin = lugar(i);
        const alto = Math.max(50, tablero.clientHeight * 0.16);
        const giro = fin.x < desde.x ? -1 : 1;
        const curva = Array.from({ length: 17 }, (_nada, k) => {
          const t = k / 16;
          const p = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
          return { x: desde.x + (fin.x - desde.x) * p, y: desde.y + (fin.y - desde.y) * p - alto * Math.sin(Math.PI * p), t };
        });
        const tareas = [fx.animar(nodo, curva.map(({ x, y, t }) => ({ translate: `calc(-50% + ${x - fin.x}px) calc(-50% + ${y - fin.y}px)`, scale: String(1 + Math.sin(Math.PI * t) * 0.35), offset: t })), { ms, curva: 'linear' })];
        if (conOca && !fx.reducido()) {
          const oca = el('div', { class: 'oc-ave' }, api.dibujo(VOLANDO));
          tablero.append(oca);
          const [w, h] = [oca.offsetWidth, oca.offsetHeight];
          tareas.push(fx.animar(oca, curva.map(({ x, y, t }) => ({ transform: `translate(${x - w / 2}px,${y - h * 0.86 + 4}px) scaleX(${giro}) rotate(${-10 + 20 * t}deg)`, opacity: t === 0 || t === 1 ? 0 : 1, offset: t })), { ms, curva: 'linear', dejar: true }).then(() => oca.remove()));
          for (const parte of [0, 0.33, 0.66]) setTimeout(() => api.sonar('voltear'), ms * parte);
        }
        await Promise.all(tareas);
        nodo.classList.remove('oc-salta');
        fx.particulas(conOca ? 'polvo' : 'chispas', nodo, conOca ? { colores: ['#fff', '#dfe7ee'], cuantas: 18 } : { cuantas: 12, fuerza: 0.5 });
        api.sonar('ficha');
      }

      const TELONES = { puente: ['#d6f1ff', '#4f8fc0'], posada: ['#51479c', '#1d1747'], dados: ['#ff9d6e', '#a83c22'], pozo: ['#5f86a8', '#152a42'], laberinto: ['#cdeab0', '#3c7a34'], carcel: ['#7b8296', '#22263a'], muerte: ['#6a4d92', '#150c24'] };
      const ACTOS = {
        pozo: [{ translate: '0px 0px', scale: 1 }, { translate: '0px 190%', scale: 1.05, offset: 0.35, easing: 'ease-in' }, { translate: '0px 330%', scale: 0.3, opacity: 1, offset: 0.55 }, { translate: '0px 340%', scale: 0.2, opacity: 0 }],
        puente: [{ translate: '-330% 230%' }, { translate: '-150% 120%', offset: 0.3 }, { translate: '0px 80%', offset: 0.5 }, { translate: '150% 120%', offset: 0.7 }, { translate: '330% 230%' }],
        muerte: [{ translate: '0px 420%', scale: 1.4 }, { translate: '0px 300%', scale: 0.9, rotate: '180deg', offset: 0.5 }, { translate: '0px 260%', scale: 0, rotate: '540deg' }],
        posada: [{ translate: '-300% 420%' }, { translate: '-20% 390%', offset: 0.55 }, { translate: '0px 350%', scale: 0.4, opacity: 0 }],
        laberinto: [{ translate: '0px 200%', scale: 0.8 }, { translate: '-130% 260%', offset: 0.25 }, { translate: '120% 300%', offset: 0.5 }, { translate: '110% 100%', offset: 0.75 }, { translate: '0px 200%', scale: 0.8 }],
        carcel: [{ translate: '0px -60%', scale: 1.3 }, { translate: '0px 255%', scale: 1, offset: 0.3 }, { translate: '0px 255%', scale: 1 }],
      };

      async function escena(clase, mensaje, i) {
        if (fx.reducido() || document.hidden) return;
        const [a, b] = TELONES[clase];
        const actor = ACTOS[clase] ? el('span', { class: 'oc-actor', style: { '--a': api.color(i), '--c': api.color(i) } }, api.cara(i, { sitio: 'escena' })) : null;
        const cuadro = el('div', { class: 'oc-escena', 'aria-hidden': 'true', style: { '--a': a, '--b': b } }, api.dibujo(lienzo(ARTE[clase])), el('p', {}, mensaje), actor);
        tablero.append(cuadro);
        void fx.animar(cuadro, [{ opacity: 0, scale: 0.3, rotate: '-7deg' }, { opacity: 1, scale: 1, rotate: '0deg' }], { muelle: 'vivo' });
        if (actor) void fx.animar(actor, ACTOS[clase], { ms: 1050, curva: 'ease-in-out', dejar: true });
        const sonido = { pozo: 'agua', muerte: 'explosion', carcel: 'comer', dados: 'dado', posada: 'listo' }[clase];
        setTimeout(() => {
          if (sonido) api.sonar(sonido);
          if (clase === 'pozo') fx.particulas('agua', cuadro, { cuantas: 40 });
          if (clase === 'carcel') void fx.sacudir(cuadro, 9);
        }, clase === 'pozo' ? 480 : clase === 'carcel' ? 560 : 120);
        await fx.pausa(1150);
        await fx.animar(cuadro, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.7 }], { ms: 170, dejar: true });
        cuadro.remove();
      }

      const de = (i, clave, datos) => texto(i === api.yo ? `oca.n.${clave}.tu` : `oca.n.${clave}`, { nombre: api.nombre(i), ...datos });

      function decir(mensaje, urgente) {
        cuento.textContent = mensaje;
        api.anunciar(mensaje, urgente);
      }

      async function animarEvento(evento) {
        const { type, seat } = evento;
        if (type === 'roll') {
          mandar([]);
          dados.disabled = true;
          await Promise.all(cubos.map((cubo, k) => cubo.tirar(evento.dice[k], { retraso: k * 70 })));
          decir(de(seat, 'saca', { n: evento.dice.join(` ${texto('oca.y')} `) }));
        } else if (type === 'move') {
          await andar(seat, evento.path);
          if (evento.bounce) {
            api.globo(seat, texto('oca.g.rebota'), 1300);
            decir(de(seat, 'rebota', { a: evento.dest }));
          }
        } else if (type === 'jump') {
          const clave = { goose: 'oca', bridge: 'puente', dice: 'dado', maze: 'laberinto', death: 'muerte' }[evento.kind];
          decir(de(seat, clave, { a: evento.dest }));
          if (clave === 'oca') {
            void api.cinta(texto('oca.g.oca'), { ms: 650 });
            await volar(seat, evento.dest, { conOca: true });
          } else {
            const arte = clave === 'dado' ? 'dados' : clave;
            await escena(arte, texto(`oca.s.${arte}`), seat);
            await volar(seat, evento.dest, { ms: clave === 'muerte' ? 850 : 650 });
          }
        } else if (type === 'skip') {
          const clave = { inn: 'posada', well: 'pozo', jail: 'carcel' }[evento.reason];
          const mensaje = evento.turns === null ? texto('oca.s.rescate') : texto(evento.turns === 1 ? 'oca.s.pierde.uno' : 'oca.s.pierde', { n: evento.turns });
          decir(`${de(seat, clave)} ${mensaje}`);
          await escena(clave, `${texto(`oca.s.${clave}`)} ${mensaje}`, seat);
        } else if (type === 'rescue') {
          fx.particulas('agua', fichas[seat], { cuantas: 20 });
          api.globo(seat, texto('oca.g.libre'), 1500);
          decir(texto('oca.n.rescate', { nombre: api.nombre(evento.by), otro: api.nombre(seat) }));
        } else if (type === 'pass') {
          api.globo(seat, texto('oca.g.pasa'), 1400);
          await fx.pausa(260);
        } else if (type === 'home') {
          api.sonar('listo');
          fx.particulas('confeti', jardin, { cuantas: 80 });
          void fx.onda(jardin, { color: '#ffd668', tam: 200 });
          await fx.animar(fichas[seat], [{ scale: 1 }, { scale: 2.1 }, { scale: 1.5 }], { ms: 700 });
        }
      }

      function mandar(lista) {
        ordenes = lista;
        const bajo = window.innerHeight <= 480 && window.innerWidth >= 560;
        api.acciones(bajo ? [] : lista);
        mando.replaceChildren(...(bajo ? lista.map((orden) => el('button', { type: 'button', class: 'mz-boton mz-oro', onclick: orden.alPulsar }, orden.etiqueta)) : []));
      }

      async function tirar() {
        if (enviando || ocupado || !api.meToca || !vista?.legal?.roll) return;
        enviando = true;
        dados.disabled = true;
        await api.actuar({ type: 'roll' });
        enviando = false;
        if (!ocupado) pintarTurno();
      }

      function pintarTurno() {
        const puede = api.meToca && Boolean(vista.legal?.roll) && !ocupado;
        dados.disabled = !puede;
        dados.setAttribute('aria-label', puede ? texto('oca.b.tirar') : texto('oca.a.dados', { n: (vista.last?.dice ?? []).join(', ') || '-' }));
        mandar(puede ? [{ id: 'tirar', etiqueta: texto('oca.b.tirar'), primaria: true, alPulsar: tirar }] : []);
      }

      function narrar() {
        const { last } = vista;
        if (!last) return de(vista.turn[0] ?? 0, 'empieza');
        const otra = !vista.over && vista.turn[0] === last.seat;
        return de(last.seat, otra ? 'repite' : 'esta', { n: last.dice.join(` ${texto('oca.y')} `), a: last.to });
      }

      function asentar() {
        puestos = vista.players.map(({ at }) => at);
        vista.players.forEach(({ skip, trapped }, i) => {
          const faltan = trapped ? '!' : skip ? String(skip) : '';
          fichas[i].classList.toggle('oc-quieta', Boolean(faltan));
          fichas[i].dataset.faltan = faltan;
          const cara = api.avatar(i);
          cara?.querySelector('.oc-insignia')?.remove();
          if (faltan) cara?.append(el('span', { class: 'oc-insignia', title: trapped ? texto('oca.s.rescate') : texto(skip === 1 ? 'oca.s.pierde.uno' : 'oca.s.pierde', { n: skip }) }, faltan));
        });
        for (const nodo of casillas.values()) nodo.classList.remove('oc-ultima');
        casillas.get(vista.last?.to)?.classList.add('oc-ultima');
        cuento.textContent = narrar();
        tablero.setAttribute('aria-label', `${texto('oca.a.tablero')}. ${vista.players.map(({ at }, i) => `${api.nombre(i)}: ${at}`).join(', ')}`);
        colocar();
      }

      async function pintar(foto, eventos, { entrada } = {}) {
        if (!foto.view) return;
        const primera = !vista;
        vista = foto.view;
        ocupado = true;
        if (primera) {
          disponer();
          cubos = Array.from({ length: foto.options?.dice === 2 ? 2 : 1 }, (_nada, i) => fx.dado({ tam: foto.options?.dice === 2 ? 32 : 40, valor: vista.last?.dice[i] ?? 1 }));
          dados.append(...cubos.map(({ nodo }) => nodo));
          vista.players.forEach((_jugador, i) => {
            const nodo = el('div', { class: `oc-ficha ${i === api.yo ? 'oc-mia' : ''}`, 'aria-hidden': 'true', style: { '--a': api.color(i), '--c': api.color(i) } }, el('i'));
            fichas.push(nodo);
            raiz.querySelector('.oc').append(nodo);
          });
          tablero.style.overflow = 'visible';
          tablero.append(...fichas);
          asentar();
        }
        fichas.forEach(({ firstChild: hueco }, i) => {
          const cara = api.cara(i, { tam: 24, sitio: 'ficha' });
          if (cara.parentNode !== hueco) hueco.replaceChildren(cara);
        });
        if (entrada) {
          api.sonar('barajar');
          await Promise.all([...casillas.values()].map((nodo, i) => fx.animar(nodo, [{ opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1 }], { ms: 260, retraso: i * 11 })).concat(fichas.map((nodo, i) => fx.animar(nodo, [{ opacity: 0, translate: '-50% -300%' }, { opacity: 1, translate: '-50% -50%' }], { muelle: 'rebote', retraso: 500 + i * 80 }))));
        }
        try {
          for (const evento of eventos) await animarEvento(evento);
        } catch (error) {
          console.error(error);
        }
        if (vista !== foto.view) return;
        ocupado = false;
        vista.last?.dice.forEach((valor, i) => cubos[i]?.fijar(valor));
        asentar();
        pintarTurno();
      }

      const mirar = new ResizeObserver(() => {
        if (!vista || ocupado) return;
        disponer();
        colocar();
      });
      mirar.observe(raiz);

      return {
        pintar,
        redimensionar: () => mandar(ordenes),
        destruir: () => mirar.disconnect(),
      };
    },
  });
}
