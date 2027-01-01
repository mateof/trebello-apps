(() => {
  const LADO = 560;
  const ESCALA = LADO / 1000;
  const PLACA = 'display:grid;place-items:center;box-sizing:border-box;border-radius:14px;font:800 15px/1.1 var(--t-font);text-align:center;box-shadow:0 0 0 2px rgb(255 255 255/.8),0 5px 10px rgb(0 0 0/.25)';
  const ajeno = (clave) => Nucleo.texto(`guia.trivial.r.${clave}`);

  function dibujo(e, marcado, x, y, tam, z = 6) {
    const grafico = Nucleo.dibujo(marcado);
    grafico.style.cssText = 'display:block;width:100%;height:100%;overflow:visible';
    return e.pon(e.el('span', {}, grafico), x, y, { ancho: tam, alto: tam, z });
  }

  function trozo(e, casilla, x, y) {
    const centro = QuesitosDibujos.lugar(casilla);
    const [cx, cy] = [x - centro.x * ESCALA, y - centro.y * ESCALA];
    const sitio = (otra) => [cx + QuesitosDibujos.lugar(otra).x * ESCALA, cy + QuesitosDibujos.lugar(otra).y * ESCALA];
    return { nodo: dibujo(e, QuesitosDibujos.tablero(), cx, cy, LADO, 1), sitio };
  }

  const rueda = (e, tiene, [x, y], tam = 44, z = 7) => dibujo(e, QuesitosDibujos.rueda({ tiene, color: '#d8453b', iconos: tam > 60 }), x, y, tam, z);

  function placa(e, contenido, x, y, { ancho, alto, fondo, tinta = '#fff' }) {
    const nodo = e.el('span', {}, contenido);
    nodo.style.cssText = `${PLACA};background:${fondo};color:${tinta}`;
    return e.pon(nodo, x, y, { ancho, alto, z: 8 });
  }

  function categoria(id, lado = 44) {
    const { color, tinta, icono } = QuesitosDibujos.CATEGORIAS[id];
    const nodo = Nucleo.el('span', {}, TrivialDibujos.dibujar(icono));
    nodo.style.cssText = `${PLACA};width:${lado}px;height:${lado}px;padding:6px;background:${color};color:${tinta}`;
    return nodo;
  }

  async function anda(e, ficha, sitio, camino) {
    for (const casilla of camino) await e.mueve(ficha, ...sitio(casilla), { arco: 16, ms: 240 });
  }

  async function tira(e) {
    const { sitio } = trozo(e, 25, 160, 44);
    const ficha = rueda(e, '', sitio(25));
    const dado = e.dado(1, 44, 158, { z: 9 });
    await e.espera(500);
    await dado.tira(3);
    const destinos = QuesitosTablero.destinos(25, 3);
    const aros = destinos.map((casilla) => e.aro(...sitio(casilla), { tam: 48, tono: 'claro' }));
    await e.espera(700);
    await e.toca(...sitio(destinos[1]));
    e.sueltaDedo();
    await e.quita(aros);
    await anda(e, ficha, sitio, QuesitosTablero.camino(25, destinos[1], 3));
    await e.espera(1500);
  }

  async function responde(e) {
    const { sitio } = trozo(e, 29, 66, 110);
    rueda(e, '', sitio(29));
    await e.espera(500);
    const plancha = placa(e, ajeno('pregunta'), 206, 46, { ancho: 220, alto: 56, fondo: '#fffdf8', tinta: '#22163f' });
    const [una, otra] = [1, 2].map((n) => placa(e, ajeno(`respuesta${n}`), 208, 60 + n * 50, { ancho: 180, alto: 42, fondo: TrivialDibujos.TONOS[n - 1] }));
    await Promise.all([plancha, una, otra].map((nodo) => e.surge(nodo)));
    await e.espera(600);
    await e.toca(208, 160);
    e.sueltaDedo();
    otra.style.background = '#177a43';
    await e.late(otra, 1);
    e.confeti(208, 160);
    await e.espera(1700);
  }

  async function gana(e, camino) {
    const destino = camino.at(-1);
    const id = QuesitosTablero.categoria(destino);
    const { sitio } = trozo(e, destino, 84, 104);
    const ficha = rueda(e, '', sitio(camino[0]));
    const grande = rueda(e, '', [238, 100], 116);
    await e.espera(500);
    await anda(e, ficha, sitio, camino.slice(1));
    const suelto = e.pon(categoria(id, 40), ...sitio(destino), { z: 12 });
    await e.surge(suelto);
    await e.espera(400);
    await e.mueve(suelto, 238, 100, { arco: 40, ms: 700 });
    await e.quita(suelto, grande);
    rueda(e, id, [238, 100], 116);
    e.confeti(238, 100);
    await e.espera(1700);
  }

  async function especiales(e) {
    const primero = trozo(e, 28, 110, 100);
    const ficha = rueda(e, '', primero.sitio(27));
    const dado = e.dado(2, 252, 110, { z: 9 });
    await e.espera(500);
    await anda(e, ficha, primero.sitio, [28]);
    const otraVez = e.rotulo(Nucleo.texto('quesitos.g.otra'), 236, 46, { tono: 'oro' });
    await dado.tira(5);
    await e.espera(1100);
    await e.quita(primero.nodo, ficha, dado, otraVez);
    const { sitio } = trozo(e, 0, 88, 104);
    const otra = rueda(e, '', sitio(5));
    await anda(e, otra, sitio, [0]);
    placa(e, '', 242, 100, { ancho: 120, alto: 164, fondo: '#fffdf8' });
    await Promise.all([...QuesitosTablero.ORDEN].map((id, i) => e.surge(e.pon(categoria(id), 216 + (i % 2) * 52, 48 + Math.floor(i / 2) * 52, { z: 9 }))));
    await e.espera(1700);
  }

  async function final(e) {
    const { sitio } = trozo(e, 0, 104, 100);
    const ficha = rueda(e, QuesitosTablero.ORDEN, sitio(6), 64);
    await e.espera(500);
    await anda(e, ficha, sitio, [5, 0]);
    placa(e, '', 250, 100, { ancho: 64, alto: 168, fondo: '#fffdf8' });
    const cartas = ['h', 'e', 'a'].map((id, i) => e.pon(categoria(id), 250, 48 + i * 52, { z: 9 }));
    await Promise.all(cartas.map((nodo) => e.surge(nodo)));
    await e.toca(250, 100);
    e.sueltaDedo();
    await e.late(cartas[1], 1);
    e.confeti(...sitio(0), 24);
    await e.late(ficha, 2);
    await e.espera(1700);
  }

  const categorias = () => Guia.cartas([...QuesitosTablero.ORDEN].map((id) => ({ dibujo: categoria(id), pie: QuesitosDibujos.nombreDe(id) })));

  Guia.registrar('quesitos', {
    pasos: [
      { id: 'tira', escena: tira },
      { id: 'responde', escena: responde },
      { id: 'quesito', escena: (e) => gana(e, [35, 36, 37]) },
      { id: 'corta', escena: (e) => gana(e, [32, 31, 30]), si: (opciones) => opciones.length === 'short' },
      { id: 'especiales', escena: especiales },
      { id: 'final', escena: final },
      { id: 'escribe', escena: (e) => Guia.de('trivial').pasos.find(({ id }) => id === 'escribe').escena(e), si: (opciones) => opciones.family === true },
    ],
    secciones: [
      { id: 'objetivo' },
      { id: 'preparacion', piezas: { categorias } },
      { id: 'turno' },
      { id: 'especiales', icono: 'rayo' },
      { id: 'familia', icono: 'gente' },
      { id: 'final' },
      { id: 'consejos' },
      { id: 'creditos', icono: 'reglas' },
    ],
    mesa: [
      { id: 'length', inicial: 'full', valores: ['full', 'short'] },
      { id: 'level', inicial: 'mixed', valores: ['kids', 'easy', 'mixed', 'hard'] },
      { id: 'seconds', inicial: 30, valores: [10, 20, 30, 45] },
      { id: 'family', inicial: false, valores: [true, false] },
    ],
    tiempo: false,
  });
})();
