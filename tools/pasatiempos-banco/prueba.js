Object.assign(T, {
  'prueba.titulo': 'Cuenta hasta',
  'prueba.corto': 'Solo para probar',
  'prueba.lema': 'Toca los números en orden.',
});

Pasatiempos.registrar('prueba', {
  color: '#2f8f83',
  portada: () => '<rect width="320" height="240" fill="#2f8f83"/><circle cx="160" cy="120" r="64" fill="#fff"/><text x="160" y="146" font-size="74" font-weight="800" text-anchor="middle" fill="#1b2340" font-family="sans-serif">3</text>',
  niveles: [
    { id: 'facil', etiqueta: 'Hasta 3' },
    { id: 'normal', etiqueta: 'Hasta 6' },
  ],
  diario: 'normal',
  ajustes: [{ id: 'orden', etiqueta: 'Avisar si fallo', inicial: true }],
  ayuda: [{ titulo: 'En orden', texto: 'Toca el 1, luego el 2 y sigue hasta el final.' }],
  montar(raiz, api) {
    const total = api.nivel === 'facil' ? 3 : 6;
    const orden = api.azar.barajar(Array.from({ length: total }, (_nada, i) => i + 1));
    let puestos = api.estado?.puestos ?? 0;
    const rejilla = api.el('div', { style: { display: 'grid', 'grid-template-columns': 'repeat(3,1fr)', gap: '8px', width: 'min(90cqw,60cqh)', margin: 'auto', 'padding-top': '10cqh' } });
    raiz.replaceChildren(rejilla);
    const tocar = (numero) => {
      if (numero !== puestos + 1) {
        if (api.ajuste('orden')) api.mensaje('Ese no toca', { tono: 'mal' });
        return;
      }
      puestos = numero;
      api.sonar('ficha');
      api.apuntar({ puestos }, { progreso: puestos / total });
      pintar();
      if (puestos === total) void api.terminar({ ganada: true });
    };
    const pintar = () => {
      rejilla.replaceChildren(...orden.map((numero) => api.el('button', { type: 'button', 'data-numero': numero, disabled: numero <= puestos, onclick: () => tocar(numero) }, String(numero))));
      api.herramientas([
        { id: 'deshacer', icono: 'deshacer', etiqueta: 'Deshacer', inactiva: !api.puedeDeshacer(), alPulsar: () => ((puestos = api.deshacer().puestos), pintar()) },
        { id: 'pista', icono: 'idea', etiqueta: 'Pista', cuenta: api.pistas || null, alPulsar: () => (api.pista(), api.mensaje(`Busca el ${puestos + 1}`), pintar()) },
      ]);
    };
    if (!api.estado) api.guardar({ puestos });
    pintar();
    return {};
  },
});
