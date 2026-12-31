const ResolverSpider = (() => {
  const mejorPrimero = (uno, otro) => otro.nota - uno.nota;

  function* buscar(inicio, { haz = 60, hondura = 45 } = {}) {
    let frontera = [{ estado: inicio, pasos: [] }];
    let nodos = 0;
    for (;;) {
      const raices = frontera.map(({ estado, pasos }) => ({ ...MotorSpider.nodoDe(estado), estado, pasos }));
      const vistos = new Set(raices.map(MotorSpider.huella));
      let mejores = raices;
      let actuales = raices;
      const historia = (nodo) => {
        let raiz = nodo;
        while (raiz.previo) raiz = raiz.previo;
        return { raiz, tramo: MotorSpider.pasosHasta(nodo) };
      };
      for (let paso = 0; paso < hondura && actuales.length; paso += 1) {
        const nuevos = [];
        for (const nodo of actuales) {
          for (const hijo of MotorSpider.hijos(nodo)) {
            const nombre = MotorSpider.huella(hijo);
            if (vistos.has(nombre)) continue;
            vistos.add(nombre);
            nodos += 1;
            if (hijo.completas === 8) {
              const { raiz, tramo } = historia(hijo);
              return { gana: true, nodos, pasos: [...raiz.pasos, ...tramo] };
            }
            nuevos.push(hijo);
          }
          yield;
        }
        actuales = nuevos.sort(mejorPrimero).slice(0, haz);
        mejores = [...mejores, ...actuales].sort(mejorPrimero).slice(0, haz);
      }
      if (!raices[0].estado.mazo.length) return { gana: null, nodos };
      frontera = mejores.map((nodo) => {
        const { raiz, tramo } = historia(nodo);
        const antes = tramo.reduce(MotorSpider.mover, raiz.estado);
        const { estado, pasos } = MotorSpider.rellenar(antes);
        return { estado: MotorSpider.mover(estado, 'mzcc1'), pasos: [...raiz.pasos, ...tramo, ...pasos, 'mzcc1'] };
      });
    }
  }

  return { buscar };
})();
