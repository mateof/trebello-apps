const HISTORY_SOURCE = 'https://www.wikipedia.org/';

function dayStyle() {
  if (document.getElementById('vd-style')) return;
  const style = el('style', { id: 'vd-style' });
  style.textContent = `
.vd-hol{display:flex;flex-direction:column;gap:.55rem;padding:1rem;border-radius:var(--t-radius);background:color-mix(in oklab,var(--vc-c) 10%,var(--t-surface-strong));border:1px solid color-mix(in oklab,var(--vc-c) 35%,transparent)}
.vd-hol header{display:flex;align-items:center;gap:.7rem}
.vd-hol .vc-ic{flex:none;width:2.6rem;height:2.6rem;border-radius:.9rem;display:grid;place-items:center;color:#fff;background:linear-gradient(140deg,var(--vc-c),color-mix(in oklab,var(--vc-c) 65%,#000))}
.vd-hol b{font-size:1.1rem;line-height:1.25}
.vd-hol small{color:var(--t-muted);line-height:1.4}
.vd-meta{display:flex;flex-wrap:wrap;gap:.35rem}
.vd-meta span{display:inline-flex;align-items:center;gap:.3rem;padding:.2rem .55rem;border-radius:999px;background:var(--t-surface-sunken);font-size:.8rem}
.vd-saint{display:flex;align-items:center;gap:.55rem;width:100%;min-height:2.75rem;padding:.45rem .8rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface-strong);color:var(--t-fg);font:inherit;text-align:start;cursor:pointer}
.vd-saint svg{flex:none;color:var(--t-accent)}
.vd-saint span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vd-saint small{flex:none;color:var(--t-muted)}
.vd-list{display:flex;flex-direction:column;gap:.5rem}
.vd-ev{display:flex;gap:.7rem;align-items:flex-start;padding:.6rem .7rem;border-radius:var(--t-radius);background:var(--t-surface-strong);border:1px solid var(--t-border)}
.vd-ev.vd-top{border-color:color-mix(in oklab,var(--t-accent) 45%,var(--t-border));background:color-mix(in oklab,var(--t-accent) 7%,var(--t-surface-strong))}
.vd-ev b{flex:none;min-width:3.2rem;font-variant-numeric:tabular-nums;color:var(--t-accent)}
.vd-ev p{margin:0;line-height:1.45;font-size:.92rem}
.vd-ev button{flex:none;width:2.75rem;height:2.75rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface);display:grid;place-items:center;color:var(--t-fg);cursor:pointer;padding:0;min-height:0}
`;
  document.head.append(style);
}

function scopeText(info) {
  return info.town ? fill(T.holidayIn, { town: info.townName || info.town }) : T.wholeTeam;
}

function holidayCard(info, day) {
  dayStyle();
  const meta = DAY_KINDS[info.kind] ?? DAY_KINDS.festivo;
  const record = info.record ? info.record.data : {};
  const note = info.kind === 'cierre' ? T.closureNote : info.kind === 'libre' ? T.freeDayNote : T.holidayNote;
  const link = typeof record.enlace === 'string' && /^https:\/\//.test(record.enlace) ? record.enlace : null;
  return el(
    'section',
    { class: 'vd-hol', style: `--vc-c:${colorVar(meta.color)}` },
    el('header', {}, el('span', { class: 'vc-ic' }, icon(meta.icon, 20)), el('div', { class: 'vc-grow' }, el('b', {}, info.name || V.dia[info.kind]), el('div', { class: 'vc-muted', style: 'font-size:.88rem' }, capital(fmtDayLong.format(day))))),
    el('div', { class: 'vd-meta' }, el('span', {}, icon(meta.icon, 14), V.dia[info.kind]), el('span', {}, icon(info.town ? 'map-pin' : 'users', 14), scopeText(info))),
    el('small', {}, note),
    record.origen ? el('small', {}, fill(T.holidaySource, { source: record.origen })) : null,
    link ? el('div', { class: 'vc-actions', style: 'justify-content:flex-start' }, el('button', { type: 'button', class: 'vc-btn', onclick: () => trebello.ui.openUrl(link) }, icon('external-link', 16), T.openSource)) : null,
  );
}

