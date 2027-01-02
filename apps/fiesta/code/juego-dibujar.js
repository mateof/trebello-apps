{
  const ENVIO_MS = 1100;
  const REINTENTO_MS = 2500;
  const INTENTOS = 3;
  const TOPE_LOTE = 6000;
  const MANCHAS = 40;
  const TINTA = 37000;
  const NOMBRES_COLOR = ['papel', 'negro', 'gris', 'rojo', 'naranja', 'amarillo', 'lima', 'verde', 'celeste', 'azul', 'morado', 'rosa', 'marron', 'piel'];
  const PINCEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const DIBUJOS = {
    lapiz: `${PINCEL}<path d="M4 20l1.2-4.6L16.6 4a2.2 2.2 0 0 1 3.2 3.2L8.4 18.7z"/><path d="m14.5 6.2 3.2 3.2"/></svg>`,
    bote: `${PINCEL}<path d="m10.5 3.5 8.5 8.5-7.2 7.2a1.6 1.6 0 0 1-2.3 0l-6-6a1.6 1.6 0 0 1 0-2.3z"/><path d="M3.4 12h15.4"/><path d="M20.5 15.5c1.3 1.8 1.9 2.6 1.9 3.4a1.9 1.9 0 0 1-3.8 0c0-.8.6-1.6 1.9-3.4z" fill="currentColor"/></svg>`,
    goma: `${PINCEL}<path d="m8.5 19.5-5-5a1.7 1.7 0 0 1 0-2.4l8.4-8.4a1.7 1.7 0 0 1 2.4 0l5.3 5.3a1.7 1.7 0 0 1 0 2.4l-8.1 8.1z"/><path d="m8 7.8 7.6 7.6"/><path d="M8.5 19.5H21"/></svg>`,
    deshacer: `${PINCEL}<path d="M8 5 3.5 9.5 8 14"/><path d="M4 9.5h10a5.5 5.5 0 0 1 0 11h-3"/></svg>`,
    papelera: `${PINCEL}<path d="M4.5 7h15"/><path d="M9.5 7V4.5h5V7"/><path d="m6.5 7 1 12.5h9l1-12.5"/><path d="M10.5 11v5M13.5 11v5"/></svg>`,
  };

  const ESTILO = `
.db{display:grid;grid-template:auto auto minmax(0,1fr)/minmax(0,1fr);justify-items:center;gap:5px;padding:6px 6px 14px;--resto:152px;background:radial-gradient(90% 60% at 50% 0%,rgb(255 255 255/.28),transparent),repeating-linear-gradient(135deg,rgb(255 255 255/.05) 0 10px,transparent 10px 24px),linear-gradient(180deg,#2f86d8,#1d559f)}
.db-alto{width:min(100%,calc(100cqh - var(--resto)));display:flex;flex-direction:column;gap:4px}
.db-lema{display:flex;align-items:center;justify-content:center;gap:8px;min-height:28px;font:800 1.08rem/1.1 var(--display);text-align:center;text-shadow:0 1px 2px rgb(0 0 0/.4);overflow-wrap:anywhere}
.db-huecos{max-width:100%;display:flex;flex-wrap:wrap;justify-content:center;gap:2px 9px;font:800 clamp(.95rem,5cqw,1.3rem)/1.1 var(--t-font)}
.db-huecos span{display:flex;gap:3px;min-width:0;max-width:100%}
.db-huecos i{font-style:normal;flex:0 1 .68em;width:.68em;min-width:4px;text-align:center;border-bottom:3px solid #fff8e8;height:1.22em;text-transform:lowercase}
.db-huecos i.db-pista{color:#ffe07a;border-color:#ffe07a}
.db-largo{font:700 .74rem/1 var(--t-font);padding:4px 7px;border-radius:99px;background:rgb(0 0 0/.26);white-space:nowrap}
.db-papel{position:relative;width:min(100%,calc(100cqh - var(--resto)));aspect-ratio:1;border-radius:14px;background:#fffdf7;box-shadow:0 0 0 3px rgb(255 255 255/.5),0 9px 18px -5px rgb(0 0 0/.55);overflow:hidden}
.db-papel canvas{position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:inherit}
.db-papel canvas+canvas{pointer-events:none}
.db-mio .db-papel{touch-action:none;cursor:crosshair}
.db-papel:focus-visible{outline:4px solid #ffc93c;outline-offset:2px}
.db-mira{position:absolute;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;border:3px solid #23212c;box-shadow:0 0 0 2px #fff;pointer-events:none;z-index:3}
.db-mira[data-baja]{background:rgb(226 59 59/.75)}
.db-capa{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:14px;text-align:center;color:#241a2e;border-radius:inherit}
.db-capa[data-fondo]{background:radial-gradient(closest-side,rgb(255 253 247/.98),rgb(255 253 247/.9))}
.db-capa p{margin:0;font:750 1.02rem/1.25 var(--t-font);text-wrap:balance}
.db-capa svg.db-lapicero{width:32%;max-width:120px;overflow:visible}
.db .db-palabra{width:min(100%,250px);min-height:54px;border-radius:16px;border:0;font:800 1.16rem/1.15 var(--display);color:#fff;background:var(--b);box-shadow:0 4px 0 color-mix(in oklab,var(--b) 62%,#000),0 10px 16px -6px rgb(0 0 0/.5);padding:.4rem .8rem}
.db .db-palabra:active{transform:translateY(3px)}
.db-fin{justify-content:flex-end;padding:7px}
.db-fin{& .gr-puntos{gap:4px}& .gr-puntos li{padding:2px 8px 2px 3px;font-size:.78rem}& .gr-cara{width:20px;height:20px;font-size:.54rem}}
.db-fin>div{display:flex;flex-flow:row wrap;justify-content:center;gap:5px 9px;align-items:baseline;width:100%;padding:7px;border-radius:14px;background:rgb(22 38 74/.9);color:#fff8e8;box-shadow:0 8px 20px rgb(0 0 0/.35)}
.db-fin strong{font:800 1.3rem/1.05 var(--display);color:#ffe07a;overflow-wrap:anywhere}
.db-fin small{font:650 .8rem/1.1 var(--t-font)}
.db-pie{width:min(100%,520px);align-self:start;display:flex;flex-direction:column;gap:5px;min-height:0}
.db-utiles{position:relative;display:flex;justify-content:center;gap:3px;flex-wrap:wrap}
.db .db-util{width:44px;height:44px;min-height:44px;padding:0;border:0;border-radius:13px;display:grid;place-items:center;background:rgb(255 250 240/.94);color:#241a2e;box-shadow:0 2px 0 rgb(0 0 0/.3)}
.db .db-util svg{width:24px;height:24px}
.db .db-util[aria-pressed=true]{background:#ffd668;box-shadow:0 0 0 2.5px #fff,0 2px 0 2px rgb(0 0 0/.3)}
.db .db-util:disabled{opacity:.45}
.db-punto{width:var(--w);height:var(--w);border-radius:50%;background:var(--k);box-shadow:0 0 0 1.5px rgb(35 33 44/.45)}
.db-caja{position:absolute;z-index:8;bottom:calc(100% + 7px);left:50%;translate:-50% 0;display:grid;grid-template-columns:repeat(var(--n),44px);gap:4px;padding:7px;border-radius:18px;background:#fffaf0;box-shadow:0 0 0 1px rgb(0 0 0/.12),0 14px 28px -6px rgb(0 0 0/.6)}
.db-caja[hidden]{display:none}
.db .db-caja button{width:44px;height:44px;min-height:44px;padding:0;border:0;border-radius:12px;display:grid;place-items:center;background:none;color:#23212c}
.db .db-caja button[aria-checked=true]{background:#dbe7ff;box-shadow:inset 0 0 0 2.5px #2a63d6}
.db-dichos{list-style:none;margin:0;padding:0;display:flex;gap:4px;height:26px;overflow:hidden;justify-content:flex-end;flex-direction:row-reverse}
.db-dichos li{flex:none;max-width:100%;display:flex;align-items:center;gap:5px;padding:2px 9px 2px 3px;border-radius:99px;background:rgb(255 250 240/.93);color:#241a2e;font:650 .8rem/1.1 var(--t-font)}
.db-dichos li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:34cqw}
.db-dichos .gr-cara{width:20px;height:20px;font-size:.54rem}
.db-dichos li[data-tipo=near]{background:#ffe08a}
.db-dichos li[data-tipo=solved]{background:#bdf0c8}
.db-hecho{margin:0;width:100%;padding:.7rem;border-radius:14px;text-align:center;background:rgb(22 120 66/.9);font:750 .95rem/1.2 var(--t-font)}
@container (max-aspect-ratio:64/100){
.db-mio .db-caja[data-caja=color]{display:grid;position:static;translate:none;margin:0 auto;box-shadow:0 3px 0 rgb(0 0 0/.25)}
.db-mio .db-util[data-util=color]{display:none}
.db-mio .db-utiles{order:-1}
.db-pie{gap:8px}
.db-dichos{height:58px;flex-wrap:wrap-reverse;flex-direction:row;justify-content:flex-start;align-content:flex-start}
}
@container (min-aspect-ratio:1/1){
.db{grid-template:auto minmax(0,1fr) auto/auto minmax(0,320px);justify-content:center;gap:5px 9px;align-items:start;padding:7px}
.db-papel{grid-row:1/3;grid-column:1;width:min(100cqh - 66px,100cqw - 134px)}
.db-mio .db-papel{width:min(100cqh - 14px,100cqw - 114px)}
.db-alto,.db-pie{grid-column:2;width:100%}
.db-pie{display:contents}
.db-mio .db-papel{grid-row:1/4}
.db-mio .db-pie{display:flex;height:100%;grid-row:2/4}
.db .gr-linea,.db-hecho{grid-area:3/1/4/-1}
.db-lema{flex-wrap:wrap;font-size:.98rem;min-height:0}
.db-mio .db-utiles{display:grid;grid-template-columns:44px 44px;gap:4px}
.db-mio .db-caja{bottom:auto;top:0;left:auto;right:calc(100% + 12px);translate:none}
.db-dichos{height:100%;flex:1;min-height:0;grid-area:2/2;align-self:stretch;flex-direction:column-reverse;justify-content:flex-start;align-items:flex-start;flex-wrap:nowrap}
.db-dichos li span{max-width:96px}
.db-hecho{font-size:.86rem}
}
@media (prefers-reduced-motion:no-preference){
.db-lapicero g{animation:db-garabato 1.5s ease-in-out infinite;transform-origin:50% 100%}
@keyframes db-garabato{25%{transform:translate(9px,-3px) rotate(6deg)}50%{transform:translate(-3px,3px) rotate(-3deg)}75%{transform:translate(-11px,-2px) rotate(-8deg)}}
}
`;

  const LAPICERO = '<svg class="db-lapicero" viewBox="0 0 120 120" aria-hidden="true"><path d="M14 104q14-16 26-4t24-3 24 1 18-6" fill="none" stroke="#2a63d6" stroke-width="6" stroke-linecap="round"/><g stroke="#23212c" stroke-width="4" stroke-linejoin="round"><path d="M52 92 58 70 98 14 114 26 74 82Z" fill="#ffd02e"/><path d="M52 92 58 70 74 82Z" fill="#f6d9b0"/><path d="M52 92 54.500 83 61 87.500Z" fill="#23212c"/><path d="M90 25 106 37 114 26 98 14Z" fill="#f277b2"/></g></svg>';

  function portada() {
    const T0 = '#1d1a2b';
    const linea = `stroke="${T0}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
    return `<circle cx="70" cy="86" r="120" fill="rgb(255 255 255/.12)"/><circle cx="256" cy="330" r="110" fill="rgb(0 0 0/.12)"/><g transform="rotate(-5 150 190)"><rect x="44" y="74" width="206" height="196" rx="14" fill="rgb(0 0 0/.3)" transform="translate(7 12)"/><rect x="44" y="74" width="206" height="196" rx="14" fill="#fffdf7" ${linea}/><path d="M66 238q42-26 84-4t82-10" fill="none" stroke="#7cc936" stroke-width="13" stroke-linecap="round"/><path d="M104 224V168L146 134 188 168V222" fill="#ffd9a8" stroke="#e23b3b" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><path d="M94 176 146 132 198 176" fill="none" stroke="#e23b3b" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M136 222V190h22v32" fill="none" stroke="#8a5430" stroke-width="7" stroke-linejoin="round"/><circle cx="212" cy="112" r="17" fill="#ffd02e"/><path d="M212 82v-6M242 112h6M233 91l5-5M191 91l-5-5M182 112h-6" stroke="#f58a1f" stroke-width="6" stroke-linecap="round"/><path d="M74 108q9-13 20-4 13-9 20 3 14 1 8 13H74q-10-4 0-12Z" fill="#cfe9fb" stroke="#4cc3f0" stroke-width="5"/></g><g transform="translate(178 226) rotate(24)" ${linea}><path d="M0 92 11 62V-34H45V62Z" fill="#ffd02e"/><path d="M22-34V62" stroke="#e0a51a" stroke-width="6"/><path d="M0 92 11 62H45Z" fill="#f6d9b0" transform="translate(0 0)"/><path d="M0 92 5.500 77 17 82Z" fill="${T0}"/><path d="M11-34H45V-52H11Z" fill="#c9d3de"/><path d="M11-52H45V-66Q45-78 28-78 11-78 11-66Z" fill="#f277b2"/></g><g transform="translate(66 318)"><path d="M-28 22-40 44-10 34Z" fill="#fff" ${linea}/><rect x="-44" y="-26" width="112" height="60" rx="24" fill="#fff" ${linea}/><path d="M-22 34-32 42-14 34Z" fill="#fff"/><path d="M-8-2q2-14 14-12 13 3 9 14-2 5-9 8v5M6 21v.5" fill="none" stroke="#2a63d6" stroke-width="8" stroke-linecap="round"/><path d="M36-10V8M36 20v.5" stroke="#e23b3b" stroke-width="8" stroke-linecap="round"/></g>`;
  }

  Mesa.registrar('dibujar', {
    color: '#2f7fd1',
    portada,
    opciones: [
      { id: 'rounds', tipo: 'eleccion', etiqueta: T['dibujar.o.vueltas'], ayuda: T['dibujar.o.vueltas.d'], valores: [1, 2, 3].map((valor) => ({ valor, etiqueta: String(valor) })), inicial: 2 },
      { id: 'seconds', tipo: 'eleccion', etiqueta: T['dibujar.o.tiempo'], valores: [60, 80, 120].map((valor) => ({ valor, etiqueta: Nucleo.texto('m.tiempo.s', { n: valor }) })), inicial: 80 },
      { id: 'level', tipo: 'eleccion', etiqueta: T['dibujar.o.nivel'], valores: ['easy', 'mixed', 'hard'].map((valor) => ({ valor, etiqueta: T[`dibujar.o.nivel.${valor}`] })), inicial: 'mixed' },
      { id: 'hints', tipo: 'interruptor', etiqueta: T['dibujar.o.pistas'], ayuda: T['dibujar.o.pistas.d'], inicial: true },
    ],
    motivos: { points: T['dibujar.fin'], abandon: T['m.motivo.abandono'] },
    errores: { paper_full: T['dibujar.error.lleno'], out_of_order: T['dibujar.error.orden'], wrong_phase: T['dibujar.error.fase'], too_long: T['fiesta.error.largo'], empty: T['fiesta.error.vacio'] },
    estado(foto, api) {
      const { view } = foto;
      if (!view || view.over) return '';
      const nombre = api.nombre(view.artist);
      const mio = view.artist === api.yo;
      if (view.phase === 'choose') return mio ? api.texto('dibujar.e.elige') : api.texto('dibujar.e.eligen', { nombre });
      if (view.phase === 'reveal') return api.texto('dibujar.e.era', { palabra: view.word });
      if (mio) return api.texto('dibujar.e.dibuja');
      return view.word ? api.texto('dibujar.e.acertada') : api.texto('dibujar.e.que', { nombre });
    },
    montar(raiz, api) {
      const { el, fx, texto, dibujo } = api;
      Corro.preparar('db-estilo', ESTILO);
      const fondo = el('canvas', {});
      const encima = el('canvas', { 'aria-hidden': 'true' });
      const lienzo = Trazos.lienzo(fondo);
      const vivo = Trazos.lienzo(encima);
      vivo.limpiar(true);
      const mira = el('span', { class: 'db-mira', hidden: true, 'aria-hidden': 'true' });
      const capa = el('div', { class: 'db-capa', hidden: true });
      const papel = el('div', { class: 'db-papel' }, fondo, encima, mira, capa);
      const lema = el('div', { class: 'db-lema' });
      const reloj = Corro.tiempo(api);
      const pie = el('div', { class: 'db-pie' });
      const nodo = el('div', { class: 'gr db' }, el('div', { class: 'db-alto' }, lema, reloj.nodo), papel, pie);
      raiz.append(nodo);
      const soltarTeclado = Corro.conTeclado(nodo);

      const util = { modo: 'lapiz', color: 1, grosor: 1 };
      let vista = null;
      let partes = null;
      let avisoPista = 0;
      let firmaCapa = '';
      let firmaPie = '';
      let firmaLema = '';

      const dibujoVivo = (() => {
        let cola = [];
        let visto = [];
        let msVistos = 0;
        let cuadro = 0;
        let antes = 0;

        const parar = () => {
          cancelAnimationFrame(cuadro);
          cuadro = 0;
        };

        function reponer(trazos, ms) {
          parar();
          cola = [];
          visto = trazos;
          msVistos = ms;
          lienzo.todo(trazos);
        }

        const sigue = (trazos) => {
          const n = visto.length;
          if (trazos.length < n) return false;
          return visto.every((trazo, i) => (i < n - 1 ? trazo === trazos[i] : trazos[i].startsWith(trazo)));
        };

        function trozos(trazos) {
          const nuevos = [];
          const n = visto.length;
          trazos.slice(Math.max(0, n - 1)).forEach((trazo, i) => {
            const yaEstaba = i === 0 && n > 0;
            if (yaEstaba && trazo === visto[n - 1]) return;
            if (trazo[0] === 'x') return;
            const leido = Trazos.leer(trazo);
            if (leido.relleno) nuevos.push({ relleno: leido });
            else {
              const hechos = yaEstaba ? Trazos.leer(visto[n - 1]).puntos.length : 0;
              if (!yaEstaba) nuevos.push({ empieza: leido });
              for (const punto of leido.puntos.slice(hechos)) nuevos.push({ punto });
            }
          });
          return nuevos;
        }

        const largoDe = (lista) => {
          let ultimo = null;
          return lista.map((paso) => {
            const largo = paso.punto && ultimo ? Math.hypot(paso.punto.x - ultimo.x, paso.punto.y - ultimo.y) : 1;
            ultimo = paso.punto ?? null;
            return largo;
          });
        };

        const dar = (paso) => {
          if (paso.empieza) lienzo.empezar(paso.empieza);
          else if (paso.punto) lienzo.seguir(paso.punto);
          else if (paso.relleno.puntos[0]) lienzo.rellenar(paso.relleno.puntos[0], paso.relleno.color);
        };

        function andar(ahora) {
          if (lienzo.ocupado()) {
            antes = ahora;
            cuadro = requestAnimationFrame(andar);
            return;
          }
          const tope = performance.now() + 12;
          const atraso = cola.reduce((suma, paso) => suma + paso.ms, 0);
          let queda = Math.min(80, ahora - antes) * Math.max(1, atraso / 1300);
          antes = ahora;
          while (cola.length && queda > 0 && performance.now() < tope) {
            const [paso] = cola;
            if (paso.ms > queda) {
              paso.ms -= queda;
              break;
            }
            queda -= paso.ms;
            dar(cola.shift());
          }
          cuadro = cola.length ? requestAnimationFrame(andar) : 0;
        }

        return {
          reponer,
          parar,
          seguir(trazos, ms) {
            if (!sigue(trazos) || (trazos.at(-1) === 'x' && visto.at(-1) !== 'x')) {
              if (trazos.length !== visto.length || trazos.some((trazo, i) => trazo !== visto[i])) reponer(trazos, ms);
              return;
            }
            const lista = trozos(trazos);
            const dura = fx.reducido() || document.hidden ? 0 : Math.min(4000, Math.max(120, ms - msVistos));
            visto = trazos;
            msVistos = ms;
            if (!lista.length) return;
            const largos = largoDe(lista);
            const total = largos.reduce((a, b) => a + b, 0);
            cola.push(...lista.map((paso, i) => ({ ...paso, ms: (largos[i] / total) * dura })));
            if (cuadro) return;
            antes = performance.now();
            cuadro = requestAnimationFrame(andar);
          },
        };
      })();

      const taller = (() => {
        let turno = null;
        let lotes = 0;
        let ops = [];
        let locales = [];
        let trazo = null;
        let lote = null;
        let empezado = 0;
        let ultimo = -Infinity;
        let reloj = 0;
        let enviando = false;
        let fallos = 0;
        let suelto = 0;

        const libre = () => !enviando && !ops.length && !trazo && !lote;
        const mide = (lista) => lista.reduce((suma, op) => suma + op.length, 0);

        function sincronizar() {
          clearTimeout(reloj);
          Object.assign(vista, api.foto.view);
          turno = `${vista.artist}/${api.foto.view.history.length}`;
          lotes = vista.batches;
          locales = [...vista.strokes];
          ops = [];
          lote = null;
          trazo = null;
          reloj = 0;
          fallos = 0;
          vivo.limpiar(true);
          lienzo.todo(locales);
          repasarBotones();
        }

        function apuntar(op) {
          const anterior = ops.at(-1);
          if (op[0] === 'c' && anterior && 'sc'.includes(anterior[0])) ops[ops.length - 1] = anterior + op.slice(1);
          else ops.push(op);
          programar();
        }

        function programar() {
          if (reloj || enviando) return;
          reloj = setTimeout(enviar, Math.max(0, ultimo + ENVIO_MS - performance.now(), empezado + ENVIO_MS * 0.6 - performance.now()));
        }

        function cerrarTramo() {
          if (!trazo?.nuevos.length) return;
          const puntos = trazo.escrito ? Trazos.simplificar([trazo.ultimo, ...trazo.nuevos]).slice(1) : Trazos.simplificar(trazo.nuevos);
          if (!puntos.length) return;
          if (trazo.escrito) {
            const marcas = Trazos.codificar(puntos, trazo.ultimo);
            locales[locales.length - 1] += marcas;
            apuntar(`c${marcas}`);
          } else {
            const op = Trazos.nuevo(trazo.color, trazo.grosor, puntos);
            sumar(op);
            apuntar(op);
          }
          trazo.ultimo = puntos.at(-1);
          trazo.nuevos = [];
          trazo.escrito = true;
        }

        function sumar(op) {
          locales.splice(0, locales.lastIndexOf('x') + 1);
          locales.push(op);
        }

        async function enviar() {
          reloj = 0;
          if (enviando || turno === null) return;
          cerrarTramo();
          clearTimeout(reloj);
          reloj = 0;
          if (!lote) {
            if (!ops.length) return;
            const van = [];
            while (ops.length && van.length < 60 && (!van.length || mide(van) + ops[0].length < TOPE_LOTE)) van.push(ops.shift());
            const ahora = performance.now();
            lote = { type: 'draw', n: lotes + 1, ms: Math.round(Math.min(4000, Math.max(100, ahora - Math.max(empezado, suelto)))), ops: van };
            suelto = ahora;
          }
          const mio = turno;
          enviando = true;
          ultimo = performance.now();
          const vale = await api.actuar(lote);
          enviando = false;
          if (mio !== turno) return;
          if (vale) {
            lotes += 1;
            lote = null;
            fallos = 0;
            if (ops.length) programar();
            else if (trazo?.nuevos.length) reloj = setTimeout(enviar, ENVIO_MS);
            return;
          }
          fallos += 1;
          if (fallos >= INTENTOS) sincronizar();
          else reloj = setTimeout(enviar, REINTENTO_MS);
        }

        const enPapel = ({ clientX, clientY }) => {
          const caja = papel.getBoundingClientRect();
          const paso = (valor) => Math.max(0, Math.min(Trazos.LADO - 1, Math.round(valor * Trazos.LADO)));
          return { x: paso((clientX - caja.left) / caja.width), y: paso((clientY - caja.top) / caja.height) };
        };

        const lleno = () => locales.at(-1) !== 'x' && (util.modo === 'bote' ? locales.filter((hecho) => hecho[0] === 'f').length >= MANCHAS : mide(locales) > TINTA);

        function bajar(punto) {
          cerrarCajas();
          if (!ops.length) empezado = performance.now();
          if (lleno()) {
            api.sonar('error');
            api.anunciar(texto('dibujar.error.lleno'), true);
            trebello.ui.toast(texto('dibujar.error.lleno'), 'danger');
            return;
          }
          if (util.modo === 'bote') {
            const op = Trazos.mancha(util.color, punto);
            sumar(op);
            lienzo.poner(op);
            apuntar(op);
            api.sonar('agua');
            repasarBotones();
            return;
          }
          trazo = { color: util.modo === 'goma' ? 0 : util.color, grosor: util.modo === 'goma' ? Math.max(2, util.grosor) : util.grosor, nuevos: [punto], ultimo: punto, escrito: false };
          vivo.empezar(trazo);
          vivo.seguir(punto);
          programar();
        }

        function mover(puntos) {
          if (!trazo) return;
          for (const punto of puntos) {
            const antes = trazo.nuevos.at(-1) ?? trazo.ultimo;
            if (Math.hypot(punto.x - antes.x, punto.y - antes.y) < 3) continue;
            trazo.nuevos.push(punto);
            vivo.seguir(punto);
          }
          programar();
        }

        function subir() {
          if (!trazo) return;
          cerrarTramo();
          trazo = null;
          vivo.limpiar(true);
          lienzo.poner(locales.at(-1));
          repasarBotones();
        }

        function deshacer() {
          subir();
          if (!locales.length) return;
          if (!ops.length) empezado = performance.now();
          locales.pop();
          lienzo.todo(locales);
          apuntar('u');
          api.sonar('voltear');
          repasarBotones();
        }

        function borrar() {
          subir();
          if (!locales.length || locales.at(-1) === 'x') return;
          if (!ops.length) empezado = performance.now();
          locales.push('x');
          lienzo.limpiar();
          apuntar('x');
          api.sonar('barajar');
          repasarBotones();
        }

        return {
          sincronizar, enPapel, bajar, mover, subir, deshacer, borrar, libre,
          activo: () => turno !== null,
          hay: () => locales.length > 0,
          alDia: () => vista.batches <= lotes && turno === `${vista.artist}/${vista.history.length}`,
          soltar() {
            clearTimeout(reloj);
            reloj = 0;
            turno = null;
            trazo = null;
            lote = null;
            ops = [];
            vivo.limpiar(true);
          },
        };
      })();

      const dibujoYo = () => vista?.phase === 'draw' && vista.artist === api.yo && !vista.over;

      let dedo = null;
      papel.addEventListener('pointerdown', (evento) => {
        if (!dibujoYo() || dedo !== null || evento.button || evento.target.closest('.db-capa')) return;
        evento.preventDefault();
        dedo = evento.pointerId;
        papel.setPointerCapture(dedo);
        mira.hidden = true;
        taller.bajar(taller.enPapel(evento));
      });
      papel.addEventListener('pointermove', (evento) => {
        if (evento.pointerId !== dedo) return;
        const juntos = evento.getCoalescedEvents?.() ?? [];
        taller.mover((juntos.length ? juntos : [evento]).map(taller.enPapel));
      });
      const alSoltar = (evento) => {
        if (evento.pointerId !== dedo) return;
        dedo = null;
        taller.subir();
      };
      papel.addEventListener('pointerup', alSoltar);
      papel.addEventListener('pointercancel', alSoltar);

      const cursor = { x: 512, y: 512, baja: false };
      papel.addEventListener('keydown', (evento) => {
        const rumbo = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[evento.key];
        if (!dibujoYo() || evento.target !== papel || (!rumbo && evento.key !== ' ' && evento.key !== 'Enter')) return;
        evento.preventDefault();
        mira.hidden = false;
        if (rumbo) {
          const paso = evento.shiftKey ? 8 : 28;
          cursor.x = Math.max(0, Math.min(1023, cursor.x + rumbo[0] * paso));
          cursor.y = Math.max(0, Math.min(1023, cursor.y + rumbo[1] * paso));
          if (cursor.baja) taller.mover([{ x: cursor.x, y: cursor.y }]);
        } else if (cursor.baja) {
          cursor.baja = false;
          taller.subir();
        } else {
          taller.bajar({ x: cursor.x, y: cursor.y });
          cursor.baja = util.modo !== 'bote';
          api.anunciar(texto(cursor.baja ? 'dibujar.lapiz.baja' : 'dibujar.lapiz.sube'));
        }
        mira.toggleAttribute('data-baja', cursor.baja);
        Object.assign(mira.style, { left: `${cursor.x / 10.24}%`, top: `${cursor.y / 10.24}%` });
      });

      function cerrarCajas(menos) {
        for (const boton of pie.querySelectorAll('[data-util][aria-expanded]')) if (boton.dataset.util !== menos) boton.setAttribute('aria-expanded', 'false');
        for (const caja of pie.querySelectorAll('.db-caja')) if (caja.dataset.caja !== menos) caja.hidden = true;
      }

      function repasarBotones() {
        if (!partes?.utiles) return;
        for (const modo of ['lapiz', 'bote', 'goma']) partes.utiles[modo].setAttribute('aria-pressed', String(util.modo === modo));
        partes.utiles.deshacer.disabled = !taller.hay();
        partes.utiles.borrar.disabled = !taller.hay();
        partes.puntoColor.style.setProperty('--k', Trazos.COLORES[util.color]);
        partes.puntoGrosor.style.setProperty('--w', `${[6, 11, 19, 29][util.grosor]}px`);
        partes.colores.forEach((boton, i) => boton.setAttribute('aria-checked', String(i + 1 === util.color)));
        partes.grosores.forEach((boton, i) => boton.setAttribute('aria-checked', String(i === util.grosor)));
      }

      function montarUtiles() {
        const boton = (id, contenido, alPulsar, mas = {}) => el('button', { type: 'button', class: 'db-util', data: { util: id }, 'aria-label': texto(`dibujar.u.${id}`), title: texto(`dibujar.u.${id}`), onclick: alPulsar, ...mas }, contenido);
        const modo = (id) => boton(id, dibujo(DIBUJOS[id]), () => {
          util.modo = id;
          cerrarCajas();
          repasarBotones();
        });
        const punto = (ancho, color) => el('i', { class: 'db-punto', style: { '--w': `${ancho}px`, '--k': color } });
        const elegir = (campo, valor) => {
          util[campo] = valor;
          if (campo === 'color' && util.modo === 'goma') util.modo = 'lapiz';
          cerrarCajas();
          repasarBotones();
        };
        const colores = NOMBRES_COLOR.slice(1).map((nombre, i) => el('button', { type: 'button', role: 'radio', 'aria-label': texto(`dibujar.c.${nombre}`), onclick: () => elegir('color', i + 1) }, punto(30, Trazos.COLORES[i + 1])));
        const grosores = [6, 11, 19, 29].map((ancho, i) => el('button', { type: 'button', role: 'radio', 'aria-label': texto('dibujar.g', { n: i + 1 }), onclick: () => elegir('grosor', i) }, punto(ancho, '#23212c')));
        const caja = (id, n, botones) => el('div', { class: 'db-caja', role: 'radiogroup', 'aria-label': texto(`dibujar.u.${id}`), hidden: true, data: { caja: id }, style: { '--n': n } }, botones);
        const cajas = { color: caja('color', 7, colores), grosor: caja('grosor', 4, grosores) };
        const abrir = (id) => (evento) => {
          const abierta = cajas[id].hidden;
          cerrarCajas(id);
          cajas[id].hidden = !abierta;
          evento.currentTarget.setAttribute('aria-expanded', String(abierta));
        };
        const puntoColor = punto(27, '#000');
        const puntoGrosor = punto(11, '#23212c');
        const utiles = {
          lapiz: modo('lapiz'), bote: modo('bote'), goma: modo('goma'),
          grosor: boton('grosor', puntoGrosor, abrir('grosor'), { 'aria-expanded': 'false' }),
          color: boton('color', puntoColor, abrir('color'), { 'aria-expanded': 'false' }),
          deshacer: boton('deshacer', dibujo(DIBUJOS.deshacer), () => taller.deshacer()),
          borrar: boton('borrar', dibujo(DIBUJOS.papelera), () => taller.borrar()),
        };
        partes = { utiles, colores, grosores, puntoColor, puntoGrosor, dichos: el('ul', { class: 'db-dichos', 'aria-label': texto('dibujar.dichos') }) };
        pie.replaceChildren(el('div', { class: 'db-utiles', role: 'toolbar', 'aria-label': texto('dibujar.utiles') }, Object.values(utiles), cajas.grosor, cajas.color), partes.dichos);
        repasarBotones();
      }

      function montarEscribir() {
        const linea = Corro.linea({ etiqueta: texto('dibujar.escribe'), max: 40, alEnviar: (escrito) => api.actuar({ type: 'guess', text: escrito }) });
        partes = { linea, dichos: el('ul', { class: 'db-dichos', 'aria-label': texto('dibujar.dichos') }) };
        pie.replaceChildren(partes.dichos, linea.nodo);
      }

      function montarMirar(mensaje) {
        partes = { dichos: el('ul', { class: 'db-dichos', 'aria-label': texto('dibujar.dichos') }) };
        pie.replaceChildren(...[partes.dichos, mensaje ? el('p', { class: 'db-hecho' }, mensaje) : null].filter(Boolean));
      }

      function pintarPie() {
        const acertada = api.yo !== null && vista.solved.includes(api.yo);
        const clase = vista.phase !== 'draw' || vista.over ? 'mirar' : dibujoYo() ? 'dibujar' : acertada ? 'acertada' : api.meToca ? 'escribir' : 'mirar';
        const firma = `${clase}/${vista.history.length}`;
        nodo.classList.toggle('db-mio', clase === 'dibujar');
        if (firma !== firmaPie) {
          firmaPie = firma;
          const escribia = pie.contains(document.activeElement);
          if (clase === 'dibujar') montarUtiles();
          else if (clase === 'escribir') montarEscribir();
          else montarMirar(clase === 'acertada' ? texto('dibujar.acertada') : '');
          if (escribia && clase === 'escribir') partes.linea.campo.focus({ preventScroll: true });
        }
        const dichos = vista.feed.slice(-9);
        partes.dichos.replaceChildren(...dichos.reverse().map(({ seat, kind, text }, k) => el('li', { data: { tipo: kind } }, Corro.cara(api, seat, { tam: 20, sitio: `dicho${(vista.feed.length - k) % 9}` }), el('span', {}, kind === 'solved' ? `${api.nombre(seat)} ✓` : kind === 'near' ? texto('dibujar.d.casi', { texto: text }) : text))));
      }

      function pintarLema() {
        const total = api.asientos * vista.rounds;
        const firma = JSON.stringify([vista.phase, vista.word, vista.mask, vista.artist]);
        if (firma === firmaLema) return;
        firmaLema = firma;
        if (vista.phase === 'choose' || !vista.mask) {
          lema.replaceChildren(texto('dibujar.dibujo', { n: vista.history.length + 1, total: Math.max(total, vista.history.length + 1) }));
          return;
        }
        if (vista.word) {
          lema.replaceChildren(el('span', {}, vista.word));
          return;
        }
        const letras = [...vista.mask];
        const palabras = vista.mask.split(' ').map((palabra) => el('span', {}, [...palabra].map((letra) => el('i', { class: letra === '_' ? '' : 'db-pista' }, letra === '_' ? '' : letra))));
        const cuantas = vista.mask.split(' ').map((palabra) => palabra.length);
        lema.replaceChildren(
          el('span', { class: 'db-huecos', role: 'img', 'aria-label': texto('dibujar.huecos', { n: cuantas.join(' + '), letras: letras.map((letra) => (letra === '_' ? texto('dibujar.hueco') : letra)).join(' ') }) }, palabras),
          el('span', { class: 'db-largo', 'aria-hidden': 'true' }, cuantas.join(' + ')),
        );
      }

      function pintarCapa() {
        const mio = vista.artist === api.yo;
        const firma = vista.over ? '' : vista.phase === 'choose' ? `elige/${vista.artist}/${vista.history.length}` : vista.phase === 'reveal' ? `fin/${vista.history.length}` : '';
        if (firma === firmaCapa) return;
        firmaCapa = firma;
        capa.hidden = !firma;
        capa.className = `db-capa ${vista.phase === 'reveal' ? 'db-fin' : ''}`;
        capa.toggleAttribute('data-fondo', vista.phase === 'choose');
        if (vista.phase === 'choose' && firma) {
          if (mio) {
            capa.replaceChildren(el('p', {}, texto('dibujar.elige')), ...vista.choices.map((palabra, index) => el('button', { type: 'button', class: 'db-palabra', style: { '--b': ['#1f7a48', '#2a63d6', '#8647c9'][index] }, onclick: () => void api.actuar({ type: 'choose', index }) }, palabra)));
            [...capa.querySelectorAll('button')].forEach((boton, i) => void fx.animar(boton, [{ opacity: 0, translate: '0px 30px', rotate: `${i % 2 ? 5 : -5}deg` }, { opacity: 1, translate: '0px 0px', rotate: '0deg' }], { muelle: 'rebote', retraso: 90 * i }));
          } else capa.replaceChildren(dibujo(LAPICERO), el('p', {}, texto('dibujar.eligen', { nombre: api.nombre(vista.artist) })), Corro.espera());
          return;
        }
        if (!firma) return;
        const cuadro = el('div', {}, el('small', {}, texto('dibujar.era')), el('strong', {}, vista.word), vista.gains.length ? Corro.puntos(api, vista.gains) : el('small', {}, texto('dibujar.nadie')));
        capa.replaceChildren(cuadro);
        void fx.animar(cuadro, [{ opacity: 0, translate: '0px 40px' }, { opacity: 1, translate: '0px 0px' }], { muelle: 'vivo' });
      }

      function pintarMarcas() {
        vista.players.forEach(({ score }, i) => {
          const signo = vista.phase !== 'draw' ? null : vista.artist === i ? '✎' : vista.solved.includes(i) ? '✓' : null;
          api.marcas(i, signo ? { nodo: Corro.marca(signo, score, texto(vista.artist === i ? 'dibujar.m.dibuja' : 'dibujar.m.acerto')) } : { puntos: score });
        });
      }

      function animar(eventos) {
        for (const evento of eventos) {
          if (evento.type === 'solved') {
            const mio = evento.seat === api.yo;
            api.sonar(mio ? 'moneda' : 'listo');
            fx.particulas(mio ? 'confeti' : 'chispas', mio ? papel : api.avatar(evento.seat), { cuantas: mio ? 40 : 14 });
            api.anunciar(texto(mio ? 'dibujar.v.mio' : 'dibujar.v.suyo', { nombre: api.nombre(evento.seat), n: evento.points }));
          } else if (evento.type === 'guess') {
            if (evento.kind === 'near' && evento.seat === api.yo) {
              api.sonar('error');
              if (partes?.linea) void fx.sacudir(partes.linea.nodo, 6);
              api.anunciar(texto('dibujar.v.casi'), true);
            } else if (evento.seat !== api.yo) {
              void fx.latir(api.avatar(evento.seat));
              if (vista.artist === api.yo) api.anunciar(`${api.nombre(evento.seat)}: ${evento.text}`);
            }
          } else if (evento.type === 'hint') {
            api.sonar('ficha');
            if (!vista.word) void fx.latir(lema);
          } else if (evento.type === 'reveal') {
            api.sonar('voltear');
            api.anunciar(texto('dibujar.e.era', { palabra: evento.word }), true);
          } else if (evento.type === 'start' && evento.seat === api.yo) api.anunciar(texto('dibujar.v.empieza', { palabra: vista.word }), true);
        }
      }

      function pedirPista() {
        clearTimeout(avisoPista);
        if (!vista.nextHint || !api.meToca) return;
        const puesto = vista.artist === api.yo ? 0 : 1 + api.foto.turn.indexOf(api.yo);
        avisoPista = setTimeout(() => void api.actuar({ type: 'hint' }), Math.max(300, vista.nextHint - api.ahora() + 250 + puesto * 1200));
      }

      return {
        pintar(foto, eventos) {
          const antes = vista;
          vista = { ...foto.view };
          reloj.poner(vista.over ? null : vista.until, vista.phase === 'draw' ? vista.seconds * 1000 : undefined);
          pintarPie();
          pintarLema();
          pintarCapa();
          pintarMarcas();
          if (dibujoYo()) {
            if (!taller.activo() || (taller.libre() && !taller.alDia())) {
              dibujoVivo.parar();
              taller.sincronizar();
              Object.assign(cursor, { x: 512, y: 512, baja: false });
              mira.hidden = true;
            }
          } else {
            const venia = taller.activo();
            if (venia) taller.soltar();
            if (!antes || venia || antes.history.length !== vista.history.length) dibujoVivo.reponer(vista.strokes, vista.drawnMs);
            else dibujoVivo.seguir(vista.strokes, vista.drawnMs);
          }
          papel.tabIndex = dibujoYo() ? 0 : -1;
          papel.setAttribute('role', dibujoYo() ? 'application' : 'img');
          papel.setAttribute('aria-label', dibujoYo() ? texto('dibujar.papel.mio') : texto('dibujar.papel', { nombre: api.nombre(vista.artist) }));
          if (vista.phase === 'choose' || vista.phase === 'reveal') papel.removeAttribute('role');
          pedirPista();
          api.acciones(vista.phase === 'reveal' && api.meToca ? [{ id: 'sigue', etiqueta: texto('fiesta.seguir'), icono: 'flecha', primaria: true, alPulsar: () => void api.actuar({ type: 'continue' }) }] : []);
          animar(eventos);
        },
        destruir() {
          clearTimeout(avisoPista);
          reloj.quitar();
          dibujoVivo.parar();
          taller.soltar();
          soltarTeclado();
        },
      };
    },
  });
}
