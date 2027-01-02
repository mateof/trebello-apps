const Sonido = (() => {
  let contexto = null;
  let salida = null;
  let callado = false;
  let ruido = null;

  function despertar() {
    if (contexto) {
      if (contexto.state !== 'running') void contexto.resume().catch(() => {});
      return;
    }
    const Clase = window.AudioContext || window.webkitAudioContext;
    if (!Clase) return;
    try {
      contexto = new Clase();
      const compresor = contexto.createDynamicsCompressor();
      salida = contexto.createGain();
      salida.gain.value = 0.5;
      salida.connect(compresor);
      compresor.connect(contexto.destination);
      ruido = contexto.createBuffer(1, contexto.sampleRate, contexto.sampleRate);
      const datos = ruido.getChannelData(0);
      for (let i = 0; i < datos.length; i += 1) datos[i] = Math.random() * 2 - 1;
    } catch {
      contexto = null;
    }
  }

  function envolver(inicio, ataque, caida, nivel) {
    const ganancia = contexto.createGain();
    ganancia.gain.setValueAtTime(0.0001, inicio);
    ganancia.gain.exponentialRampToValueAtTime(nivel, inicio + ataque);
    ganancia.gain.exponentialRampToValueAtTime(0.0001, inicio + ataque + caida);
    ganancia.connect(salida);
    return ganancia;
  }

  function nota(cuando, frecuencia, { hasta, dura = 0.2, nivel = 0.3, onda = 'sine', ataque = 0.004 } = {}) {
    const inicio = contexto.currentTime + cuando;
    const oscilador = contexto.createOscillator();
    oscilador.type = onda;
    oscilador.frequency.setValueAtTime(frecuencia, inicio);
    if (hasta) oscilador.frequency.exponentialRampToValueAtTime(hasta, inicio + dura);
    oscilador.connect(envolver(inicio, ataque, dura, nivel));
    oscilador.start(inicio);
    oscilador.stop(inicio + ataque + dura + 0.05);
  }

  function soplo(cuando, { dura = 0.08, nivel = 0.3, tipo = 'bandpass', desde = 3000, hasta = desde, q = 0.8, ataque = 0.003 } = {}) {
    const inicio = contexto.currentTime + cuando;
    const fuente = contexto.createBufferSource();
    fuente.buffer = ruido;
    const filtro = contexto.createBiquadFilter();
    filtro.type = tipo;
    filtro.Q.value = q;
    filtro.frequency.setValueAtTime(desde, inicio);
    filtro.frequency.exponentialRampToValueAtTime(hasta, inicio + dura);
    fuente.connect(filtro);
    filtro.connect(envolver(inicio, ataque, dura, nivel));
    fuente.start(inicio, Math.random() * 0.5, dura + 0.1);
  }

  function campana(cuando, frecuencia, nivel = 0.22, dura = 0.55) {
    nota(cuando, frecuencia, { dura, nivel });
    nota(cuando, frecuencia * 3.93, { dura: dura * 0.3, nivel: nivel * 0.28 });
  }

  const PARTITURA = {
    carta: () => {
      soplo(0, { dura: 0.07, nivel: 0.35, desde: 5200, hasta: 1800 });
      soplo(0.055, { dura: 0.045, nivel: 0.5, desde: 1500, hasta: 700, q: 1.2 });
    },
    voltear: () => soplo(0, { dura: 0.12, nivel: 0.28, desde: 1800, hasta: 6200 }),
    coger: () => soplo(0, { dura: 0.04, nivel: 0.16, desde: 3600, hasta: 5200 }),
    barajar: () => {
      for (let i = 0; i < 9; i += 1) soplo(i * 0.045, { dura: 0.035, nivel: 0.22 + i * 0.015, desde: 2600 + i * 220, hasta: 1500 });
    },
    ficha: () => {
      nota(0, 820, { hasta: 240, dura: 0.07, nivel: 0.5, onda: 'triangle' });
      soplo(0, { dura: 0.025, nivel: 0.4, desde: 2600, hasta: 1300 });
    },
    comer: () => {
      nota(0, 620, { hasta: 170, dura: 0.09, nivel: 0.55, onda: 'triangle' });
      nota(0.07, 940, { hasta: 320, dura: 0.06, nivel: 0.35, onda: 'triangle' });
      soplo(0, { dura: 0.05, nivel: 0.45, desde: 1800, hasta: 800 });
    },
    dado: () => {
      for (const [cuando, nivel] of [[0, 0.5], [0.09, 0.42], [0.2, 0.36], [0.29, 0.26], [0.4, 0.2], [0.47, 0.14]]) {
        nota(cuando, 480 + Math.random() * 320, { hasta: 180, dura: 0.05, nivel, onda: 'triangle' });
        soplo(cuando, { dura: 0.03, nivel: nivel * 0.7, desde: 3000, hasta: 1600 });
      }
    },
    moneda: () => {
      campana(0, 1760, 0.16, 0.3);
      campana(0.06, 2349, 0.14, 0.4);
    },
    turno: () => {
      campana(0, 659, 0.24);
      campana(0.13, 988, 0.24);
    },
    tic: () => nota(0, 1250, { hasta: 900, dura: 0.03, nivel: 0.16, onda: 'square' }),
    mensaje: () => nota(0, 520, { hasta: 880, dura: 0.09, nivel: 0.2 }),
    sentarse: () => {
      nota(0, 300, { hasta: 420, dura: 0.1, nivel: 0.3, onda: 'triangle' });
      campana(0.08, 784, 0.14, 0.3);
    },
    listo: () => {
      campana(0, 587, 0.18, 0.3);
      campana(0.08, 880, 0.2, 0.45);
    },
    error: () => {
      nota(0, 196, { hasta: 150, dura: 0.11, nivel: 0.3, onda: 'triangle' });
      nota(0.13, 165, { hasta: 120, dura: 0.14, nivel: 0.3, onda: 'triangle' });
    },
    agua: () => {
      soplo(0, { dura: 0.45, nivel: 0.42, tipo: 'lowpass', desde: 2600, hasta: 300, ataque: 0.015 });
      nota(0.12, 380, { hasta: 760, dura: 0.12, nivel: 0.12 });
      nota(0.22, 460, { hasta: 980, dura: 0.1, nivel: 0.1 });
    },
    explosion: () => {
      soplo(0, { dura: 0.7, nivel: 0.8, tipo: 'lowpass', desde: 1600, hasta: 70 });
      nota(0, 120, { hasta: 38, dura: 0.5, nivel: 0.7 });
    },
    victoria: () => {
      [523, 659, 784, 1047].forEach((frecuencia, i) => campana(i * 0.11, frecuencia, 0.24, 0.6));
      [523, 659, 784, 1047, 1319].forEach((frecuencia) => campana(0.52, frecuencia, 0.13, 1.3));
    },
    derrota: () => [440, 392, 330, 262].forEach((frecuencia, i) => campana(i * 0.16, frecuencia, 0.17, 0.5)),
    empate: () => [494, 587, 494].forEach((frecuencia, i) => campana(i * 0.15, frecuencia, 0.18, 0.5)),
  };

  const PULSOS = { turno: 22, comer: 14, error: [16, 40, 16], explosion: [36, 24, 60], victoria: [26, 50, 26, 50, 70] };

  function vibrar(pulso) {
    if (callado || document.hidden || !navigator.vibrate || navigator.userActivation?.hasBeenActive === false) return;
    try {
      navigator.vibrate(pulso);
    } catch {
      return;
    }
  }

  function tocar(nombre) {
    if (PULSOS[nombre]) vibrar(PULSOS[nombre]);
    if (callado || !contexto || contexto.state !== 'running' || document.hidden) return;
    try {
      PARTITURA[nombre]?.();
    } catch {
      return;
    }
  }

  async function recordar() {
    try {
      callado = (await trebello.prefs.get('silencio')) === true;
    } catch {
      callado = false;
    }
    return callado;
  }

  function callar(valor) {
    callado = Boolean(valor);
    Promise.resolve(trebello.prefs.set('silencio', callado)).catch(() => {});
    return callado;
  }

  if (typeof window !== 'undefined') for (const evento of ['pointerdown', 'keydown']) window.addEventListener?.(evento, despertar, { capture: true, passive: true });

  return { tocar, vibrar, recordar, callar, callado: () => callado, nombres: Object.keys(PARTITURA) };
})();