async function holidaySheet(data, persona, info, day, onDone) {
  const sheet = sheetFor(info.name || V.dia[info.kind]);
  const history = historyOf(data, day);
  const add = ctx.collections.ausencias.can.create && persona
    ? el('button', { type: 'button', class: 'vc-btn vc-primary', onclick: () => { sheet.close(); void entrySheet(data, { persona, date: day, onDone }); } }, icon('plus'), T.addThatDay)
    : null;
  sheet.append(el('div', { class: 'vc-sheet' }, holidayCard(info, day), history ? saintButton(history, day) : null, add ? el('div', { class: 'vc-actions' }, add) : null));
  await sheet.show();
}

async function loadHistory(data) {
  data.history = new Map();
  if (!ctx.collections.efemerides || !ctx.collections.efemerides.can.read) return;
  const from = todayUtc() - 3 * DAY;
  try {
    const page = await trebello.records.list('efemerides', { where: { fecha: { $gte: from } }, order: 'fecha', limit: 20 });
    for (const item of page.items) if (typeof item.data.fecha === 'number') data.history.set(utcDay(item.data.fecha), item);
  } catch {
    return;
  }
}

function historyOf(data, day) {
  return data.history ? data.history.get(day) ?? null : null;
}

function saintButton(record, day) {
  dayStyle();
  const saint = String(record.data.santo || '').trim();
  const label = saint ? `${T.dayInHistory} · ${saint}` : T.dayInHistory;
  return el(
    'button',
    { type: 'button', class: 'vd-saint', 'aria-label': fill(T.saintOfDay, { day: fmtDayLong.format(day), name: label }), onclick: () => void historySheet(record, day) },
    icon('history', 18),
    el('span', { class: 'vc-grow' }, label),
    el('small', {}, day === todayUtc() ? T.today : fmtDay.format(day)),
    icon('chevron-right', 16),
  );
}

async function historySheet(record, day) {
  dayStyle();
  const d = record.data;
  const sheet = sheetFor(fill(T.historyTitle, { day: fmtDay.format(day) }));
  const saints = Array.isArray(d.santos) ? d.santos.filter((item) => item && item.nombre) : [];
  const events = Array.isArray(d.eventos) ? d.eventos.filter((item) => item && item.texto) : [];
  const openable = (url) => typeof url === 'string' && /^https:\/\/[a-z]{2,3}\.wikipedia\.org\//.test(url);
  const row = (year, text, url, highlight) =>
    el('div', { class: `vd-ev${highlight ? ' vd-top' : ''}` }, year === '' ? null : el('b', {}, year), el('p', { class: 'vc-grow' }, text), openable(url) ? el('button', { type: 'button', 'aria-label': T.readMore, title: T.readMore, onclick: () => trebello.ui.openUrl(url) }, icon('external-link', 16)) : null);
  sheet.append(
    el(
      'div',
      { class: 'vc-sheet' },
      el('h3', {}, T.historyEvents),
      events.length ? el('div', { class: 'vd-list' }, events.map((item) => row(item.anio ?? '', capital(item.texto), item.enlace, item.destacado))) : el('div', { class: 'vc-empty' }, T.historyEmpty),
      saints.length
        ? el('t-accordion', {}, el('div', { 'data-title': fill(T.saintsCount, { n: saints.length }), 'data-icon': 'church' }, el('div', { class: 'vd-list' }, saints.map((item) => row('', item.texto ? `${item.nombre}. ${item.texto}` : item.nombre, item.enlace)))))
        : null,
      el('small', { class: 'vc-muted' }, T.historyAttribution, ' ', el('button', { type: 'button', class: 'va-link', style: 'border:0;background:none;padding:0;min-height:0;color:var(--t-accent);font:inherit;text-decoration:underline;cursor:pointer', onclick: () => trebello.ui.openUrl(HISTORY_SOURCE) }, 'Wikipedia'), ' (CC BY-SA).'),
    ),
  );
  await sheet.show();
}
