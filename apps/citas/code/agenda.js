const ctx = trebello.context;
const DAY = 86400000;
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const weekdays = T.weekdays.split(',');
const months = T.months.split(',');
const STEP = 15;

const style = document.createElement('style');
style.textContent = `
.ag{display:flex;flex-direction:column;gap:1rem}
.ag-top{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}
.ag-top h2{flex:1;margin:0;font-size:1.05rem;min-width:9rem}
.ag-btn{display:inline-flex;align-items:center;justify-content:center;gap:.35rem;min-height:2.5rem;padding:0 .85rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;cursor:pointer}
.ag-btn.primary{background:var(--t-accent);border-color:var(--t-accent);color:#fff}
.ag-card{border:1px solid var(--t-border);border-radius:var(--t-radius);background:var(--t-surface-strong);padding:1rem;display:flex;flex-direction:column;gap:.6rem}
.ag-card h3{margin:0;font-size:.95rem}
.ag-list{display:flex;flex-direction:column;gap:.5rem}
.ag-item{display:flex;align-items:center;gap:.75rem;flex-wrap:wrap;padding:.6rem .75rem;border-radius:calc(var(--t-radius) * .7);background:var(--t-surface-sunken)}
.ag-item.off{opacity:.55}
.ag-time{font-weight:600;min-width:6.5rem}
.ag-main{flex:1;min-width:9rem;display:flex;flex-direction:column}
.ag-main small{color:var(--t-muted)}
.ag-slots{display:flex;gap:.4rem;flex-wrap:wrap}
.ag select{min-height:2.5rem;padding:0 .6rem;border-radius:.6rem;border:1px solid var(--t-border);background:var(--t-surface-sunken);color:var(--t-fg);font:inherit}
.ag-muted{color:var(--t-muted);font-size:.85rem;margin:0}
`;
document.head.append(style);

function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key in node && key !== 'value') node[key] = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) if (child !== null && child !== undefined && child !== false) node.append(child instanceof Node ? child : String(child));
  return node;
}

function button(label, onclick, kind, aria) {
  return el('button', { type: 'button', class: `ag-btn ${kind || ''}`.trim(), onclick, 'aria-label': aria }, label);
}

function startOfDay(ms) {
  const date = new Date(ms);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

const minuteOfDay = (ms) => {
  const date = new Date(ms);
  return date.getHours() * 60 + date.getMinutes();
};

let day = startOfDay(Date.now());
let serviceId = null;
const canCreate = ctx.collections.citas.can.create;
const canUpdate = ctx.collections.citas.can.update;

async function load() {
  const [services, hours, closures, bookings] = await Promise.all([
    trebello.records.listAll('servicios', { order: 'nombre' }),
    trebello.records.listAll('horario', {}),
    trebello.records.listAll('cierres', {}),
    trebello.records.listAll('citas', { where: { inicio: { $gte: day, $lt: day + DAY } }, order: 'inicio' }),
  ]);
  return { services: services.filter((item) => item.data.activo !== false), hours, closures, bookings };
}

async function setStatus(booking, status) {
  try {
    await trebello.records.update('citas', booking.id, { estado: status }, { expectedVersion: booking.version });
  } catch {
    trebello.ui.toast(T.conflict, 'danger');
  }
  await render();
}

async function book(service, minutes) {
  const date = new Date(day);
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), Math.floor(minutes / 60), minutes % 60).getTime();
  await trebello.ui.openRecord({ collection: 'citas', mode: 'create', initial: { servicio: service.id, inicio: start, fin: start + (Number(service.data.minutos) || 30) * 60000, estado: T.confirmed, origen: T.counter } });
}

