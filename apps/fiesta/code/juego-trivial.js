var TrivialDibujos = (() => {
  const CATEGORIAS = {
    geo: { color: '#2468c9', trazos: '<circle cx="24" cy="24" r="17"/><path d="M7 24h34M24 7c-12 10-12 24 0 34M24 7c12 10 12 24 0 34"/>' },
    his: { color: '#a0621a', trazos: '<path d="M7 19 24 8l17 11zM10 40h28M6 40h36M13 20v16M20.5 20v16M27.5 20v16M35 20v16"/>' },
    cie: { color: '#6d44cf', trazos: '<path d="M19 7h10M21 7v13L10 37q-2 4 3 4h22q5 0 3-4L27 20V7M15 31h18"/><circle cx="22" cy="36" r="1.5"/><circle cx="28" cy="35" r="1"/>' },
    nat: { color: '#25803f', trazos: '<path d="M9 40C8 20 20 8 41 8c0 21-11 32-27 29M9 40c4-11 11-18 21-22"/>' },
    art: { color: '#c13070', trazos: '<path d="M24 7C13 7 6 15 6 24s7 17 17 17c5 0 4-4 3-6-1-3 1-5 4-5h5c5 0 7-3 7-7C42 13 34 7 24 7z"/><circle cx="16" cy="19" r="2"/><circle cx="25" cy="15" r="2"/><circle cx="33" cy="20" r="2"/><circle cx="14" cy="28" r="2"/>' },
    cin: { color: '#c23329', trazos: '<path d="M8 20h32v20H8zM8 20l-1-7 31-6 1 7zM15 12l5 6M25 10l5 6"/><path d="m21 25 8 5-8 5z"/>' },
    dep: { color: '#b5550c', trazos: '<path d="M15 8h18v12q0 10-9 10t-9-10zM15 12H8q0 10 8 11M33 12h7q0 10-8 11M24 30v7M16 41h16M19 37h10"/>' },
    cas: { color: '#0c7a7c', trazos: '<path d="M24 42C12 30 9 25 9 19a15 15 0 0 1 30 0c0 6-3 11-15 23z"/><path d="m24 11 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>' },
    dia: { color: '#5a6f10', trazos: '<path d="M7 23 24 8l17 15M12 20v20h24V20M20 40V28h8v12"/>' },
  };
  const TONOS = ['#d8453b', '#2272d6', '#a66f00', '#25804a'];
  const LETRAS = ['A', 'B', 'C', 'D'];
  const VISTAS = 'trivial.vistas';
  const LLENO = 0.85;
  const ENVIO = { preguntas: 12, bytes: 6500 };
  const TABLA_MS = 2600;
  const AVISO_S = 5;
  const RACHA = 3;
  const LARGA = 28;
  const MARCADOS = 5;

  Nucleo.estilo('tv-estilo', `
.tv{position:absolute;inset:0;display:grid;padding:8px 10px 14px;--tv-c:#6d44cf}
.tv>*{grid-area:1/1;min-width:0;min-height:0}
.tv [hidden]{display:none!important}
.tv-juego{display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:8px}
.tv-cinta{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px;min-height:46px}
.tv-tema{display:inline-flex;align-items:center;gap:7px;min-width:0;max-width:200px;padding:5px 13px 5px 7px;border-radius:99px;background:var(--tv-c);color:var(--tv-t,#fff);font:800 .86rem/1.1 var(--display);box-shadow:0 0 0 2px rgb(255 255 255/.85),0 4px 9px rgb(0 0 0/.25)}
.tv-tema svg{width:27px;height:27px;flex:none}
.tv-cuenta{display:grid;grid-template-columns:repeat(var(--fila),var(--bola));place-content:center;gap:4px 3px;--bola:8px}
.tv-cuenta[data-larga]{--bola:6px}
.tv-cuenta i{width:var(--bola);height:var(--bola);border-radius:50%;background:rgb(255 255 255/.32)}
.tv-cuenta i[data-es=bien]{background:#7df0a8;box-shadow:0 0 0 1.5px #0c5a30}
.tv-cuenta i[data-es=mal]{background:#ffb1a6;box-shadow:0 0 0 1.5px #7c1c13}
.tv-cuenta i[data-es=pasada]{background:rgb(255 255 255/.75)}
.tv-cuenta i[data-es=ahora]{background:#fff;scale:1.35}
.tv-reloj{position:relative;width:46px;height:46px;display:grid;place-items:center;border-radius:50%;background:rgb(16 8 46/.55);color:#fff;font:800 1.05rem/1 var(--display);font-variant-numeric:tabular-nums}
.tv-reloj i{position:absolute;left:0;top:0}.tv-reloj svg{display:block;width:46px;height:46px;fill:none;stroke-width:5;stroke:rgb(255 255 255/.2)}
.tv-reloj b{position:absolute;inset:0 0 0 50%;overflow:hidden}.tv-reloj b+b{inset:0 50% 0 0}.tv-reloj b svg{stroke:#7df0a8;transition:stroke .3s}.tv-reloj b:not(b+b) i{left:-100%}
.tv-reloj[data-prisa] b svg{stroke:#ff9b72}
.tv-reloj[data-prisa]{animation:tv-prisa 1s infinite}
@keyframes tv-prisa{0%,60%,100%{scale:1}15%{scale:1.13}}
.tv-tarjeta{position:relative;display:grid;place-content:center;justify-items:center;gap:8px;padding:12px 16px;border-radius:22px;background:light-dark(#fffdf8,#241c40);color:light-dark(#22163f,#fbf7ff);text-align:center;box-shadow:inset 0 6px 0 var(--tv-c),0 10px 22px rgb(0 0 0/.28)}
.tv-tarjeta .tv-nota{position:absolute;inset:-9px auto auto 50%;translate:-50%;white-space:nowrap;box-shadow:0 2px 5px rgb(0 0 0/.25)}
.tv-pregunta{margin:0;font:800 var(--tv-letra,1.3rem)/1.18 var(--display);letter-spacing:-.015em;text-wrap:balance;overflow-wrap:anywhere}
.tv-nota{margin:0;padding:3px 11px;border-radius:99px;font:750 .76rem/1.25 var(--t-font);background:#ffd668;color:#2b1a05}
.tv-opciones{display:grid;grid-template-columns:minmax(0,1fr);gap:7px}
.tv .tv-opcion{position:relative;display:grid;grid-template-columns:34px minmax(0,1fr) auto;align-items:center;gap:10px;min-height:50px;padding:6px 12px 6px 8px;border:0;border-radius:17px;background:var(--o);color:#fff;font:750 1rem/1.15 var(--t-font);text-align:left;box-shadow:inset 0 -4px 0 rgb(0 0 0/.22),0 4px 9px rgb(0 0 0/.22);transition:opacity .2s,filter .2s}
.tv .tv-opcion:hover{background:var(--o);filter:brightness(1.08)}
.tv .tv-opcion:focus-visible{outline:3px solid #fff;outline-offset:2px;z-index:2}
.tv .tv-opcion:disabled{opacity:1;cursor:default;filter:none}
.tv-opcion>b{display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:rgb(255 255 255/.94);color:var(--o);font:800 1.1rem/1 var(--display)}
.tv-opcion>span{overflow-wrap:anywhere}
.tv .tv-opcion[data-es=elegida]{box-shadow:0 0 0 3px #fff,0 0 0 6px var(--o),0 8px 18px rgb(0 0 0/.35)}
.tv .tv-opcion[data-es=fuera]{opacity:.66;filter:saturate(.5)}
.tv .tv-opcion[data-es=correcta]{--o:#177a43!important;background:#177a43;box-shadow:0 0 0 3px #fff,0 0 0 6px #177a43,0 8px 18px rgb(0 0 0/.35);z-index:1}
.tv .tv-opcion[data-es=fallada]{background:#8e231b;box-shadow:0 0 0 3px #ffb1a6}
.tv-opcion[data-es=correcta]>b{color:#177a43}.tv-opcion[data-es=fallada]>b{color:#8e231b}
.tv-quienes{display:flex;justify-content:flex-end;max-width:108px;flex-wrap:wrap;gap:3px}
.tv-quien{width:24px;height:24px;display:grid;place-items:center;border-radius:50%;background:var(--a);color:#fff;font:800 .68rem/1 var(--t-font);font-style:normal;box-shadow:0 0 0 2px #fff}
.tv-portadilla{place-self:center;width:min(100%,330px);height:min(100%,270px);display:grid;place-content:center;justify-items:center;gap:10px;border-radius:30px;background:radial-gradient(circle at 30% 18%,color-mix(in oklab,var(--tv-c) 72%,#fff),var(--tv-c) 62%);color:#fff;text-align:center;box-shadow:0 0 0 4px rgb(255 255 255/.9),0 20px 36px rgb(0 0 0/.35)}
.tv-portadilla svg{width:96px;height:96px;filter:drop-shadow(0 5px 6px rgb(0 0 0/.25))}
.tv-portadilla small{font:750 .92rem/1.2 var(--t-font)}
.tv-portadilla strong{font:800 1.6rem/1.05 var(--display);letter-spacing:-.02em;text-wrap:balance;padding:0 14px}
.tv-tabla{display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:8px;padding:13px;border-radius:24px;background:light-dark(#fffdf8,#241c40);color:light-dark(#22163f,#fbf7ff);box-shadow:0 12px 26px rgb(0 0 0/.32)}
.tv-solucion{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:10px;font:700 .86rem/1.25 var(--t-font)}
.tv-solucion p{margin:0}
.tv-solucion b{display:block;font:800 1.08rem/1.15 var(--display);color:light-dark(#11663a,#7df0a8);overflow-wrap:anywhere}
.tv-solucion>svg{width:40px;height:40px;padding:6px;border-radius:13px;background:var(--tv-c);color:#fff}
.tv-gana{font:800 1.35rem/1 var(--display);font-variant-numeric:tabular-nums;color:light-dark(#11663a,#7df0a8)}
.tv-gana[data-nada]{color:light-dark(#8c2a20,#ffb1a6)}
.tv-filas{list-style:none;margin:0;padding:0;display:grid;align-content:center;gap:5px;grid-auto-rows:minmax(0,40px)}
.tv-fila{position:relative;display:grid;grid-template-columns:24px minmax(0,1fr) auto auto;align-items:center;gap:8px;min-height:24px;padding:0 10px 0 7px;border-radius:12px;background:light-dark(#efe9f8,#352a58);overflow:hidden;font:700 .9rem/1.1 var(--t-font)}
.tv-fila::before{content:'';position:absolute;inset:0;transform-origin:0 50%;scale:var(--parte,0) 1;background:color-mix(in oklab,var(--a) 34%,transparent);transition:scale .9s cubic-bezier(.2,.9,.3,1)}
.tv-fila>*{position:relative}
.tv-fila[data-yo]{box-shadow:inset 0 0 0 2px var(--tv-c)}
.tv-fila>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tv-fila em{font:800 .8rem/1 var(--display);color:light-dark(#11663a,#7df0a8)}
.tv-fila>b{min-width:3ch;text-align:right;font:800 1rem/1 var(--display);font-variant-numeric:tabular-nums}
.tv-fila .tv-quien{width:22px;height:22px;box-shadow:none}
.tv-mando{display:grid;justify-items:center}
.tv-mando:empty{display:none}
.tv-espera{display:grid;place-content:center;justify-items:center;gap:16px;text-align:center;color:#fff}
.tv-espera p{margin:0;font:800 1.25rem/1.2 var(--display)}
.tv-rueda{display:grid;grid-template-columns:repeat(3,58px);gap:9px}
.tv-rueda span{display:grid;place-items:center;width:58px;height:58px;border-radius:18px;background:var(--c);color:#fff;box-shadow:0 0 0 2px rgb(255 255 255/.8);animation:tv-salta 1.5s calc(var(--n)*.11s) infinite}
.tv-rueda svg{width:38px;height:38px}
@keyframes tv-salta{0%,45%,100%{translate:0 0}20%{translate:0 -9px}}
@container (max-height:390px){
.tv-opciones{grid-template-columns:repeat(2,minmax(0,1fr))}
.tv .tv-opcion{grid-template-columns:28px minmax(0,1fr) auto;gap:7px;padding:5px 8px 5px 6px;font-size:.93rem}
.tv-opcion>b{width:28px;height:28px;border-radius:9px;font-size:.95rem}
.tv-quienes{max-width:52px}
}
@container (min-aspect-ratio:1/1){
.tv-juego{grid-template:auto minmax(0,1fr)/minmax(0,1fr) minmax(0,1.05fr);gap:7px 12px}
.tv-cinta{grid-column:1/-1}
.tv-opciones{grid-template-columns:minmax(0,1fr);align-content:center}
}
@container (min-aspect-ratio:1/1) and (max-height:420px){
.tv-tabla{grid-template:auto minmax(0,1fr)/minmax(0,1fr) auto;gap:6px 10px;padding:9px 12px}
.tv-solucion{grid-template-columns:minmax(0,1fr) auto}
.tv-solucion>svg{display:none}
.tv-solucion b{font-size:.98rem}
.tv-mando{grid-area:1/2}
.tv-filas{grid-column:1/-1;gap:3px;grid-auto-rows:minmax(0,34px)}
.tv-fila{min-height:0}
.tv-quienes{max-width:62px;padding-left:5px;gap:2px 0}
.tv-opcion .tv-quien{width:19px;height:19px;margin-left:-5px;font-size:.56rem;box-shadow:0 0 0 1.5px #fff}
.tv-opciones[data-largas] .tv-opcion{font-size:.82rem}
}
@container (min-aspect-ratio:1/1) and (max-height:290px){
.tv{padding:5px 8px 9px}
.tv-portadilla{gap:5px}
.tv-portadilla svg{width:66px;height:66px}
.tv-rueda{grid-template-columns:repeat(9,42px);gap:6px}
.tv-rueda span{width:42px;height:42px;border-radius:13px}
.tv-rueda svg{width:28px;height:28px}
.tv .tv-opcion{min-height:44px;padding-block:3px}
.tv-opciones{gap:5px}
}
@container (min-width:720px) and (min-height:380px){
.tv{padding:18px 26px 22px}
.tv-opciones{gap:12px}
.tv .tv-opcion{min-height:66px;font-size:1.2rem}
.tv-pregunta{font-size:calc(var(--tv-letra)*1.45)}
.tv-tabla{width:min(100%,680px);place-self:center;padding:22px;max-height:100%}
.tv-filas{grid-template-columns:minmax(0,1fr)}
}
@media (prefers-reduced-motion:reduce){.tv-rueda span,.tv-reloj[data-prisa]{animation:none}.tv-fila::before{transition:none}}
`);

  const dibujar = (categoria) => Nucleo.dibujo(`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CATEGORIAS[categoria].trazos}</svg>`);
  const nombreDe = (categoria) => T[`trivial.c.${categoria}`];

  const portada = () => `<defs><linearGradient id="tv-f" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#8d63f2"/><stop offset="1" stop-color="#3b1f94"/></linearGradient><linearGradient id="tv-i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd24d"/><stop offset="1" stop-color="#ff9f2e"/></linearGradient></defs>
<rect width="300" height="400" fill="url(#tv-f)"/>
<g fill="#fff" opacity=".09"><circle cx="40" cy="60" r="70"/><circle cx="276" cy="190" r="92"/><circle cx="60" cy="330" r="84"/></g>
<g transform="rotate(-7 150 140)"><rect x="66" y="40" width="168" height="176" rx="34" fill="#23105f" opacity=".45" transform="translate(6 10)"/><path d="M112 208l-6 42 46-40z" fill="#fffdf8"/><rect x="66" y="40" width="168" height="176" rx="34" fill="#fffdf8"/>
<path d="M118 104c0-22 14-35 34-35s34 13 34 32c0 26-30 26-30 50" fill="none" stroke="url(#tv-i)" stroke-width="23" stroke-linecap="round"/><circle cx="156" cy="184" r="14" fill="#ff9f2e"/></g>
<g stroke="#fff" stroke-width="5"><rect x="18" y="58" width="58" height="58" rx="18" fill="#2468c9" transform="rotate(-14 47 87)"/><rect x="226" y="34" width="54" height="54" rx="17" fill="#c13070" transform="rotate(12 253 61)"/><rect x="230" y="150" width="58" height="58" rx="18" fill="#25803f" transform="rotate(9 259 179)"/><rect x="16" y="186" width="54" height="54" rx="17" fill="#c23329" transform="rotate(10 43 213)"/></g>
<g fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(-14 47 87) translate(27 67) scale(.84)">${CATEGORIAS.geo.trazos}</g><g transform="rotate(12 253 61) translate(234 42) scale(.8)">${CATEGORIAS.art.trazos}</g><g transform="rotate(9 259 179) translate(239 159) scale(.84)">${CATEGORIAS.nat.trazos}</g><g transform="rotate(10 43 213) translate(24 194) scale(.8)">${CATEGORIAS.cin.trazos}</g></g>`;

  const conNombre = (clave) => (valor) => ({ valor, etiqueta: T[`trivial.${clave}.${valor}`] });

  Mesa.registrar('trivial', {
    color: '#5b36bd',
    portada,
    opciones: [
      { id: 'count', tipo: 'eleccion', etiqueta: T['trivial.o.cuantas'], valores: [5, 10, 15, 20].map((valor) => ({ valor, etiqueta: String(valor) })), inicial: 10 },
      { id: 'level', tipo: 'eleccion', etiqueta: T['trivial.o.nivel'], valores: ['kids', 'easy', 'mixed', 'hard'].map(conNombre('nivel')), inicial: 'mixed' },
      { id: 'theme', tipo: 'eleccion', etiqueta: T['trivial.o.temas'], valores: ['all', 'world', 'science', 'culture', 'sport', 'home'].map(conNombre('temas')), inicial: 'all' },
      { id: 'seconds', tipo: 'eleccion', etiqueta: T['trivial.o.tiempo'], valores: [10, 20, 30, 45].map((valor) => ({ valor, etiqueta: Nucleo.texto('trivial.segundos', { n: valor }) })), inicial: 20 },
      { id: 'family', tipo: 'interruptor', etiqueta: T['trivial.o.familia'], ayuda: T['trivial.o.familia.ayuda'], inicial: false },
    ],
    motivos: { played: T['trivial.fin.jugada'], abandon: T['m.motivo.abandono'] },
    errores: { too_late: T['trivial.error.too_late'] },
    reloj: () => true,
    estado(foto, api) {
      const { view } = foto;
      if (!view || view.over) return '';
      if (view.phase === 'question') return view.legal ? api.texto('trivial.e.responde') : api.cuantos('trivial.faltan', view.turn.length);
      return api.texto(view.phase === 'intro' ? 'trivial.e.preparando' : 'trivial.e.resultado');
    },
    montar,
  });

  async function leerVistas(total) {
    try {
      const guardadas = await trebello.prefs.get(VISTAS);
      if (guardadas?.total <= total && typeof guardadas.bits === 'string') return guardadas.bits;
    } catch (error) {
      console.warn(error);
    }
    return '';
  }

  const contarBits = (bits) => [...bits].reduce((suma, cifra) => suma + parseInt(cifra, 16).toString(2).replaceAll('0', '').length, 0);

  function marcarVista(bits, id, total) {
    const cifras = [...(contarBits(bits) > total * LLENO ? '' : bits).padEnd(Math.ceil(total / 4), '0')];
    cifras[id >> 2] = (parseInt(cifras[id >> 2], 16) | (1 << (id & 3))).toString(16);
    return cifras.join('');
  }

  async function leerFamilia() {
    try {
      const { items } = await trebello.records.list('preguntas', { order: '-createdAt', limit: 200 });
      const mezcladas = items.map(({ data }) => ({ data, peso: Math.random() })).sort((a, b) => a.peso - b.peso);
      const lista = [];
      for (const { data } of mezcladas) {
        const una = { text: data.pregunta, right: data.correcta, wrong: [data.falsa1, data.falsa2, data.falsa3], category: data.categoria };
        if (lista.length < ENVIO.preguntas && new TextEncoder().encode(JSON.stringify([...lista, una])).length < ENVIO.bytes) lista.push(una);
      }
      return lista;
    } catch (error) {
      console.warn(error);
      return [];
    }
  }

  function crearMemoria() {
    let vistas = null;
    const leer = (total) => (vistas ??= leerVistas(total));
    return {
      leer,
      recordar(id, total) {
        vistas = leer(total).then((bits) => marcarVista(bits, id, total));
        vistas.then((bits) => trebello.prefs.set(VISTAS, { total, bits })).catch((error) => console.warn(error));
      },
    };
  }

  function crearReloj(api) {
    const trazo = (d) => api.el('i', {}, api.dibujo(`<svg viewBox="0 0 46 46"><path d="${d}"/></svg>`));
    const MEDIO = 'M23 3.5a19.5 19.5 0 0 1 0 39';
    const mitades = [trazo(MEDIO), trazo(MEDIO)];
    const cifra = api.el('span');
    const nodo = api.el('div', { class: 'tv-reloj', 'aria-hidden': 'true' }, trazo(`${MEDIO}a19.5 19.5 0 0 1 0-39`), ...mitades.map((mitad) => api.el('b', {}, mitad)), cifra);
    let avisada = null;
    let giros = [];
    let dura = 0;
    const girar = (queda, total) => {
      if (total !== dura) {
        dura = total;
        giros.forEach((giro) => giro.cancel());
        giros = [[0, 0, -180], [180, 0, 0]].map((grados, i) => mitades[i].animate(grados.map((g) => ({ transform: `rotate(${g}deg)` })), { duration: total, fill: 'both' }));
      }
      if (Math.abs(giros[0].currentTime - (total - queda)) > 50) giros.forEach((giro) => (giro.currentTime = total - queda));
    };
    return {
      nodo,
      olvidar: () => (avisada = null),
      andar(queda, total, conAviso) {
        const segundos = Math.ceil(queda / 1000);
        const prisa = segundos > 0 && segundos <= AVISO_S;
        if (cifra.textContent !== String(segundos || '')) cifra.textContent = segundos || '';
        girar(queda, total);
        nodo.toggleAttribute('data-prisa', prisa);
        if (!prisa || !conAviso || avisada === segundos) return;
        avisada = segundos;
        api.sonar('tic');
      },
    };
  }

  const letra = (valor) => [[34, 1.6], [58, 1.36], [82, 1.2], [Infinity, 0.98]].find(([hasta]) => valor.length <= hasta)[1];

  function crearRespuestas(api, caja, respuestas, alElegir) {
    const { el } = api;
    const botones = respuestas.map((respuesta, i) => el('button', { type: 'button', class: 'tv-opcion', style: { '--o': TONOS[i] }, data: { opcion: i }, onclick: () => void alElegir(i) }, el('b', { 'aria-hidden': 'true' }), el('span', {}, respuesta), el('span', { class: 'tv-quienes' })));
    caja.replaceChildren(...botones);
    caja.toggleAttribute('data-largas', respuestas.some((respuesta) => respuesta.length > LARGA));
    return botones;
  }

  function marcarRespuesta(api, boton, i, estado, activa) {
    boton.dataset.es = estado;
    boton.disabled = estado !== 'libre' || !activa;
    boton.children[0].replaceChildren(estado === 'correcta' ? api.icono('visto', { tam: 22 }) : estado === 'fallada' ? api.icono('cerrar', { tam: 22 }) : LETRAS[i]);
  }

  function escucharTeclas(abierta, alElegir) {
    function alPulsarTecla(evento) {
      if (!abierta() || evento.ctrlKey || evento.metaKey || evento.altKey || document.querySelector('.mz-hoja') || evento.target.closest?.('input,textarea')) return;
      const i = '1234'.includes(evento.key) ? Number(evento.key) - 1 : LETRAS.indexOf(evento.key.toUpperCase());
      if (i < 0) return;
      evento.preventDefault();
      void alElegir(i);
    }
    document.addEventListener('keydown', alPulsarTecla);
    return () => document.removeEventListener('keydown', alPulsarTecla);
  }

  function montar(raiz, api) {
    const { el, fx, texto } = api;
    const tema = el('span', { class: 'tv-tema' });
    const cuenta = el('div', { class: 'tv-cuenta', role: 'img' });
    const reloj = crearReloj(api);
    const memoria = crearMemoria();
    const pregunta = el('h3', { class: 'tv-pregunta' });
    const nota = el('p', { class: 'tv-nota' });
    const tarjeta = el('div', { class: 'tv-tarjeta' }, nota, pregunta);
    const opciones = el('div', { class: 'tv-opciones', role: 'group', 'aria-label': texto('trivial.a.respuestas') });
    const juego = el('div', { class: 'tv-juego', hidden: true }, el('div', { class: 'tv-cinta' }, tema, cuenta, reloj.nodo), tarjeta, opciones);
    const portadilla = el('div', { class: 'tv-portadilla', hidden: true });
    const mando = el('div', { class: 'tv-mando' });
    const solucion = el('div', { class: 'tv-solucion' });
    const filas = el('ol', { class: 'tv-filas', 'aria-label': texto('trivial.a.tabla') });
    const tabla = el('section', { class: 'tv-tabla', hidden: true }, solucion, filas, mando);
    const rueda = el('div', { class: 'tv-rueda', 'aria-hidden': 'true' }, Object.keys(CATEGORIAS).map((id, n) => el('span', { style: { '--c': CATEGORIAS[id].color, '--n': n } }, dibujar(id))));
    const espera = el('div', { class: 'tv-espera', hidden: true }, rueda, el('p', {}, texto('trivial.e.preparando')));
    const caja = el('div', { class: 'tv' }, juego, portadilla, tabla, espera);
    const pasos = { juego, portadilla, tabla, espera };
    raiz.append(caja);

    let vista = null;
    let botones = [];
    let paso = '';
    let elegida = null;
    let enviada = false;
    let conFoco = false;
    let horaTabla = 0;

    const ficha = (i, sitio) => el('i', { class: 'tv-quien', style: { '--a': api.color(i) }, title: api.nombre(i) }, api.cara(i, { tam: 24, sitio }));

    function mostrar(nuevo) {
      if (paso === nuevo) return false;
      conFoco ||= caja.contains(document.activeElement) || document.activeElement?.dataset?.accion === 'seguir';
      paso = nuevo;
      for (const [nombre, nodo] of Object.entries(pasos)) nodo.hidden = nombre !== nuevo;
      return true;
    }

    function enfocar(nodo) {
      if (!conFoco || !nodo) return;
      conFoco = false;
      nodo.focus({ preventScroll: true });
    }

    function mandar(lista) {
      const bajo = window.innerHeight <= 480 && window.innerWidth >= 560;
      api.acciones(bajo ? [] : lista);
      mando.replaceChildren(...(bajo ? lista.map((orden) => el('button', { type: 'button', class: `mz-boton ${orden.primaria ? 'mz-oro' : ''}`, disabled: orden.inactiva, data: { accion: orden.id }, onclick: orden.alPulsar }, orden.etiqueta)) : []));
    }

    async function preparar() {
      if (enviada || !vista.legal) return;
      enviada = true;
      const [seen, family] = await Promise.all([memoria.leer(vista.bank), api.foto.options.family ? leerFamilia() : []]);
      if (vista.phase === 'intro') await api.actuar({ type: 'ready', seen, ...(family.length && { family }) });
    }

    function recordar(id) {
      if (id !== null && vista.me !== null) memoria.recordar(id, vista.bank);
    }

    function pintarCuenta() {
      cuenta.style.setProperty('--fila', vista.rounds > 5 ? Math.ceil(vista.rounds / 2) : vista.rounds);
      cuenta.toggleAttribute('data-larga', vista.rounds > 10);
      cuenta.replaceChildren(...Array.from({ length: vista.rounds }, (_nada, i) => {
        const pasada = vista.history[i];
        const suya = vista.me === null ? 'pasada' : pasada?.right.includes(vista.me) ? 'bien' : 'mal';
        return el('i', { data: { es: pasada ? suya : i === vista.round - 1 ? 'ahora' : 'luego' } });
      }));
      cuenta.setAttribute('aria-label', texto('trivial.numero', { n: vista.round, total: vista.rounds }));
    }

    function pintarPortadilla() {
      const { category } = vista.question;
      portadilla.replaceChildren(...[dibujar(category), el('small', {}, texto('trivial.numero', { n: vista.round, total: vista.rounds })), el('strong', {}, nombreDe(category)), vista.double && el('p', { class: 'tv-nota' }, texto('trivial.doble'))].filter(Boolean));
    }

    function pintarPregunta() {
      const { category, text, options, family } = vista.question;
      tema.replaceChildren(dibujar(category), nombreDe(category));
      pregunta.textContent = text;
      tarjeta.style.setProperty('--tv-letra', `${letra(text)}rem`);
      nota.hidden = !vista.double && !family;
      nota.textContent = texto(vista.double ? 'trivial.doble' : 'trivial.familia');
      botones = crearRespuestas(api, opciones, options, responder);
      pintarOpciones();
    }

    function estadoDe(i) {
      const marcada = vista.mine ?? elegida;
      if (vista.reveal) return i === vista.reveal.correct ? 'correcta' : i === marcada ? 'fallada' : 'fuera';
      if (marcada === null) return 'libre';
      return i === marcada ? 'elegida' : 'fuera';
    }

    function pintarOpciones() {
      const { reveal } = vista;
      botones.forEach((boton, i) => {
        marcarRespuesta(api, boton, i, estadoDe(i), vista.legal);
        boton.children[2].replaceChildren(...(reveal ? reveal.picks.flatMap((pick, asiento) => (pick === i ? [ficha(asiento, 'voto')] : [])) : []));
      });
    }

    async function responder(i) {
      if (paso !== 'juego' || vista.phase !== 'question' || !vista.legal || elegida !== null) return;
      const { round } = vista;
      elegida = i;
      pintarOpciones();
      api.sonar('ficha');
      api.vibrar(12);
      void fx.latir(botones[i]);
      const vale = await api.actuar({ type: 'answer', pick: i, round });
      if (vale || vista.round !== round || vista.phase !== 'question') return;
      elegida = null;
      pintarOpciones();
    }

    function pintarSolucion() {
      const { reveal, question, me } = vista;
      const gano = me === null ? null : reveal.gains[me];
      solucion.replaceChildren(...[dibujar(question.category), el('p', {}, texto('trivial.era'), el('b', {}, question.options[reveal.correct])), gano !== null && el('span', { class: 'tv-gana', data: gano ? {} : { nada: '' } }, `+${gano}`)].filter(Boolean));
    }

    function pintarTabla(antes) {
      const { players, reveal, me } = vista;
      const puntos = players.map(({ score }, i) => score - (antes ? reveal.gains[i] : 0));
      const mayor = Math.max(1, ...players.map(({ score }) => score));
      const orden = players.flatMap(({ active }, i) => (active ? [i] : [])).sort((a, b) => puntos[b] - puntos[a] || a - b);
      const previas = new Map([...filas.children].map((fila) => [Number(fila.dataset.asiento), fila]));
      filas.replaceChildren(...orden.map((i) => {
        const fila = previas.get(i) ?? el('li', { class: 'tv-fila', data: { asiento: i, fx: `tv-${i}`, ...(i === me && { yo: '' }) }, style: { '--a': api.color(i) } }, ficha(i), el('span', {}, api.nombre(i)), el('em'), el('b', {}, String(puntos[i])));
        fila.style.setProperty('--parte', puntos[i] / mayor);
        fila.children[2].textContent = antes || !reveal.gains[i] ? '' : `+${reveal.gains[i]}`;
        return fila;
      }));
      return puntos;
    }

    async function abrirTabla(deprisa) {
      if (!vista.reveal || !mostrar('tabla')) return;
      const { round } = vista;
      pintarSolucion();
      filas.replaceChildren();
      const antes = pintarTabla(!deprisa);
      seguir();
      if (deprisa) return;
      void fx.aparecer(tabla);
      await fx.pausa(420);
      if (paso !== 'tabla' || vista.round !== round) return;
      let despues = antes;
      await fx.flip(filas, () => (despues = pintarTabla(false)), { muelle: 'suave' });
      if (paso !== 'tabla' || vista.round !== round) return;
      for (const fila of filas.children) void fx.contar(fila.children[3], antes[fila.dataset.asiento], despues[fila.dataset.asiento]);
    }

    function seguir() {
      if (vista.over || vista.phase !== 'reveal' || vista.me === null) {
        mandar([]);
        return;
      }
      const ultima = vista.round === vista.rounds;
      mandar([{ id: 'seguir', etiqueta: vista.legal ? texto(ultima ? 'trivial.final' : 'trivial.siguiente') : api.cuantos('trivial.faltan', vista.turn.length), primaria: Boolean(vista.legal), inactiva: !vista.legal, alPulsar: () => void api.actuar({ type: 'next' }) }]);
      if (vista.legal) enfocar(document.querySelector('[data-accion=seguir]'));
    }

    function celebrar() {
      const { reveal, me, players, question } = vista;
      const acierto = me !== null && reveal.picks[me] === reveal.correct;
      const buena = botones[reveal.correct];
      void fx.latir(buena);
      if (acierto) {
        api.sonar('moneda');
        api.vibrar([14, 40, 14]);
        fx.particulas('chispas', buena, { cuantas: 26 });
      } else if (me !== null) {
        api.sonar('error');
        if (reveal.picks[me] !== null) void fx.sacudir(botones[reveal.picks[me]]);
      } else api.sonar('turno');
      const mejor = Math.max(...players.map(({ streak }) => streak));
      const encadena = players[me]?.streak === mejor ? me : players.findIndex(({ streak }) => streak === mejor);
      if (mejor >= RACHA) api.globo(encadena, texto('trivial.racha', { n: mejor }), 2200);
      const mia = me === null ? '' : acierto ? texto('trivial.n.bien', { n: reveal.gains[me] }) : texto('trivial.n.mal');
      api.anunciar(`${mia} ${texto('trivial.n.era', { respuesta: question.options[reveal.correct] })}`.trim(), true);
    }

    function pintarMarcas() {
      vista.players.forEach(({ score, active }, i) => {
        if (active) api.marcas(i, { puntos: score, texto: vista.players.length <= MARCADOS && vista.answered.includes(i) ? texto('trivial.ya') : undefined });
      });
    }

    function abrirPregunta(deprisa) {
      if (!mostrar('juego')) return;
      if (vista.legal) enfocar(botones[0]);
      if (deprisa) return;
      api.sonar('voltear');
      void fx.aparecer(tarjeta);
      botones.forEach((boton, i) => void fx.animar(boton, [{ opacity: 0, translate: '0px 26px' }, { opacity: 1, translate: '0px 0px' }], { muelle: 'vivo', retraso: 90 + i * 70 }));
      if (vista.legal) api.anunciar(`${vista.question.text} ${vista.question.options.map((opcion, i) => `${LETRAS[i]}: ${opcion}`).join('. ')}`, true);
    }

    function andarReloj(ahora) {
      const abierta = vista.phase === 'question';
      const queda = abierta ? Math.max(0, vista.until - Math.max(ahora, vista.from)) : 0;
      reloj.andar(queda, vista.until - vista.from, vista.legal);
    }

    function avanzar() {
      if (!vista?.question || vista.over) return;
      const ahora = api.ahora();
      if (vista.phase === 'question' && ahora >= vista.from) abrirPregunta(false);
      if (horaTabla && ahora >= horaTabla) {
        horaTabla = 0;
        void abrirTabla(false);
      }
      if (paso === 'juego') andarReloj(ahora);
    }

    const compas = setInterval(avanzar, 100);
    const callarTeclas = escucharTeclas(() => paso === 'juego', responder);

    function pintarTurno(deprisa) {
      mandar([]);
      if (api.ahora() >= vista.from) abrirPregunta(deprisa);
      else if (mostrar('portadilla')) {
        api.sonar('turno');
        void fx.aparecer(portadilla);
      }
      avanzar();
    }

    async function pintarSolucionada(nueva, deprisa) {
      if (nueva && vista.reveal.id !== null) recordar(vista.reveal.id);
      if (vista.over || (nueva && deprisa)) {
        horaTabla = 0;
        await abrirTabla(true);
      } else if (nueva) {
        mostrar('juego');
        avanzar();
        horaTabla = api.ahora() + TABLA_MS;
        celebrar();
      }
      seguir();
    }

    return {
      async pintar(foto, _eventos, { salto }) {
        const antes = vista;
        vista = foto.view;
        const otra = antes?.round !== vista.round;
        pintarMarcas();
        if (vista.phase === 'intro') {
          mostrar('espera');
          mandar([]);
          await preparar();
          return;
        }
        if (!vista.question) return;
        caja.style.setProperty('--tv-c', CATEGORIAS[vista.question.category].color);
        if (otra) {
          elegida = null;
          reloj.olvidar();
          horaTabla = 0;
          pintarPortadilla();
          pintarPregunta();
        } else pintarOpciones();
        pintarCuenta();
        if (vista.phase === 'question') pintarTurno(salto);
        else if (vista.reveal) await pintarSolucionada(otra || !antes.reveal, salto);
      },
      redimensionar() {
        if (vista?.phase === 'reveal') seguir();
      },
      destruir() {
        clearInterval(compas);
        callarTeclas();
      },
    };
  }

  return { CATEGORIAS, TONOS, LETRAS, dibujar, nombreDe, letra, leerFamilia, crearMemoria, crearReloj, crearRespuestas, marcarRespuesta, escucharTeclas };
})();
