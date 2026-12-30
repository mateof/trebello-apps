const Guia = (() => {
  const { el, svg, icono, texto, hay, rico, poner, dibujo } = Nucleo;
  const ANCHO = 320;
  const ALTO = 200;
  const CORTE = Symbol('corte');
  const TONOS = { oro: '#ffd668', bien: '#7ee2a0', mal: '#ff7a5e', tinta: '#241a2e', claro: '#fffaf0' };
  const SECCIONES = { objetivo: 'trofeo', preparacion: 'mazo', piezas: 'reglas', turno: 'jugar', baza: 'reglas', especiales: 'rayo', puntuacion: 'corona', final: 'bandera', consejos: 'idea' };
  const guias = new Map();

  function registrar(id, guia) {
    guias.set(id, guia);
  }

  const de = (id) => guias.get(id) ?? null;

  const ESTILO = `
.gu{display:flex;flex-direction:column;min-height:0}
.mz-guia .mz-hoja-caja{width:min(100%,600px)}
.mz-guia .mz-hoja-cab{flex-wrap:wrap;row-gap:.35rem;padding-bottom:.4rem}
.mz-guia .mz-hoja-cab h2{font-size:1.18rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (max-width:480px),(max-height:480px){.gu-antes{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}}
.mz-guia .mz-hoja-cuerpo{padding:0;gap:0}
.gu-tiras{order:3;flex:1 0 100%;display:flex;gap:4px;padding:4px;border-radius:15px;background:var(--caja-2)}
.gu-tiras .gu-tira{flex:1;min-height:44px;padding:.2rem .8rem;border:0;border-radius:11px;background:none;color:var(--letra-2);font-weight:700;font-size:.92rem;white-space:nowrap}
.gu-tiras .gu-tira[aria-selected=true]{background:var(--j);color:#fff;box-shadow:inset 0 1px 0 rgb(255 255 255/.3),0 2px 5px rgb(0 0 0/.25)}
.gu-toca{flex:none;margin:.2rem .9rem .4rem;padding:.35rem .4rem .35rem .9rem;display:flex;align-items:center;gap:.6rem;border-radius:16px;background:linear-gradient(180deg,#ffdf85,#f1ae2c);color:#2b1a05;font-weight:750;box-shadow:0 0 0 1px #a86c10,0 8px 14px -8px rgb(0 0 0/.6)}
.gu-toca:empty{display:none}
.gu-toca span{flex:1;min-width:0}
.gu-toca .gu-ir{min-height:44px;padding:.2rem .95rem;border:0;border-radius:12px;background:#2b1a05;color:#ffe9b4;font-weight:700}
.gu-pasos{position:relative;display:flex;flex-direction:column;min-height:0}
.gu-carril{display:flex;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x mandatory;scrollbar-width:none;touch-action:pan-x pan-y;outline-offset:-3px!important}
.gu-carril::-webkit-scrollbar{display:none}
.gu-paso{flex:0 0 100%;min-width:0;scroll-snap-align:center;scroll-snap-stop:always;display:flex;flex-direction:column;gap:.7rem;padding:.35rem .9rem .5rem;overflow-y:auto;scrollbar-width:thin}
.gu-paso .gu-cuadro{align-self:center;width:min(100%,max(208px,(var(--hoja-alto,640px) - 250px)*1.6))}
.gu-letra{padding:0 .3rem;display:flex;flex-direction:column;gap:.3rem}
.gu-letra small{font-size:.8rem;font-weight:700;color:var(--letra-2)}
.gu-letra .gu-titulo{margin:0;font:800 1.42rem/1.08 var(--display);letter-spacing:-.025em;color:var(--letra);text-wrap:balance}
.gu-letra p{margin:0;font-size:1.02rem;line-height:1.42;text-wrap:pretty}
.gu-cuadro{position:relative;flex:none;width:100%;aspect-ratio:320/200;overflow:hidden;border-radius:22px;color:#fff8e8;box-shadow:inset 0 0 0 2px var(--laton,#d7b26c),0 12px 20px -14px rgb(0 0 0/.7);isolation:isolate}
.gu-fondo{background:radial-gradient(75% 70% at 50% 18%,rgb(255 240 196/.36),transparent 72%),radial-gradient(120% 110% at 50% 45%,transparent 50%,rgb(0 0 0/.36)),linear-gradient(160deg,color-mix(in oklab,var(--j) 92%,#fff),var(--j-honda))}
.gu-tarima{position:absolute;left:0;top:0;transform-origin:0 0;font-family:var(--t-font);user-select:none;-webkit-user-select:none}
.gu-cosa{position:absolute;left:0;top:0;will-change:translate}
.gu-marco{position:absolute;inset:0;z-index:40;border-radius:inherit;pointer-events:none;box-shadow:inset 0 0 0 2px var(--laton,#d7b26c),inset 0 0 0 3px rgb(0 0 0/.25)}
.gu-guia{display:flex;align-items:center;justify-content:space-between}
.gu-guia .gu-pausa{display:grid;place-items:center;width:44px;height:44px;min-height:44px;margin:-13px -8px -13px 0;padding:0;border:0;background:none;color:var(--letra-2)}
.gu-pausa i{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--caja-2)}
.gu-rotulo{padding:5px 11px;border-radius:99px;font-weight:800;font-size:14px;line-height:1.2;white-space:nowrap;color:#241a2e;background:#fffaf0;box-shadow:0 1px 0 rgb(255 255 255/.7) inset,0 5px 10px -3px rgb(0 0 0/.6)}
.gu-rotulo[data-tono=oro]{background:linear-gradient(180deg,#ffe48f,#f3b233);color:#2b1a05}
.gu-rotulo[data-tono=bien]{background:#1f7a49;color:#fff}
.gu-rotulo[data-tono=mal]{background:#b93322;color:#fff}
.gu-rotulo[data-tono=tinta]{background:rgb(22 13 28/.86);color:#fff8e8}
.gu-aro{border-radius:50%;box-shadow:0 0 0 3px var(--tono),0 0 0 5px rgb(20 10 24/.45),0 0 14px var(--tono)}
.gu-punto{border-radius:50%;background:var(--tono);box-shadow:0 0 0 2px rgb(20 10 24/.4)}
.gu-luz{border-radius:12px;background:color-mix(in srgb,var(--tono) 42%,transparent);box-shadow:inset 0 0 0 2.5px var(--tono)}
.gu-trazos{position:absolute;inset:0;overflow:visible;pointer-events:none}
.gu-mano{width:46px;height:54px;z-index:30;pointer-events:none;filter:drop-shadow(0 6px 5px rgb(0 0 0/.45))}
.gu-rejilla{display:grid;overflow:hidden}
.gu-rejilla>i{display:block}
.gu-mando{display:flex;align-items:center;gap:.5rem;padding:.2rem .9rem calc(.8rem + env(safe-area-inset-bottom,0px))}
.gu-mando .mz-boton{min-height:48px}
.gu-mando .gu-sigue{flex:none;min-width:128px}
.gu-huellas{flex:1;min-width:0;display:flex;justify-content:center;align-items:center;gap:6px}
.gu-huellas i{flex:none;width:8px;height:8px;border-radius:99px;background:light-dark(#8d7c6c,#8f86a1);transition:width .2s}
.gu-huellas i[data-aqui]{width:18px;height:10px;background:var(--j-tinta)}
.gu-todo{padding:.3rem .9rem calc(1.1rem + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:.55rem}
.gu-panel[hidden]{display:none}
.gu-mesa{padding:.8rem .9rem .9rem;border-radius:20px;color:#fff8e8;background:linear-gradient(150deg,var(--j),var(--j-honda));box-shadow:inset 0 1px 0 rgb(255 255 255/.25);display:flex;flex-direction:column;gap:.75rem}
.gu-mesa h3,.gu-mesa h4{margin:0!important}
.gu-mesa h3{display:flex;align-items:center;gap:.5rem;font:800 1.18rem/1.1 var(--display);letter-spacing:-.02em}
.gu-mesa h4{font-size:.92rem;font-weight:750;color:#ffe3a3}
.gu-mesa p{font-size:.93rem;line-height:1.38}
.gu-mesa ul.gu-variantes{list-style:none;margin:.3rem 0 0;padding:0;gap:.3rem}
.gu-variantes li{display:grid;grid-template-columns:22px 1fr;gap:.45rem;align-items:start;padding:.3rem .55rem .3rem .4rem;font-size:.9rem;line-height:1.35;color:rgb(255 248 232/.86)}
.gu-variantes li>i{margin-top:.02rem;width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 2px rgb(255 248 232/.5);display:grid;place-items:center}
.gu-variantes li.gu-activa{background:#fdf6e4;color:#241a2e;border-radius:13px;padding:.5rem .7rem .5rem .5rem}
.gu-variantes li.gu-activa>i{background:#1f7a49;color:#fff;box-shadow:none}
.gu-variantes b.gu-sello{display:inline-block;margin-right:.4rem;padding:.02rem .45rem;border-radius:99px;background:#1f7a49;color:#fff;font-size:.72rem;font-weight:750;vertical-align:.08em}
.gu-seccion{border-radius:18px;background:light-dark(#fffdf7,#1b1622);box-shadow:inset 0 0 0 1px var(--filo)}
.gu-seccion summary{list-style:none;display:flex;align-items:center;gap:.7rem;min-height:56px;padding:.4rem .9rem .4rem .55rem;border-radius:18px;font-weight:750;font-size:1.04rem;cursor:pointer}
.gu-seccion summary::-webkit-details-marker{display:none}
.gu-seccion summary>i{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:13px;color:#fff;background:linear-gradient(150deg,var(--j),var(--j-honda));box-shadow:inset 0 1px 0 rgb(255 255 255/.3)}
.gu-seccion summary::after{content:"";margin-left:auto;width:9px;height:9px;flex:none;border:solid var(--letra-2);border-width:0 2.5px 2.5px 0;rotate:45deg;translate:0 -2px}
.gu-seccion[open] summary::after{rotate:225deg;translate:0 2px}
.gu-seccion::details-content{interpolate-size:allow-keywords;overflow:clip;contain:layout}
.gu-seccion:not([open])::details-content{block-size:0}
@media (prefers-reduced-motion:no-preference){.gu-seccion::details-content{transition:block-size .28s ease-out,content-visibility .28s allow-discrete}.gu-seccion summary::after{transition:rotate .2s}.gu-carril{scroll-behavior:smooth}}
.gu-relato{display:flex;flex-direction:column;gap:.7rem;padding:.15rem .95rem 1rem}
.gu-relato>*{margin:0}
.gu-laminas{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:.65rem}
.gu-laminas figure,.gu-suelta{margin:0;display:flex;flex-direction:column;gap:.35rem}
.gu-laminas figcaption,.gu-suelta figcaption{font-size:.86rem;line-height:1.3;text-align:center}
.gu-laminas .gu-cuadro,.gu-suelta .gu-cuadro{border-radius:14px}
.gu-suelta{max-width:420px;width:100%;align-self:center}
.gu-valores{list-style:none!important;margin:0!important;padding:.7rem .5rem .6rem!important;display:grid!important;grid-template-columns:repeat(auto-fit,minmax(44px,1fr));gap:.55rem .25rem!important;border-radius:16px;background:linear-gradient(160deg,color-mix(in oklab,var(--j) 92%,#fff),var(--j-honda));color:#fff8e8;--naipe:44px}
.gu-valores li{display:flex;flex-direction:column;align-items:center;gap:.35rem;text-align:center;font-size:.76rem;font-weight:650;line-height:1.15}
.gu-valores b{display:block;font:800 1.18rem/1 var(--display);color:#ffd96b}
.gu-tabla{width:100%;border-collapse:collapse;font-size:.93rem}
.gu-tabla caption{text-align:start;font-weight:700;padding:0 0 .35rem}
.gu-tabla th,.gu-tabla td{padding:.45rem .5rem;text-align:start;border-top:1px solid var(--filo);line-height:1.3}
.gu-tabla thead th{border-top:0;font-size:.82rem;color:var(--letra-2)}
@media (max-height:480px) and (min-width:560px){
.mz-guia .mz-hoja-caja{width:min(100%,800px);max-height:calc(var(--hoja-alto,90vh) - 10px)}
.mz-guia .mz-hoja-asa{display:none}
.mz-guia .mz-hoja-cab{flex-wrap:nowrap;padding:.35rem .5rem .25rem 1.1rem}
.gu-tiras{order:0;flex:none;padding:3px}
.gu-toca{margin:.1rem .9rem .3rem;padding-block:.1rem}
.gu-paso{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:1.1rem;align-items:center;padding-block:.2rem .1rem}
.gu-paso .gu-cuadro{width:min(100%,max(140px,(var(--hoja-alto,360px) - 138px)*1.6));justify-self:end;align-self:start;position:sticky;top:0}
.gu-toca:not(:empty)~.mz-hoja-cuerpo .gu-paso .gu-cuadro{width:min(100%,max(140px,(var(--hoja-alto,360px) - 194px)*1.6))}
.mz-guia .mz-hoja-cab .mz-redondo{order:1}
.gu-letra .gu-titulo{font-size:1.28rem}.gu-letra p{font-size:.96rem}
.gu-mando{padding-bottom:.45rem}
}
.mz-ayuda{grid-area:ronda;align-self:start;justify-self:start;margin:-7px 0 0 2px;z-index:6;display:flex;border-radius:22px}
.mz-ayuda .gu-llama{display:flex;align-items:center;gap:.35rem;min-height:44px;padding:0 0 0 .6rem;border:0;border-radius:22px 0 0 22px;background:none;color:inherit;font-weight:750;font-size:.8rem;line-height:1.08;text-align:start}
.mz-ayuda .gu-llama span{max-width:54px}
.mz-ayuda .gu-calla{display:grid;place-items:center;width:44px;height:44px;min-height:44px;padding:0;border:0;border-radius:50%;background:none;color:inherit}
.mz-ayuda.gu-nueva{background:#ffd668;color:#2b1a05;box-shadow:0 0 0 1px #b77c14,0 8px 14px -8px rgb(0 0 0/.6)}
.mz-ayuda.gu-nueva[data-llena=si] .gu-llama span{display:none}
@media (min-width:760px) and (min-height:480px){.mz-ayuda:not(.gu-nueva){display:none}.mz-ayuda .gu-llama span{max-width:none}}
`;

  const MANO = '<svg viewBox="0 0 46 54"><path d="M9 3.5c3-1 5.6.8 6.4 3.8l3.2 12.2 1.2-.3c2.6-1 5.2.2 6.2 2.6 2.6-1.2 5.6 0 6.5 2.7 3.2-.9 6.2.9 7 4.2l1.7 7.6c1.3 6-1.7 11.7-7.4 13.4l-6.6 1.9c-4.3 1.2-8.2.2-11.4-2.8L4.6 38.300c-2-2-1.900-5 .1-6.600 1.900-1.500 4.400-1.300 6.300.2l2.700 2L6.400 9.300C5.700 6.700 6.600 4.300 9 3.500Z" fill="#fff3df" stroke="#241a2e" stroke-width="2.600" stroke-linejoin="round"/><path d="m19.400 21.200 2.200 7.800M26.600 22.800l1.900 6.800M33.200 25.400l1.500 5.400" fill="none" stroke="#241a2e" stroke-width="2.200" stroke-linecap="round"/><path d="M10.600 7.800l4.200 15" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/></svg>';

  const suave = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

  function trama(tarima, modo, corrida) {
    const estados = new WeakMap();
    const fija = modo === 'fija';
    let capa = null;
    let dedo = null;

    const estado = (nodo) => estados.get(nodo);
    const seguir = () => {
      if (!corrida.viva || modo === 'previa') throw CORTE;
    };
    const tarea = (trabajo) => {
      const promesa = (async () => {
        seguir();
        const valor = await trabajo();
        seguir();
        return valor;
      })();
      promesa.catch(() => {});
      return promesa;
    };
    const cuadro = ({ x, y, giro, escala, alfa }) => ({ translate: `calc(-50% + ${x.toFixed(2)}px) calc(-50% + ${y.toFixed(2)}px)`, rotate: `${giro}deg`, scale: String(escala), opacity: String(alfa) });
    const asentar = (nodo) => poner(nodo, { style: cuadro(estado(nodo)) });
    const punto = (sitio, y) => (typeof sitio === 'number' ? { x: sitio, y } : sitio instanceof Element ? estado(sitio) : sitio);

    function animar(nodo, cuadros, opciones) {
      const animacion = nodo.animate(cuadros, { fill: 'both', ...opciones });
      corrida.animaciones.add(animacion);
      return animacion.finished.then(() => {
        corrida.animaciones.delete(animacion);
        animacion.cancel();
      }, () => {
        throw CORTE;
      });
    }

    function pon(nodo, x, y, { giro = 0, escala = 1, alfa = 1, z, ancho, alto } = {}) {
      const nueva = !estado(nodo);
      estados.set(nodo, { x, y, giro, escala, alfa });
      if (nueva) nodo.classList.add('gu-cosa');
      poner(nodo, { style: { ...(z === undefined ? {} : { 'z-index': z }), ...(ancho ? { width: `${ancho}px` } : {}), ...(alto ? { height: `${alto}px` } : {}) } });
      asentar(nodo);
      if (nodo.parentNode !== tarima) tarima.append(nodo);
      return nodo;
    }

    function pasar(nodo, cambios, { ms = 560, retraso = 0, arco = 0, alzar = 0 } = {}) {
      return tarea(async () => {
        const antes = { ...estado(nodo) };
        const luego = { ...antes, ...cambios };
        estados.set(nodo, luego);
        if (!fija) {
          const pasos = Array.from({ length: 19 }, (_nada, i) => {
            const p = i / 18;
            const q = suave(p);
            const loma = Math.sin(Math.PI * q);
            const mezcla = Object.fromEntries(Object.keys(luego).map((clave) => [clave, antes[clave] + (luego[clave] - antes[clave]) * q]));
            return { ...cuadro({ ...mezcla, y: mezcla.y - loma * arco, escala: mezcla.escala * (1 + loma * alzar) }), offset: p };
          });
          await animar(nodo, pasos, { duration: ms, delay: retraso, easing: 'linear' });
        }
        asentar(nodo);
      });
    }

    const mueve = (nodo, sitio, y, opciones) => {
      const llega = punto(sitio, y);
      const { giro, escala, alfa, flecha: conFlecha, ...resto } = (typeof sitio === 'number' ? opciones : y) ?? {};
      const sale = estado(nodo);
      if (fija && conFlecha) flecha([sale.x, sale.y], [llega.x, llega.y]);
      return pasar(nodo, { x: llega.x, y: llega.y, ...(giro === undefined ? {} : { giro }), ...(escala === undefined ? {} : { escala }), ...(alfa === undefined ? {} : { alfa }) }, resto);
    };

    const espera = (ms) => tarea(() => (fija ? null : new Promise((listo) => corrida.relojes.add(setTimeout(listo, ms)))));

    function surge(nodo, opciones = {}) {
      const { escala } = estado(nodo);
      if (fija || modo === 'previa') return Promise.resolve(nodo);
      estados.set(nodo, { ...estado(nodo), escala: escala * 0.4, alfa: 0 });
      asentar(nodo);
      return pasar(nodo, { escala, alfa: 1 }, { ms: 260, ...opciones });
    }

    function rotulo(mensaje, x, y, { tono = 'claro', z = 20, ...resto } = {}) {
      const nodo = pon(el('span', { class: 'gu-rotulo', data: { tono } }, mensaje), x, y, { z, ...resto });
      const medio = (nodo.offsetWidth * estado(nodo).escala) / 2 + 5;
      if (medio > 5 && medio * 2 < tarima.offsetWidth) pon(nodo, Math.min(tarima.offsetWidth - medio, Math.max(medio, x)), y, resto);
      void surge(nodo);
      return nodo;
    }

    function forma(clase, x, y, { tam = 44, ancho = tam, alto = tam, tono = 'oro', z = 3 } = {}) {
      const nodo = pon(el('span', { class: clase, style: { '--tono': TONOS[tono] ?? tono } }), x, y, { ancho, alto, z });
      void surge(nodo);
      return nodo;
    }

    function flecha([x1, y1], [x2, y2], { tono = 'oro', curva = 0.18, z = 12 } = {}) {
      if (!capa) {
        capa = svg('svg', { class: 'gu-trazos', width: tarima.offsetWidth || ANCHO, height: tarima.offsetHeight || ALTO, style: { 'z-index': z } });
        tarima.append(capa);
      }
      const [dx, dy] = [x2 - x1, y2 - y1];
      const [mx, my] = [(x1 + x2) / 2 + dy * curva, (y1 + y2) / 2 - dx * curva];
      const angulo = Math.atan2(y2 - my, x2 - mx);
      const punta = [-2.6, 2.6].map((giro) => `${(x2 + Math.cos(angulo + giro) * 13).toFixed(1)} ${(y2 + Math.sin(angulo + giro) * 13).toFixed(1)}`);
      const camino = `M${x1} ${y1}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2} ${y2}M${punta[0]}L${x2} ${y2}L${punta[1]}`;
      const trazo = (color, grosor) => svg('path', { d: camino, fill: 'none', stroke: color, 'stroke-width': grosor, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1 });
      const nodo = svg('g', {}, trazo('rgb(20 10 24/.7)', 8), trazo(TONOS[tono] ?? tono, 4.4));
      capa.append(nodo);
      if (modo === 'viva') for (const linea of nodo.children) void animar(linea, [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration: 380, easing: 'ease-out' }).catch(() => {});
      return nodo;
    }

    const quita = (...nodos) => tarea(async () => {
      if (!fija) await Promise.all(nodos.flat().map((nodo) => animar(nodo, [{ opacity: estado(nodo)?.alfa ?? 1 }, { opacity: 0 }], { duration: 200 }).then(() => nodo.remove())));
      for (const nodo of nodos.flat()) nodo.remove();
    });

    async function llevarDedo(sitio, y) {
      const { x, y: alto } = punto(sitio, y);
      const [a, b] = [x + 15, alto + 24];
      if (!dedo) {
        dedo = pon(el('span', { class: 'gu-mano' }, dibujo(MANO)), a + 40, b + 60, { alfa: 0, z: 30 });
      }
      await pasar(dedo, { x: a, y: b, alfa: 1 }, { ms: 480 });
      return { x, y: alto };
    }

    const toca = (sitio, y) => tarea(async () => {
      const donde = await llevarDedo(sitio, y);
      await pasar(dedo, { escala: 0.86 }, { ms: 110 });
      const onda = pon(el('span', { class: 'gu-aro', style: { '--tono': TONOS.claro } }), donde.x, donde.y, fija ? { ancho: 38, alto: 38, z: 4 } : { ancho: 26, alto: 26, z: 29 });
      if (!fija) {
        await Promise.all([pasar(dedo, { escala: 1 }, { ms: 150 }), pasar(onda, { escala: 1.9, alfa: 0 }, { ms: 340 })]);
        onda.remove();
      }
    });

    const arrastra = (nodo, sitio, y, opciones) => tarea(async () => {
      const llega = punto(sitio, y);
      const sale = { ...estado(nodo) };
      if (fija) flecha([sale.x, sale.y], [llega.x, llega.y]);
      await llevarDedo(sale.x, sale.y);
      const base = { ms: 720, ...(typeof sitio === 'number' ? opciones : y) };
      const { giro = 0, ms } = base;
      await Promise.all([pasar(nodo, { x: llega.x, y: llega.y, giro }, { ms, alzar: 0.12 }), pasar(dedo, { x: llega.x + 15, y: llega.y + 24 }, { ms })]);
    });

    const sueltaDedo = () => tarea(async () => {
      if (dedo) await pasar(dedo, { alfa: 0, y: estado(dedo).y + 30 }, { ms: 260 });
    });

    const voltea = (nodo, cambiar) => tarea(async () => {
      const { escala } = estado(nodo);
      if (!fija) await animar(nodo, [{ transform: 'perspective(500px) rotateY(0deg)' }, { transform: 'perspective(500px) rotateY(90deg)' }], { duration: 150, easing: 'ease-in' });
      cambiar(nodo);
      if (!fija) await animar(nodo, [{ transform: 'perspective(500px) rotateY(-90deg)' }, { transform: 'perspective(500px) rotateY(0deg)' }], { duration: 170, easing: 'ease-out' });
      estados.set(nodo, { ...estado(nodo), escala });
    });

    const tiembla = (nodo) => tarea(async () => {
      if (!fija) await animar(nodo, [0, -5, 5, -4, 3, 0].map((giro) => ({ transform: `translateX(${giro}px)` })), { duration: 360 });
    });

    const late = (nodo, veces = 2) => tarea(async () => {
      if (!fija) await animar(nodo, [{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 420, iterations: veces, easing: 'ease-in-out' });
    });

    function confeti(x, y, cuantos = 16) {
      if (modo !== 'viva') return;
      const colores = ['#ffd668', '#ff7a5e', '#7ee2a0', '#8fc7ff', '#fffaf0'];
      for (let i = 0; i < cuantos; i += 1) {
        const angulo = (i / cuantos) * Math.PI * 2;
        const lejos = 46 + (i % 4) * 14;
        const bola = pon(el('span', { style: { background: colores[i % colores.length], 'border-radius': i % 2 ? '50%' : '2px' } }), x, y, { ancho: 7, alto: 7, z: 25 });
        pasar(bola, { x: x + Math.cos(angulo) * lejos, y: y + Math.sin(angulo) * lejos * 0.7 + 18, giro: 260, alfa: 0 }, { ms: 760 + (i % 3) * 120 }).then(() => bola.remove(), () => {});
      }
    }

    function carta(id, x, y, { ancho = 46, tapada = false, ...resto } = {}) {
      const nodo = Baraja.carta(id, { clave: false, tapada });
      nodo.style.setProperty('--naipe', `${ancho}px`);
      return pon(nodo, x, y, resto);
    }

    const descubre = (nodo, id) => voltea(nodo, () => {
      nodo.classList.remove('naipe-dorso');
      nodo.replaceChildren(...Baraja.carta(id, { clave: false }).childNodes);
    });

    function dado(valor, x, y, { tam = 44, ...resto } = {}) {
      const real = Efectos.dado({ tam, valor });
      const nodo = pon(real.nodo, x, y, resto);
      nodo.tira = (cara) => tarea(async () => {
        if (!fija) await animar(nodo, [{ transform: 'translateY(-60px) rotate(-200deg)' }, { transform: 'translateY(0) rotate(0deg)', offset: 0.55 }, { transform: 'translateY(-14px) rotate(20deg)', offset: 0.75 }, { transform: 'none' }], { duration: 620, easing: 'ease-in' });
        real.fijar(cara);
      });
      return nodo;
    }

    function rejilla(x, y, { columnas = 8, filas = 5, lado = 40, colores = ['#efe6d2', '#7f92b6'], impar = 0, clase = '', z = 1 } = {}) {
      const nodo = pon(
        el('span', { class: `gu-rejilla ${clase}`, style: { 'grid-template': `repeat(${filas},${lado}px)/repeat(${columnas},${lado}px)` } }, Array.from({ length: filas * columnas }, (_nada, i) => el('i', { style: { background: colores[(Math.floor(i / columnas) + (i % columnas) + impar) % colores.length] } }))),
        x,
        y,
        { z },
      );
      const centro = (columna, fila) => ({ x: x + (columna - (columnas - 1) / 2) * lado, y: y + (fila - (filas - 1) / 2) * lado });
      return { nodo, lado, centro, celda: (columna, fila) => nodo.children[fila * columnas + columna] };
    }

    return {
      fija,
      ancho: ANCHO,
      alto: ALTO,
      el,
      svg,
      texto,
      pon,
      donde: (nodo) => ({ ...estado(nodo) }),
      mueve,
      pasa: pasar,
      surge,
      espera,
      quita,
      rotulo,
      aro: (x, y, opciones) => forma('gu-aro', x, y, opciones),
      punto: (x, y, opciones) => forma('gu-punto', x, y, { tam: 14, ...opciones }),
      luz: (x, y, opciones) => forma('gu-luz', x, y, opciones),
      flecha,
      toca,
      arrastra,
      sueltaDedo,
      voltea,
      tiembla,
      late,
      confeti,
      carta,
      descubre,
      dado,
      rejilla,
      foto() {
        if (fija) throw CORTE;
      },
    };
  }

  function montarCuadro(guion, alternativa, { ancho = ANCHO, alto = ALTO, fondo = 'gu-fondo', animada = false } = {}) {
    const tarima = el('div', { class: 'gu-tarima', style: { width: `${ancho}px`, height: `${alto}px` } });
    const nodo = el('div', { class: `gu-cuadro ${fondo}`, style: { 'aspect-ratio': `${ancho}/${alto}` } }, el('div', { role: 'img', 'aria-label': alternativa, style: { position: 'absolute', inset: 0 } }, el('div', { 'aria-hidden': 'true' }, tarima)), el('span', { class: 'gu-marco' }));
    const medir = () => {
      const lado = nodo.clientWidth;
      if (lado) tarima.style.transform = `scale(${(lado / ancho).toFixed(4)})`;
    };
    const vigia = new ResizeObserver(medir);
    vigia.observe(nodo);
    let corrida = null;

    const parar = () => {
      if (!corrida) return;
      corrida.viva = false;
      corrida.relojes.forEach(clearTimeout);
      corrida.animaciones.forEach((animacion) => animacion.cancel());
      corrida = null;
    };
    const rodar = async (modo) => {
      parar();
      const propia = { viva: true, relojes: new Set(), animaciones: new Set() };
      corrida = propia;
      tarima.replaceChildren();
      tarima.style.opacity = '';
      try {
        await guion(trama(tarima, modo, propia));
      } catch (corte) {
        if (corte !== CORTE) console.error(corte);
        return false;
      }
      return propia.viva;
    };
    const dormir = (ms) => new Promise((listo) => corrida.relojes.add(setTimeout(listo, ms)));
    const bucle = async () => {
      while (await rodar('viva')) {
        const mia = corrida;
        await dormir(1900);
        if (corrida !== mia || !mia.viva) return;
        const apaga = tarima.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' });
        mia.animaciones.add(apaga);
        await apaga.finished.catch(() => {});
        if (corrida !== mia || !mia.viva) return;
        apaga.cancel();
      }
    };
    void rodar(animada ? 'previa' : 'fija');
    return {
      nodo,
      vivir: () => void bucle(),
      posar: () => void rodar('fija'),
      parar,
      quitar() {
        parar();
        vigia.disconnect();
      },
    };
  }

  function lamina(guion, alternativa, { pie, ...opciones } = {}) {
    const { nodo } = montarCuadro(guion, alternativa, opciones);
    return el('figure', { class: 'gu-suelta' }, nodo, pie ? el('figcaption', {}, rico(pie).firstChild?.childNodes.length ? [...rico(pie).firstChild.childNodes] : pie) : null);
  }

  const laminas = (lista) => el('div', { class: 'gu-laminas' }, lista.map(({ escena, alt, ...opciones }) => {
    const figura = lamina(escena, alt, { ancho: 160, alto: 160, ...opciones });
    figura.className = '';
    return figura;
  }));

  const cartas = (lista, { ancho = 44 } = {}) => el('ul', { class: 'gu-valores', style: { '--naipe': `${ancho}px` } }, lista.map(({ carta, dibujo: propio, valor, pie }) => el('li', {}, propio ?? Baraja.carta(carta, { clave: false }), el('span', {}, valor === undefined ? null : el('b', {}, String(valor)), pie))));

  const tabla = ({ titulo, columnas, filas }) => el('table', { class: 'gu-tabla' }, titulo ? el('caption', {}, titulo) : null, columnas ? el('thead', {}, el('tr', {}, columnas.map((nombre) => el('th', { scope: 'col' }, nombre)))) : null, el('tbody', {}, filas.map(([primera, ...resto]) => el('tr', {}, el('th', { scope: 'row' }, primera), resto.map((dato) => el('td', {}, dato))))));

  function relato(marcado, piezas = {}) {
    const trozos = String(marcado).split(/^\[(\w+)\]$/m);
    return trozos.flatMap((trozo, i) => (i % 2 ? [piezas[trozo]?.()].flat() : trozo.trim() ? [rico(trozo)] : [])).filter(Boolean);
  }

  const opcionesDe = (guia, foto) => {
    const puestas = foto?.options ?? {};
    return Object.fromEntries((guia.mesa ?? []).map(({ id, inicial }) => [id, puestas[id] ?? inicial]));
  };

  function claves(id, guia) {
    const lista = [];
    for (const { id: paso } of guia.pasos) lista.push(`paso.${paso}.titulo`, `paso.${paso}`, `paso.${paso}.escena`);
    for (const { id: seccion } of guia.secciones) lista.push(seccion);
    for (const { id: opcion, valores } of guia.mesa ?? []) lista.push(`mesa.${opcion}`, ...valores.map((valor) => `mesa.${opcion}.${valor}`));
    for (const cuantos of guia.asientos ?? []) lista.push(`mesa.asientos.${cuantos}`);
    if (guia.tiempo !== false) lista.push('mesa.tiempo');
    return lista.map((clave) => `guia.${id}.${clave}`);
  }

  function crear(id, { foto: primera = null, asientos = 2, segundos = 0, deTiempo = String, alJugar = () => {} } = {}) {
    Nucleo.estilo('gu-estilo', ESTILO);
    const guia = de(id);
    const t = (clave) => texto(`guia.${id}.${clave}`);
    let foto = primera;
    const valores = () => ({ opciones: opcionesDe(guia, foto), sillas: foto?.seats?.length ?? asientos });
    const { opciones, sillas } = valores();
    const pasos = guia.pasos.filter((paso) => !paso.si || paso.si(opciones, sillas));
    const cuadros = pasos.map((paso) => montarCuadro(paso.escena, t(`paso.${paso.id}.escena`), { fondo: guia.fondo, animada: !Efectos.reducido() }));
    let actual = 0;
    let destino = null;
    let quieta = Efectos.reducido();
    let aLaVista = false;
    let cerrada = false;

    const pausas = [];
    const pintarPausas = () => pausas.forEach((boton) => {
      boton.setAttribute('aria-label', texto(quieta ? 'g.animar' : 'g.parar'));
      boton.firstChild.replaceChildren(icono(quieta ? 'jugar' : 'pausa', { tam: 15, grosor: 2.6 }));
    });
    const avivar = () => cuadros.forEach((cuadro, i) => {
      if (i === actual && aLaVista && !document.hidden && !quieta && !cerrada) cuadro.vivir();
      else if (quieta) cuadro.posar();
      else cuadro.parar();
    });

    const tarjetas = pasos.map((paso, i) => {
      const cabeza = el('div', { class: 'gu-guia' }, el('small', {}, texto('g.paso', { n: i + 1, total: pasos.length })));
      if (!Efectos.reducido()) {
        const boton = el('button', { type: 'button', class: 'gu-pausa', onclick: () => { quieta = !quieta; pintarPausas(); avivar(); } }, el('i', {}));
        pausas.push(boton);
        cabeza.append(boton);
      }
      return el('article', { class: 'gu-paso', role: 'group', 'aria-roledescription': texto('g.unpaso'), 'aria-label': texto('g.paso', { n: i + 1, total: pasos.length }) }, cuadros[i].nodo, el('div', { class: 'gu-letra' }, cabeza, el('h3', { class: 'gu-titulo' }, t(`paso.${paso.id}.titulo`)), rico(t(`paso.${paso.id}`))));
    });
    pintarPausas();
    const carril = el('div', { class: 'gu-carril', tabindex: '0', role: 'group', 'aria-label': texto('g.basico') }, tarjetas);
    const huellas = pasos.map(() => el('i', {}));
    const antes = el('button', { type: 'button', class: 'mz-redondo', 'aria-label': texto('g.anterior'), onclick: () => ir((destino ?? actual) - 1) }, icono('volver'));
    const sigue = el('button', { type: 'button', class: 'mz-boton mz-primario gu-sigue', 'data-foco': '', onclick: () => ((destino ?? actual) >= pasos.length - 1 ? mostrar('todo', true) : ir((destino ?? actual) + 1)) });
    const voz = el('p', { class: 'mz-voz', role: 'status' });

    const marcar = (i) => {
      huellas.forEach((huella, j) => huella.toggleAttribute('data-aqui', i === j));
      if (i === 0 && document.activeElement === antes) sigue.focus({ preventScroll: true });
      antes.disabled = i === 0;
      antes.style.visibility = i === 0 ? 'hidden' : '';
      const ultima = i === pasos.length - 1;
      sigue.replaceChildren(texto(ultima ? 'g.alreglas' : 'g.siguiente'), icono(ultima ? 'reglas' : 'flecha'));
    };
    const enVista = () => Math.max(0, Math.min(pasos.length - 1, Math.round(carril.scrollLeft / (carril.clientWidth || 1))));
    const posarse = () => {
      const i = enVista();
      if (destino !== null && i !== destino) return;
      destino = null;
      marcar(i);
      if (i === actual) return;
      actual = i;
      voz.textContent = `${texto('g.paso', { n: i + 1, total: pasos.length })}: ${t(`paso.${pasos[i].id}.titulo`)}`;
      avivar();
    };
    function ir(i) {
      const meta = Math.max(0, Math.min(pasos.length - 1, i));
      if (meta === (destino ?? actual)) return;
      destino = meta;
      marcar(meta);
      carril.scrollTo({ left: meta * carril.clientWidth });
      setTimeout(() => {
        if (destino !== meta || cerrada) return;
        destino = null;
        posarse();
      }, 900);
    }
    let asiento = 0;
    carril.addEventListener('scroll', () => {
      clearTimeout(asiento);
      asiento = setTimeout(posarse, 110);
      if (destino === null) marcar(enVista());
    }, { passive: true });
    carril.addEventListener('keydown', (evento) => {
      const paso = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
      if (!paso) return;
      evento.preventDefault();
      ir((destino ?? actual) + paso);
    });
    const alCambiarTam = new ResizeObserver(() => {
      if (!carril.clientWidth) return;
      carril.style.scrollBehavior = 'auto';
      carril.scrollLeft = (destino ?? actual) * carril.clientWidth;
      carril.style.scrollBehavior = '';
    });
    alCambiarTam.observe(carril);
    const vigia = new IntersectionObserver(([entrada]) => {
      if (aLaVista === entrada.isIntersecting) return;
      aLaVista = entrada.isIntersecting;
      avivar();
    }, { threshold: 0.01 });
    vigia.observe(carril);
    document.addEventListener('visibilitychange', avivar);

    const basico = el('section', { class: 'gu-panel gu-pasos', id: 'gu-basico', role: 'tabpanel', 'aria-labelledby': 'gu-tira-basico' }, carril, el('div', { class: 'gu-mando' }, antes, el('div', { class: 'gu-huellas', 'aria-hidden': 'true' }, huellas), sigue), voz);

    const mesa = el('section', { class: 'gu-mesa', 'aria-labelledby': 'gu-mesa-titulo' });
    let firma = '';
    const pintarMesa = () => {
      const { opciones: puestas, sillas: total } = valores();
      const enSala = Boolean(foto);
      const tiempo = foto ? foto.turnSeconds : segundos;
      const nueva = JSON.stringify([puestas, total, tiempo]);
      if (nueva === firma) return;
      firma = nueva;
      const variantes = (titulo, lista) => el('div', {}, el('h4', {}, titulo), el('ul', { class: 'gu-variantes' }, lista.map(({ marcado, activa }) => {
        const linea = el('div', {}, activa ? el('b', { class: 'gu-sello' }, texto(enSala ? 'g.activa' : 'g.pordefecto')) : null);
        linea.append(...[...rico(marcado).childNodes].flatMap((parrafo) => [...parrafo.childNodes]));
        return el('li', { class: activa ? 'gu-activa' : '' }, el('i', { 'aria-hidden': 'true' }, activa ? icono('visto', { tam: 14, grosor: 3.4 }) : null), linea);
      })));
      const gente = (guia.asientos ?? []).filter((n) => !enSala || n === total);
      const conTurno = guia.tiempo !== false && (typeof guia.tiempo !== 'function' || guia.tiempo(puestas));
      mesa.replaceChildren(
        el('h3', { id: 'gu-mesa-titulo' }, icono('ajustes'), texto(enSala ? 'g.mesa' : 'g.mesa.salon')),
        ...(enSala ? [] : [el('p', {}, texto('g.mesa.salon.detalle'))]),
        ...(gente.length ? [variantes(texto('g.asientos'), gente.map((n) => ({ marcado: t(`mesa.asientos.${n}`), activa: enSala || n === total })))] : []),
        ...(guia.mesa ?? []).filter(({ si }) => !si || si(puestas, total)).map(({ id: opcion, valores: posibles }) => variantes(t(`mesa.${opcion}`), [...posibles].sort((a, b) => Number(b === puestas[opcion]) - Number(a === puestas[opcion])).map((valor) => ({ marcado: t(`mesa.${opcion}.${valor}`), activa: valor === puestas[opcion] })))),
        ...(conTurno && (!enSala || tiempo) ? [el('div', {}, el('h4', {}, texto('g.tiempo')), el('p', {}, `${enSala ? `${deTiempo(tiempo)}. ` : ''}${t('mesa.tiempo')}`))] : []),
      );
    };
    pintarMesa();

    const secciones = guia.secciones.map((seccion, i) => el(
      'details',
      { class: 'gu-seccion', open: i === 0 },
      el('summary', {}, el('i', { 'aria-hidden': 'true' }, icono(seccion.icono ?? SECCIONES[seccion.id] ?? 'reglas')), hay(`guia.${id}.${seccion.id}.titulo`) ? t(`${seccion.id}.titulo`) : texto(`g.s.${seccion.id}`)),
      el('div', { class: 'gu-relato' }, relato(t(seccion.id), seccion.piezas)),
    ));
    const todo = el('section', { class: 'gu-panel gu-todo', id: 'gu-todo', role: 'tabpanel', 'aria-labelledby': 'gu-tira-todo', hidden: true }, mesa, secciones);

    const paneles = { basico, todo };
    const tiras = el('div', { class: 'gu-tiras', role: 'tablist', 'aria-label': texto('g.partes') }, [['basico', 'g.basico'], ['todo', 'g.completas']].map(([clave, etiqueta]) => el('button', { type: 'button', role: 'tab', class: 'gu-tira', id: `gu-tira-${clave}`, 'aria-controls': `gu-${clave}`, data: { parte: clave }, onclick: () => mostrar(clave) }, texto(etiqueta))));
    function mostrar(clave, conFoco = false) {
      for (const boton of tiras.children) {
        const activa = boton.dataset.parte === clave;
        boton.setAttribute('aria-selected', String(activa));
        boton.tabIndex = activa ? 0 : -1;
        if (activa && conFoco) boton.focus({ preventScroll: true });
      }
      for (const [otra, panel] of Object.entries(paneles)) panel.hidden = otra !== clave;
      paneles[clave].parentElement?.scrollTo?.({ top: 0 });
      void Efectos.animar(paneles[clave], [{ opacity: 0, translate: `${clave === 'todo' ? 18 : -18}px 0px` }, { opacity: 1, translate: '0px 0px' }], { ms: 220 });
    }
    tiras.addEventListener('keydown', (evento) => {
      if (!['ArrowRight', 'ArrowLeft'].includes(evento.key)) return;
      evento.preventDefault();
      mostrar(basico.hidden ? 'basico' : 'todo', true);
    });
    mostrar('basico');
    marcar(0);

    const aviso = el('div', { class: 'gu-toca', role: 'alert' });
    let tocaba = false;
    const pintarAviso = () => {
      const toca = Boolean(foto) && foto.status === 'playing' && foto.me !== null && foto.me !== undefined && foto.turn.includes(foto.me);
      if (toca === tocaba) return;
      tocaba = toca;
      if (!toca && aviso.contains(document.activeElement)) sigue.focus({ preventScroll: true });
      aviso.replaceChildren(...(toca ? [el('span', {}, texto('g.toca')), el('button', { type: 'button', class: 'gu-ir', onclick: alJugar }, texto('g.volver'))] : []));
      if (toca) void Efectos.animar(aviso, [{ opacity: 0, translate: '0px -14px' }, { opacity: 1, translate: '0px 0px' }], { muelle: 'vivo' });
    };

    return {
      contenido: [basico, todo],
      tiras,
      aviso,
      repasar(nueva) {
        foto = nueva;
        pintarMesa();
        pintarAviso();
      },
      quitar() {
        cerrada = true;
        clearTimeout(asiento);
        cuadros.forEach((cuadro) => cuadro.quitar());
        vigia.disconnect();
        alCambiarTam.disconnect();
        document.removeEventListener('visibilitychange', avivar);
      },
    };
  }

  function invitacion({ nueva, llena, alAbrir, alCerrar }) {
    Nucleo.estilo('gu-estilo', ESTILO);
    if (!nueva) return el('div', { class: 'mz-ayuda' }, el('button', { type: 'button', class: 'mz-redondo', 'aria-label': texto('m.reglas'), title: texto('m.reglas'), onclick: alAbrir }, icono('reglas')));
    return el('div', { class: 'mz-ayuda gu-nueva', role: 'group', 'aria-label': texto('m.reglas'), data: { llena: llena ? 'si' : 'no' } }, el('button', { type: 'button', class: 'gu-llama', 'aria-label': texto('m.reglas'), onclick: alAbrir }, icono('reglas'), el('span', {}, texto('m.reglas'))), el('button', { type: 'button', class: 'gu-calla', 'aria-label': texto('g.callar'), onclick: alCerrar }, icono('cerrar', { tam: 16, grosor: 2.6 })));
  }

  return { registrar, de, claves, crear, invitacion, lamina, laminas, cartas, tabla, guias };
})();
