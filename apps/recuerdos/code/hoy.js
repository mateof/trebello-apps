const ctx = trebello.context;
const style = document.createElement('style');
style.textContent = `
.rc{display:flex;flex-direction:column;gap:1rem}
.rc h2{margin:0;font-size:1.1rem}
.rc h3{margin:0;font-size:1rem;color:var(--t-app)}
.rc-year{display:flex;flex-direction:column;gap:.5rem}
.rc-grid{display:grid;gap:.5rem;grid-template-columns:repeat(auto-fill,minmax(min(100%,14rem),1fr))}
.rc-card{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.75rem;display:flex;flex-direction:column;gap:.35rem}
.rc-card strong{overflow-wrap:anywhere}
.rc-card small{color:var(--t-muted)}
.rc-card button{align-self:flex-start;min-height:2.5rem;padding:0 .8rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-sunken);color:var(--t-fg);font:inherit;cursor:pointer}
.rc-empty{color:var(--t-muted);text-align:center;padding:2rem .5rem}
`;
document.head.append(style);

function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value);
  }
  for (const child of children.flat()) if (child !== null && child !== undefined && child !== false) node.append(child instanceof Node ? child : String(child));
  return node;
}

async function render() {
  const [memories, settings] = await Promise.all([trebello.records.list('recuerdos', { order: 'anios', limit: 500 }), ctx.collections.ajustes.can.read ? trebello.records.list('ajustes', { limit: 1 }) : { items: [] }]);
  const base = String((settings.items[0] && settings.items[0].data.urlImmich) || '').replace(/\/+$/, '');
  const groups = new Map();
  for (const item of memories.items) {
    const list = groups.get(item.data.anios) || [];
    list.push(item);
    groups.set(item.data.anios, list);
  }
  const card = (item) =>
    el(
      'div',
      { class: 'rc-card' },
      el('strong', {}, `${item.data.favorito ? '★ ' : ''}${item.data.archivo || T.untitled}`),
      el('small', {}, [trebello.format.dateTime(item.data.fecha), item.data.tipo, item.data.lugar].filter(Boolean).join(' · ')),
      base && item.data.assetId ? el('button', { type: 'button', onclick: () => void trebello.ui.openUrl(`${base}/photos/${encodeURIComponent(item.data.assetId)}`) }, T.open) : null,
    );
  trebello.root.replaceChildren(
    el(
      'div',
      { class: 'rc' },
      el('h2', {}, T.title),
      groups.size
        ? [...groups.entries()].sort((a, b) => a[0] - b[0]).map(([years, items]) => el('section', { class: 'rc-year' }, el('h3', {}, items[0].data.titulo), el('div', { class: 'rc-grid' }, items.map(card))))
        : el('p', { class: 'rc-empty' }, T.empty),
      base ? null : el('p', { class: 'rc-empty' }, T.noUrl),
    ),
  );
}

await render();
trebello.on('change', () => void render());
