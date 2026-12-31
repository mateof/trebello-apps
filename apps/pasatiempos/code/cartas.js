const Solitario = (() => {
  const LETRAS = 'phdt';
  const COPIAS = ['', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ORDEN_DE_PALOS = [0, 1, 3, 2];

  const barajar = (cartas, semilla) => Azar.crear(`baraja:${semilla}`).barajar(cartas);
  const valor = (carta) => (carta % 13) + 1;
  const palo = (carta) => Math.floor(carta / 13) % 4;
  const roja = (carta) => palo(carta) === 1 || palo(carta) === 2;
  const nombre = (carta) => `${LETRAS[palo(carta)]}${valor(carta)}${COPIAS[Math.floor(carta / 52)]}`;
  const alterna = (carta, encima) => valor(carta) === valor(encima) + 1 && roja(carta) !== roja(encima);
  const partir = (jugada) => ({ de: jugada.slice(0, 2), a: jugada.slice(2, 4), n: parseInt(jugada.slice(4), 36) });
  const juntar = (de, a, n = 1) => `${de}${a}${n.toString(36)}`;
  const indice = (monton) => Number(monton[1]);

  function copiar(estado) {
    const copia = { ...estado };
    for (const [clave, dato] of Object.entries(copia)) if (Array.isArray(dato)) copia[clave] = dato.map((parte) => (Array.isArray(parte) ? [...parte] : parte));
    return copia;
  }

  function subible(carta, bases) {
    return bases[palo(carta)] === valor(carta) - 1;
  }

  function subidaSegura(carta, bases) {
    if (!subible(carta, bases)) return false;
    const contrarios = roja(carta) ? [0, 3] : [1, 2];
    return valor(carta) <= 2 || contrarios.every((otro) => bases[otro] >= valor(carta) - 1);
  }

  const TROZO = 91;
  const PRIMERA = 35;
  const letra = (cifra) => String.fromCharCode(PRIMERA + cifra + (PRIMERA + cifra >= 92 ? 1 : 0));
  const cifra = (texto, puesto) => {
    const codigo = texto.charCodeAt(puesto);
    return codigo - PRIMERA - (codigo > 92 ? 1 : 0);
  };

  function escribir(montones, jugada, sola = false) {
    const { de, a, n } = partir(jugada);
    const total = ((montones.indexOf(de) * montones.length + montones.indexOf(a)) * 13 + n - 1) * 2 + Number(sola);
    return letra(Math.floor(total / TROZO)) + letra(total % TROZO);
  }

  function leer(montones, texto) {
    const lista = [];
    for (let puesto = 0; puesto + 1 < texto.length; puesto += 2) {
      const total = cifra(texto, puesto) * TROZO + cifra(texto, puesto + 1);
      const resto = Math.floor(total / 2);
      const par = Math.floor(resto / 13);
      lista.push({ jugada: juntar(montones[Math.floor(par / montones.length)], montones[par % montones.length], (resto % 13) + 1), sola: total % 2 === 1 });
    }
    return lista;
  }

  function repetir(motor, opciones, jugadas) {
    return jugadas.reduce((estado, jugada) => motor.mover(estado, jugada), motor.empezar(opciones));
  }

  return { LETRAS, ORDEN_DE_PALOS, barajar, valor, palo, roja, nombre, alterna, copiar, partir, juntar, indice, subible, subidaSegura, escribir, leer, repetir };
})();
