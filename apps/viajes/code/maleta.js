const CATS = ['documentación', 'ropa', 'calzado', 'aseo', 'botiquín', 'electrónica', 'niños', 'playa y piscina', 'comida y viaje', 'otros'];
const CICON = { 'documentación': '🪪', 'ropa': '👕', 'calzado': '👟', 'aseo': '🧴', 'botiquín': '💊', 'electrónica': '🔌', 'niños': '🧸', 'playa y piscina': '🩱', 'comida y viaje': '🥪', 'otros': '📦' };
const mlCss = el('style', {}, `
  .ml-bar{height:10px;border-radius:999px;background:var(--t-surface-sunken);overflow:hidden;margin:6px 0 14px}
  .ml-bar>div{height:100%;background:var(--t-accent);transition:width .3s}
  .ml-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}
  .ml-item{display:flex;gap:10px;align-items:center;padding:6px 0;border-top:1px solid var(--t-border);cursor:pointer}
  .ml-item:first-of-type{border-top:0}
  .ml-item input{width:20px;height:20px;accent-color:var(--t-accent)}
  .ml-item.done span{text-decoration:line-through;opacity:.55}
  .ml-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
  .ml-tab{font:inherit;padding:4px 12px;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);cursor:pointer}
  .ml-tab.on{background:var(--t-accent);color:#fff;border-color:transparent}
  .ml-add{display:grid;grid-template-columns:2fr 1fr 1fr auto;gap:8px;margin-bottom:14px}
  @media (max-width:560px){.ml-add{grid-template-columns:1fr 1fr}}
`);
let who = 'all';
let hideDone = false;

