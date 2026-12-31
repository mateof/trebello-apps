const Trazos = (() => {
  const LADO = 1024;
  const COLORES = ['#fffdf7', '#23212c', '#8b8f9c', '#e23b3b', '#f58a1f', '#ffd02e', '#7cc936', '#1f8a4c', '#4cc3f0', '#2a63d6', '#8647c9', '#f277b2', '#8a5430', '#f6c79b'];
  const GROSORES = [8, 18, 40, 84];
  const BASE = 91;
  const MEDIO = 44;
  const ESCAPE = 89;
  const DETALLE = 1.6;
  const PARECIDO = 120;
  const TRAMO_MS = 12;

  const letra = (n) => String.fromCharCode(n < 57 ? n + 35 : n + 36);
  const cifra = (codigo) => (codigo < 92 ? codigo - 35 : codigo - 36);
  const absoluto = ({ x, y }) => letra(Math.floor(x / BASE)) + letra(x % BASE) + letra(Math.floor(y / BASE)) + letra(y % BASE);

  function codificar(puntos, desde) {
    let antes = desde;
    let salida = '';
    for (const punto of puntos) {
      const [dx, dy] = antes ? [punto.x - antes.x, punto.y - antes.y] : [Infinity, Infinity];
      if (!antes) salida += absoluto(punto);
      else if (Math.abs(dx) > MEDIO || Math.abs(dy) > MEDIO) salida += letra(ESCAPE) + absoluto(punto);
      else salida += letra(dx + MEDIO) + letra(dy + MEDIO);
      antes = punto;
    }
    return salida;
  }

  function descifrar(marcas, desde) {
    const puntos = [];
    let i = 0;
    let ultimo = desde;
    const leer = () => cifra(marcas.charCodeAt(i++));
    const entero = () => ({ x: Math.min(LADO - 1, leer() * BASE + leer()), y: Math.min(LADO - 1, leer() * BASE + leer()) });
    while (i < marcas.length) {
      const queda = marcas.length - i;
      const salto = !ultimo || cifra(marcas.charCodeAt(i)) >= ESCAPE;
      if (salto && queda < (ultimo ? 5 : 4)) break;
      if (!salto && queda < 2) break;
      if (salto && ultimo) i += 1;
      ultimo = salto ? entero() : { x: ultimo.x + leer() - MEDIO, y: ultimo.y + leer() - MEDIO };
      puntos.push(ultimo);
    }
    return puntos;
  }

  function simplificar(puntos) {
    if (puntos.length < 3) return puntos;
    const deja = new Uint8Array(puntos.length);
    deja[0] = 1;
    deja[puntos.length - 1] = 1;
    const tramos = [[0, puntos.length - 1]];
    while (tramos.length) {
      const [a, b] = tramos.pop();
      const [p, q] = [puntos[a], puntos[b]];
      const largo = Math.hypot(q.x - p.x, q.y - p.y);
      let peor = 0;
      let donde = 0;
      for (let i = a + 1; i < b; i += 1) {
        const { x, y } = puntos[i];
        const lejos = largo ? Math.abs((q.x - p.x) * (p.y - y) - (p.x - x) * (q.y - p.y)) / largo : Math.hypot(x - p.x, y - p.y);
        if (lejos > peor) [peor, donde] = [lejos, i];
      }
      if (peor <= DETALLE) continue;
      deja[donde] = 1;
      tramos.push([a, donde], [donde, b]);
    }
    return puntos.filter((_punto, i) => deja[i]);
  }

  function leer(trazo) {
    const color = cifra(trazo.charCodeAt(1)) % COLORES.length;
    if (trazo[0] === 'f') return { relleno: true, color, puntos: descifrar(trazo.slice(2)) };
    return { color, grosor: cifra(trazo.charCodeAt(2)) % GROSORES.length, puntos: descifrar(trazo.slice(3)) };
  }

  const nuevo = (color, grosor, puntos) => `s${letra(color)}${letra(grosor)}${codificar(puntos)}`;
  const mancha = (color, punto) => `f${letra(color)}${absoluto(punto)}`;

  function lienzo(nodo) {
    nodo.width = LADO;
    nodo.height = LADO;
    const visible = nodo.getContext('2d', { willReadFrequently: true });
    let g = visible;
    let aparte = null;
    let faltan = [];
    let cuadro = 0;
    let pluma = null;

    function limpiar(transparente = false) {
      cancelAnimationFrame(cuadro);
      faltan = [];
      g = visible;
      vaciar(transparente);
    }

    function vaciar(transparente = false) {
      pluma = null;
      g.clearRect(0, 0, LADO, LADO);
      if (transparente) return;
      g.fillStyle = COLORES[0];
      g.fillRect(0, 0, LADO, LADO);
    }

    function empezar({ color, grosor }) {
      pluma = { color: COLORES[color], ancho: GROSORES[grosor], antes: null };
    }

    function seguir(punto) {
      if (!pluma) return;
      const { antes } = pluma;
      g.strokeStyle = pluma.color;
      g.fillStyle = pluma.color;
      g.lineWidth = pluma.ancho;
      g.lineCap = 'round';
      g.beginPath();
      if (antes) {
        g.moveTo(antes.x, antes.y);
        g.lineTo(punto.x, punto.y);
        g.stroke();
      } else {
        g.arc(punto.x, punto.y, pluma.ancho / 2, 0, Math.PI * 2);
        g.fill();
      }
      pluma.antes = punto;
    }

    function rellenar(punto, color) {
      const imagen = g.getImageData(0, 0, LADO, LADO);
      const datos = imagen.data;
      const tinta = [1, 3, 5].map((i) => parseInt(COLORES[color].slice(i, i + 2), 16));
      const inicio = (punto.y * LADO + punto.x) * 4;
      const fondo = [datos[inicio], datos[inicio + 1], datos[inicio + 2]];
      if (tinta.every((valor, i) => Math.abs(valor - fondo[i]) < 3)) return;
      const vistos = new Uint8Array(LADO * LADO);
      const igual = (i) => !vistos[i] && Math.abs(datos[i * 4] - fondo[0]) + Math.abs(datos[i * 4 + 1] - fondo[1]) + Math.abs(datos[i * 4 + 2] - fondo[2]) < PARECIDO;
      const pendientes = [punto.y * LADO + punto.x];
      while (pendientes.length) {
        const i = pendientes.pop();
        if (!igual(i)) continue;
        const fila = Math.floor(i / LADO) * LADO;
        let a = i;
        let b = i;
        while (a > fila && igual(a - 1)) a -= 1;
        while (b < fila + LADO - 1 && igual(b + 1)) b += 1;
        for (let j = a; j <= b; j += 1) vistos[j] = 1;
        for (const otra of [-LADO, LADO]) {
          if (a + otra < 0 || a + otra >= vistos.length) continue;
          for (let j = a; j <= b; j += 1) if (igual(j + otra) && (j === b || !igual(j + otra + 1))) pendientes.push(j + otra);
        }
      }
      const pintar = (i) => {
        [datos[i * 4], datos[i * 4 + 1], datos[i * 4 + 2]] = tinta;
      };
      for (let i = 0; i < vistos.length; i += 1) {
        if (!vistos[i]) continue;
        pintar(i);
        const columna = i % LADO;
        if (columna > 0 && !vistos[i - 1]) pintar(i - 1);
        if (columna < LADO - 1 && !vistos[i + 1]) pintar(i + 1);
        if (i >= LADO && !vistos[i - LADO]) pintar(i - LADO);
        if (i < vistos.length - LADO && !vistos[i + LADO]) pintar(i + LADO);
      }
      g.putImageData(imagen, 0, 0);
    }

    function pintar(trazo) {
      const leido = leer(trazo);
      if (leido.relleno) {
        if (leido.puntos[0]) rellenar(leido.puntos[0], leido.color);
        return;
      }
      empezar(leido);
      leido.puntos.forEach(seguir);
    }

    function poner(trazo) {
      if (faltan.length) faltan.push(trazo);
      else pintar(trazo);
    }

    function avanzar() {
      const tope = performance.now() + TRAMO_MS;
      while (faltan.length && performance.now() < tope) pintar(faltan.shift());
      if (faltan.length) {
        cuadro = requestAnimationFrame(avanzar);
        return;
      }
      g = visible;
      g.drawImage(aparte.canvas, 0, 0);
    }

    function todo(trazos) {
      cancelAnimationFrame(cuadro);
      aparte ??= Object.assign(document.createElement('canvas'), { width: LADO, height: LADO }).getContext('2d', { willReadFrequently: true });
      g = aparte;
      vaciar();
      faltan = trazos.slice(trazos.lastIndexOf('x') + 1);
      avanzar();
    }

    return { nodo, limpiar, empezar, seguir, rellenar, poner, todo, ocupado: () => faltan.length > 0 };
  }

  return { LADO, COLORES, GROSORES, codificar, descifrar, simplificar, leer, nuevo, mancha, lienzo };
})();
