const Dados = (() => {
  const TINTA = '#1d1a2b';
  const PINTAS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };

  const cara = (valor, x = 0, y = 0, lado = 20, { papel = '#fffaf0', tinta = TINTA, giro = 0 } = {}) => {
    const paso = lado * 0.27;
    const radio = lado * (valor === 1 ? 0.15 : 0.105);
    return `<g transform="translate(${x + lado / 2} ${y + lado / 2}) rotate(${giro})"><rect x="${-lado / 2}" y="${-lado / 2}" width="${lado}" height="${lado}" rx="${lado * 0.22}" fill="${papel}" stroke="${tinta}" stroke-width="${lado * 0.075}"/>${PINTAS[valor].map(([a, b]) => `<circle cx="${(a * paso).toFixed(1)}" cy="${(b * paso).toFixed(1)}" r="${radio.toFixed(1)}" fill="${valor === 1 ? '#c2331f' : tinta}"/>`).join('')}</g>`;
  };

  const fila = (valores, opciones) => `<svg viewBox="-1 -1 ${valores.length * 22} 22" aria-hidden="true">${valores.map((valor, i) => cara(valor, i * 22, 0, 20, opciones)).join('')}</svg>`;

  Nucleo.estilo('dd-estilo', `
.dd-fila svg{display:block;height:100%;max-width:100%;overflow:visible}
.dd-tapete{position:relative;border-radius:20px;background:radial-gradient(120% 90% at 50% 10%,rgb(255 255 255/.2),transparent 60%),repeating-linear-gradient(45deg,rgb(0 0 0/.05) 0 2px,transparent 2px 5px),var(--dd-pano,#1f6b4a);box-shadow:inset 0 0 0 3px #7a4a26,inset 0 0 0 4.5px rgb(255 226 170/.5),inset 0 8px 18px rgb(0 0 0/.55),0 5px 10px -3px rgb(0 0 0/.5)}
.dd .dd-dado{position:relative;display:grid;place-items:center;min-width:44px;min-height:44px;padding:0;border:0;background:none;border-radius:16px;touch-action:manipulation;cursor:pointer}
.dd .dd-dado:disabled{cursor:default;opacity:1}
.dd .dd-dado:focus-visible{outline:3px solid #ffd668;outline-offset:1px}
.dd-dado .fx-dado{pointer-events:none;transition:filter .2s,opacity .2s}
.dd-quieto .fx-dado{opacity:.4;filter:saturate(.4)}
.dd-mando{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px;min-height:46px}
.dd .dd-mando .mz-boton{min-height:46px;padding:.2rem .5rem;white-space:nowrap}
.dd-mando .mz-boton:disabled{opacity:.62}
@container (min-aspect-ratio:1/1){.dd-mando{grid-auto-flow:row;grid-auto-rows:46px;gap:5px;min-height:97px;align-content:end}.dd .dd-mando .mz-boton{min-height:44px;font-size:.9rem}}
@media (prefers-reduced-motion:no-preference){
.dd-mece .fx-dado{animation:dd-mece 1.3s ease-in-out infinite}
@keyframes dd-mece{50%{transform:translateY(-4px) rotate(5deg)}}
}
`);

  function mandar(api, mando, lista) {
    const firma = JSON.stringify(lista.map(({ id, etiqueta, inactiva, primaria }) => [id, etiqueta, inactiva, primaria]));
    if (mando.dataset.firma !== firma) {
      const enfocada = mando.contains(document.activeElement) ? document.activeElement.dataset.accion : null;
      mando.dataset.firma = firma;
      mando.replaceChildren(...lista.map((orden) => {
        const boton = api.el('button', { type: 'button', class: `mz-boton ${orden.primaria ? 'mz-oro' : ''}`, disabled: orden.inactiva, data: { accion: orden.id }, onclick: () => boton.alPulsar() }, orden.etiqueta);
        return boton;
      }));
      if (enfocada) [...mando.children].find((boton) => boton.dataset.accion === enfocada)?.focus({ preventScroll: true });
    }
    lista.forEach((orden, i) => (mando.children[i].alPulsar = orden.alPulsar));
  }

  return { TINTA, cara, fila, mandar };
})();