const Efectos = (() => {
  const CLASICA = 'cubic-bezier(.2,.8,.2,1)';
  const TIPOS = {
    suave: { rigidez: 170, amortiguacion: 26 },
    vivo: { rigidez: 260, amortiguacion: 20 },
    rebote: { rigidez: 240, amortiguacion: 13 },
    firme: { rigidez: 420, amortiguacion: 38 },
  };
  const muelles = new Map();
  const vivas = new Set();
  const altos = new WeakMap();
  let ritmo = 1;
  let capa = null;

  const reducido = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const quieto = () => reducido() || document.hidden;
  const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));

  function muelle(tipo = 'suave') {
    const { rigidez, amortiguacion, masa = 1 } = typeof tipo === 'string' ? TIPOS[tipo] ?? TIPOS.suave : tipo;
    const clave = `${rigidez}|${amortiguacion}|${masa}`;
    if (muelles.has(clave)) return muelles.get(clave);
    const w0 = Math.sqrt(rigidez / masa);
    const zeta = amortiguacion / (2 * Math.sqrt(rigidez * masa));
    const en = (t) => {
      if (zeta < 1) {
        const wd = w0 * Math.sqrt(1 - zeta * zeta);
        return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
      }
      return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
    };
    let fin = 0.12;
    for (let t = 0; t < 3; t += 0.01) if (Math.abs(en(t) - 1) > 0.004) fin = t + 0.02;
    const progreso = (p) => (p >= 1 ? 1 : p <= 0 ? 0 : en(p * fin));
    const pasos = 28;
    const curva = `linear(${Array.from({ length: pasos + 1 }, (_nada, i) => Number(progreso(i / pasos).toFixed(4))).join(',')})`;
    const resultado = { ms: Math.round(fin * 1000), curva, progreso };
    muelles.set(clave, resultado);
    return resultado;
  }

  const admiteCurva = () => window.CSS?.supports?.('transition-timing-function', 'linear(0, 1)') ?? false;

  function animar(nodo, cuadros, { ms, muelle: tipo, curva, retraso = 0, sumar = false, veces = 1, dejar = false } = {}) {
    if (!nodo?.animate || quieto()) return Promise.resolve();
    const fisica = tipo ? muelle(tipo) : null;
    const duracion = ms ?? fisica?.ms ?? 260;
    const animacion = nodo.animate(cuadros, {
      duration: duracion,
      delay: retraso,
      iterations: veces,
      easing: curva ?? (fisica && admiteCurva() ? fisica.curva : CLASICA),
      fill: dejar ? 'both' : 'backwards',
      composite: sumar ? 'add' : 'replace',
    });
    animacion.playbackRate = ritmo;
    vivas.add(animacion);
    const limpiar = () => vivas.delete(animacion);
    return Promise.race([animacion.finished.catch(() => {}), esperar((duracion * veces + retraso) * 1.5 + 200)]).then(limpiar);
  }

  function terminar() {
    for (const animacion of [...vivas]) {
      try {
        animacion.finish();
      } catch {
        animacion.cancel();
      }
    }
    vivas.clear();
    capa?.querySelectorAll('.fx-vuelo').forEach((nodo) => nodo.remove());
  }

  function ponerRitmo(valor) {
    ritmo = valor;
    for (const animacion of vivas) animacion.playbackRate = valor;
  }

  function pausa(ms) {
    return quieto() ? Promise.resolve() : esperar(ms / ritmo);
  }

  function lienzo() {
    if (!capa?.isConnected) {
      capa = document.createElement('div');
      capa.className = 'fx-capa';
      capa.setAttribute('aria-hidden', 'true');
      (document.querySelector('.mz') ?? document.body).append(capa);
    }
    return capa;
  }

  function centro(cosa) {
    if (!cosa) return null;
    if (typeof cosa.x === 'number' && typeof cosa.getBoundingClientRect !== 'function' && cosa.width === undefined) return { x: cosa.x, y: cosa.y, ancho: cosa.ancho ?? 0, alto: cosa.alto ?? 0, giro: cosa.giro ?? 0 };
    const caja = cosa.getBoundingClientRect ? cosa.getBoundingClientRect() : cosa;
    const ancho = cosa.offsetWidth || caja.width;
    const alto = cosa.offsetHeight || caja.height;
    return { x: caja.left + caja.width / 2, y: caja.top + caja.height / 2, ancho, alto, giro: cosa.nodeType ? angulo(cosa) : 0 };
  }

  function angulo(nodo) {
    const valor = getComputedStyle(nodo).rotate;
    return valor && valor !== 'none' ? parseFloat(valor) || 0 : 0;
  }

  function trayectoria(desde, hasta, { arco = 0, giro = 0, vueltas = 0, escala = 1, progreso = (p) => p, pasos = 22, alzar = 0 } = {}) {
    const dx = desde.x - hasta.x;
    const dy = desde.y - hasta.y;
    const largo = Math.hypot(dx, dy) || 1;
    const alto = arco * Math.min(largo, 420);
    return Array.from({ length: pasos + 1 }, (_nada, i) => {
      const t = i / pasos;
      const p = progreso(t);
      const falta = 1 - p;
      const bomba = Math.max(0, 4 * Math.min(1, Math.max(0, p)) * (1 - Math.min(1, Math.max(0, p))));
      return {
        x: dx * falta,
        y: dy * falta - alto * bomba,
        giro: giro * falta + vueltas * 360 * falta,
        escala: escala + (1 - escala) * p + alzar * bomba,
        offset: t,
      };
    });
  }

  const cuadrosDe = (puntos) => puntos.map((punto) => ({ translate: `${punto.x.toFixed(2)}px ${punto.y.toFixed(2)}px`, rotate: `${punto.giro.toFixed(2)}deg`, scale: punto.escala.toFixed(4), offset: punto.offset }));

  function asir(nodo) {
    const { rotate, scale, transform } = getComputedStyle(nodo);
    const sumar = nodo.getAnimations().some((una) => una.effect.getKeyframes().some((cuadro) => cuadro.transform));
    const propio = transform === 'none' ? '' : transform;
    const marco = new DOMMatrix(`rotate(${parseFloat(rotate) || 0}deg) scale(${scale === 'none' ? 1 : scale.replace(' ', ',')}) ${sumar ? propio : ''}`).inverse();
    return (puntos, opciones) => animar(nodo, puntos.map(({ x = 0, y = 0, giro = 0, escala = 1, offset }) => {
      const lugar = marco.transformPoint({ x, y, w: 0 });
      return { transform: `translate(${lugar.x.toFixed(2)}px,${lugar.y.toFixed(2)}px) rotate(${giro.toFixed(2)}deg) scale(${escala.toFixed(4)}) ${sumar ? '' : propio}`, ...(offset !== undefined && { offset }) };
    }), { ...opciones, sumar });
  }

  const mover = (nodo, puntos, opciones) => (!nodo || quieto() ? Promise.resolve() : asir(nodo)(puntos, opciones));

  const parado = () => Promise.resolve();

  function preparar(nodo, desde, { arco = 0, muelle: tipo = 'suave', retraso = 0, vueltas = 0, alzar = 0.06, ms } = {}) {
    const origen = centro(desde);
    const destino = centro(nodo);
    if (!origen || !destino) return parado;
    const escala = origen.ancho && destino.ancho ? origen.ancho / destino.ancho : 1;
    if (Math.hypot(origen.x - destino.x, origen.y - destino.y) < 0.6 && Math.abs(escala - 1) < 0.01 && Math.abs(origen.giro - destino.giro) < 0.3) return null;
    if (quieto()) return parado;
    const fisica = muelle(tipo);
    const puntos = trayectoria(origen, destino, { arco, giro: origen.giro - destino.giro, vueltas, escala, alzar, progreso: fisica.progreso });
    const lanzar = asir(nodo);
    return () => {
      const vuelo = lanzar(puntos, { ms: ms ?? fisica.ms, curva: 'linear', retraso });
      nodo.classList.add('fx-alto');
      altos.set(nodo, vuelo);
      return vuelo.then(() => altos.get(nodo) === vuelo && nodo.classList.remove('fx-alto'));
    };
  }

  const llevar = (nodo, desde, opciones) => (preparar(nodo, desde, opciones) ?? parado)();

  function flip(raices, cambiar, { clave = 'fx', arco = 0, muelle: tipo = 'suave', escalonado = 0, entra, sale, alLlegar } = {}) {
    const zonas = [raices].flat().filter(Boolean);
    const recoger = () => {
      const mapa = new Map();
      for (const zona of zonas) for (const nodo of zona.querySelectorAll(`[data-${clave}]`)) mapa.set(nodo.dataset[clave], nodo);
      return mapa;
    };
    const antes = new Map();
    for (const [id, nodo] of recoger()) antes.set(id, { nodo, punto: centro(nodo) });
    cambiar();
    const despues = recoger();
    for (const { nodo } of antes.values()) {
      if (nodo.style.translate) nodo.style.translate = '';
      nodo.classList.remove('fx-cogida');
    }
    const salidas = [];
    for (const [id, nodo] of despues) {
      const previo = antes.get(id);
      const retraso = salidas.length * escalonado;
      const origen = previo ? previo.punto : typeof entra === 'function' ? entra(nodo, id) : entra;
      const lanzar = origen ? preparar(nodo, origen, { arco: previo ? arco : arco || 0.12, muelle: tipo, retraso }) ?? (previo ? null : parado) : () => aparecer(nodo, { retraso });
      if (lanzar) salidas.push(() => lanzar().then(() => origen && alLlegar?.(nodo, id)));
    }
    for (const [id, { nodo, punto }] of antes) {
      if (despues.has(id)) continue;
      const destino = centro(typeof sale === 'function' ? sale(nodo, id) : sale);
      const retraso = salidas.length * escalonado;
      salidas.push(() => despedir(nodo, punto, destino, { arco: arco || 0.1, retraso }));
    }
    return Promise.all(salidas.map((salir) => salir()));
  }

  function colocarVuelo(nodo, punto) {
    const vuelo = document.createElement('div');
    vuelo.className = 'fx-vuelo';
    vuelo.style.cssText = `left:${punto.x - punto.ancho / 2}px;top:${punto.y - punto.alto / 2}px;width:${punto.ancho}px;height:${punto.alto}px`;
    const copia = nodo.isConnected ? nodo.cloneNode(true) : nodo;
    copia.removeAttribute('id');
    copia.style.cssText += ';position:absolute;inset:0;margin:0;translate:none;rotate:none;width:100%;height:100%';
    vuelo.append(copia);
    lienzo().append(vuelo);
    return vuelo;
  }

  function despedir(nodo, punto, destino, { arco = 0.1, retraso = 0, muelle: tipo = 'suave' } = {}) {
    if (quieto()) return Promise.resolve();
    const meta = centro(destino);
    const vuelo = colocarVuelo(nodo, punto);
    const quitar = () => vuelo.remove();
    if (!meta) return animar(vuelo, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.7 }], { ms: 220, retraso, dejar: true }).then(quitar);
    return vueloHasta(vuelo, punto, meta, { arco, retraso, muelle: tipo, apagar: true }).then(quitar);
  }

  function vueloHasta(vuelo, desde, hasta, { arco, retraso, muelle: tipo, apagar, vueltas = 0, giro = 0 }) {
    const fisica = muelle(tipo);
    const escala = desde.ancho && hasta.ancho ? hasta.ancho / desde.ancho : 1;
    const puntos = trayectoria({ x: 0, y: 0 }, { x: 0, y: 0 }, { progreso: fisica.progreso }).map((base) => {
      const p = fisica.progreso(base.offset);
      const limite = Math.min(1, Math.max(0, p));
      const dx = hasta.x - desde.x;
      const dy = hasta.y - desde.y;
      return {
        x: dx * p,
        y: dy * p - arco * Math.min(Math.hypot(dx, dy), 420) * 4 * limite * (1 - limite),
        giro: desde.giro + (hasta.giro - desde.giro + giro + vueltas * 360) * p,
        escala: 1 + (escala - 1) * p,
        offset: base.offset,
      };
    });
    const cuadros = cuadrosDe(puntos).map((cuadro) => ({ ...cuadro, opacity: apagar && cuadro.offset > 0.75 ? Math.max(0, (1 - cuadro.offset) * 4) : 1 }));
    return animar(vuelo, cuadros, { ms: fisica.ms, curva: 'linear', retraso, dejar: true });
  }

  function volar(nodo, desde, hasta, { arco = 0.18, retraso = 0, muelle: tipo = 'suave', vueltas = 0, giro = 0, apagar = false } = {}) {
    const origen = centro(desde ?? nodo);
    const destino = centro(hasta);
    if (!origen || !destino || quieto()) return Promise.resolve();
    if (!nodo.isConnected && nodo.dataset?.ancho) origen.ancho = Number(nodo.dataset.ancho);
    const vuelo = colocarVuelo(nodo, origen);
    return vueloHasta(vuelo, origen, destino, { arco, retraso, muelle: tipo, apagar, vueltas, giro }).then(() => vuelo.remove());
  }

  function aparecer(nodo, { retraso = 0, muelle: tipo = 'vivo' } = {}) {
    return animar(nodo, [{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1 }], { muelle: tipo, retraso });
  }

  async function voltear(nodo, cambiar, { ms = 300, retraso = 0, eje = 'Y' } = {}) {
    if (quieto()) {
      cambiar?.();
      return;
    }
    await animar(nodo, [{ transform: `perspective(700px) rotate${eje}(0deg) translateZ(0)` }, { transform: `perspective(700px) rotate${eje}(90deg) translateZ(26px)` }], { ms: ms / 2, curva: 'cubic-bezier(.5,0,.9,.6)', retraso, sumar: nodo.classList.contains('fx-alto') });
    cambiar?.();
    await animar(nodo, [{ transform: `perspective(700px) rotate${eje}(-90deg) translateZ(26px)` }, { transform: `perspective(700px) rotate${eje}(0deg) translateZ(0)` }], { ms: ms / 2, curva: 'cubic-bezier(.1,.5,.3,1)', sumar: nodo.classList.contains('fx-alto') });
  }

  function sacudir(nodo, fuerza = 7) {
    return mover(nodo, [0, -1, 0.9, -0.7, 0.5, -0.25, 0].map((parte) => ({ x: parte * fuerza })), { ms: 380, curva: 'ease-out' });
  }

  function latir(nodo, fuerza = 0.12) {
    return animar(nodo, [{ scale: 1 }, { scale: 1 + fuerza }, { scale: 1 }], { ms: 360, curva: 'cubic-bezier(.3,1.6,.5,1)' });
  }

  function posar(nodo) {
    return mover(nodo, [{ y: -16, escala: 1.12 }, {}], { muelle: 'rebote' });
  }

  function onda(donde, { color = 'currentColor', tam = 90, ms = 620 } = {}) {
    const punto = centro(donde);
    if (!punto || quieto()) return Promise.resolve();
    const aro = document.createElement('span');
    aro.className = 'fx-onda fx-vuelo';
    aro.style.cssText = `left:${punto.x - tam / 2}px;top:${punto.y - tam / 2}px;width:${tam}px;height:${tam}px;color:${color}`;
    lienzo().append(aro);
    return animar(aro, [{ scale: 0.2, opacity: 0.9 }, { scale: 1.5, opacity: 0 }], { ms, curva: 'cubic-bezier(.1,.7,.3,1)', dejar: true }).then(() => aro.remove());
  }

  function brillar(nodo, { color = '#ffe9a8', ms = 900 } = {}) {
    if (quieto() || !nodo) return Promise.resolve();
    const luz = document.createElement('span');
    luz.className = 'fx-brillo';
    luz.style.setProperty('--luz', color);
    nodo.append(luz);
    return animar(luz, [{ opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1.05, offset: 0.35 }, { opacity: 0, scale: 1.35 }], { ms, curva: 'ease-out', dejar: true }).then(() => luz.remove());
  }

  function destello(nodo) {
    if (quieto() || !nodo) return Promise.resolve();
    const barra = document.createElement('span');
    barra.className = 'fx-destello';
    barra.append(document.createElement('i'));
    nodo.append(barra);
    return animar(barra.firstChild, [{ translate: '-130% 0' }, { translate: '230% 0' }], { ms: 700, curva: 'ease-in-out', dejar: true }).then(() => barra.remove());
  }

  function contar(nodo, desde, hasta, { ms = 700, formato = String } = {}) {
    const inicio = Number(desde) || 0;
    const fin = Number(hasta) || 0;
    if (quieto() || inicio === fin) {
      nodo.textContent = formato(fin);
      return Promise.resolve();
    }
    return new Promise((listo) => {
      const arranque = performance.now();
      const paso = (ahora) => {
        const p = Math.min(1, (ahora - arranque) / (ms / ritmo));
        nodo.textContent = formato(Math.round(inicio + (fin - inicio) * (1 - (1 - p) ** 3)));
        if (p < 1 && nodo.isConnected) requestAnimationFrame(paso);
        else {
          nodo.textContent = formato(fin);
          listo();
        }
      };
      requestAnimationFrame(paso);
    });
  }

  const PALETAS = {
    confeti: ['#e2452f', '#f4b52e', '#2f7f86', '#f7efdc', '#5a4bd1', '#3c9a5b'],
    chispas: ['#fff3c4', '#ffd25e', '#ff9f2e'],
    agua: ['#d9f4ff', '#8fd8f5', '#4fb3df'],
    humo: ['#6b6470', '#8d8792', '#4c4650'],
    polvo: ['#f1e2c4', '#d9c39a'],
    fuego: ['#fff0b8', '#ffb52e', '#f2602a', '#a82a1e'],
  };
  const RECETAS = {
    confeti: { cuantas: 90, vida: 2.6, fuerza: 620, abre: 1.1, gravedad: 620, roce: 1.5, tam: 9 },
    chispas: { cuantas: 26, vida: 0.7, fuerza: 420, abre: 6.3, gravedad: 380, roce: 2.6, tam: 3 },
    agua: { cuantas: 34, vida: 0.95, fuerza: 380, abre: 1.4, gravedad: 980, roce: 0.6, tam: 5 },
    humo: { cuantas: 14, vida: 1.5, fuerza: 70, abre: 1.6, gravedad: -60, roce: 1.2, tam: 24 },
    polvo: { cuantas: 12, vida: 0.55, fuerza: 110, abre: 6.3, gravedad: 40, roce: 3.5, tam: 5 },
    fuego: { cuantas: 34, vida: 0.8, fuerza: 260, abre: 6.3, gravedad: -120, roce: 2.8, tam: 14 },
  };
  let motas = [];
  let tela = null;
  let pincel = null;
  let bucle = 0;
  let anterior = 0;

  function ajustarTela() {
    const densidad = Math.min(2, window.devicePixelRatio || 1);
    const ancho = lienzo().clientWidth || window.innerWidth;
    const alto = lienzo().clientHeight || window.innerHeight;
    if (tela.width !== Math.round(ancho * densidad) || tela.height !== Math.round(alto * densidad)) {
      tela.width = Math.round(ancho * densidad);
      tela.height = Math.round(alto * densidad);
    }
    pincel.setTransform(densidad, 0, 0, densidad, 0, 0);
  }

  function particulas(tipo, donde, { colores, cuantas, angulo: rumbo = -Math.PI / 2, fuerza = 1 } = {}) {
    const punto = centro(donde);
    const receta = RECETAS[tipo];
    if (!punto || !receta || quieto()) return;
    if (!tela?.isConnected) {
      tela = document.createElement('canvas');
      tela.className = 'fx-motas';
      lienzo().append(tela);
      pincel = tela.getContext('2d');
    }
    if (!pincel) return;
    ajustarTela();
    const gama = colores ?? PALETAS[tipo];
    const total = Math.min(cuantas ?? receta.cuantas, 260 - motas.length);
    for (let i = 0; i < total; i += 1) {
      const giro = rumbo + (Math.random() - 0.5) * receta.abre;
      const empuje = receta.fuerza * fuerza * (0.35 + Math.random() * 0.75);
      motas.push({
        tipo,
        x: punto.x + (Math.random() - 0.5) * Math.min(punto.ancho, 80) * 0.6,
        y: punto.y + (Math.random() - 0.5) * Math.min(punto.alto, 80) * 0.4,
        vx: Math.cos(giro) * empuje,
        vy: Math.sin(giro) * empuje,
        edad: 0,
        vida: receta.vida * (0.6 + Math.random() * 0.6),
        tam: receta.tam * (0.6 + Math.random() * 0.8),
        giro: Math.random() * 6.3,
        baile: 2 + Math.random() * 6,
        color: gama[Math.floor(Math.random() * gama.length)],
        gravedad: receta.gravedad,
        roce: receta.roce,
      });
    }
    if (!bucle) {
      anterior = performance.now();
      bucle = requestAnimationFrame(pintarMotas);
    }
  }

  function pintarMotas(ahora) {
    const dt = Math.min(0.04, (ahora - anterior) / 1000);
    anterior = ahora;
    pincel.clearRect(0, 0, tela.width, tela.height);
    motas = motas.filter((mota) => (mota.edad += dt) < mota.vida);
    for (const mota of motas) {
      const freno = Math.exp(-mota.roce * dt);
      mota.vx *= freno;
      mota.vy = mota.vy * freno + mota.gravedad * dt;
      mota.x += mota.vx * dt;
      mota.y += mota.vy * dt;
      const queda = 1 - mota.edad / mota.vida;
      pincel.fillStyle = mota.color;
      pincel.globalAlpha = Math.min(1, queda * 2.2);
      pincel.globalCompositeOperation = 'source-over';
      if (mota.tipo === 'confeti') {
        pincel.save();
        pincel.translate(mota.x + Math.sin(mota.edad * mota.baile) * 8, mota.y);
        pincel.rotate(mota.giro + mota.edad * mota.baile);
        pincel.scale(1, Math.cos(mota.edad * mota.baile * 2.2));
        pincel.fillRect(-mota.tam / 2, -mota.tam * 0.32, mota.tam, mota.tam * 0.64);
        pincel.restore();
      } else if (mota.tipo === 'chispas') {
        pincel.globalCompositeOperation = 'lighter';
        pincel.strokeStyle = mota.color;
        pincel.lineWidth = mota.tam * queda;
        pincel.lineCap = 'round';
        pincel.beginPath();
        pincel.moveTo(mota.x, mota.y);
        pincel.lineTo(mota.x - mota.vx * 0.035, mota.y - mota.vy * 0.035);
        pincel.stroke();
      } else {
        const crece = mota.tipo === 'humo' ? 1 + (1 - queda) * 1.4 : mota.tipo === 'fuego' ? 0.4 + queda * 0.8 : queda * 0.7 + 0.3;
        if (mota.tipo === 'humo') pincel.globalAlpha = queda * 0.35;
        if (mota.tipo === 'fuego') pincel.globalCompositeOperation = 'lighter';
        pincel.beginPath();
        pincel.arc(mota.x, mota.y, mota.tam * crece, 0, 6.2832);
        pincel.fill();
      }
    }
    pincel.globalAlpha = 1;
    if (motas.length && !document.hidden) bucle = requestAnimationFrame(pintarMotas);
    else {
      bucle = 0;
      motas = [];
      pincel.clearRect(0, 0, tela.width, tela.height);
    }
  }

  function fiesta() {
    const caja = lienzo().getBoundingClientRect();
    const { arriba, alto } = Nucleo.visible();
    const y = arriba + alto * 0.55;
    particulas('confeti', { x: caja.width * 0.08, y }, { angulo: -1.05, fuerza: 1.35, cuantas: 70 });
    particulas('confeti', { x: caja.width * 0.92, y }, { angulo: -2.1, fuerza: 1.35, cuantas: 70 });
    setTimeout(() => particulas('confeti', { x: caja.width / 2, y: arriba + alto * 0.3 }, { fuerza: 0.8, cuantas: 60 }), 420);
  }

  const CARAS = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
  const PINTAS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };

  function dado({ tam = 52, valor = 1, etiqueta } = {}) {
    const nodo = document.createElement('span');
    nodo.className = 'fx-dado';
    nodo.style.setProperty('--d', `${tam}px`);
    nodo.setAttribute('role', 'img');
    const sombra = document.createElement('span');
    sombra.className = 'fx-dado-sombra';
    const cubo = document.createElement('span');
    cubo.className = 'fx-cubo';
    for (let cara = 1; cara <= 6; cara += 1) {
      const lado = document.createElement('span');
      lado.className = 'fx-cara';
      lado.dataset.cara = String(cara);
      for (const hueco of PINTAS[cara]) {
        const punto = document.createElement('i');
        punto.style.gridArea = `${Math.ceil(hueco / 3)}/${((hueco - 1) % 3) + 1}`;
        lado.append(punto);
      }
      cubo.append(lado);
    }
    nodo.append(sombra, cubo);
    const postura = (cara, extra = 0) => `rotateX(${CARAS[cara][0] + extra}deg) rotateY(${CARAS[cara][1] + extra}deg)`;
    const fijar = (cara) => {
      cubo.style.transform = `rotateX(-14deg) rotateY(12deg) ${postura(cara)}`;
      nodo.setAttribute('aria-label', etiqueta ? etiqueta(cara) : String(cara));
      nodo.dataset.valor = String(cara);
    };
    fijar(valor);
    async function tirar(cara, { retraso = 0 } = {}) {
      const giro = 720 + Math.floor(Math.random() * 2) * 360;
      const antes = cubo.style.transform;
      fijar(cara);
      if (quieto()) return;
      const lateral = (Math.random() - 0.5) * tam * 1.6;
      setTimeout(() => Sonido.tocar('dado'), retraso);
      await Promise.all([
        animar(cubo, [{ transform: antes }, { transform: `rotateX(-14deg) rotateY(12deg) rotateX(${giro}deg) rotateY(${giro}deg) rotateZ(${giro / 2}deg) ${postura(cara)}` }], { ms: 900, retraso, curva: 'cubic-bezier(.15,.65,.25,1)' }),
        animar(
          nodo,
          [
            { translate: `${lateral}px ${-tam * 2.4}px`, scale: 1.25 },
            { translate: `${lateral * 0.5}px 0px`, scale: 1, offset: 0.34, easing: 'ease-out' },
            { translate: `${lateral * 0.3}px ${-tam * 0.7}px`, scale: 1.08, offset: 0.55, easing: 'ease-in' },
            { translate: `${lateral * 0.1}px 0px`, scale: 1, offset: 0.74, easing: 'ease-out' },
            { translate: `${lateral * 0.03}px ${-tam * 0.16}px`, scale: 1.02, offset: 0.86, easing: 'ease-in' },
            { translate: '0px 0px', scale: 1 },
          ],
          { ms: 900, retraso, curva: 'linear' },
        ),
      ]);
    }
    return { nodo, tirar, fijar };
  }

  class Cola {
    constructor(pintar, { maximo = 2, limite = 5000, alRitmo = () => {}, alSaltar = () => {}, alFallar = () => {} } = {}) {
      Object.assign(this, { pintar, maximo, limite, alRitmo, alSaltar, alFallar, pendientes: [], ultimo: -1, activa: false, cerrada: false });
    }

    meter(foto, eventos = []) {
      if (this.cerrada || (Number.isFinite(foto.seq) && foto.seq < this.ultimo)) return this.trabajo;
      if (Number.isFinite(foto.seq)) this.ultimo = foto.seq;
      this.pendientes.push({ foto, eventos });
      if (this.activa) {
        this.alRitmo(1 + this.pendientes.length * 0.9);
        if (this.pendientes.length > this.maximo) this.alSaltar();
        return this.trabajo;
      }
      this.trabajo = this.vaciar();
      return this.trabajo;
    }

    async vaciar() {
      this.activa = true;
      while (this.pendientes.length && !this.cerrada) {
        const salto = this.pendientes.length > this.maximo;
        const paso = salto ? { foto: this.pendientes.at(-1).foto, eventos: [] } : this.pendientes.shift();
        if (salto) this.pendientes.length = 0;
        this.alRitmo(1 + this.pendientes.length * 0.9);
        let aviso;
        try {
          const plazo = new Promise((listo) => (aviso = setTimeout(() => listo('tarde'), this.limite)));
          if ((await Promise.race([this.pintar(paso.foto, paso.eventos, { salto }), plazo])) === 'tarde') this.alSaltar();
        } catch (error) {
          this.alFallar(error);
        } finally {
          clearTimeout(aviso);
        }
      }
      this.activa = false;
      this.alRitmo(1);
    }

    cerrar() {
      this.cerrada = true;
      this.pendientes.length = 0;
    }
  }

  const CSS_FX = `
.fx-fijo,[data-pieza]{touch-action:none}
.fx-lupa{position:fixed;left:0;top:0;width:138px;height:138px;will-change:transform}
.fx-lupa-vidrio{position:absolute;inset:0;border-radius:50%;overflow:hidden;background:var(--j,#333);border:4px solid #ffd668;box-shadow:0 0 0 2px rgb(20 10 0/.6),0 18px 30px -8px rgb(0 0 0/.65)}
.fx-lupa-lienzo{position:absolute;left:0;top:0;transform-origin:0 0;container-type:size}
.fx-lupa-rotulo{position:absolute;left:50%;top:-14px;translate:-50% 0;padding:.15rem .7rem;border-radius:99px;background:#ffd668;color:#2b1a05;font:800 .95rem/1.3 var(--t-font)}
.fx-lupa-rotulo:empty{display:none}
.fx-capa{position:fixed;inset:0;pointer-events:none;z-index:60;overflow:hidden;contain:strict}
.fx-motas{position:absolute;inset:0;width:100%;height:100%}
.fx-vuelo{position:absolute;will-change:transform}
.fx-onda{border-radius:50%;border:3px solid currentColor}
.fx-brillo{position:absolute;inset:-35%;border-radius:50%;pointer-events:none;background:radial-gradient(closest-side,var(--luz),transparent);mix-blend-mode:screen;z-index:3}
.fx-destello{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;z-index:3}
.fx-destello i{position:absolute;inset:-20% auto -20% 0;width:45%;background:linear-gradient(100deg,transparent,rgb(255 255 255/.65),transparent);transform:skewX(-14deg)}
.fx-alto{z-index:60!important}
.fx-cogida{z-index:80!important;cursor:grabbing;scale:1.08;transition:scale .15s}
.fx-dado{position:relative;display:inline-block;width:var(--d);height:var(--d);perspective:calc(var(--d)*7)}
.fx-dado-sombra{position:absolute;left:-6%;right:-6%;bottom:-16%;height:34%;border-radius:50%;background:radial-gradient(closest-side,rgb(0 0 0/.45),transparent)}
.fx-cubo{position:absolute;inset:0;transform-style:preserve-3d}
.fx-cara{position:absolute;inset:0;display:grid;grid:repeat(3,1fr)/repeat(3,1fr);place-items:center;padding:13%;border-radius:17%;background:radial-gradient(circle at 35% 28%,#fffdf6,#efe4cd 78%,#dccdae);box-shadow:inset 0 0 0 1px rgb(90 60 20/.22),inset 0 -3px 6px rgb(90 60 20/.2);backface-visibility:hidden}
.fx-cara i{width:78%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 40% 32%,#4a3c55,#16111d 70%)}
.fx-cara[data-cara="1"] i{width:120%;background:radial-gradient(circle at 40% 32%,#f0705a,#b3261a 70%)}
.fx-cara[data-cara="1"]{transform:translateZ(calc(var(--d)/2))}
.fx-cara[data-cara="2"]{transform:rotateY(90deg) translateZ(calc(var(--d)/2))}
.fx-cara[data-cara="3"]{transform:rotateX(90deg) translateZ(calc(var(--d)/2))}
.fx-cara[data-cara="4"]{transform:rotateX(-90deg) translateZ(calc(var(--d)/2))}
.fx-cara[data-cara="5"]{transform:rotateY(-90deg) translateZ(calc(var(--d)/2))}
.fx-cara[data-cara="6"]{transform:rotateY(180deg) translateZ(calc(var(--d)/2))}
`;

  return { muelle, animar, terminar, ponerRitmo, pausa, lienzo, centro, trayectoria, mover, llevar, flip, volar, despedir, aparecer, voltear, sacudir, latir, posar, onda, brillar, destello, contar, particulas, fiesta, dado, Cola, reducido, css: CSS_FX };
})();
