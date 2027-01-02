{
  const { el, texto, cuantos, icono, dibujo } = Nucleo;
  const C = CartasUna;
  Nucleo.estilo('naipes-estilo', Naipes.css);
  const RUEDA = '<svg viewBox="-100 -100 200 200" class="un-rueda" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M-78-46A90 90 0 0 1 46-78"/><path d="M78 46A90 90 0 0 1-46 78"/></g><path d="M40-98L74-66L30-54Z" fill="#fff"/><path d="M-40 98L-74 66L-30 54Z" fill="#fff"/></svg>';
  const ESTRECHO = '(max-width:759px) and (min-height:481px),(max-width:559px)';
  const DE = (n) => `.mz-partida[data-asientos="${n}"] .mz-escenario[data-juego=una]`;
  const MANO_LARGA = 14;
  const EN_BLOQUE = 6;
  const REGLAS = ['draw', 'stack', 'wild', 'call', 'jump', 'hands', 'same', 'end', 'cards', 'final'];
  const PUNTOS = [200, 500];
  const ANTES_DE_COLARSE = 400;
  const DESPUES_DE_COLARSE = 2000;
  const PASTILLAS = 3;
  const MAZO_QUIETO = 600;
  const PASTILLAS_QUIETAS = 350;
  const MESA_GRANDE = 7;
  const CADA_RESUMEN = 8000;
  const TARDE = ['too_late', 'no_match', 'not_your_card', 'not_your_turn', 'wrong_phase', 'already_called'];

  const corto = (nombre) => nombre.split(' ')[0];
  const voz = (mensaje) => el('span', { class: 'mz-voz', style: { padding: 0 } }, mensaje);
  const jugadas = (vista) => (vista.legal ?? []).filter(({ type }) => type === 'play');
  const puede = (vista, tipo) => (vista.legal ?? []).some(({ type }) => type === tipo);
  const empiezanPor = (vista, carta) => jugadas(vista).filter(({ cards }) => cards[0] === carta);
  const enJuego = (vista) => vista.players.map(({ active, place }) => active && place === null);
  const mismaMesa = (antes, vista) => ['round', 'top', 'color', 'debt', 'drawn', 'hand'].every((dato) => String(antes[dato]) === String(vista[dato]));
  const mismoTurno = (antes, vista) => mismaMesa(antes, vista) && (antes.turnsLeft === vista.turnsLeft || String(enJuego(antes)) !== String(enJuego(vista)));
  const esGrande = (vista) => enJuego(vista).filter(Boolean).length >= MESA_GRANDE;
  const aPuntos = ({ final }) => PUNTOS.includes(final);
  const sinTurno = () => Boolean(trebello.sdk?.has?.('rooms.outOfTurn'));
  const conCarreras = ({ jump, call }) => jump || call === 'catch';
  const DEFINITIVOS = ['illegal_move', 'not_your_turn'];
  const frase = (mensaje) => (/[.!?]$/.test(mensaje) ? mensaje : `${mensaje}.`);
  const iguales = (cartas, carta) => cartas.filter((otra) => Una.faceOf(otra) === Una.faceOf(carta));

  function persona(api, i, clase = '', sitio) {
    return el('span', { class: `un-chapa ${clase}`, style: { '--a': api.color(i) }, 'aria-hidden': 'true' }, api.cara(i, { tam: 22, sitio }));
  }

  function porQue(motivo, { final }, resumen) {
    const habiaSalido = final === 'last' && resumen?.counts[resumen.winner] === 0;
    return texto(`una.motivo.${motivo}${habiaSalido ? '.salida' : ''}`);
  }

  function norma(vista) {
    const datos = { color: C.nombreColor(vista.color), valor: C.nombreCara(vista.top) };
    return { comodin: Una.isWild(vista.top), datos };
  }

  function explicar(vista, carta) {
    if (vista.drawn) return texto('una.error.only_drawn');
    if (vista.debt) return texto('una.error.must_answer');
    const casa = Una.isWild(carta) || Una.colorOf(carta) === vista.color || Una.faceOf(carta) === Una.faceOf(vista.top);
    if (casa) return texto('una.error.no_special_end');
    const { comodin, datos } = norma(vista);
    return texto(comodin ? 'una.no.color' : 'una.no.casa', datos);
  }

  function estado({ view: vista }, api) {
    if (!vista || vista.phase === 'summary' || !api.meToca) return '';
    if (vista.phase === 'challenge') return texto('una.estado.reto');
    if (vista.debt) return texto(jugadas(vista).length ? 'una.estado.deuda' : 'una.robar.n', { n: vista.debt });
    if (vista.drawn) return texto('una.estado.robada');
    if (!jugadas(vista).length) return texto('una.estado.roba');
    const { comodin, datos } = norma(vista);
    return texto(comodin ? 'una.estado.color' : 'una.estado.echa', datos);
  }

  function aQuienEspera({ view, seats, turn }, yo) {
    if (view.phase !== 'summary' || view.over || turn.includes(yo)) return '';
    const nombres = turn.filter((i) => !seats[i]?.bot).map((i) => corto(seats[i].name));
    if (!nombres.length) return texto('una.enseguida');
    const visibles = nombres.length > 3 ? [...nombres.slice(0, 2), texto('una.otros', { n: nombres.length - 2 })] : nombres;
    return texto('una.esperando', { nombres: new Intl.ListFormat([document.documentElement.lang || 'es', 'es']).format(visibles) });
  }

  const abrirCartas = () => Nucleo.hoja({ titulo: texto('una.cartas'), contenido: C.selector() });

  const menuCartas = () => [{ icono: 'mazo', etiqueta: texto('una.cartas'), alPulsar: abrirCartas }];

  function abrirReglas(api, vista) {
    const { options } = api.foto;
    const frase = (id) => el('li', {}, el('b', {}, texto(`guia.una.mesa.${id}`)), el('span', {}, texto(`guia.una.mesa.${id}.${options[id]}`).replaceAll('**', '')));
    api.hoja({
      titulo: texto('una.reglas.titulo'),
      contenido: el('div', { class: 'un-hoja' },
        el('details', {}, el('summary', {}, icono('mazo', { tam: 20 }), texto('una.cartas'), icono('flecha', { tam: 18 })), C.selector()),
        el('p', {}, el('strong', {}, `${texto('una.mode')}: ${texto(`una.mode.${options.mode}`)}`)),
        aPuntos(options) ? el('div', {}, el('h3', {}, texto('una.marcador', { n: options.final })), el('ul', { class: 'un-lista' }, vista.players.map(({ total }, i) => el('li', {}, `${api.nombre(i)}: ${total}`)))) : null,
        el('ul', { class: 'un-lista' }, REGLAS.map(frase)),
        el('p', {}, texto('una.valen'))),
    });
  }

  Nucleo.estilo('un-estilo', `
.un{position:absolute;inset:0;border-radius:inherit;display:grid;grid-template:"izq tabla der" auto "centro centro centro" minmax(0,1fr) "mano mano mano" auto/56px minmax(0,1fr) 56px;gap:4px 6px;padding:8px 8px 0;--naipe:clamp(54px,min(20cqw,22.5cqh),116px);--papel:#fffaf1;--letra5:#1d1a2b;--suave5:#5b5470;--oro5:#ffd668}
.un-color{grid-area:izq;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:56px;padding:4px;border-radius:14px;background:var(--papel);color:var(--letra5);font:750 .63rem/1.1 var(--t-font);box-shadow:inset 0 0 0 4px var(--c),0 6px 12px -4px rgb(0 0 0/.6)}
.un .un-tabla{grid-area:tabla;min-width:0;min-height:56px;padding:5px 8px;border:0;border-radius:14px;color:#fff;background:linear-gradient(180deg,rgb(255 255 255/.13),rgb(255 255 255/.04)),rgb(16 12 30/.78);box-shadow:inset 0 0 0 1px rgb(255 255 255/.2);display:grid;justify-items:center;align-content:center;gap:5px;font:650 .74rem/1.15 var(--t-font)}
.un .un-reglas{grid-area:der;min-height:56px;padding:0;border:0;border-radius:14px;color:#fff;background:rgb(16 12 30/.78);box-shadow:inset 0 0 0 1px rgb(255 255 255/.2);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font:650 .7rem/1 var(--t-font)}
.un-orden{display:flex;align-items:center;gap:4px}
.un-orden i{width:7px;height:9px;background:rgb(255 255 255/.75);clip-path:polygon(0 0,100% 50%,0 100%)}
.un-chapa{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font:750 .6rem/1 var(--t-font);color:#fff;background:var(--a);box-shadow:0 0 0 1.5px rgb(255 255 255/.75);flex:none}
.un-orden .un-ahora{box-shadow:0 0 0 3px var(--oro5)}
.un-centro{grid-area:centro;position:relative;container-type:size;min-height:0;z-index:3}
.un-mesa{position:absolute;inset:0;padding-right:var(--aparte,0px);display:flex;align-items:center;justify-content:center;gap:calc(var(--naipe)*.34);--naipe:clamp(54px,min(25cqw,52cqh),132px)}
.un-rueda{position:absolute;left:calc(50% - var(--aparte,0px)/2);top:50%;height:min(100cqh,92cqw);translate:-50% -50%;opacity:.34;pointer-events:none}
.un-mesa[data-dir="-1"] .un-rueda{scale:-1 1}
.un .un-mazo[data-llama=si]::before{content:"";position:absolute;inset:-9px;border-radius:16px;border:3px solid var(--oro5);box-shadow:0 0 20px rgb(255 214 104/.55)}
.un-mazo .naipes-mazo{pointer-events:none}
.un .un-mazo{position:relative;padding:0;border:0;background:none;min-height:0;border-radius:10px;color:inherit}
.un-pila{position:relative;width:var(--naipe);aspect-ratio:200/308}
.un-pila .naipe{position:absolute;inset:0;rotate:var(--g)}
.un-pila.fx-encima{outline:3px dashed #fff;outline-offset:8px;border-radius:10px}
.un-carga{position:absolute;right:-16px;top:-16px;z-index:9;min-width:50px;height:50px;border-radius:25px;display:grid;place-items:center;background:linear-gradient(180deg,#e0523f,#a81b2f);color:#fff;font:800 1.35rem/1 var(--display);box-shadow:0 0 0 3px #fff}
.un-mano{grid-area:mano;position:relative;min-width:0;margin:-6px -8px 0;z-index:4}
.un[data-larga=si] .un-mano{--naipe:clamp(50px,min(16cqw,20cqh),96px)}
.un .un-voz{grid-area:centro;align-self:center;justify-self:end;z-index:5;width:76px;height:76px;min-height:0;padding:0;border:0;border-radius:50%;font:800 1.02rem/1 var(--display);color:#fff;background:linear-gradient(180deg,#c9461a,#a8330f);box-shadow:0 0 0 3px #fff,0 8px 14px -3px rgb(0 0 0/.65);animation:un-late 1.1s ease-in-out infinite}
.un .un-voz[aria-pressed=true]{background:linear-gradient(180deg,#257a4d,#135a39);animation:none}
.un-voz span{display:grid;justify-items:center;gap:2px}
@keyframes un-late{50%{scale:1.06}}
@media (prefers-reduced-motion:reduce){.un .un-voz{animation:none}}
@container (max-aspect-ratio:1/1){.un:has(>.un-voz:not([hidden])){--aparte:80px}}
.un-pillar{grid-area:centro;align-self:end;justify-self:start;z-index:7;display:flex;flex-direction:column;align-items:flex-start;gap:6px;max-width:100%;margin-bottom:calc(var(--naipe)*.26 + 10px);pointer-events:none}
.un[data-pillar=si]>.un-panel{max-height:calc(100% - 56px)}
.un:has(>.un-panel:not([hidden])) .un-pillar{align-self:start;flex-direction:row;margin-bottom:0}.un:has(>.un-panel:not([hidden])) .un-pilla{min-width:0}
.un .un-pilla{position:relative;overflow:hidden;min-height:46px;max-width:100%;padding:5px 14px 8px 8px;border:0;border-radius:23px;display:flex;align-items:center;gap:7px;pointer-events:auto;color:#2b1a05;background:linear-gradient(180deg,#ffe28a,#f3b233);box-shadow:0 0 0 2px #fff,0 8px 14px -3px rgb(0 0 0/.65);font:750 .86rem/1.1 var(--t-font)}
.un-pilla::after{content:"";position:absolute;inset:auto 0 0;height:5px;background:#a8330f;transform-origin:0 50%;animation:un-mengua var(--ms) linear forwards}
.un-pilla .un-chapa{box-shadow:0 0 0 1.5px #fff}.un-pilla .un-recorte{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.un-pilla:disabled{opacity:.6}
@keyframes un-mengua{to{scale:0 1}}
.un-mano .un-igual{outline:4px solid var(--oro5);outline-offset:1px;box-shadow:0 0 22px 6px rgb(255 214 104/.75);translate:0 -12px;filter:none}
.un-panel{grid-area:centro;align-self:end;justify-self:center;width:min(100%,460px);max-height:100%;overflow:auto;z-index:6;display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:20px;color:var(--letra5);background:linear-gradient(180deg,#fffdf8,#f1ebf6);box-shadow:0 18px 28px -8px rgb(0 0 0/.7)}
.un-panel p{margin:0;text-align:center;font-size:.84rem;line-height:1.3;color:var(--suave5);text-wrap:balance}.un-panel .un-titulo{font-weight:750;font-size:.98rem;color:var(--letra5)}
.un-cuatro{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.un .un-op{min-height:76px;padding:6px 2px;border:0;border-radius:16px;background:#fff;color:var(--letra5);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;box-shadow:inset 0 0 0 4px var(--c);font:700 .74rem/1.1 var(--t-font)}
.un-panel:has(.un-gente,.un-bandeja){grid-row:1/-1;grid-column:1/-1;align-self:start;max-height:calc(100% - 6px)}
.un-gente{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.un .un-quien{min-height:46px;padding:3px 6px;border:0;border-radius:12px;background:#fff;color:var(--letra5);display:grid;grid-template-columns:22px minmax(0,1fr);column-gap:7px;align-items:center;text-align:left;box-shadow:inset 0 0 0 1.5px rgb(40 30 80/.3);font:700 .74rem/1.15 var(--t-font)}
.un-quien b,.un-quien small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.un-quien .un-chapa{grid-row:1/3}.un-quien small{font-size:.7rem;color:var(--suave5)}
.un-cuenta{position:absolute;inset:0;z-index:10;display:flex;align-items:safe center;justify-content:center;padding:6px 6px 16px;overflow:auto;border-radius:inherit;background:rgb(8 6 20/.55)}
.un-papel{width:min(100%,600px);padding:9px 10px;border-radius:20px;color:var(--letra5);background:linear-gradient(180deg,#fffdf8,#f1ebf6);display:flex;flex-direction:column;gap:5px}
.un-papel h2{margin:0;font:800 1.25rem/1.1 var(--display);text-align:center}.un-papel p{margin:0;text-align:center;font-size:.84rem;color:var(--suave5)}
.un-dos{display:flex;gap:8px}.un-dos>*{flex:1;min-height:48px}
.un[data-mira=si]{padding-bottom:14px}
.un-fondo{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none}
.un-filas{width:100%;border-collapse:collapse;font-size:.84rem;font-variant-numeric:tabular-nums}
.un-filas :is(th,td){padding:0 6px;height:22px;text-align:right;border-top:1px solid rgb(50 30 90/.15)}
.un-filas th{font-size:.74rem;font-weight:650;border:0;color:var(--suave5)}
.un-filas :is(th,td):first-child{text-align:left;max-width:0;width:60%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}
.un-papel:has(tbody tr:nth-child(10)) :is(th,td){height:20px}
.un-filas .un-chapa{display:inline-grid;width:18px;height:18px;margin-right:7px;font-size:.5rem;vertical-align:middle}
.un-filas .un-mia td{background:rgb(255 214 104/.34)}
.un-filas td:last-child{font-weight:800}
.un-cabeza{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;margin:-4px 0}
.un-cabeza .un-titulo{grid-column:2}
.un .un-volver{width:44px;min-height:44px;padding:0;border:0;border-radius:50%;background:none;color:var(--suave5);display:grid;place-items:center}
.un-bandeja{display:flex;flex-wrap:wrap;justify-content:center;gap:9px 7px;padding:8px 4px 2px;--naipe:46px}
.un-bandeja .naipe[aria-pressed=true]{outline:3px solid #15757a;outline-offset:1px}
.un-puesto{position:absolute;right:-6px;top:-7px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:#15757a;color:#fff;font:800 .78rem/1 var(--t-font);box-shadow:0 0 0 2px #fff}
.un-panel .mz-boton{--filo:rgb(30 20 60/.22);--caja:#fff;--caja-2:#ece6f4;--letra:var(--letra5);white-space:normal}
.un-robada{box-shadow:0 0 0 3px #59d08c,0 10px 16px -6px rgb(0 0 0/.6)}
.un-aviso{position:absolute;left:50%;bottom:calc(var(--naipe)*1.86);translate:-50% 0;width:max-content;max-width:92%;padding:.6rem 1rem;border-radius:14px;background:var(--letra5);color:#fff;font-weight:650;font-size:.92rem;line-height:1.3;text-align:center;text-wrap:balance;box-shadow:0 0 0 2px var(--oro5),0 14px 24px -6px rgb(0 0 0/.7);z-index:12;pointer-events:none}
.un-flota{position:absolute;translate:-50% 0;font:800 1.7rem/1 var(--display);color:#fff;-webkit-text-stroke:6px #1d1a2b;paint-order:stroke fill;z-index:12;pointer-events:none;white-space:nowrap}
.un-flota[data-tono=mal]{color:#ffb0a5}.un-flota[data-tono=oro]{color:#ffe28a}
.un-cartel{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;z-index:11;pointer-events:none;text-align:center;background:radial-gradient(64% 44% at 50% 46%,rgb(10 7 24/.76),transparent)}
.un-cartel strong{rotate:-2deg;padding:.5rem 1.4rem .55rem;font:800 clamp(1.35rem,7.2cqw,2.8rem)/1.05 var(--display);letter-spacing:-.02em;color:var(--letra5);background:linear-gradient(180deg,#fff,#e8e0f4);box-shadow:0 0 0 2px var(--letra5),0 0 0 6px rgb(255 255 255/.26),0 16px 26px -10px rgb(0 0 0/.8);border-radius:14px;max-width:94%;text-wrap:balance}
.un-cartel[data-tono=oro] strong{background:linear-gradient(180deg,#ffeaa0,#f3b233)}
.un-cartel[data-tono=mal] strong{color:#fff;background:linear-gradient(180deg,#d8493a,#a01d2c)}
.un-cartel>span{padding:.3rem .9rem;border-radius:99px;background:rgb(16 12 30/.88);color:#fff;font-weight:700;max-width:92%;text-wrap:balance}
.un-fuera{display:grid;place-items:center;min-height:calc(var(--naipe)*.9);padding:8px 14px 16px;text-align:center;font-weight:650;text-wrap:balance}
.un-hoja{display:flex;flex-direction:column;gap:1rem}
.un-hoja h3{margin:0;font-size:1rem}
.un-hoja p{margin:0}
.un-hoja ul.un-lista{display:grid;gap:.1rem;margin:0;padding:0;list-style:none}
.un-hoja details{border-radius:16px;box-shadow:inset 0 0 0 1.5px var(--filo)}
.un-hoja summary{display:flex;align-items:center;gap:.7rem;min-height:52px;padding:.3rem 1rem;border-radius:16px;font-weight:750;cursor:pointer;list-style:none}
.un-hoja summary::-webkit-details-marker{display:none}
.un-hoja summary svg:last-child{margin-left:auto;transition:rotate .2s}
.un-hoja details[open] summary svg:last-child{rotate:90deg}
.un-hoja details>.un-estilos{padding:0 .7rem .7rem}
.un-lista li{display:grid;gap:.05rem;padding:.45rem 0;border-top:1px solid var(--filo);line-height:1.35}
.un-lista li span{color:var(--letra-2);font-size:.92rem}
.un-estilos{display:grid;gap:8px;margin:0;padding:0;border:0;min-width:0}
.un-estilos legend{padding:0;margin:0 0 .5rem;font-weight:750}
.un-estilos label{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;min-height:84px;padding:8px 10px 8px 14px;border-radius:16px;box-shadow:inset 0 0 0 1.5px var(--filo);cursor:pointer;font-weight:700}
.un-estilos label:has(input:checked){box-shadow:inset 0 0 0 3px var(--j)}
.un-estilos label:has(input:focus-visible){outline:3px solid var(--letra);outline-offset:2px}
.un-estilos input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0;cursor:pointer}
.un-estilos b{font-size:.95rem}
.un-estilos b svg{display:none;position:absolute;left:-5px;top:-5px;padding:4px;border-radius:50%;color:#fff;background:#15757a}.un-estilos label:has(input:checked) b svg{display:block}
.un-estilos span{display:flex;gap:5px}
.un-estilos img{width:42px;aspect-ratio:200/308;border-radius:4px;display:block}
.gu-relato .un-estilos img{width:34px}
@media (min-width:480px){.un-estilos img{width:56px}}
.mz-grupo:has(input[value=classic]:checked) .un-r:not([data-m=classic]),.mz-grupo:has(input[value=house]:checked) .un-r:not([data-m=house]),.mz-grupo:has(input[value=custom]:checked) .un-r:not([data-m=custom]){display:none}
.mz-marcas .un-sigue{background:#ffd668;color:#2b1a05}
.mz-marcas .un-una{background:#b3202c}
.mz-marcas .un-una::before{display:none}.mz-marcas .un-sigue::before{display:block;width:8px;height:10px;border-radius:0;box-shadow:none;background:#2b1a05;clip-path:polygon(0 0,100% 50%,0 100%)}
.un-r{display:block}.un-r>span{display:flex;gap:.45em;padding:.16rem 0}.un-r>span::before{content:"";flex:none;width:6px;height:6px;margin-top:.5em;border-radius:2px;background:currentColor;rotate:45deg}
@media ${ESTRECHO}{
${[8, 9, 10, 11, 12].map((n) => `${DE(n)} .mz-rivales`).join()}{grid-auto-flow:row;grid-auto-columns:auto;row-gap:3px}
${DE(8)} .mz-rivales,${DE(9)} .mz-rivales{grid-template-columns:repeat(4,minmax(0,1fr))}
${DE(10)} .mz-rivales,${DE(11)} .mz-rivales{grid-template-columns:repeat(5,minmax(0,1fr))}
${DE(12)} .mz-rivales{grid-template-columns:repeat(6,minmax(0,1fr))}
${[8, 9, 10, 11, 12].map((n) => `${DE(n)} .mz-rivales .mz-asiento`).join()}{--r:32px;width:auto}
${[8, 9, 10, 11, 12].map((n) => `${DE(n)} .mz-rivales .mz-marcas`).join()}{flex-wrap:nowrap;margin-top:1px}
}
@media (max-height:480px) and (min-width:560px){
${[9, 10, 11, 12].map((n) => DE(n)).join()}{grid-template-columns:204px minmax(0,1fr) 92px}
${[9, 10, 11, 12].map((n) => `${DE(n)} .mz-rivales`).join()}{display:grid;grid-template-columns:1fr 1fr;align-content:space-evenly;gap:2px 4px}
}
@media (min-width:760px) and (min-height:481px){
${[9, 10, 11, 12].map((n) => `${DE(n)} .mz-rivales .mz-asiento`).join()}{--r:52px;width:auto;min-width:0;flex:1 1 0}
${[9, 10, 11, 12].map((n) => `${DE(n)} .mz-lado[data-lado=arriba]`).join()}{gap:2px}
}
@container (min-aspect-ratio:1/1) and (max-width:760px){.un-largo{display:none}}
@container (max-width:479px) or (max-height:339px){
.mz-espera [data-juego=una][data-llenisima] .mz-silla .mz-asiento{--r:32px;width:50px}
.mz-espera [data-juego=una][data-llenisima] .mz-silla .mz-cara{font-size:.72rem}
.mz-espera [data-juego=una][data-llenisima] .mz-silla .mz-chapa{margin-top:-7px;padding:.06rem .25rem;font-size:.6rem}
.mz-espera [data-juego=una][data-llenisima] .mz-silla :is(.mz-insignia,.mz-quitar i,.mz-sello){width:15px;height:15px}
.mz-espera [data-juego=una][data-llenisima] .mz-silla :is(.mz-insignia,.mz-quitar i,.mz-sello) svg{width:9px;height:9px}
.mz-espera [data-juego=una][data-llenisima] .mz-silla .mz-sello{right:-10px;bottom:8px}
.mz-espera [data-juego=una][data-llenisima] .mz-silla .mz-quitar{left:-17px;top:-17px}
}
@container (min-aspect-ratio:1/1){
.un{grid-template:"izq centro tabla" auto "izq centro der" minmax(0,1fr) "mano mano mano" auto/minmax(76px,22%) minmax(0,1fr) minmax(104px,22%);padding:8px 12px 0;--naipe:clamp(54px,min(15.5cqw,24cqh),126px)}
.un-orden small{display:none}
.un-papel{padding-block:6px;gap:3px}.un-papel h2{font-size:1.1rem}.un-papel .un-filas :is(tr,tr:nth-child(n)) :is(th,td){height:19px}
.un-color{justify-self:start;align-self:start;min-width:60px}.un .un-reglas{align-self:start;justify-self:end;min-width:60px}
.un-mano{margin:0 auto;width:min(100%,900px)}.un-panel{grid-column:1/-1;grid-row:1/3}.un-gente{grid-template-columns:repeat(4,minmax(0,1fr))}
.un[data-larga=si] .un-mano{--naipe:clamp(46px,min(9cqw,22cqh),96px)}
.un .un-voz{grid-area:izq;align-self:end;justify-self:start;width:68px;height:68px;font-size:.92rem}
.un-pillar{grid-area:izq;width:max-content;max-width:none}.un:has(>.un-voz:not([hidden])) .un-pillar{margin-bottom:76px}.un:has(>.un-panel:not([hidden])) .un-pillar{grid-column:1/-1;grid-row:1/3;max-width:100%;margin-bottom:0}
}`);

  function portada() {
    const carta = (id, x, y, giro, esc) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${esc}) translate(-100 -154)">${C.pieza.carta(id)}</g>`;
    return `<defs><radialGradient id="un-luz" cx=".5" cy=".46" r=".8"><stop offset="0" stop-color="#3fc0b4"/><stop offset=".6" stop-color="#15757a"/><stop offset="1" stop-color="#083d44"/></radialGradient></defs><rect width="300" height="400" fill="url(#un-luz)"/>${[['r', 46, 52], ['y', 254, 48], ['b', 40, 352], ['g', 260, 350]].map(([c, x, y]) => C.pieza.figura(c, x, y, 0.62)).join('')}${carta('b5a', 84, 214, -27, 0.78)}${carta('g2a', 216, 214, 27, 0.78)}${carta('yda', 118, 190, -11, 0.84)}${carta('r1a', 168, 184, 7, 0.96)}`;
  }
  const eleccion = (id, valores, inicial, si, ayuda) => ({ id, tipo: 'eleccion', etiqueta: texto(`una.${id}`), ayuda, valores: valores.map((valor) => ({ valor, etiqueta: texto(`una.${id}.${valor}`) })), inicial, si });
  const aMedida = ({ mode }) => mode === 'custom';
  const fijas = ({ mode }) => mode !== 'custom';
  const interruptor = (id, inicial) => ({ id, tipo: 'interruptor', etiqueta: texto(`una.${id}`), ayuda: Nucleo.hay(`una.${id}.a`) ? texto(`una.${id}.a`) : undefined, inicial, si: aMedida });
  const avisos = sinTurno() ? ['auto', 'catch'] : ['auto'];
  const ayudaAviso = sinTurno() ? texto('una.call.a') : `${texto('una.call.a')} ${texto('una.call.sin')}`;
  const resumen = () => el('span', {}, ['classic', 'house', 'custom'].map((modo) => el('span', { class: 'un-r', data: { m: modo } }, texto(`una.resumen.${modo}`).split('\n').map((frase) => el('span', {}, frase)))));

  Mesa.registrar('una', {
    color: '#15757a',
    portada,
    sinRotulo: true,
    antihorario: false,
    menu: menuCartas,
    menuEspera: menuCartas,
    callaTurnos: ({ view }) => Boolean(view) && esGrande(view),
    opciones: [
      { ...eleccion('mode', ['classic', 'house', 'custom'], 'classic'), get ayuda() { return resumen(); } },
      { ...eleccion('call', avisos, ({ call }) => (avisos.includes(call) ? call : 'auto'), fijas, ayudaAviso), id: 'presetCall' },
      eleccion('call', [...avisos, 'off'], 'auto', aMedida, ayudaAviso),
      ...(sinTurno() ? [{ ...interruptor('jump', false), si: (options, asientos) => aMedida(options) && asientos > 2 }] : []),
      eleccion('final', ['one', ...PUNTOS, 'last'], 'one', aMedida, texto('una.final.a')),
      eleccion('cards', [5, 7, 10], 7, aMedida),
      eleccion('draw', ['one', 'until'], 'one', aMedida),
      interruptor('stack', false),
      interruptor('wild', true),
      interruptor('hands', false),
      interruptor('same', false),
      interruptor('end', true),
    ],
    motivos: { ...Object.fromEntries(['empty', 'last', 'abandon'].map((motivo) => [motivo, texto(`una.motivo.${motivo}`)])), ...Object.fromEntries(['blocked', 'limit'].map((motivo) => [motivo, ({ options, view }) => porQue(motivo, options, view?.summary)])), target: ({ options }) => texto('una.motivo.target', { n: options.final }) },
    errores: Object.fromEntries(['bad_cards', 'not_your_card', 'only_drawn', 'not_same', 'no_match', 'must_answer', 'no_special_end', 'choose_color', 'choose_player', 'already_drew', 'draw_first', 'no_challenge', 'wrong_phase'].map((clave) => [clave, texto(`una.error.${clave}`)])),
    estado,
    montar(raiz, api) {
      const { fx, yo } = api;
      const ficha = el('div', { class: 'un-color', role: 'img' });
      const tabla = el('div', { class: 'un-tabla', role: 'group' });
      const reglas = el('button', { type: 'button', class: 'un-reglas', onclick: () => actual && abrirReglas(api, actual) }, icono('reglas', { tam: 22 }), texto('una.reglas'));
      const montones = C.mazo(el('div', {}));
      const carga = el('span', { class: 'un-carga', hidden: true });
      const mazo = el('button', { type: 'button', class: 'un-mazo', onclick: () => performance.now() - pastillaQuitadaEn > MAZO_QUIETO && robar() }, montones.nodo, carga);
      const pila = el('div', { class: 'un-pila' });
      const tapete = el('div', { class: 'un-mesa' }, dibujo(RUEDA), mazo, pila);
      const centro = el('div', { class: 'un-centro' }, tapete);
      const aviso = el('button', { type: 'button', class: 'un-voz', 'aria-pressed': 'false', hidden: true, onclick: () => (olvidada() ? void salvarse() : avisarUltima(!avisado)) });
      const pastillas = el('div', { class: 'un-pillar' });
      const panel = el('div', { class: 'un-panel', role: 'group', tabindex: '-1', hidden: true });
      const abajo = el('div', {});
      const despedida = el('p', { class: 'un-fuera', hidden: true });
      const zona = el('div', { class: 'un-mano' }, yo === null ? null : [abajo, despedida]);
      const nota = el('div', { class: 'un-aviso', hidden: true, 'aria-hidden': 'true' });
      const cuenta = el('section', { class: 'un-cuenta', hidden: true, 'aria-label': texto('una.puntos') });
      const nodo = el('div', { class: 'un', data: { mira: yo === null ? 'si' : 'no', pillar: api.foto.options.call === 'catch' ? 'si' : 'no' } }, ficha, tabla, reglas, centro, aviso, pastillas, panel, zona, nota, cuenta);
      raiz.append(nodo);

      let actual = null;
      let cartas = [];
      let avisado = false;
      let responder = null;
      let preguntada = null;
      let relojNota = null;
      let rondaContada = null;
      let rondaSeguida = null;
      let acabada = false;
      let esperaDicha = '';
      let encendidas = [];
      let encendidasEn = 0;
      let apagadas = [];
      let apagadasEn = 0;
      let relojSolas = null;
      let pastillaQuitadaEn = -MAZO_QUIETO;
      let pastillasMovidasEn = 0;
      let rondaDicha = null;
      let relojResumen = null;
      const resueltas = new Set();
      const sala = yo !== null && sinTurno() && conCarreras(api.foto.options) ? Promise.resolve(trebello.rooms.open(api.foto.id)).catch(() => null) : null;
      const [enTurno, colado, salvado] = [deUnaEnUna(), deUnaEnUna(), deUnaEnUna()];

      const mano = yo === null ? null : C.mano(abajo, { destinos: () => pila, alJugar: (carta) => echar([carta]), alCambiar: () => actual && pintarAcciones(actual) });

      abajo.addEventListener('click', (evento) => {
        const naipe = evento.target.closest('.naipe');
        if (!naipe || !actual || actual.phase === 'summary') return;
        if (intentarColarse(naipe.dataset.carta)) evento.stopPropagation();
        else if (!api.meToca) avisar(texto('una.espera'));
        else if (naipe.classList.contains('naipe-vetado')) avisar(explicar(actual, naipe.dataset.carta));
      }, true);

      panel.addEventListener('keydown', (evento) => {
        if (evento.key !== 'Escape' || !responder) return;
        evento.stopPropagation();
        responder(null);
      });

      function enfocarMano() {
        const naipe = abajo.querySelector('.naipe[tabindex="0"]') ?? abajo.querySelector('.naipe');
        (naipe?.getClientRects().length ? naipe : mazo).focus({ preventScroll: true });
      }

      const enElJuego = (pieza) => nodo.contains(pieza) || Boolean(pieza?.closest('.mz-acciones'));

      function sinPerderFoco(cambiar) {
        const tenia = document.activeElement;
        const dentro = enElJuego(tenia);
        cambiar();
        if (dentro && !(tenia.isConnected && tenia.getClientRects().length) && [document.body, tenia].includes(document.activeElement)) enfocarMano();
      }

      const ofrecer = (acciones) => sinPerderFoco(() => api.acciones(acciones));

      function avisar(mensaje) {
        clearTimeout(relojNota);
        nota.textContent = mensaje;
        nota.hidden = false;
        api.anunciar(mensaje, true);
        void fx.animar(nota, [{ opacity: 0, translate: '-50% 12px' }, { opacity: 1, translate: '-50% 0px' }], { muelle: 'vivo' });
        relojNota = setTimeout(() => (nota.hidden = true), 2800);
      }

      function deUnaEnUna() {
        let enviando = false;
        let pintadaDesde = 0;
        return async (enviar) => {
          if (enviando || api.foto.seq < pintadaDesde) return undefined;
          enviando = true;
          const siguiente = api.foto.seq + 1;
          const hecha = await enviar();
          enviando = false;
          if (hecha) pintadaDesde = Math.max(siguiente, (await sala)?.snapshot.seq ?? 0);
          return hecha;
        };
      }

      async function mandarA(mesa, accion, alRechazar) {
        try {
          await mesa.act(accion);
          return true;
        } catch (error) {
          const detalle = error?.detail ?? error?.details?.detail;
          if (error?.code === 'rules_busy') return api.actuar(accion);
          if (DEFINITIVOS.includes(error?.code)) alRechazar?.();
          if (error?.code === 'not_your_turn' || (error?.code === 'illegal_move' && TARDE.includes(detalle))) avisar(texto('una.tarde'));
          else if (detalle === 'did_call') avisar(texto('una.pillar.aviso', { nombre: sinDudas(accion.seat) }));
          else {
            api.sonar('error');
            avisar(Nucleo.hay(`una.error.${detalle}`) ? texto(`una.error.${detalle}`) : texto(Nucleo.hay(`m.error.${error?.code}`) ? `m.error.${error.code}` : 'm.error.general'));
          }
          return false;
        }
      }

      async function enviar(accion, alRechazar) {
        const mesa = await sala;
        return mesa ? mandarA(mesa, accion, alRechazar) : api.actuar(accion);
      }

      const jugar = (accion) => enTurno(async () => {
        const reabrirReto = cerrarReto();
        const hecha = await enviar(accion);
        if (!hecha) {
          reabrirReto();
          reponerBotones();
        }
        return hecha;
      });

      function reponerBotones() {
        if (!actual || responder) return;
        const tenia = document.activeElement;
        pintarReto(actual);
        pintarAcciones(actual);
        if (tenia !== document.activeElement && tenia.isConnected) tenia.focus({ preventScroll: true });
      }

      function cerrarReto() {
        const respuestas = [...panel.querySelectorAll('[data-reto]')];
        const enfocada = respuestas.find((boton) => boton === document.activeElement);
        if (enfocada) panel.focus({ preventScroll: true });
        for (const boton of respuestas) boton.disabled = true;
        return () => {
          for (const boton of respuestas) boton.disabled = false;
          if (document.activeElement === panel) enfocada?.focus({ preventScroll: true });
        };
      }

      function intentarColarse(carta) {
        if (api.meToca) return false;
        const ahora = performance.now();
        if (encendidas.includes(carta)) {
          if (ahora - encendidasEn >= ANTES_DE_COLARSE) void colado(() => enviar({ type: 'jump', card: carta, call: true }));
          return true;
        }
        if (!apagadas.includes(carta) || ahora - apagadasEn > DESPUES_DE_COLARSE) return false;
        avisar(texto('una.tarde'));
        return true;
      }

      function sinDudas(asiento) {
        const nombre = api.nombre(asiento);
        const repetido = api.foto.seats.some((otra, i) => i !== asiento && otra && corto(otra.name) === corto(nombre));
        return repetido ? nombre : corto(nombre);
      }

      const solas = () => (actual?.alone ?? []).filter(({ until }) => until > api.ahora());
      const olvidada = () => solas().some(({ seat, called }) => seat === yo && !called);
      const salvarse = () => salvado(() => enviar({ type: 'call' }));

      async function pillar(boton, clave, asiento) {
        if (performance.now() - pastillasMovidasEn < PASTILLAS_QUIETAS) return;
        const enfocado = boton === document.activeElement;
        let resuelta = false;
        const resolver = () => (resuelta = true);
        boton.disabled = true;
        if (await enviar({ type: 'catch', seat: asiento }, resolver)) resolver();
        if (resuelta) resueltas.add(clave);
        boton.disabled = false;
        if (enfocado && document.activeElement === document.body) boton.focus({ preventScroll: true });
        pintarSolas();
        if (enfocado && document.activeElement === document.body) enfocarMano();
      }

      function pastilla(clave, { seat, until }) {
        const nombre = sinDudas(seat);
        return el('button', { type: 'button', class: 'un-pilla', style: { '--ms': `${until - api.ahora()}ms` }, data: { clave }, onclick: ({ currentTarget }) => void pillar(currentTarget, clave, seat) }, persona(api, seat), el('span', { class: 'un-recorte' }, texto('una.pillar', { nombre })));
      }

      function pintarSolas() {
        clearTimeout(relojSolas);
        const vivas = solas();
        const puedo = yo !== null && actual && enJuego(actual)[yo] && actual.phase !== 'summary' && Boolean(sala);
        const nuevas = new Map(puedo ? vivas.filter(({ seat }) => seat !== yo).map((una) => [`${una.seat}-${una.until}`, una]).filter(([clave]) => !resueltas.has(clave)).slice(-PASTILLAS) : []);
        for (const boton of [...pastillas.children]) {
          if (nuevas.has(boton.dataset.clave)) continue;
          sinPerderFoco(() => boton.remove());
          pastillaQuitadaEn = pastillasMovidasEn = performance.now();
        }
        for (const [clave, una] of nuevas) {
          if ([...pastillas.children].some((boton) => boton.dataset.clave === clave)) continue;
          pastillas.append(pastilla(clave, una));
          pastillasMovidasEn = performance.now();
        }
        if (actual) pintarAviso(actual);
        if (vivas.length) relojSolas = setTimeout(pintarSolas, Math.min(...vivas.map(({ until }) => until)) - api.ahora() + 20);
      }

      function encender(cuales) {
        if (cuales.join() === encendidas.join()) return;
        if (encendidas.length) [apagadas, apagadasEn] = [encendidas, performance.now()];
        if (cuales.length) mano.limpiar();
        [encendidas, encendidasEn] = [cuales, performance.now()];
      }

      function flotar(mensaje, donde, tono = '') {
        const caja = fx.centro(donde);
        const suelo = nodo.getBoundingClientRect();
        const letras = el('span', { class: 'un-flota', data: { tono }, 'aria-hidden': 'true', style: { top: `${Math.max(30, caja.y - suelo.top)}px` } }, mensaje);
        nodo.append(letras);
        const medio = letras.offsetWidth / 2 + 6;
        letras.style.left = `${Math.max(medio, Math.min(suelo.width - medio, caja.x - suelo.left))}px`;
        void fx.animar(letras, [{ opacity: 0, translate: '-50% 16px', scale: 0.5 }, { opacity: 1, translate: '-50% 0px', scale: 1.1, offset: 0.25 }, { opacity: 1, translate: '-50% -16px', scale: 1, offset: 0.7 }, { opacity: 0, translate: '-50% -44px', scale: 0.9 }], { ms: 1100, dejar: true }).then(() => letras.remove());
      }

      async function cartel({ titulo, detalle, asiento = null, tono = '', ms = 700, sonido = 'listo' }) {
        const letrero = el('div', { class: 'un-cartel', data: { tono }, 'aria-hidden': 'true' }, el('strong', {}, titulo), detalle ? el('span', {}, detalle) : null);
        nodo.append(letrero);
        api.sonar(sonido);
        if (asiento !== null) void fx.latir(api.avatar(asiento), 0.2);
        void fx.animar(letrero.firstElementChild, [{ opacity: 0, scale: 0.3, rotate: '6deg' }, { opacity: 1, scale: 1, rotate: '-2deg' }], { muelle: 'rebote' });
        if (fx.reducido()) {
          setTimeout(() => letrero.remove(), 1600);
          return;
        }
        await fx.pausa(ms);
        void fx.animar(letrero, [{ opacity: 1, scale: 1 }, { opacity: 1, scale: 1, offset: 0.65 }, { opacity: 0, scale: 1.1 }], { ms: 640, dejar: true }).then(() => letrero.remove());
      }

      function robar() {
        if (!actual) return;
        if (api.meToca && puede(actual, 'draw')) void jugar({ type: 'draw' });
        else if (yo !== null) avisar(texto(api.meToca && actual.drawn ? 'una.error.already_drew' : 'una.espera'));
      }

      function avisarUltima(si) {
        avisado = si;
        aviso.setAttribute('aria-pressed', String(si));
        aviso.replaceChildren(el('span', {}, si ? icono('visto', { tam: 17, grosor: 3.4 }) : null, texto('una.una')));
        if (si) api.sonar('coger');
      }

      function mandar(firma, crear) {
        if (firma === null) {
          if (!panel.hidden) pastillasMovidasEn = performance.now();
          sinPerderFoco(() => {
            panel.hidden = true;
            panel.replaceChildren();
          });
          delete panel.dataset.firma;
          return;
        }
        if (panel.dataset.firma === firma) return;
        panel.dataset.firma = firma;
        panel.replaceChildren(...crear().filter(Boolean));
        panel.setAttribute('aria-label', panel.querySelector('.un-titulo').textContent);
        if (panel.hidden) pastillasMovidasEn = performance.now();
        panel.hidden = false;
        void fx.animar(panel, [{ opacity: 0, translate: '0px 26px' }, { opacity: 1, translate: '0px 0px' }], { muelle: 'vivo' });
      }

      function preguntar(firma, carta, crear) {
        responder?.(null);
        api.acciones([]);
        preguntada = actual;
        return new Promise((listo) => {
          responder = (valor) => {
            const enfocado = panel.contains(document.activeElement);
            responder = null;
            mandar(null);
            listo(valor);
            if (valor !== null || !actual) return;
            pintarReto(actual);
            pintarAcciones(actual);
            if (enfocado) [...abajo.children].find((naipe) => naipe.dataset.carta === carta)?.focus({ preventScroll: true });
          };
          mandar(firma, crear);
          panel.querySelector('.un-op,.un-quien,.un-bandeja .naipe')?.focus({ preventScroll: true });
        });
      }

      const cabeza = (titulo) => el('div', { class: 'un-cabeza' }, el('p', { class: 'un-titulo' }, titulo), el('button', { type: 'button', class: 'un-volver', 'aria-label': texto('una.color.otra'), onclick: () => responder?.(null) }, icono('cerrar', { tam: 22, grosor: 3 })));

      function preguntarColor(usadas) {
        const resto = Una.without(cartas, usadas);
        const farol = Una.faceOf(usadas[0]) === Una.DRAW_FOUR && !actual.debt && api.foto.options.wild && resto.length > 0 && Una.countColor(resto, actual.color) > 0;
        return preguntar(`color-${usadas}`, usadas[0], () => [
          cabeza(texto('una.color')),
          farol ? el('p', {}, texto('una.color.ojo', { color: C.nombreColor(actual.color) })) : null,
          el('div', { class: 'un-cuatro' }, Una.COLORS.map((color) => el('button', { type: 'button', class: 'un-op', style: { '--c': C.TONOS[color] }, data: { color }, onclick: () => responder?.(color) }, C.simbolo(color, 34), C.nombreColor(color), el('b', {}, texto('una.tienes', { n: Una.countColor(resto, color) }))))),
        ]);
      }

      const rivales = () => enJuego(actual).flatMap((dentro, i) => (dentro && i !== yo ? [i] : []));
      const cuantasTiene = (i) => cuantos('una.cartas.n', actual.players[i].count);

      function repasarPersonas() {
        const botones = [...panel.querySelectorAll('.un-quien')];
        if (!responder || !botones.length) return;
        const otras = rivales();
        const enfocado = botones.find((boton) => boton === document.activeElement);
        for (const boton of botones) {
          const asiento = Number(boton.dataset.asiento);
          if (otras.includes(asiento)) boton.querySelector('small').textContent = cuantasTiene(asiento);
          else boton.remove();
        }
        if (enfocado && !enfocado.isConnected) panel.querySelector('.un-quien').focus({ preventScroll: true });
      }

      function preguntarPersona(usadas) {
        const otras = rivales().toSorted((a, b) => actual.players[a].count - actual.players[b].count);
        if (otras.length === 1) return otras[0];
        return preguntar(`persona-${usadas}`, usadas[0], () => [cabeza(texto('una.trueque')), el('div', { class: 'un-gente' }, otras.map((i) => el('button', { type: 'button', class: 'un-quien', data: { asiento: i }, onclick: () => responder?.(i) }, persona(api, i), el('b', {}, api.nombre(i)), el('small', {}, cuantasTiene(i)))))]);
      }

      function preguntarVarias(carta) {
        const grupo = [carta, ...iguales(cartas, carta).filter((otra) => otra !== carta)];
        let elegidas = [carta];
        return preguntar(`varias-${carta}`, carta, () => {
          const bandeja = el('div', { class: 'un-bandeja' });
          const echarlas = el('button', { type: 'button', class: 'mz-boton mz-oro', onclick: () => responder?.(elegidas) });
          const naipes = grupo.map((otra) => {
            const naipe = C.carta(otra, { boton: true, clave: false });
            naipe.addEventListener('click', () => {
              elegidas = elegidas.includes(otra) ? elegidas.filter((una) => una !== otra) : [...elegidas, otra];
              api.sonar('coger');
              repasar();
            });
            return naipe;
          });
          function repasar() {
            for (const naipe of naipes) {
              const puesto = elegidas.indexOf(naipe.dataset.carta) + 1;
              naipe.querySelector('.un-puesto')?.remove();
              naipe.setAttribute('aria-pressed', String(puesto > 0));
              if (puesto) naipe.append(el('span', { class: 'un-puesto' }, String(puesto)));
            }
            echarlas.textContent = cuantos('una.echar.n', elegidas.length);
            echarlas.disabled = !elegidas.length || !empiezanPor(actual, elegidas[0]).length;
          }
          bandeja.append(...naipes);
          repasar();
          return [el('p', { class: 'un-titulo' }, texto('una.varias')), el('p', {}, texto('una.varias.ayuda')), bandeja, el('div', { class: 'un-dos' }, el('button', { type: 'button', class: 'mz-boton', onclick: () => responder?.(null) }, texto('una.volver')), echarlas)];
        });
      }

      async function echar(usadas) {
        const quedan = cartas.length - usadas.length;
        const { hands, final } = api.foto.options;
        const jugada = { type: 'play', cards: usadas };
        if (Una.isWild(usadas[0])) {
          jugada.color = !quedan && final !== 'last' ? actual.color : await preguntarColor(usadas);
          if (jugada.color === null) return undefined;
        }
        if (hands && quedan && Una.faceOf(usadas[0]) === '7') {
          jugada.with = await preguntarPersona(usadas);
          if (jugada.with === null) return undefined;
        }
        if (avisado) jugada.call = true;
        return jugar(jugada);
      }

      async function echarVarias(carta) {
        const usadas = await preguntarVarias(carta);
        if (usadas) await echar(usadas);
      }

      async function seguir(ronda) {
        if (rondaSeguida === ronda) return;
        rondaSeguida = ronda;
        if (!(await jugar({ type: 'continue' }))) rondaSeguida = null;
      }

      function accionesDe(vista) {
        if (vista.phase === 'summary') return [{ id: 'continuar', etiqueta: texto('una.siguiente.mano'), icono: 'flecha', primaria: true, alPulsar: () => seguir(vista.round) }];
        if (vista.phase === 'challenge' || responder) return [];
        const [alzada] = mano.elegidas();
        const varias = alzada && api.foto.options.same && !vista.drawn && empiezanPor(vista, alzada).length && iguales(vista.hand, alzada).length > 1;
        if (varias) return [{ id: 'echar', etiqueta: texto('una.echar'), primaria: true, alPulsar: () => void echar([alzada]) }, { id: 'varias', etiqueta: texto('una.echar.varias'), alPulsar: () => void echarVarias(alzada) }];
        if (puede(vista, 'pass')) return [{ id: 'pasar', etiqueta: texto('una.pasar'), icono: 'flecha', alPulsar: () => jugar({ type: 'pass' }) }];
        return [{ id: 'robar', etiqueta: vista.debt ? texto('una.robar.n', { n: vista.debt }) : texto('una.robar'), icono: 'mazo', primaria: !jugadas(vista).length, alPulsar: robar }];
      }

      function pintarAcciones(vista) {
        if (acabada || yo === null) return;
        const espera = aQuienEspera(api.foto, yo);
        if (espera && espera !== esperaDicha) api.anunciar(espera);
        esperaDicha = espera;
        if (espera) ofrecer([{ id: 'esperando', etiqueta: espera, inactiva: true }]);
        else ofrecer(api.meToca ? accionesDe(vista) : []);
      }

      function pintarColor(color) {
        if (ficha.dataset.color === color) return;
        ficha.dataset.color = color;
        ficha.style.setProperty('--c', C.TONOS[color]);
        ficha.setAttribute('aria-label', texto('una.sigue', { color: C.nombreColor(color) }));
        ficha.replaceChildren(C.simbolo(color, 30), C.nombreColor(color));
      }

      function pintarOrden(vista) {
        const jugando = vista.phase !== 'summary' && vista.turn.length > 0;
        tabla.style.visibility = jugando ? '' : 'hidden';
        if (!jugando) return;
        const lista = Una.order(enJuego(vista), vista.turn[0], vista.direction);
        const faltan = lista.indexOf(yo);
        const visibles = lista.slice(0, 4);
        const frase = faltan === 0 ? texto('una.ahora') : faltan > 0 ? texto('una.faltan', { n: faltan }) : texto('una.sale', { nombre: corto(api.nombre(lista[0])) });
        const tira = visibles.flatMap((i, puesto) => [puesto ? el('i', { class: puesto > 2 ? 'un-largo' : '' }) : null, persona(api, i, `${puesto ? '' : 'un-ahora'} ${puesto > 2 ? 'un-largo' : ''}`, 'orden')]);
        tabla.replaceChildren(el('span', { class: 'un-orden', 'aria-hidden': 'true' }, tira, lista.length > 4 ? el('small', {}, `+${lista.length - 4}`) : null), el('span', { 'aria-hidden': 'true' }, frase));
        tabla.setAttribute('aria-label', `${frase}. ${texto('una.orden')}: ${lista.map(api.nombre).join(', ')}`);
      }

      function marcasDe(vista, i) {
        const { count, place, active } = vista.players[i];
        if (!active) return {};
        if (place !== null) return { texto: texto('una.puesto', { n: place }) };
        if (vista.phase === 'summary') return aPuntos(api.foto.options) ? { puntos: vista.players[i].total } : { cartas: count };
        const siguiente = vista.next === i && vista.turn[0] !== i ? el('span', { class: 'un-sigue' }, voz(texto('una.siguiente'))) : null;
        if (count !== 1) return { cartas: count, nodo: siguiente };
        const una = cuantos('una.cartas.n', 1);
        const sinAviso = api.foto.options.call === 'catch';
        return { nodo: el('span', { class: `un-una ${siguiente ? 'un-una-sigue' : ''}` }, sinAviso ? una : texto('una.una'), voz(`${sinAviso ? '' : una}${siguiente ? `, ${texto('una.siguiente')}` : ''}`)) };
      }

      function pintarMano(activa = false) {
        if (!mano) return;
        nodo.dataset.larga = cartas.length > MANO_LARGA ? 'si' : 'no';
        mano.pintar(cartas, { activa, legales: activa ? [...new Set(jugadas(actual).map(({ cards }) => cards[0]))] : null });
        for (const naipe of abajo.children) {
          const { carta } = naipe.dataset;
          const igual = !activa && encendidas.includes(carta);
          naipe.classList.toggle('un-robada', activa && actual.drawn === carta);
          naipe.classList.toggle('un-igual', igual);
          naipe.setAttribute('aria-label', igual ? texto('una.igual', { carta: C.nombre(carta) }) : C.nombre(carta));
          if (igual) naipe.setAttribute('aria-disabled', 'false');
        }
      }

      function tener(nuevas) {
        cartas = nuevas.toSorted(Una.byColor);
        pintarMano();
      }

      function pintarReto(vista) {
        if (vista.phase !== 'challenge' || !api.meToca) {
          if (panel.dataset.firma?.startsWith('reto')) mandar(null);
          return;
        }
        if (responder) return;
        const { seat, color } = vista.claim;
        const datos = { nombre: corto(api.nombre(seat)), color: C.nombreColor(color) };
        const firma = `reto-${vista.round}-${vista.turnsLeft}`;
        if (panel.dataset.firma === firma) return;
        const jugaba = enElJuego(document.activeElement);
        const quedan = api.restante();
        api.anunciar([frase(texto('una.reto', datos)), frase(texto('una.sigue', { color: C.nombreColor(vista.color) })), texto('una.reto.ayuda', { ...datos, n: vista.debt, m: vista.debt + 2 }), quedan === null ? '' : texto('una.reto.voz', { n: Math.round(quedan / 1000) })].filter(Boolean).join(' '), true);
        mandar(firma, () => [
          el('p', { class: 'un-titulo' }, texto('una.reto', datos)),
          el('p', {}, texto('una.reto.ayuda', { ...datos, n: vista.debt, m: vista.debt + 2 })),
          el('div', { class: 'un-dos' }, el('button', { type: 'button', class: 'mz-boton', data: { reto: 'si' }, onclick: () => jugar({ type: 'challenge' }) }, texto('una.reto.si')), el('button', { type: 'button', class: 'mz-boton mz-oro', data: { reto: 'no' }, onclick: robar }, texto('una.robar.n', { n: vista.debt }))),
        ]);
        if (jugaba) panel.focus({ preventScroll: true });
      }

      function filaDe(vista, i) {
        const { counts, points, totals, place } = vista.summary;
        const { options } = api.foto;
        const ultima = options.final === 'last' ? texto('una.puesto', { n: place[i] }) : String(totals[i]);
        return el('tr', { class: i === yo ? 'un-mia' : '' }, el('td', {}, persona(api, i), api.nombre(i)), el('td', {}, String(counts[i])), el('td', {}, String(points[i])), aPuntos(options) || options.final === 'last' ? el('td', {}, ultima) : null);
      }

      function papelDe(vista) {
        const { winner, won, points, totals, place } = vista.summary;
        const { final } = api.foto.options;
        const conTotal = aPuntos(api.foto.options);
        const conPuesto = final === 'last';
        const filas = vista.players.flatMap(({ active }, i) => (active || i === winner ? [i] : [])).toSorted((a, b) => (conTotal ? totals[b] - totals[a] : conPuesto ? place[a] - place[b] : points[a] - points[b]));
        const pie = conTotal ? texto(winner === yo ? 'una.fin.pie.tu' : 'una.fin.pie', { nombre: api.nombre(winner), n: won, meta: final }) : '';
        return el('div', { class: 'un-papel' }, el('h2', {}, winner === yo ? texto('una.fin.ganas') : texto('una.fin.gana', { nombre: corto(api.nombre(winner)) })), el('table', { class: 'un-filas' }, el('thead', {}, el('tr', {}, el('th', {}), el('th', { scope: 'col' }, texto('una.col.cartas')), el('th', { scope: 'col' }, texto('una.col.valen')), conTotal || conPuesto ? el('th', { scope: 'col' }, texto(conTotal ? 'una.col.total' : 'una.col.puesto')) : null)), el('tbody', {}, filas.map((i) => filaDe(vista, i)))), pie ? el('p', {}, pie) : null);
      }

      function pintarCuenta(vista) {
        const toca = vista.phase === 'summary' && vista.summary?.round === vista.round && vista.over?.reason !== 'abandon';
        if (!toca) {
          cuenta.hidden = true;
          rondaContada = null;
          return;
        }
        if (rondaContada === vista.round) return;
        rondaContada = vista.round;
        const papel = papelDe(vista);
        cuenta.replaceChildren(papel);
        cuenta.hidden = false;
        if (rondaDicha !== vista.round) api.anunciar(papel.querySelector('h2').textContent);
        void fx.animar(papel, [{ opacity: 0, translate: '0px 40px', scale: 0.94 }, { opacity: 1, translate: '0px 0px', scale: 1 }], { muelle: 'vivo' });
      }

      function poner(carta) {
        const naipe = C.carta(carta);
        const giro = ((carta.charCodeAt(0) * 7 + carta.charCodeAt(1) * 23 + (carta.charCodeAt(2) || 0) * 5) % 19) - 9;
        naipe.style.setProperty('--g', `${giro}deg`);
        pila.append(naipe);
        while (pila.childElementCount > 5) pila.firstElementChild.remove();
      }

      function cargar(n) {
        carga.hidden = !n;
        carga.textContent = `+${n}`;
      }

      function pintarAviso(vista) {
        const tarde = Boolean(sala) && olvidada();
        const cabe = tarde || (api.meToca && api.foto.options.call !== 'off' && vista.hand?.length > 1 && jugadas(vista).some(({ cards }) => cards.length >= vista.hand.length - 1));
        if (aviso.hidden === cabe) avisarUltima(false);
        sinPerderFoco(() => (aviso.hidden = !cabe));
      }

      function pintarDespedida(vista) {
        if (yo === null) return;
        const { place } = vista.players[yo];
        const fuera = place !== null && vista.phase !== 'summary';
        despedida.hidden = !fuera;
        abajo.hidden = fuera;
        if (fuera) despedida.textContent = `${texto('una.sale.puesto', { n: place })}. ${texto('una.sale.mira')}`;
      }

      function asentar(vista) {
        actual = vista;
        cartas = vista.hand ?? [];
        if (responder && (!api.meToca || vista.phase === 'summary')) responder(null);
        pintarColor(vista.color);
        if (pila.lastElementChild?.dataset.carta !== vista.top) {
          pila.replaceChildren();
          poner(vista.top);
        }
        montones.pintar(vista.stock);
        cargar(vista.debt);
        tapete.dataset.dir = String(vista.direction);
        const roba = api.meToca && puede(vista, 'draw');
        mazo.dataset.llama = roba && !jugadas(vista).length ? 'si' : 'no';
        mazo.setAttribute('aria-label', roba ? texto(vista.debt ? 'una.robar.n' : 'una.robar', { n: vista.debt }) : cuantos('b.mazo', vista.stock));
        encender((!api.meToca && sala && vista.jump) || []);
        pintarMano(api.meToca && vista.phase !== 'summary');
        vista.players.forEach((_jugador, i) => api.marcas(i, marcasDe(vista, i)));
        pintarOrden(vista);
        pintarSolas();
        pintarDespedida(vista);
        pintarReto(vista);
        pintarCuenta(vista);
        pintarAcciones(vista);
      }

      async function repartir(vista, mias, asiento) {
        cuenta.hidden = true;
        rondaContada = null;
        pila.replaceChildren();
        cargar(0);
        tapete.dataset.dir = '1';
        montones.pintar(vista.stock + 1);
        cartas = [];
        pintarMano();
        const origen = api.avatar(asiento) ?? mazo;
        api.sonar('barajar');
        const otros = vista.players.flatMap(({ active }, i) => (active && i !== yo ? [i] : []));
        for (let vuelta = 0; vuelta < 2; vuelta += 1) otros.forEach((i, puesto) => void fx.volar(C.dorso(), { ...fx.centro(origen), ancho: 38, alto: 58 }, api.avatar(i), { retraso: vuelta * 120 + puesto * 30, apagar: true }));
        await fx.flip(abajo, () => tener(mias), { entra: origen, escalonado: 50, arco: 0.14 });
      }

      const manoAntesDe = (vista, cola) => Una.without(vista.hand ?? [], cola.filter(({ type }) => type === 'hand').flatMap(({ cards }) => cards));

      const nombres = (asientos) => asientos.map((i) => corto(api.nombre(i)));
      const LETREROS = {
        catch({ seat, by }) {
          const [pillada, quien] = nombres([seat, by]);
          if (seat === yo) return { titulo: texto('una.pillada.tu'), detalle: texto('una.pillada.detalle', { nombre: quien }) };
          return { titulo: by === yo ? texto('una.pillada.mia', { nombre: pillada }) : texto('una.pillada', { a: quien, b: pillada }) };
        },
        swap({ seat, with: otra }) {
          const [a, b] = nombres([seat, otra]);
          return { titulo: texto('una.trueque.hecho', { a, b }) };
        },
        rotate({ direction }, vista) {
          const dentro = enJuego(vista);
          return { titulo: texto('una.giran'), detalle: yo !== null && dentro[yo] ? texto('una.giran.de', { nombre: corto(api.nombre(Una.follow(dentro, yo, -direction))) }) : '' };
        },
        challenge({ against, won }, _vista, antes) {
          const color = antes?.claim ? C.nombreColor(antes.claim.color) : '';
          return { titulo: texto(won ? 'una.reto.gana' : 'una.reto.pierde'), detalle: color && against !== yo ? texto(won ? 'una.reto.tenia' : 'una.reto.no', { nombre: corto(api.nombre(against)), color }) : '' };
        },
        out: ({ seat, place }) => ({ titulo: seat === yo ? texto('una.sale.puesto', { n: place }) : texto('una.sale.otro', { nombre: corto(api.nombre(seat)), n: place }) }),
        score({ winner, reason }, vista) {
          return { titulo: winner === yo ? texto('una.fin.ganas') : texto('una.fin.gana', { nombre: corto(api.nombre(winner)) }), detalle: ['blocked', 'limit'].includes(reason) ? porQue(reason, api.foto.options, vista.summary) : '' };
        },
      };
      const VOCES = {
        play({ seat, cards, color, left, called, jumped }, vista) {
          if (seat === yo) return [];
          const una = left === 1 && vista.players[seat].count === 1 && cuantos('una.cartas.n', 1);
          const avisa = called && texto('una.una');
          if (api.meToca && vista.claim?.seat === seat) return [una && `${api.nombre(seat)}: ${una}`, avisa];
          const echa = texto(jumped ? 'una.voz.cuela' : 'una.voz.echa', { nombre: api.nombre(seat), cartas: cards.map(C.nombre).join(', ') });
          return [echa, Una.isWild(cards[0]) && texto('una.sigue', { color: C.nombreColor(color) }), una, avisa];
        },
        call: ({ seat }) => [`${api.nombre(seat)}: ${texto('una.una')}`],
        draw({ seat, count, why }) {
          const avisa = why === 'forgot' && texto('una.olvido');
          if (seat === yo) return why === 'caught' ? [] : avisa ? [avisa, texto('una.olvido.tuyo', { n: count })] : [cuantos('una.voz.robas', count)];
          return [avisa, cuantos('una.voz.roba', count, { nombre: api.nombre(seat) })];
        },
        reverse: () => [texto('una.sentido')],
        skip: ({ seats }) => [seats.includes(yo) && texto('una.salta.tu')],
      };

      const meAfecta = (eventos, vista, antes) => api.meToca || antes?.turn.includes(yo) || (Boolean(sala) && vista.jump?.length > 0) || eventos.some(({ type, seat, with: otra, by, against, seats }) => ['rotate', 'out', 'score'].includes(type) || [seat, otra, by, against].includes(yo) || seats?.includes(yo));

      function loDeArriba(vista) {
        const { comodin, datos } = norma(vista);
        return [texto('una.voz.arriba', { carta: C.nombre(vista.top) }), comodin && texto('una.sigue', datos)];
      }

      function olvidarResumen() {
        clearTimeout(relojResumen);
        relojResumen = null;
      }

      function resumir() {
        relojResumen = null;
        const faltan = Una.order(enJuego(actual), actual.turn[0], actual.direction).indexOf(yo);
        anunciarFrases([...loDeArriba(actual), faltan > 0 && texto('una.faltan', { n: faltan })]);
      }

      function robadasSinSuceso(eventos, vista, antes) {
        if (eventos.length || !antes?.hand || vista.round !== antes.round || antes.hand.some((carta) => !vista.hand.includes(carta))) return [];
        const nuevas = vista.hand.length - antes.hand.length;
        return nuevas ? [cuantos('una.voz.robas', nuevas)] : [];
      }

      function recienSolas(eventos, vista, antes, dichas) {
        return vista.players.flatMap(({ count }, i) => {
          if (i === yo || count !== 1 || !antes || antes.players[i].count === 1 || dichas.includes(i)) return [];
          const avisa = eventos.some(({ type, seat, called }) => type === 'play' && seat === i && called);
          return [`${api.nombre(i)}: ${cuantos('una.cartas.n', 1)}`, avisa && texto('una.una')];
        });
      }

      const anunciarFrases = (frases) => {
        const relato = frases.filter(Boolean).map(frase).join(' ');
        if (relato) api.anunciar(relato);
      };

      const narrar = (eventos, vista, antes) => eventos.flatMap((suceso) => {
        const { titulo, detalle } = LETREROS[suceso.type]?.(suceso, vista, antes) ?? {};
        return [titulo, detalle, ...(VOCES[suceso.type]?.(suceso, vista) ?? [])];
      });

      function abreviar(eventos, vista, antes) {
        const entero = meAfecta(eventos, vista, antes);
        const contadas = entero ? eventos.filter(({ type }) => type === 'play') : [];
        const jugada = contadas.length > 0;
        const pendiente = relojResumen !== null || vista.top !== antes?.top;
        const arriba = api.meToca && pendiente && !jugada ? loDeArriba(vista) : [];
        if (jugada || api.meToca || vista.phase === 'summary' || acabada) olvidarResumen();
        else if (pendiente || String(vista.turn) !== String(antes.turn)) relojResumen ??= setTimeout(resumir, CADA_RESUMEN);
        const solas = recienSolas(eventos, vista, antes, contadas.filter(({ left }) => left === 1).map(({ seat }) => seat));
        const contados = entero ? eventos : eventos.filter(({ type }) => type === 'call');
        return [...arriba, ...narrar(contados, vista, antes), ...robadasSinSuceso(eventos, vista, antes), ...solas];
      }

      function contar(eventos, vista, antes) {
        if (eventos.some(({ type }) => type === 'score')) rondaDicha = vista.round;
        if (esGrande(vista)) {
          anunciarFrases(abreviar(eventos, vista, antes));
          return;
        }
        const calla = relojResumen === null || vista.phase === 'summary' || acabada || eventos.some(({ type }) => type === 'play');
        olvidarResumen();
        anunciarFrases([...(calla ? [] : loDeArriba(vista)), ...narrar(eventos, vista, antes)]);
      }

      const SUCESOS = {
        async open({ card }) {
          await fx.flip(tapete, () => poner(card), { entra: montones.nodo, arco: 0.2 });
          api.sonar('voltear');
          pintarColor(Una.colorOf(card));
        },
        async play({ seat, cards, color, called, jumped }, vista) {
          const mia = seat === yo;
          if (!vista.jump?.includes(encendidas[0])) encender([]);
          const vuelo = fx.flip([pila, abajo], () => {
            if (mia) tener(Una.without(cartas, cards));
            cards.forEach(poner);
          }, { entra: mia ? null : api.avatar(seat), arco: 0.22, muelle: 'vivo', escalonado: 60 });
          api.sonar('carta');
          await Promise.race([vuelo, fx.pausa(300)]);
          pintarColor(color);
          if (Una.isWild(cards[0])) {
            flotar(texto('una.cambia', { color: C.nombreColor(color) }), centro, 'oro');
            api.sonar('listo');
            void fx.latir(ficha, 0.2);
            await fx.pausa(360);
          }
          if (jumped) {
            flotar(texto('una.cuela'), centro, 'oro');
            void fx.latir(api.avatar(seat), 0.24);
          }
          const suma = { [Una.DRAW_TWO]: 2, [Una.DRAW_FOUR]: 4 }[Una.faceOf(cards[0])];
          if (suma) cargar((carga.hidden ? 0 : Number(carga.textContent)) + suma * cards.length);
          if (called) SUCESOS.call({ seat });
        },
        call({ seat }) {
          api.globo(seat, texto('una.una'), 1800);
          void fx.latir(api.avatar(seat), 0.24);
          api.sonar('listo');
        },
        async catch(suceso, vista) {
          const { seat, by } = suceso;
          const mia = seat === yo;
          pintarSolas();
          await cartel({ ...LETREROS.catch(suceso, vista), asiento: by, tono: mia ? 'mal' : 'oro', sonido: mia ? 'error' : 'listo', ms: mia ? 700 : 420 });
        },
        async draw({ seat, count, why }, vista, cola) {
          const mia = seat === yo;
          const nuevas = mia && cola[0]?.type === 'hand' ? cola.shift().cards : [];
          if (why === 'forgot') {
            if (mia) await cartel({ titulo: texto('una.olvido'), detalle: texto('una.olvido.tuyo', { n: count }), asiento: seat, tono: 'mal', sonido: 'error' });
            else api.globo(seat, texto('una.olvido'), 1600);
          }
          if (why === 'debt' || why === 'challenge') {
            cargar(0);
            if (mia) {
              api.vibrar([50, 30, 80]);
              void fx.sacudir(nodo, 6);
            }
          }
          flotar(`+${count}`, api.avatar(seat), mia ? 'mal' : 'oro');
          api.sonar('coger');
          if (mia) await fx.flip(abajo, () => tener([...cartas, ...nuevas]), { entra: montones.nodo, escalonado: count > EN_BLOQUE ? 0 : 90, arco: 0.16, muelle: 'vivo' });
          else {
            for (let i = 0; i < Math.min(count, EN_BLOQUE); i += 1) void fx.volar(C.dorso(), { ...fx.centro(montones.nodo), ancho: 44, alto: 68 }, api.avatar(seat), { retraso: i * 55, apagar: true });
            await fx.pausa(200 + Math.min(count, EN_BLOQUE) * 30);
          }
          montones.pintar(vista.stock);
        },
        async swap(suceso, vista, cola) {
          const { seat, with: otra } = suceso;
          const mia = seat === yo || otra === yo;
          const [una, dos] = [api.avatar(seat), api.avatar(otra)];
          void fx.volar(C.dorso(), { ...fx.centro(una), ancho: 44, alto: 68 }, dos, { apagar: true, arco: 0.3 });
          void fx.volar(C.dorso(), { ...fx.centro(dos), ancho: 44, alto: 68 }, una, { apagar: true, arco: 0.3 });
          await cartel({ ...LETREROS.swap(suceso, vista), asiento: seat, sonido: 'barajar', ms: mia ? 800 : 420 });
          if (mia) await fx.flip(abajo, () => tener(manoAntesDe(vista, cola)), { entra: api.avatar(seat === yo ? otra : seat), sale: api.avatar(seat === yo ? otra : seat), escalonado: 20 });
        },
        async rotate(suceso, vista, cola) {
          const { direction } = suceso;
          const dentro = enJuego(vista);
          dentro.forEach((sigue, i) => sigue && void fx.volar(C.dorso(), { ...fx.centro(api.avatar(i)), ancho: 44, alto: 68 }, api.avatar(Una.follow(dentro, i, direction)), { apagar: true, arco: 0.2 }));
          const mia = yo !== null && dentro[yo];
          const de = mia ? Una.follow(dentro, yo, -direction) : null;
          await cartel({ ...LETREROS.rotate(suceso, vista), sonido: 'barajar', ms: 800 });
          if (mia) await fx.flip(abajo, () => tener(manoAntesDe(vista, cola)), { entra: api.avatar(de), sale: api.avatar(Una.follow(dentro, yo, direction)), escalonado: 20 });
        },
        async reverse({ direction }) {
          tapete.dataset.dir = String(direction);
          void fx.animar(tapete.querySelector('.un-rueda'), [{ opacity: 0.34 }, { opacity: 0.95 }, { opacity: 0.34 }], { ms: 800 });
          flotar(texto('una.sentido'), centro, 'oro');
          api.sonar('dado');
          await fx.pausa(360);
        },
        async skip({ seats }) {
          for (const seat of new Set(seats)) {
            flotar(texto(seat === yo ? 'una.salta.tu' : 'una.salta.otro'), seat === yo ? zona : api.avatar(seat), 'mal');
            void fx.sacudir(api.avatar(seat), 6);
          }
          api.sonar('ficha');
          await fx.pausa(360);
        },
        async challenge(suceso, vista, _cola, antes) {
          const { seat, won } = suceso;
          mandar(null);
          await cartel({ ...LETREROS.challenge(suceso, vista, antes), asiento: seat, tono: won ? 'oro' : 'mal', ms: 1000 });
        },
        async pass({ seat }) {
          if (seat !== yo) await fx.pausa(120);
        },
        async reshuffle({ count }) {
          api.sonar('barajar');
          pila.replaceChildren(...[...pila.children].slice(-1));
          montones.pintar(count);
          flotar(texto('una.baraja'), montones.nodo);
          await fx.pausa(360);
        },
        async out(suceso, vista) {
          if (suceso.seat === yo) fx.fiesta();
          await cartel({ ...LETREROS.out(suceso, vista), asiento: suceso.seat, tono: 'oro', sonido: 'moneda' });
        },
        async score(suceso, vista) {
          const gano = suceso.winner === yo;
          if (gano) fx.fiesta();
          await cartel({ ...LETREROS.score(suceso, vista), asiento: suceso.winner, tono: gano ? 'oro' : '', sonido: 'moneda', ms: 800 });
        },
      };

      async function pintar(foto, eventos, { entrada }) {
        const vista = foto.view;
        if (!vista || (acabada && foto.status === 'finished')) return;
        acabada = foto.status === 'finished';
        const antes = actual;
        actual = vista;
        if (responder && !(api.meToca && mismoTurno(preguntada, vista))) responder(null);
        preguntada = vista;
        repasarPersonas();
        if (!api.meToca) ofrecer([]);
        contar(eventos, vista, antes);
        const cola = [...eventos];
        if (entrada && !cola.some(({ type }) => type === 'deal')) await repartir(vista, vista.hand ?? [], vista.dealer);
        while (cola.length) {
          const suceso = cola.shift();
          if (suceso.type === 'deal') {
            const mia = cola.findIndex(({ type }) => type === 'hand');
            await repartir(vista, mia < 0 ? [] : cola.splice(mia, 1)[0].cards, suceso.seat);
          } else await SUCESOS[suceso.type]?.(suceso, vista, cola, antes);
        }
        asentar(vista);
        if (acabada && !cuenta.hidden && eventos.length) await Promise.race([fx.pausa(2400), new Promise((listo) => cuenta.addEventListener('click', listo, { once: true }))]);
      }

      return {
        pintar,
        destruir() {
          clearTimeout(relojNota);
          clearTimeout(relojSolas);
          olvidarResumen();
          responder?.(null);
          mano?.quitar();
        },
      };
    },
  });
}