async function renderMaleta(box, viaje) {
  const [items, base, people] = await Promise.all([all('equipaje', { where: { viaje: viaje.id } }), all('equipaje', { where: { plantilla: true } }), all('viajeros')]);
  const pname = new Map(people.map(p => [p.id, p.data.nombre]));
  const mine = items.filter(r => who === 'all' || (who === 'shared' ? !r.data.persona : r.data.persona === who));
  const done = mine.filter(r => r.data.hecho).length;
  const pct = mine.length ? Math.round(done / mine.length * 100) : 0;
  const canWrite = T.context.collections.equipaje?.can?.create;

  const head = el('div', { class: 'v-muted' }, done + ' de ' + mine.length + ' metidas (' + pct + ' %)');
  const bar = el('div', { class: 'ml-bar' }, el('div', { style: 'width:' + pct + '%' }));
  const tabs = el('div', { class: 'ml-tabs' },
    [['all', 'Todos'], ['shared', 'Común'], ...people.map(p => [p.id, p.data.nombre])].map(([id, label]) => el('button', { class: 'ml-tab' + (who === id ? ' on' : ''), onclick: () => { who = id; rerender(); } }, label)),
    el('label', { class: 'v-muted', style: 'margin-left:auto;display:flex;gap:6px;align-items:center' }, el('input', { type: 'checkbox', checked: hideDone, onchange: e => { hideDone = e.target.checked; rerender(); } }), 'Ocultar lo ya metido'));

  let add = null;
  if (canWrite) {
    const obj = el('input', { class: 'v-input', placeholder: 'Añadir objeto…' });
    const cat = el('select', { class: 'v-input' }, CATS.map(c => el('option', { value: c }, c)));
    const per = el('select', { class: 'v-input' }, el('option', { value: '' }, 'Común'), people.map(p => el('option', { value: p.id, selected: who === p.id }, p.data.nombre)));
    const save = async () => {
      const v = obj.value.trim();
      if (!v) return;
      try { await T.records.create('equipaje', { objeto: v, categoria: cat.value, persona: per.value || null, viaje: viaje.id, hecho: false, cantidad: 1, plantilla: false }); obj.value = ''; obj.focus(); }
      catch (e) { T.ui.toast(e.message, 'danger'); }
    };
    obj.addEventListener('keydown', e => { if (e.key === 'Enter') save(); });
    add = el('div', { class: 'ml-add' }, obj, cat, per, el('button', { class: 'v-btn primary', onclick: save }, 'Añadir'));
  }

  const actions = el('div', { class: 't-row', style: 'gap:8px;flex-wrap:wrap;margin-bottom:12px' });
  if (canWrite && base.length) actions.append(el('button', { class: 'v-btn', onclick: async e => {
    const have = new Set(items.map(r => (r.data.objeto || '').toLowerCase() + '|' + (r.data.persona || '')));
    const todo = base.filter(r => !have.has((r.data.objeto || '').toLowerCase() + '|' + (r.data.persona || '')));
    if (!todo.length) { T.ui.toast('La lista base ya está entera en este viaje', 'info'); return; }
    e.target.disabled = true;
    for (const r of todo) await T.records.create('equipaje', { objeto: r.data.objeto, categoria: r.data.categoria, persona: r.data.persona || null, cantidad: r.data.cantidad || 1, notas: r.data.notas || null, viaje: viaje.id, hecho: false, plantilla: false });
    T.ui.toast('Copiadas ' + todo.length + ' cosas de la lista base', 'success');
  } }, '📋 Cargar lista base (' + base.length + ')'));
  if (canWrite && done) actions.append(el('button', { class: 'v-btn', onclick: async e => {
    const b = e.target;
    if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = '¿Seguro? Pulsa otra vez'; setTimeout(() => { delete b.dataset.armed; b.textContent = '↩️ Maleta de vuelta (desmarcar)'; }, 4000); return; }
    b.disabled = true;
    for (const r of mine.filter(r => r.data.hecho)) await T.records.update('equipaje', r.id, { hecho: false });
  } }, '↩️ Maleta de vuelta (desmarcar)'));

  const byCat = new Map();
  for (const r of mine) { if (hideDone && r.data.hecho) continue; const c = r.data.categoria || 'otros'; if (!byCat.has(c)) byCat.set(c, []); byCat.get(c).push(r); }
  const cards = [...byCat.keys()].sort((a, b) => CATS.indexOf(a) - CATS.indexOf(b)).map(c => {
    const list = byCat.get(c).sort((a, b) => Number(a.data.hecho) - Number(b.data.hecho) || (a.data.objeto || '').localeCompare(b.data.objeto || '', 'es'));
    return el('div', { class: 't-card', style: 'padding:12px 14px' },
      el('div', { style: 'font-weight:600;margin-bottom:4px' }, (CICON[c] || '📦') + ' ' + c, el('span', { class: 'v-muted' }, '  ' + list.filter(r => r.data.hecho).length + '/' + list.length)),
      list.map(r => {
        const cb = el('input', { type: 'checkbox', checked: !!r.data.hecho, disabled: !T.context.collections.equipaje?.can?.update });
        cb.addEventListener('change', async () => { try { await T.records.update('equipaje', r.id, { hecho: cb.checked }); } catch (e) { cb.checked = !cb.checked; T.ui.toast(e.message, 'danger'); } });
        const extra = [r.data.cantidad > 1 ? '×' + r.data.cantidad : null, who === 'all' ? (r.data.persona ? pname.get(r.data.persona) : 'común') : null, r.data.notas].filter(Boolean).join(' · ');
        return el('label', { class: 'ml-item' + (r.data.hecho ? ' done' : '') }, cb, el('span', {}, r.data.objeto, extra ? el('span', { class: 'v-muted' }, ' · ' + extra) : null));
      }));
  });
  const empty = !mine.length ? emptyState(base.length ? 'Lista vacía. Pulsa «Cargar lista base» o añade cosas arriba.' : 'Lista vacía. Añade cosas arriba. Marca «Lista base» en las que repitas en todos los viajes (pestaña «Equipaje (tabla)»).') : null;
  box.replaceChildren(mlCss, head, bar, tabs, add || '', actions, empty || el('div', { class: 'ml-grid' }, cards));
}

