(() => {
  const lineas = (clave, datos) => Nucleo.texto(`guia.trivial.${clave}`, datos);
  const FICHA = 'display:grid;place-items:center;border-radius:14px;color:#fff;font:800 15px/1.1 var(--t-font);text-align:center;box-shadow:0 0 0 2px rgb(255 255 255/.8),0 5px 10px rgb(0 0 0/.25)';

  function placa(e, contenido, x, y, { ancho, alto, fondo, tinta = '#fff', z = 5 }) {
    const nodo = e.el('span', {}, contenido);
    nodo.style.cssText = `${FICHA};background:${fondo};color:${tinta}`;
    return e.pon(nodo, x, y, { ancho, alto, z });
  }

  function categoria(e, id, x, y, lado = 46) {
    const dibujo = TrivialDibujos.dibujar(id);
    dibujo.style.cssText = `width:${lado * 0.68}px;height:${lado * 0.68}px`;
    return placa(e, dibujo, x, y, { ancho: lado, alto: lado, fondo: TrivialDibujos.CATEGORIAS[id].color });
  }

  const SITIOS = [[84, 112], [236, 112], [84, 164], [236, 164]];

  function tablero(e, pregunta, respuestas) {
    placa(e, pregunta, 185, 44, { ancho: 234, alto: 58, fondo: '#fffdf8', tinta: '#22163f' });
    return respuestas.map((respuesta, i) => placa(e, respuesta, ...SITIOS[i], { ancho: 140, alto: 42, fondo: TrivialDibujos.TONOS[i] }));
  }

  function apunta(nodo, bien) {
    nodo.style.background = bien ? '#177a43' : '#8e231b';
  }

  async function responde(e) {
    const icono = categoria(e, 'nat', 160, 100, 92);
    await e.surge(icono);
    await e.espera(600);
    await e.mueve(icono, 34, 44, { escala: 0.5, ms: 420 });
    const placas = tablero(e, lineas('r.pregunta'), [1, 2, 3, 4].map((n) => lineas(`r.respuesta${n}`)));
    await Promise.all(placas.map((nodo) => e.surge(nodo)));
    await e.espera(700);
    await e.toca(...SITIOS[1]);
    e.sueltaDedo();
    await e.espera(400);
    apunta(placas[1], true);
    await e.late(placas[1], 1);
    e.confeti(...SITIOS[1]);
    await e.espera(1800);
  }

  async function corre(e) {
    const carril = (y, tono, letra) => {
      placa(e, '', 176, y, { ancho: 230, alto: 26, fondo: 'rgb(255 255 255/.22)', z: 2 });
      return placa(e, letra, 40, y, { ancho: 42, alto: 42, fondo: tono });
    };
    const primera = carril(62, '#2272d6', 'A');
    const segunda = carril(136, '#d8453b', 'B');
    await e.espera(500);
    await e.mueve(primera, 116, 62, { ms: 500 });
    e.rotulo('+190', 220, 62, { tono: 'bien', escala: 1.2 });
    await e.mueve(segunda, 236, 136, { ms: 1300 });
    e.rotulo('+125', 166, 136, { tono: 'oro' });
    await e.espera(1900);
  }

  async function encadena(e) {
    const premios = ['+0', '+10', '+20', '+30'];
    for (const [i, id] of ['geo', 'cie', 'art', 'dep'].entries()) {
      const x = 46 + i * 76;
      const nodo = categoria(e, id, x, 86, 56);
      await e.surge(nodo);
      e.rotulo(premios[i], x, 142, { tono: i ? 'bien' : 'claro' });
      await e.espera(420);
    }
    e.rotulo(lineas('r.racha'), 160, 28, { tono: 'oro', escala: 1.15 });
    await e.espera(1800);
  }

  async function remonta(e) {
    const barra = (y, ancho, tono, letra) => [placa(e, '', 58 + ancho / 2, y, { ancho, alto: 34, fondo: tono, z: 2 }), placa(e, letra, 32, y, { ancho: 36, alto: 36, fondo: tono })];
    const lider = barra(88, 176, '#d8453b', 'A');
    const otra = barra(146, 130, '#2272d6', 'B');
    e.rotulo(lineas('r.ultima'), 160, 30, { tono: 'oro' });
    await e.espera(900);
    e.rotulo('×2', 276, 146, { tono: 'bien', escala: 1.3 });
    await e.espera(700);
    await Promise.all([...lider.map((nodo) => e.mueve(nodo, e.donde(nodo).x, 146, { ms: 600 })), ...otra.map((nodo) => e.mueve(nodo, e.donde(nodo).x, 88, { ms: 600, arco: 8 }))]);
    e.confeti(160, 88);
    await e.espera(1800);
  }

  async function escribe(e) {
    const nota = placa(e, lineas('r.familia'), 104, 78, { ancho: 168, alto: 84, fondo: '#fffdf8', tinta: '#22163f' });
    await e.surge(nota);
    const mazo = [0, 1, 2].map((i) => placa(e, i === 2 ? '?' : '', 262 - i * 4, 112 - i * 5, { ancho: 74, alto: 98, fondo: '#5b36bd', z: 3 + i }));
    await e.espera(900);
    await e.mueve(nota, 254, 102, { escala: 0.35, arco: 34, ms: 760 });
    void e.quita(nota);
    await e.late(mazo[2], 1);
    e.rotulo(lineas('r.dentro'), 110, 152, { tono: 'bien' });
    await e.espera(1800);
  }

  const categorias = () => {
    const muestra = (id) => {
      const nodo = Nucleo.el('span', {}, TrivialDibujos.dibujar(id));
      nodo.style.cssText = `${FICHA};width:44px;height:44px;padding:6px;box-sizing:border-box;background:${TrivialDibujos.CATEGORIAS[id].color}`;
      return nodo;
    };
    return Guia.cartas(Object.keys(TrivialDibujos.CATEGORIAS).map((id) => ({ dibujo: muestra(id), pie: TrivialDibujos.nombreDe(id) })));
  };

  Guia.registrar('trivial', {
    pasos: [
      { id: 'responde', escena: responde },
      { id: 'corre', escena: corre },
      { id: 'encadena', escena: encadena },
      { id: 'remonta', escena: remonta },
      { id: 'escribe', escena: escribe, si: (opciones) => opciones.family === true },
    ],
    secciones: [
      { id: 'objetivo' },
      { id: 'preparacion', piezas: { categorias } },
      { id: 'turno' },
      { id: 'puntuacion' },
      { id: 'familia', icono: 'gente' },
      { id: 'final' },
      { id: 'consejos' },
      { id: 'creditos', icono: 'reglas' },
    ],
    mesa: [
      { id: 'count', inicial: 10, valores: [5, 10, 15, 20] },
      { id: 'level', inicial: 'mixed', valores: ['kids', 'easy', 'mixed', 'hard'] },
      { id: 'theme', inicial: 'all', valores: ['all', 'world', 'science', 'culture', 'sport', 'home'] },
      { id: 'seconds', inicial: 20, valores: [10, 20, 30, 45] },
      { id: 'family', inicial: false, valores: [true, false] },
    ],
    tiempo: false,
  });
})();
