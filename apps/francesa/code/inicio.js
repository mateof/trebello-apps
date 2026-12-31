await Baraja.recordar();
await Mesa.iniciar({
  tema: 'baraja',
  titulo: T['app.titulo'],
  lema: T['app.lema'],
  adorno: () => {
    const abanico = document.createDocumentFragment();
    abanico.append(...['h12', 'p1', 'd13', 't11'].map((carta) => Baraja.carta(carta, { clave: false })));
    return abanico;
  },
});