async function render() {
  const data = await load();
  const date = new Date(day);
  const weekday = (date.getDay() + 6) % 7;
  const utcDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const closure = data.closures.find((item) => item.data.fecha === utcDay);
  const opening = openingOf(
    data.hours.map((item) => ({ weekday: weekdays.indexOf(item.data.dia), abre: item.data.abre, cierra: item.data.cierra })),
    weekday,
  );
  const live = data.bookings.filter((item) => item.data.estado === T.confirmed || item.data.estado === T.attended);
  const busy = live.map((item) => ({ from: minuteOfDay(item.data.inicio), to: minuteOfDay(item.data.fin || item.data.inicio + 30 * 60000) }));
  if (!serviceId || !data.services.some((item) => item.id === serviceId)) serviceId = data.services[0] ? data.services[0].id : null;
  const service = data.services.find((item) => item.id === serviceId) || null;
  const isToday = day === startOfDay(Date.now());
  const slots = service && !closure ? freeSlots(opening, busy, Number(service.data.minutos) || 30, STEP, isToday ? minuteOfDay(Date.now()) : undefined) : [];
  const names = new Map(data.services.map((item) => [item.id, item.data.nombre]));
  const select = el(
    'select',
    {
      'aria-label': T.service,
      onchange: (event) => {
        serviceId = event.target.value;
        void render();
      },
    },
    data.services.map((item) => el('option', { value: item.id, selected: item.id === serviceId }, `${item.data.nombre} · ${item.data.minutos} min`)),
  );
  trebello.root.replaceChildren(
    el(
      'div',
      { class: 'ag' },
      el(
        'div',
        { class: 'ag-top' },
        button('‹', () => {
          day = startOfDay(day - DAY / 2);
          void render();
        }, '', T.previous),
        el('h2', {}, `${weekdays[weekday]} ${date.getDate()} ${months[date.getMonth()]}`),
        button('›', () => {
          day = startOfDay(day + DAY + DAY / 2);
          void render();
        }, '', T.next),
        button(T.today, () => {
          day = startOfDay(Date.now());
          void render();
        }),
      ),
      el(
        'div',
        { class: 'ag-card' },
        el('h3', {}, fill(T.bookingsCount, { n: live.length })),
        data.bookings.length
          ? el(
              'div',
              { class: 'ag-list' },
              data.bookings.map((item) =>
                el(
                  'div',
                  { class: `ag-item${item.data.estado === T.confirmed || item.data.estado === T.attended ? '' : ' off'}`, 'data-booking': item.id },
                  el('span', { class: 'ag-time' }, `${timeText(minuteOfDay(item.data.inicio))}-${timeText(minuteOfDay(item.data.fin || item.data.inicio + 30 * 60000))}`),
                  el('span', { class: 'ag-main' }, el('strong', {}, item.data.cliente), el('small', {}, [names.get(item.data.servicio), item.data.telefono, item.data.estado].filter(Boolean).join(' · '))),
                  canUpdate && item.data.estado === T.confirmed
                    ? [button(T.attended, () => void setStatus(item, T.attended)), button(T.noShow, () => void setStatus(item, T.noShow)), button(T.cancel, () => void setStatus(item, T.cancelled))]
                    : null,
                ),
              ),
            )
          : el('p', { class: 'ag-muted' }, T.noBookings),
      ),
      el(
        'div',
        { class: 'ag-card' },
        el('h3', {}, T.freeSlots),
        closure ? el('p', { class: 'ag-muted' }, fill(T.closedToday, { reason: closure.data.motivo || '' })) : null,
        !closure && !opening.length ? el('p', { class: 'ag-muted' }, T.notOpen) : null,
        data.services.length ? select : el('p', { class: 'ag-muted' }, T.noServices),
        slots.length
          ? el('div', { class: 'ag-slots' }, slots.map((minutes) => button(timeText(minutes), () => void book(service, minutes), canCreate ? 'primary' : '', fill(T.bookAt, { time: timeText(minutes) }))))
          : !closure && opening.length && service
            ? el('p', { class: 'ag-muted' }, T.full)
            : null,
      ),
      el('p', { class: 'ag-muted' }, T.publicHint),
    ),
  );
}

trebello.on('change', (change) => {
  if (change && ['citas', 'servicios', 'horario', 'cierres'].includes(change.collection)) void render();
});

await render();
