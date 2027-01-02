export function lobbyClashes(root) {
  return root.evaluate((lobby) => {
    const seen = (node) => node.checkVisibility() && node.getClientRects().length > 0;
    const inked = (node) => {
      if (!node.closest('.mz-barra-texto')) return node.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(node);
      return range.getBoundingClientRect();
    };
    const parts = [
      ...[...lobby.querySelectorAll('.mz-silla')].map((seat, i) => ({ name: `seat ${i + 1}`, nodes: [...seat.querySelectorAll('.mz-cara,.mz-chapa')] })),
      { name: 'code', nodes: [...lobby.querySelectorAll('.mz-tarjeta')] },
      ...[...lobby.querySelectorAll('.mz-botonera button')].map((button) => ({ name: button.ariaLabel, nodes: [button] })),
      { name: 'guide', nodes: [...lobby.querySelectorAll('.mz-ayuda')] },
      { name: 'character', nodes: [...lobby.querySelectorAll('.mz-personaje')] },
      { name: 'watchers', nodes: [...lobby.querySelectorAll('.mz-ver-mirones')] },
      { name: 'panel', nodes: [...lobby.querySelectorAll('.mz-mando')] },
      { name: 'title', nodes: [...lobby.querySelectorAll('.mz-barra-texto > *,.mz-barra > button')] },
    ].map(({ name, nodes }) => ({ name, boxes: nodes.filter(seen).map(inked) }));
    const over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
    const clashes = [];
    parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => a.boxes.some((one) => b.boxes.some((other) => over(one, other))) && clashes.push(`${a.name} over ${b.name}`)));
    const stage = lobby.querySelector('.mz-escenario') ?? lobby;
    const { left, right } = stage.getBoundingClientRect();
    for (const { name, boxes } of parts) if (boxes.some((box) => box.left < left - 1 || box.right > right + 1)) clashes.push(`${name} out of the table`);
    return clashes;
  });
}

export function blockedButtons(root) {
  return root.evaluate((lobby) =>
    [...lobby.querySelectorAll('.mz-botonera button,.mz-mando .mz-mando-filas button,.mz-ayuda button,.mz-personaje')].filter((button) => {
      if (!button.checkVisibility() || !button.getClientRects().length) return false;
      button.scrollIntoView({ block: 'center' });
      const { left, top, width, height } = button.getBoundingClientRect();
      const [x, y] = [left + width / 2, top + height / 2];
      return y > 0 && y < innerHeight && !button.contains(document.elementFromPoint(x, y));
    }).map((button) => button.ariaLabel || button.textContent),
  );
}
