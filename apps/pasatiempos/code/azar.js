const Azar = (() => {
  function huella(texto) {
    let a = 0x9e3779b9;
    let b = 0x243f6a88;
    let c = 0xb7e15162;
    let d = 0xdeadbeef;
    for (let i = 0; i < texto.length; i += 1) {
      const letra = texto.charCodeAt(i);
      a = b ^ Math.imul(a ^ letra, 597399067);
      b = c ^ Math.imul(b ^ letra, 2869860233);
      c = d ^ Math.imul(c ^ letra, 951274213);
      d = a ^ Math.imul(d ^ letra, 2716044179);
    }
    a = Math.imul(c ^ (a >>> 18), 597399067);
    b = Math.imul(d ^ (b >>> 22), 2869860233);
    c = Math.imul(a ^ (c >>> 17), 951274213);
    d = Math.imul(b ^ (d >>> 19), 2716044179);
    return [(a ^ b ^ c ^ d) >>> 0, (b ^ a) >>> 0, (c ^ a) >>> 0, (d ^ a) >>> 0];
  }

  function crear(semilla) {
    let [a, b, c, d] = huella(String(semilla));
    const siguiente = () => {
      const suma = (((a + b) | 0) + d) | 0;
      d = (d + 1) | 0;
      a = b ^ (b >>> 9);
      b = (c + (c << 3)) | 0;
      c = (c << 21) | (c >>> 11);
      c = (c + suma) | 0;
      return (suma >>> 0) / 4294967296;
    };
    for (let i = 0; i < 12; i += 1) siguiente();
    const entero = (n) => Math.floor(siguiente() * n);
    const barajar = (lista) => {
      const copia = [...lista];
      for (let i = copia.length - 1; i > 0; i -= 1) {
        const j = entero(i + 1);
        [copia[i], copia[j]] = [copia[j], copia[i]];
      }
      return copia;
    };
    return { siguiente, entero, entre: (min, max) => min + entero(max - min + 1), probable: (parte) => siguiente() < parte, elegir: (lista) => lista[entero(lista.length)], barajar };
  }

  const dos = (n) => String(n).padStart(2, '0');
  const escribirDia = (fecha) => `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
  const leerDia = (dia) => {
    const [anio, mes, numero] = dia.split('-').map(Number);
    return new Date(anio, mes - 1, numero, 12);
  };

  function sumarDias(dia, cuantos) {
    const fecha = leerDia(dia);
    fecha.setDate(fecha.getDate() + cuantos);
    return escribirDia(fecha);
  }

  const diaDeLaSemana = (dia) => (leerDia(dia).getDay() + 6) % 7;
  const semillaDelReto = (juego, dia, nivel) => `reto:${juego}:${dia}:${nivel}`;
  const semillaNueva = () => Array.from({ length: 3 }, () => Math.floor(Math.random() * 2 ** 31).toString(36)).join('');

  function racha(dias, hoy) {
    const hechos = new Set(dias);
    const largoHasta = (dia) => {
      let largo = 0;
      for (let vuelta = dia; hechos.has(vuelta); vuelta = sumarDias(vuelta, -1)) largo += 1;
      return largo;
    };
    const actual = largoHasta(hechos.has(hoy) ? hoy : sumarDias(hoy, -1));
    const finales = [...hechos].filter((dia) => !hechos.has(sumarDias(dia, 1)));
    return { actual, mejor: Math.max(0, ...finales.map(largoHasta)) };
  }

  function deUnTiron(generador) {
    let paso = generador.next();
    while (!paso.done) paso = generador.next();
    return paso.value;
  }

  async function aRatos(generador, { ms = 10, seguir = () => true } = {}) {
    for (;;) {
      const tope = performance.now() + ms;
      do {
        const paso = generador.next();
        if (paso.done) return paso.value;
      } while (performance.now() < tope);
      await new Promise((listo) => setTimeout(listo, 0));
      if (!seguir()) return null;
    }
  }

  return { crear, dia: (fecha = new Date()) => escribirDia(fecha), leerDia, sumarDias, diaDeLaSemana, semillaDelReto, semillaNueva, racha, deUnTiron, aRatos };
})();
