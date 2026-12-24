const ctx = trebello.context;
const can = (collection, grant) => Boolean(ctx.collections[collection] && ctx.collections[collection].can[grant]);
const FORMATS = ['ean13', 'ean8', 'upca', 'upce', 'code128', 'code39', 'code93', 'itf', 'qr', 'datamatrix'];
const BATCH = 25;

const money = (cents) => (trebello.format ? trebello.format.money(cents, 'EUR') : `${(cents / 100).toFixed(2)} €`);

const style = document.createElement('style');
style.textContent = `
.sk{display:flex;flex-direction:column;gap:1rem}
.sk h2{margin:0;font-size:1.1rem;font-weight:600}
.sk h3{margin:0;font-size:.95rem;font-weight:600}
.sk-top{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}
.sk-top h2{flex:1;min-width:10rem}
.sk-btn{display:inline-flex;align-items:center;justify-content:center;gap:.4rem;min-height:2.75rem;padding:0 .9rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;cursor:pointer}
.sk-btn:hover{border-color:var(--t-accent)}
.sk-btn:disabled{opacity:.5;cursor:default}
.sk-btn.primary{background:var(--t-accent);border-color:var(--t-accent);color:#fff}
.sk-btn.big{min-height:3.5rem;font-size:1.05rem;font-weight:600;width:100%}
.sk-btn.danger{color:var(--t-color-rose)}
.sk-card{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:1rem;display:flex;flex-direction:column;gap:.75rem}
.sk-field{display:flex;flex-direction:column;gap:.3rem;flex:1;min-width:8rem}
.sk-field span{font-size:.8rem;color:var(--t-muted)}
.sk input,.sk select{min-height:2.75rem;padding:0 .75rem;border-radius:calc(var(--t-radius) * .7);border:1px solid var(--t-border);background:var(--t-surface-sunken);color:var(--t-fg);font:inherit;width:100%;box-sizing:border-box}
.sk-line{display:flex;gap:.5rem;align-items:flex-end;flex-wrap:wrap}
.sk-hint{margin:0;color:var(--t-muted);font-size:.8rem}
.sk-stats{display:grid;gap:.5rem;grid-template-columns:repeat(auto-fit,minmax(7.5rem,1fr))}
.sk-stat{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.6rem .75rem}
.sk-stat small{display:block;color:var(--t-muted);font-size:.75rem}
.sk-stat strong{font-size:1.15rem}
.sk-list{display:flex;flex-direction:column;gap:.5rem}
.sk-item{display:flex;align-items:center;gap:.75rem;flex-wrap:wrap;border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:.65rem .75rem}
.sk-item.off{border-color:var(--t-color-amber)}
.sk-item.open{cursor:pointer;text-align:start;font:inherit;color:var(--t-fg);width:100%}
.sk-main{flex:1;min-width:11rem;display:flex;flex-direction:column;gap:.15rem}
.sk-main small{color:var(--t-muted);font-size:.8rem;overflow-wrap:anywhere}
.sk-main em{color:var(--t-muted)}
.sk-qty{display:inline-flex;align-items:center;gap:.25rem}
.sk-qty input{width:4.5rem;text-align:center;padding:0 .25rem}
.sk-qty .sk-btn{min-width:2.75rem;padding:0}
.sk-diff{min-width:6.5rem;font-size:.85rem;text-align:end}
.sk-diff b{display:block;font-size:1rem}
.sk-diff .plus{color:var(--t-color-green)}
.sk-diff .minus{color:var(--t-color-rose)}
.sk-reason{flex-basis:100%;display:flex;gap:.5rem;flex-wrap:wrap}
.sk-reason select{flex:1;min-width:10rem}
.sk-chips{display:flex;gap:.4rem;flex-wrap:wrap}
.sk-chip{min-height:2.25rem;padding:0 .8rem;border-radius:999px;border:1px solid var(--t-border);background:transparent;color:var(--t-fg);font:inherit;cursor:pointer}
.sk-chip[aria-pressed="true"]{background:var(--t-accent-soft);border-color:var(--t-accent)}
.sk-actions{display:flex;gap:.5rem;flex-wrap:wrap}
.sk-empty{color:var(--t-muted);text-align:center;padding:1.5rem .5rem}
`;
document.head.append(style);

function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key in node && key !== 'list') node[key] = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) if (child !== null && child !== undefined && child !== false) node.append(child instanceof Node ? child : String(child));
  return node;
}

function button(label, onclick, options = {}) {
  const node = el('button', { type: 'button', class: `sk-btn ${options.kind || ''}`.trim(), onclick, disabled: options.disabled, 'aria-label': options.aria });
  if (options.icon && trebello.ui.icon) node.append(trebello.ui.icon(options.icon, { size: 18 }));
  node.append(label);
  return node;
}

function today() {
  const now = new Date();
  return `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
}

async function listAll(collection, query) {
  if (trebello.records.listAll) return trebello.records.listAll(collection, query, { max: 10000 });
  const out = [];
  let cursor;
  do {
    const page = await trebello.records.list(collection, { ...query, limit: 200, cursor });
    out.push(...page.items);
    cursor = page.cursor;
  } while (cursor);
  return out;
}

async function productsByCode(codes) {
  const found = new Map();
  const unique = [...new Set(codes.filter(Boolean))];
  for (let at = 0; at < unique.length; at += 100) {
    const page = await listAll('productos', { where: { codigo: { $in: unique.slice(at, at + 100) } } });
    for (const item of page) found.set(item.data.codigo, item);
  }
  return found;
}
