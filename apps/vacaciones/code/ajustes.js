shell();
await trebello.components.load();

const style = el('style');
style.textContent = `
.va-head{display:flex;align-items:center;gap:.8rem}
.va-head b{font-size:1.15rem}
.va-presets{display:grid;grid-template-columns:repeat(auto-fill,minmax(8.5rem,1fr));gap:.5rem}
.va-preset{display:flex;flex-direction:column;align-items:flex-start;gap:.2rem;padding:.7rem .8rem;border-radius:var(--t-radius);border:1px solid var(--t-border);background:var(--t-surface);color:var(--t-fg);font:inherit;text-align:start;cursor:pointer;min-height:2.75rem}
.va-preset b{font-size:1.05rem}
.va-preset small{color:var(--t-muted);font-size:.75rem}
.va-preset[aria-pressed="true"]{border-color:var(--t-accent);box-shadow:0 0 0 2px var(--t-accent-soft);background:color-mix(in oklab,var(--t-accent) 8%,var(--t-surface))}
.va-stack{display:flex;flex-direction:column;gap:.85rem;padding:.35rem 0 .6rem}
.va-year{display:flex;flex-direction:column;gap:.75rem;padding:.9rem;border-radius:var(--t-radius);border:1px solid var(--t-border);background:var(--t-surface)}
.va-year header{display:flex;align-items:center;justify-content:space-between;gap:.5rem}
.va-year header b{font-size:1.1rem}
.va-day{display:flex;align-items:center;gap:.7rem;padding:.55rem .7rem;border-radius:var(--t-radius);background:var(--t-surface);border:1px solid var(--t-border)}
.va-day .vc-ic{flex:none;width:2.3rem;height:2.3rem;border-radius:.8rem;display:grid;place-items:center;color:var(--vc-c);background:color-mix(in oklab,var(--vc-c) 14%,transparent)}
.va-day time{font-variant-numeric:tabular-nums;font-weight:650;min-width:4.2rem}
.va-select{font:inherit;font-weight:400;font-size:1rem;padding:.65rem .8rem;border-radius:calc(var(--t-radius) * .8);border:1px solid var(--t-border);background:var(--t-surface);color:var(--t-fg);min-height:2.75rem;width:100%}
.va-link{border:0;background:none;padding:0;min-height:0;color:var(--t-accent);font:inherit;text-decoration:underline;cursor:pointer}
.va-help p{margin:.2rem 0 .7rem;line-height:1.5}
.va-help dt{font-weight:650}
.va-help dd{margin:0 0 .6rem;color:var(--t-muted);line-height:1.45}
.va-combo{position:relative;display:flex;flex-direction:column;gap:.35rem}
.va-towns{display:flex;flex-direction:column;border-radius:calc(var(--t-radius) * .8);border:1px solid var(--t-border);background:var(--t-surface-strong);overflow:hidden;box-shadow:0 12px 30px -18px rgba(0,0,0,.45)}
.va-towns button{display:flex;align-items:center;gap:.55rem;min-height:2.75rem;padding:.45rem .8rem;border:0;border-bottom:1px solid var(--t-border);background:transparent;color:var(--t-fg);font:inherit;text-align:start;cursor:pointer}
.va-towns button:last-child{border-bottom:0}
.va-towns button[aria-selected="true"],.va-towns button:hover{background:var(--t-accent-soft)}
.va-towns mark{background:none;color:var(--t-accent);font-weight:700}
`;
document.head.append(style);

const thisYear = yearOf(todayUtc());
let data = null;
let personaId = null;
let holidayYear = thisYear;
let openSections = new Set(['count']);

const content = el('div', { class: 'vc' });
trebello.root.append(content);

let pending = false;
let timer = null;
function editing() {
  const active = document.activeElement;
  return Boolean(active && active !== document.body && content.contains(active));
}
function schedule() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (editing()) {
      pending = true;
      return;
    }
    pending = false;
    void render();
  }, 300);
}
trebello.on('change', schedule);
content.addEventListener('focusout', () => {
  if (pending) schedule();
});

const PRESETS = [
  { id: 'n30', mode: 'naturales', days: 30, week: 'lv', title: T.preset30, hint: T.preset30Hint },
  { id: 'l22', mode: 'laborables', days: 22, week: 'lv', title: T.preset22, hint: T.preset22Hint },
  { id: 'l23', mode: 'laborables', days: 23, week: 'lv', title: T.preset23, hint: T.preset23Hint },
  { id: 'l26', mode: 'laborables', days: 26, week: 'ls', title: T.preset26, hint: T.preset26Hint },
  { id: 'h', mode: 'horas', days: 176, week: 'lv', title: T.presetHours, hint: T.presetHoursHint },
];

function currentPersona() {
  if (!data) return null;
  if (personaId && data.byId.has(personaId)) return data.byId.get(personaId);
  return data.mine ?? (canManageAll() ? data.personas[0] ?? null : null);
}

function control(tag, collection, record, field, extra = {}) {
  return el(tag, { collection, field, record: record.id, ...extra });
}

function easter(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(year, month - 1, day);
}

function nationalHolidays(year) {
  return [
    [Date.UTC(year, 0, 1), T.hNewYear],
    [Date.UTC(year, 0, 6), T.hEpiphany],
    [easter(year) - 2 * DAY, T.hGoodFriday],
    [Date.UTC(year, 4, 1), T.hLabour],
    [Date.UTC(year, 7, 15), T.hAssumption],
    [Date.UTC(year, 9, 12), T.hNational],
    [Date.UTC(year, 10, 1), T.hAllSaints],
    [Date.UTC(year, 11, 6), T.hConstitution],
    [Date.UTC(year, 11, 8), T.hImmaculate],
    [Date.UTC(year, 11, 25), T.hChristmas],
  ];
}

function personPicker() {
  if (data.personas.length < 2 && data.mine) return null;
  if (!data.personas.length) return null;
  const chips = el('t-chips', { label: T.settingsOf, value: currentPersona() ? currentPersona().id : '', scroll: true });
  chips.options = data.personas.map((p) => ({ value: p.id, label: p.data.nombre, color: personColor(p) }));
  chips.addEventListener('change', (event) => {
    personaId = event.detail.value || null;
    void render();
  });
  return chips;
}

function section(id, title, iconName, ...children) {
  return el('div', { 'data-title': title, 'data-id': id, 'data-icon': iconName, ...(openSections.has(id) ? { 'data-open': '' } : {}) }, el('div', { class: 'va-stack' }, children));
}

function countSection(persona, editable) {
  const settings = settingsOf(persona);
  const active = PRESETS.find((p) => p.mode === settings.mode && p.days === settings.allowance && p.week === settings.week);
  const presets = el(
    'div',
    { class: 'va-presets', role: 'group', 'aria-label': T.presets },
    PRESETS.map((p) =>
      el(
        'button',
        {
          type: 'button',
          class: 'va-preset',
          'aria-pressed': active && active.id === p.id ? 'true' : 'false',
          disabled: !editable,
          onclick: async () => {
            try {
              await trebello.records.update('personas', persona.id, { computo: V.computo[p.mode], dias: p.days, semana: V.semana[p.week] });
              trebello.ui.toast(fill(T.presetApplied, { name: p.title }), 'success');
            } catch (error) {
              trebello.ui.toast(failMessage(error), 'danger');
            }
          },
        },
        el('b', {}, p.title),
        el('small', {}, p.hint),
      ),
    ),
  );
  const dis = editable ? {} : { disabled: true };
  return section(
    'count',
    T.sectionCount,
    'calculator',
    el('small', { class: 'vc-muted' }, T.presetsHint),
    presets,
    control('t-select', 'personas', persona, 'computo', { appearance: 'chips', ...dis }),
    el('div', { class: 'vc-two' }, control('t-number', 'personas', persona, 'dias', { step: '0.5', ...dis }), settings.mode === 'horas' ? control('t-number', 'personas', persona, 'horasDia', { step: '0.5', unit: 'h', ...dis }) : el('span')),
    control('t-select', 'personas', persona, 'semana', { appearance: 'chips', ...dis }),
    control('t-select', 'personas', persona, 'devengo', { appearance: 'chips', ...dis }),
    control('t-date', 'personas', persona, 'alta', dis),
  );
}

function otherSection(persona, editable) {
  const dis = editable ? {} : { disabled: true };
  return section(
    'other',
    T.sectionOther,
    'coffee',
    el('small', { class: 'vc-muted' }, T.otherHint),
    el('div', { class: 'vc-two' }, control('t-number', 'personas', persona, 'asuntos', { step: '0.5', ...dis }), control('t-number', 'personas', persona, 'empresa', { step: '0.5', ...dis })),
  );
}

function profileSection(persona, editable) {
  const dis = editable ? {} : { disabled: true };
  return section(
    'profile',
    T.sectionProfile,
    'user-round',
    control('t-text', 'personas', persona, 'nombre', dis),
    el('div', { class: 'vc-field' }, T.color, colorPicker(String(persona.data.color ?? 'teal'), (value) => trebello.records.update('personas', persona.id, { color: value }).catch((error) => trebello.ui.toast(failMessage(error), 'danger')), !editable)),
    canManageAll() ? control('t-person', 'personas', persona, 'usuario', dis) : null,
  );
}

async function createYear(persona, year, values = {}) {
  try {
    await trebello.records.create('anios', { persona: persona.id, anio: year, arrastre: 0, ajuste: 0, ...values });
  } catch (error) {
    trebello.ui.toast(failMessage(error), 'danger');
  }
}

function yearsSection(persona, editable) {
  const dis = editable ? {} : { disabled: true };
  const settings = settingsOf(persona);
  const rules = el(
    'div',
    { class: 'va-year' },
    el('b', {}, T.carryRules),
    control('t-toggle', 'personas', persona, 'pasaSobrante', dis),
    settings.carryOn ? control('t-number', 'personas', persona, 'topeArrastre', { step: '0.5', placeholder: T.noCap, ...dis }) : null,
    settings.carryOn ? control('t-select', 'personas', persona, 'caducaArrastre', { appearance: 'menu', ...dis }) : null,
  );
  const cards = [];
  const years = new Set([thisYear, thisYear + 1, ...data.anios.filter((item) => item.data.persona === persona.id).map((item) => Number(item.data.anio))]);
  for (const year of [...years].sort((a, b) => b - a)) {
    const record = yearRecord(data, persona, year);
    const bal = balance(data, persona, year);
    const unit = bal.unit;
    const out = bal.outgoing;
    const next = years.has(year + 1) || year + 1 <= thisYear + 1 ? balance(data, persona, year + 1) : null;
    const sentAmount = out ? out.amount : next && next.carrySource === 'auto' ? next.carry : 0;
    const head = el('header', {}, el('b', {}, String(year)), el('span', { class: 'vc-kind', style: `--vc-c:${colorVar(bal.remaining < 0 ? 'rose' : 'teal')}` }, fill(T.leftShort, { n: amount(bal.remaining, unit) })));
    const lines = el(
      'div',
      { class: 'vc-list', style: 'gap:.35rem' },
      el('div', { class: 'vc-row' }, icon('rotate-ccw', 16), el('span', { class: 'vc-grow' }, fill(T.incomingLine, { year: year - 1, n: amount(bal.carry, unit) })), el('small', { class: 'vc-muted' }, T[`source_${bal.carrySource}`] ?? '')),
      el('div', { class: 'vc-row' }, icon('calendar-plus', 16), el('span', { class: 'vc-grow' }, fill(T.outgoingLine, { year: year + 1, n: amount(sentAmount, unit) })), el('small', { class: 'vc-muted' }, out ? T.source_set : settings.carryOn ? T.source_auto : T.source_off)),
    );
    if (!record) {
      cards.push(el('div', { class: 'va-year' }, head, lines, editable ? el('div', { class: 'vc-actions', style: 'justify-content:flex-start' }, el('button', { type: 'button', class: 'vc-btn', onclick: () => createYear(persona, year) }, icon('sliders-horizontal'), fill(T.customizeYear, { year }))) : null));
      continue;
    }
    cards.push(
      el(
        'div',
        { class: 'va-year' },
        head,
        lines,
        el('div', { class: 'vc-two' }, control('t-number', 'anios', record, 'pasan', { step: '0.5', placeholder: T.automatic, ...dis }), control('t-date', 'anios', record, 'pasanHasta', dis)),
        el('div', { class: 'vc-two' }, control('t-number', 'anios', record, 'ajuste', { step: '0.5', ...dis }), control('t-number', 'anios', record, 'dias', { step: '0.5', placeholder: num(settings.allowance), ...dis })),
        control('t-text', 'anios', record, 'motivo', dis),
        el('t-accordion', {}, el('div', { 'data-title': T.manualIncoming, 'data-icon': 'rotate-ccw' }, el('div', { class: 'va-stack' }, el('small', { class: 'vc-muted' }, T.manualIncomingHint), el('div', { class: 'vc-two' }, control('t-number', 'anios', record, 'arrastre', { step: '0.5', ...dis }), control('t-date', 'anios', record, 'caduca', dis))))),
        bal.carryLost > 0 ? el('div', { class: 'vc-alert' }, icon('hourglass'), el('span', {}, fill(T.carryLost, { n: num(bal.carryLost) }))) : null,
        editable ? el('button', { type: 'button', class: 'vc-btn vc-danger', style: 'align-self:flex-end', onclick: async () => { if (await trebello.ui.confirm(fill(T.resetYearConfirm, { year }), { tone: 'danger', confirm: T.reset })) await trebello.records.delete('anios', record.id).catch((error) => trebello.ui.toast(failMessage(error), 'danger')); } }, icon('undo-2'), T.reset) : null,
      ),
    );
  }
  return section('years', T.sectionYears, 'calendar-range', el('small', { class: 'vc-muted' }, T.yearsHint), rules, cards);
}

const REGIONS = [["and", "Andalucía", [["almeria", "Almería"], ["cadiz", "Cádiz"], ["cordoba", "Córdoba"], ["granada", "Granada"], ["huelva", "Huelva"], ["jaen", "Jaén"], ["malaga", "Málaga"], ["sevilla", "Sevilla"]]], ["ara", "Aragón", [["huesca", "Huesca"], ["teruel", "Teruel"], ["zaragoza", "Zaragoza"]]], ["ast", "Asturias", [["asturias", "Asturias"]]], ["can", "Canarias", [["las-palmas", "Las Palmas"], ["santa-cruz-de-tenerife", "Santa Cruz de Tenerife"]]], ["cnt", "Cantabria", [["cantabria", "Cantabria"]]], ["cyl", "Castilla y León", [["avila", "Ávila"], ["burgos", "Burgos"], ["leon", "León"], ["palencia", "Palencia"], ["salamanca", "Salamanca"], ["segovia", "Segovia"], ["soria", "Soria"], ["valladolid", "Valladolid"], ["zamora", "Zamora"]]], ["clm", "Castilla-La Mancha", [["albacete", "Albacete"], ["ciudad-real", "Ciudad Real"], ["cuenca", "Cuenca"], ["guadalajara", "Guadalajara"], ["toledo", "Toledo"]]], ["cat", "Cataluña", [["barcelona", "Barcelona"], ["girona", "Girona"], ["lleida", "Lleida"], ["tarragona", "Tarragona"]]], ["ceu", "Ceuta", [["ceuta", "Ceuta"]]], ["mad", "Comunidad de Madrid", [["madrid", "Madrid"]]], ["nav", "Comunidad Foral de Navarra", [["navarra", "Navarra"]]], ["val", "Comunitat Valenciana", [["alicante", "Alicante"], ["castellon", "Castellón"], ["valencia", "Valencia"]]], ["ext", "Extremadura", [["badajoz", "Badajoz"], ["caceres", "Cáceres"]]], ["gal", "Galicia", [["a-coruna", "A Coruña"], ["lugo", "Lugo"], ["ourense", "Ourense"], ["pontevedra", "Pontevedra"]]], ["bal", "Illes Balears", [["baleares", "Baleares"]]], ["rio", "La Rioja", [["la-rioja", "La Rioja"]]], ["mel", "Melilla", [["melilla", "Melilla"]]], ["eus", "País Vasco", [["alava", "Álava"], ["guipuzcoa", "Guipúzcoa"], ["vizcaya", "Vizcaya"]]], ["mur", "Región de Murcia", [["murcia", "Murcia"]]]];
const SOURCE_URL = 'https://calendariosnacionales.com/es/api/';
let holidayScope = '';
let importDraft = null;
let lastImport = null;
const townCache = new Map();

function plainText(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function matchTowns(towns, text) {
  const query = plainText(text);
  if (query.length < 3) return [];
  const scored = [];
  for (const town of towns) {
    const name = plainText(town[1]);
    const index = name.indexOf(query);
    if (index < 0) continue;
    scored.push([index === 0 ? 0 : name.charAt(index - 1) === ' ' ? 1 : 2, name, town]);
  }
  scored.sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1]));
  return scored.slice(0, 8).map((item) => item[2]);
}

async function loadTowns(draft) {
  const page = await trebello.records.list('importaciones', { where: { provincia: draft.province, anio: draft.year }, limit: 50 });
  const ready = page.items.find((item) => item.data.ccaa === draft.region && Array.isArray(item.data.municipios) && item.data.municipios.length);
  if (ready) return ready.data.municipios;
  const request = await trebello.records.create('importaciones', { anio: draft.year, ccaa: draft.region, provincia: draft.province });
  await trebello.tasks.run('festivos', { id: request.id, mode: 'towns' }, { wait: true, timeoutMs: 60000 });
  const result = await trebello.records.get('importaciones', request.id);
  if (Array.isArray(result.data.municipios) && result.data.municipios.length) return result.data.municipios;
  const failure = new Error(result.data.mensaje || T.importFailed);
  failure.code = result.data.codigo || null;
  throw failure;
}

function townsFor(draft) {
  const key = `${draft.year}/${draft.region}/${draft.province}`;
  if (!townCache.has(key)) {
    townCache.set(
      key,
      loadTowns(draft).catch((error) => {
        townCache.delete(key);
        throw error;
      }),
    );
  }
  return townCache.get(key);
}

function townPicker(draft) {
  const input = el('input', { type: 'text', maxlength: '120', value: draft.town, placeholder: T.townPlaceholder, autocomplete: 'off', role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': 'va-towns' });
  const list = el('div', { id: 'va-towns', class: 'va-towns', role: 'listbox', 'aria-label': T.town, hidden: true });
  const hint = el('small', { class: 'vc-muted', 'aria-live': 'polite' });
  let shown = [];
  let active = -1;
  let timer = null;
  let asked = 0;
  const close = () => {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    shown = [];
    active = -1;
  };
  const pick = (town) => {
    draft.town = town[1];
    draft.slug = town[0];
    input.value = town[1];
    hint.textContent = '';
    close();
  };
  const mark = (name) => {
    const query = plainText(input.value);
    const index = plainText(name).indexOf(query);
    if (index < 0 || plainText(name).length !== name.length) return [name];
    return [name.slice(0, index), el('mark', {}, name.slice(index, index + query.length)), name.slice(index + query.length)];
  };
  const paint = () => {
    for (const [index, button] of [...list.children].entries()) button.setAttribute('aria-selected', index === active ? 'true' : 'false');
    if (active >= 0) input.setAttribute('aria-activedescendant', `va-town-${active}`);
  };
  const show = (towns) => {
    shown = towns;
    active = -1;
    list.replaceChildren(...towns.map((town, index) => el('button', { type: 'button', role: 'option', id: `va-town-${index}`, 'aria-selected': 'false', onmousedown: (event) => event.preventDefault(), onclick: () => pick(town) }, icon('map-pin', 16), el('span', {}, mark(town[1])))));
    list.hidden = !towns.length;
    input.setAttribute('aria-expanded', towns.length ? 'true' : 'false');
    hint.textContent = towns.length ? '' : plainText(input.value).length >= 3 ? T.townsNone : '';
  };
  const search = () => {
    const ticket = ++asked;
    if (plainText(input.value).length < 3) {
      close();
      hint.textContent = input.value.trim() ? T.townsTypeMore : '';
      return;
    }
    hint.textContent = townCache.has(`${draft.year}/${draft.region}/${draft.province}`) ? '' : T.townsLoading;
    townsFor(draft).then(
      (towns) => {
        if (ticket === asked) show(matchTowns(towns, input.value));
      },
      (error) => {
        if (ticket !== asked) return;
        close();
        hint.textContent = error && error.code === 'blocked_destination' ? T.importBlocked : (error && error.message) || T.importFailed;
      },
    );
  };
  input.addEventListener('input', () => {
    draft.town = input.value;
    draft.slug = null;
    clearTimeout(timer);
    timer = setTimeout(search, 300);
  });
  input.addEventListener('focus', () => {
    if (draft.province) townsFor(draft).catch(() => null);
  });
  input.addEventListener('blur', () => setTimeout(close, 150));
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !list.hidden) {
      event.preventDefault();
      close();
    } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && shown.length) {
      event.preventDefault();
      active = (active + (event.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length;
      paint();
    } else if (event.key === 'Enter' && active >= 0 && shown[active]) {
      event.preventDefault();
      pick(shown[active]);
    }
  });
  return el('div', { class: 'vc-field va-combo' }, T.town, input, list, hint);
}

function regionOf(slug) {
  return REGIONS.find((region) => region[0] === slug) ?? null;
}

function selectBox(label, options, value, onChange) {
  const select = el('select', { 'aria-label': label, class: 'va-select' }, options.map(([key, text]) => el('option', { value: key, selected: key === value }, text)));
  select.addEventListener('change', () => onChange(select.value));
  return el('label', { class: 'vc-field' }, label, select);
}

function parseDay(text) {
  const value = String(text ?? '').trim();
  let match = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(value);
  if (match) return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  match = /^(\d{4})(\d{2})(\d{2})(?:T|$)/.exec(value);
  if (match) return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  match = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(value);
  if (match) return Date.UTC(Number(match[3]), Number(match[2]) - 1, Number(match[1]));
  return null;
}

function csvRows(text) {
  const first = text.split(/\r?\n/, 1)[0] ?? '';
  const delimiter = [';', '\t', ','].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === delimiter) {
      row.push(cell);
      cell = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += char;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((value) => value.trim()));
}

function fromCsv(text) {
  const out = [];
  for (const cells of csvRows(text)) {
    const index = cells.findIndex((value) => parseDay(value) !== null);
    if (index < 0) continue;
    const name = cells.find((value, i) => i !== index && value.trim() && parseDay(value) === null && !/^\d+([.,]\d+)?$/.test(value.trim()));
    out.push({ day: parseDay(cells[index]), name: (name ?? '').trim() });
  }
  return out;
}

function fromIcs(text) {
  const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  const out = [];
  let event = null;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') event = {};
    else if (line === 'END:VEVENT' && event) {
      if (event.start !== null && event.start !== undefined) {
        const end = event.end && event.end > event.start ? Math.min(event.end - DAY, event.start + 31 * DAY) : event.start;
        for (let day = event.start; day <= end; day += DAY) out.push({ day, name: event.name ?? '' });
      }
      event = null;
    } else if (event) {
      const colon = line.indexOf(':');
      if (colon < 0) continue;
      const key = line.slice(0, colon).split(';')[0].toUpperCase();
      const value = line.slice(colon + 1);
      if (key === 'DTSTART') event.start = parseDay(value);
      if (key === 'DTEND' && /^\d{8}$/.test(value)) event.end = parseDay(value);
      if (key === 'SUMMARY') event.name = value.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
    }
  }
  return out;
}

function fromJson(text) {
  const value = JSON.parse(text);
  const list = Array.isArray(value) ? value : value && value.holidays && Array.isArray(value.holidays.calendar) ? value.holidays.calendar : value && Array.isArray(value.holidays) ? value.holidays : value && Array.isArray(value.items) ? value.items : [];
  return list
    .map((item) => (typeof item === 'string' ? { day: parseDay(item), name: '' } : { day: parseDay(item && (item.date ?? item.fecha ?? item.day ?? item.start)), name: String((item && (item.localName ?? item.name ?? item.nombre ?? item.title ?? item.summary)) ?? '').trim() }))
    .filter((item) => item.day !== null);
}

function parseHolidayFile(name, text) {
  const lower = name.toLowerCase();
  const trimmed = text.trim();
  if (lower.endsWith('.ics') || trimmed.startsWith('BEGIN:VCALENDAR')) return fromIcs(text);
  if (lower.endsWith('.json') || trimmed.startsWith('{') || trimmed.startsWith('[')) return fromJson(text);
  return fromCsv(text);
}

function scopes() {
  const towns = new Map();
  for (const persona of data.personas) if (persona.data.municipio) towns.set(String(persona.data.municipio), String(persona.data.municipioNombre || persona.data.municipio));
  for (const [town, days] of data.local) {
    const first = days.values().next().value;
    if (!towns.has(town)) towns.set(town, first ? first.townName || town : town);
  }
  return [['', T.wholeTeam], ...[...towns.entries()].sort((a, b) => a[1].localeCompare(b[1], locale))];
}

const FILE_TYPES = ['.csv', '.ics', '.json', '.txt'];
const FILE_BYTES = 512 * 1024;

function holidayName(text) {
  return String(text || '').replace(/^\s*\[[^\]]{1,40}\]\s*/, '').trim();
}

async function pickHolidayFile(fallback) {
  if (trebello.files && typeof trebello.files.pickText === 'function') {
    try {
      const picked = await trebello.files.pickText({ accept: FILE_TYPES, maxChars: 120 * 1024 });
      if (picked) await importHolidayText(picked.name, picked.text, picked.size);
    } catch (error) {
      trebello.ui.toast(error && error.code === 'too_large' ? T.fileTooBig : fill(T.fileFailed, { error: (error && error.message) || '' }), 'danger');
    }
    return;
  }
  fallback.click();
}

async function addFromFile(input) {
  const file = input.files && input.files[0];
  input.value = '';
  if (!file) return;
  try {
    if (file.size > FILE_BYTES) {
      trebello.ui.toast(T.fileTooBig, 'danger');
      return;
    }
    await importHolidayText(file.name, await file.text(), file.size);
  } catch (error) {
    trebello.ui.toast(fill(T.fileFailed, { error: (error && error.message) || '' }), 'danger');
  }
}

async function importHolidayText(name, text, size) {
  if (size > FILE_BYTES || text.length > FILE_BYTES) {
    trebello.ui.toast(T.fileTooBig, 'danger');
    return;
  }
  let found;
  try {
    found = parseHolidayFile(name, text);
  } catch {
    found = [];
  }
  const file = { name };
  const unique = new Map();
  for (const item of found) if (item.day !== null && !unique.has(item.day)) unique.set(item.day, { day: item.day, name: (holidayName(item.name) || V.dia.festivo).slice(0, 80) });
  const rows = [...unique.values()].sort((a, b) => a.day - b.day);
  if (!rows.length) {
    trebello.ui.toast(T.fileNothing, 'danger');
    return;
  }
  const sheet = sheetFor(fill(T.fileTitle, { name: file.name }));
  let scope = holidayScope;
  let kind = 'festivo';
  const chosen = new Set(rows.map((row) => row.day));
  const scopeBox = selectBox(T.appliesTo, scopes(), scope, (value) => (scope = value));
  const kindPick = el('t-segmented', { label: T.dayKind, value: kind, block: true });
  kindPick.options = Object.keys(DAY_KINDS).map((key) => ({ value: key, label: V.dia[key], icon: DAY_KINDS[key].icon }));
  kindPick.addEventListener('change', (event) => (kind = event.detail.value || 'festivo'));
  const count = el('b');
  const paint = () => (count.textContent = fill(T.fileAdd, { n: chosen.size }));
  const list = el(
    'div',
    { class: 'vc-list', style: 'gap:.35rem;max-height:40vh;overflow:auto' },
    rows.map((row) => {
      const box = el('input', { type: 'checkbox', checked: true, 'aria-label': `${fmtDayYear.format(row.day)} ${row.name}` });
      box.addEventListener('change', () => {
        if (box.checked) chosen.add(row.day);
        else chosen.delete(row.day);
        paint();
      });
      return el('label', { class: 'va-day', style: 'cursor:pointer' }, box, el('time', {}, fmtDayYear.format(row.day)), el('span', { class: 'vc-grow' }, row.name));
    }),
  );
  const save = el('button', { type: 'button', class: 'vc-btn vc-primary' }, icon('plus'), count);
  save.addEventListener('click', async () => {
    save.disabled = true;
    const town = scope || null;
    const townName = town ? (scopes().find(([key]) => key === town) ?? [town, town])[1] : null;
    const existing = new Set(data.calendario.filter((item) => (item.data.municipio || null) === town).map((item) => utcDay(item.data.fecha)));
    const todo = rows.filter((row) => chosen.has(row.day) && !existing.has(row.day));
    try {
      for (let i = 0; i < todo.length; i += 20) {
        await trebello.records.batch(todo.slice(i, i + 20).map((row) => ({ op: 'create', collection: 'calendario', data: { fecha: row.day, nombre: row.name, tipo: V.dia[kind], ...(town ? { municipio: town, municipioNombre: townName } : {}), origen: fill(T.fileSource, { name: file.name }).slice(0, 200) } })));
      }
      sheet.close();
      trebello.ui.toast(fill(T.fileAdded, { n: todo.length, skipped: chosen.size - todo.length }), 'success');
    } catch (error) {
      trebello.ui.toast(failMessage(error), 'danger');
      save.disabled = false;
    }
  });
  paint();
  sheet.append(el('div', { class: 'vc-sheet' }, el('small', { class: 'vc-muted' }, fill(T.fileFound, { n: rows.length })), scopeBox, el('div', { class: 'vc-field' }, T.dayKind, kindPick), list, el('div', { class: 'vc-actions' }, save)));
  await sheet.show();
}

async function runImport(draft, button) {
  const persona = currentPersona();
  button.disabled = true;
  try {
    const request = await trebello.records.create('importaciones', { anio: draft.year, ccaa: draft.region, provincia: draft.province, municipio: draft.town.trim(), ...(draft.slug ? { slug: draft.slug } : {}), ...(draft.forPerson && persona ? { persona: persona.id } : {}) });
    const run = await trebello.tasks.run('festivos', { id: request.id }, { wait: true, timeoutMs: 90000 });
    const result = await trebello.records.get('importaciones', request.id);
    lastImport = { ...result.data, run: run.status, error: run.error };
    const ok = codeOfImport(result.data.estado) === 'done';
    trebello.ui.toast(result.data.mensaje || (ok ? T.importOk : T.importFailed), ok ? 'success' : 'danger');
  } catch (error) {
    lastImport = { estado: V.importe.error, mensaje: error && error.code === 'forbidden' ? T.forbidden : T.importFailed };
    trebello.ui.toast(lastImport.mensaje, 'danger');
  } finally {
    button.disabled = false;
    openSections.add('days');
    await render();
  }
}

function codeOfImport(value) {
  for (const [key, label] of Object.entries(V.importe)) if (label === value) return key;
  return 'pending';
}

function importCard() {
  const persona = currentPersona();
  if (!importDraft) {
    const route = persona && persona.data.municipioRuta ? String(persona.data.municipioRuta).split('/') : [];
    importDraft = { region: route[0] || 'gal', province: route[1] || '', slug: route[2] || null, town: persona && persona.data.municipioNombre ? String(persona.data.municipioNombre) : '', year: holidayYear, forPerson: Boolean(persona && canEditPerson(data, persona)) };
  }
  const draft = importDraft;
  draft.year = holidayYear;
  const region = regionOf(draft.region) ?? REGIONS[0];
  if (!region[2].some(([slug]) => slug === draft.province)) draft.province = region[2][0][0];
  const card = el('div', { class: 'va-year' });
  const town = townPicker(draft);
  const go = el('button', { type: 'button', class: 'vc-btn vc-primary' }, icon('download'), fill(T.importYear, { year: holidayYear }));
  go.addEventListener('click', () => {
    if (!draft.town.trim()) {
      town.querySelector('input').focus();
      return;
    }
    void runImport(draft, go);
  });
  const forPerson = persona && canEditPerson(data, persona) ? el('label', { class: 'vc-row', style: 'gap:.5rem;font-size:.9rem' }, el('input', { type: 'checkbox', checked: draft.forPerson, onchange: (event) => (draft.forPerson = event.target.checked) }), fill(T.useForPerson, { name: persona.data.nombre })) : null;
  const result = lastImport
    ? el(
        'div',
        { class: 'vc-alert', style: `--vc-c:${codeOfImport(lastImport.estado) === 'done' ? 'var(--t-success)' : 'var(--t-danger)'}` },
        icon(codeOfImport(lastImport.estado) === 'done' ? 'calendar-check' : 'triangle-alert'),
        el(
          'div',
          { class: 'vc-grow' },
          el('div', {}, lastImport.mensaje || ''),
          lastImport.codigo === 'blocked_destination' || lastImport.codigo === 'host_not_allowed'
            ? el('div', { class: 'vc-actions', style: 'justify-content:flex-start;margin-top:.5rem' }, el('button', { type: 'button', class: 'vc-btn', onclick: () => trebello.ui.openUrl(draft.slug && draft.province ? `https://calendariosnacionales.com/es/v1/${draft.year}/localidades/${draft.region}/${draft.province}/${draft.slug}.json` : SOURCE_URL) }, icon('external-link', 16), draft.slug ? T.openTownJson : T.openSourceSite))
            : null,
          Array.isArray(lastImport.sugerencias) && lastImport.sugerencias.length
            ? el(
                'div',
                { class: 'vc-who', style: 'margin-top:.5rem' },
                lastImport.sugerencias.map((name) =>
                  el('button', { type: 'button', class: 'vc-btn', style: 'min-height:2.4rem;padding:0 .8rem', onclick: (event) => { draft.town = name; draft.slug = null; void runImport(draft, event.currentTarget); } }, name),
                ),
              )
            : null,
        ),
      )
    : null;
  card.append(
    el('b', {}, T.importTitle),
    el('small', { class: 'vc-muted' }, T.importHint),
    el(
      'div',
      { class: 'vc-two' },
      selectBox(T.region, REGIONS.map(([slug, name]) => [slug, name]), region[0], (value) => {
        draft.region = value;
        draft.province = '';
        draft.slug = null;
        openSections.add('days');
        void render();
      }),
      selectBox(T.province, region[2], draft.province, (value) => {
        draft.province = value;
        draft.slug = null;
      }),
    ),
    ...[town, forPerson, result].filter(Boolean),
    el('div', { class: 'vc-actions' }, go),
    el('small', { class: 'vc-muted' }, T.attribution, ' ', el('button', { type: 'button', class: 'va-link', onclick: () => trebello.ui.openUrl(SOURCE_URL) }, 'Calendarios Nacionales'), '.'),
  );
  return card;
}

function quickImports() {
  const routes = new Map();
  for (const persona of data.personas) if (persona.data.municipioRuta && persona.data.municipio) routes.set(String(persona.data.municipio), { route: String(persona.data.municipioRuta), name: String(persona.data.municipioNombre || persona.data.municipio) });
  const missing = [...routes.entries()].filter(([town]) => ![...(data.local.get(town)?.keys() ?? [])].some((day) => yearOf(day) === holidayYear));
  if (!missing.length) return null;
  return el(
    'div',
    { class: 'vc-who' },
    missing.map(([, item]) => {
      const [region, province] = item.route.split('/');
      return el('button', { type: 'button', class: 'vc-btn', onclick: (event) => void runImport({ region, province, town: item.name, year: holidayYear, forPerson: false }, event.currentTarget) }, icon('download'), fill(T.importQuick, { name: item.name, year: holidayYear }));
    }),
  );
}

function holidaysSection() {
  const canAdd = ctx.collections.calendario.can.create;
  const yearPick = el('t-segmented', { label: T.year, value: String(holidayYear), block: true });
  yearPick.options = [thisYear - 1, thisYear, thisYear + 1].map((value) => ({ value: String(value), label: String(value) }));
  yearPick.addEventListener('change', (event) => {
    holidayYear = Number(event.detail.value);
    openSections.add('days');
    void render();
  });
  const options = scopes();
  if (!options.some(([key]) => key === holidayScope)) holidayScope = '';
  const scopePick = el('t-chips', { label: T.appliesTo, value: holidayScope, scroll: true, required: true });
  scopePick.options = options.map(([value, label]) => ({ value, label, icon: value ? 'map-pin' : 'users' }));
  scopePick.addEventListener('change', (event) => {
    holidayScope = event.detail.value || '';
    openSections.add('days');
    void render();
  });
  const list = data.calendario
    .filter((item) => typeof item.data.fecha === 'number' && yearOf(item.data.fecha) === holidayYear && (item.data.municipio || '') === holidayScope)
    .sort((a, b) => a.data.fecha - b.data.fecha);
  const rows = list.map((item) => {
    const kind = codeOf('dia', item.data.tipo, 'festivo');
    const meta = DAY_KINDS[kind];
    const day = utcDay(item.data.fecha);
    const source = item.data.origen ? el('small', { class: 'vc-muted', style: 'display:block' }, item.data.origen) : null;
    const row = el(
      'div',
      { class: 'va-day', style: `--vc-c:${colorVar(meta.color)}` },
      el('span', { class: 'vc-ic' }, icon(meta.icon, 17)),
      el('time', { datetime: fmtInput(day) }, fmtDay.format(day)),
      el('span', { class: 'vc-grow' }, el('div', { style: 'font-weight:600' }, item.data.nombre), el('small', { class: 'vc-muted' }, V.dia[kind]), source),
      item.data.enlace ? el('button', { type: 'button', class: 'vt-arrow', style: 'width:2.75rem;height:2.75rem;border-radius:999px;border:1px solid var(--t-border);background:var(--t-surface);display:grid;place-items:center;cursor:pointer', 'aria-label': T.openSource, title: T.openSource, onclick: () => trebello.ui.openUrl(item.data.enlace) }, icon('external-link', 16)) : null,
    );
    if (!ctx.collections.calendario.can.delete) return row;
    const swipe = el('t-swipe', { label: item.data.nombre });
    swipe.actions = [{ id: 'delete', label: T.delete, icon: 'trash', tone: 'danger', side: 'end', primary: true }];
    swipe.addEventListener('action', async () => {
      try {
        await trebello.records.delete('calendario', item.id);
        const undo = await trebello.ui.toast(T.deleted, 'info', { action: T.undo });
        if (undo) await trebello.records.create('calendario', { ...item.data });
      } catch (error) {
        trebello.ui.toast(failMessage(error), 'danger');
      }
    });
    swipe.append(row);
    return swipe;
  });
  const date = el('input', { type: 'date', value: fmtInput(Date.UTC(holidayYear, new Date(todayUtc()).getUTCMonth(), new Date(todayUtc()).getUTCDate())) });
  const name = el('input', { type: 'text', maxlength: '80', placeholder: T.holidayName });
  const kind = el('t-segmented', { label: T.dayKind, value: 'festivo', block: true });
  kind.options = Object.keys(DAY_KINDS).map((key) => ({ value: key, label: V.dia[key], icon: DAY_KINDS[key].icon }));
  const add = el('button', { type: 'button', class: 'vc-btn vc-primary' }, icon('plus'), T.add);
  add.addEventListener('click', async () => {
    const day = parseInput(date.value);
    if (day === null || !name.value.trim()) {
      name.required = true;
      (day === null ? date : name).reportValidity();
      return;
    }
    add.disabled = true;
    const townName = holidayScope ? (options.find(([key]) => key === holidayScope) ?? ['', ''])[1] : null;
    try {
      await trebello.records.create('calendario', { fecha: day, nombre: name.value.trim(), tipo: V.dia[kind.value || 'festivo'], ...(holidayScope ? { municipio: holidayScope, municipioNombre: townName } : {}) });
      name.value = '';
      openSections.add('days');
    } catch (error) {
      trebello.ui.toast(failMessage(error), 'danger');
    } finally {
      add.disabled = false;
    }
  });
  const national = holidayScope ? null : el('button', { type: 'button', class: 'vc-btn' }, icon('party-popper'), fill(T.addNational, { year: holidayYear }));
  if (national) national.addEventListener('click', async () => {
    const missing = nationalHolidays(holidayYear).filter(([day]) => !data.days.has(day));
    if (!missing.length) {
      trebello.ui.toast(T.nationalDone, 'info');
      return;
    }
    if (!(await trebello.ui.confirm(fill(T.addNationalConfirm, { n: missing.length, year: holidayYear }), { confirm: T.add }))) return;
    national.disabled = true;
    try {
      for (const [day, label] of missing) await trebello.records.create('calendario', { fecha: day, nombre: label, tipo: V.dia.festivo });
      openSections.add('days');
      trebello.ui.toast(fill(T.nationalAdded, { n: missing.length }), 'success');
    } catch (error) {
      trebello.ui.toast(failMessage(error), 'danger');
    } finally {
      national.disabled = false;
    }
  });
  const fileInput = el('input', { type: 'file', accept: '.csv,.ics,.json,.txt,text/csv,text/calendar,application/json,text/plain', hidden: true });
  fileInput.addEventListener('change', () => void addFromFile(fileInput));
  const fileButton = canAdd ? el('button', { type: 'button', class: 'vc-btn', onclick: () => void pickHolidayFile(fileInput) }, icon('upload'), T.fromFile) : null;
  const canImport = Boolean(trebello.tasks) && (data.tasks ?? []).some((task) => task.id === 'festivos');
  return section(
    'days',
    T.sectionDays,
    'party-popper',
    el('small', { class: 'vc-muted' }, T.daysHint),
    yearPick,
    options.length > 1 ? scopePick : null,
    canImport ? quickImports() : null,
    rows.length ? el('div', { class: 'vc-list' }, rows) : el('div', { class: 'vc-empty' }, holidayScope ? T.noTownDays : T.noDays),
    canAdd ? el('div', { class: 'va-year' }, el('div', { class: 'vc-two' }, el('label', { class: 'vc-field' }, T.date, date), el('label', { class: 'vc-field' }, T.name, name)), el('div', { class: 'vc-field' }, T.dayKind, kind), el('div', { class: 'vc-actions' }, national, add)) : null,
    canAdd ? el('div', { class: 'va-year' }, el('b', {}, T.fileTitleShort), el('small', { class: 'vc-muted' }, T.fileHint), fileInput, el('div', { class: 'vc-actions', style: 'justify-content:flex-start' }, fileButton)) : null,
    canImport ? importCard() : null,
  );
}

function syncSection() {
  const config = data.sincros && data.sincros[0] ? data.sincros[0] : null;
  const persona = currentPersona();
  const draft = { scope: config ? codeOf('alcance', config.data.alcance, 'mias') : 'mias', calendar: config ? String(config.data.calendario || 'primary') : 'primary', auto: config ? config.data.auto !== false : true };
  const scope = el('t-segmented', { label: T.syncScope, value: draft.scope, block: true });
  scope.options = [
    { value: 'mias', label: V.alcance.mias, icon: 'user-round' },
    { value: 'equipo', label: V.alcance.equipo, icon: 'users' },
  ];
  scope.addEventListener('change', (event) => (draft.scope = event.detail.value || 'mias'));
  const calendar = el('input', { type: 'text', maxlength: '300', value: draft.calendar, autocomplete: 'off', oninput: (event) => (draft.calendar = event.target.value) });
  const auto = el('label', { class: 'vc-row', style: 'gap:.5rem;font-size:.9rem' }, el('input', { type: 'checkbox', checked: draft.auto, onchange: (event) => (draft.auto = event.target.checked) }), T.syncAutoLabel);
  const go = el('button', { type: 'button', class: 'vc-btn vc-primary' }, icon('refresh-cw'), T.syncNow);
  go.addEventListener('click', async () => {
    go.disabled = true;
    try {
      const values = { calendario: draft.calendar.trim() || 'primary', alcance: V.alcance[draft.scope], auto: draft.auto, ...(persona ? { persona: persona.id } : {}) };
      const saved = config ? await trebello.records.update('sincros', config.id, values, { expectedVersion: config.version }) : await trebello.records.create('sincros', values);
      await trebello.tasks.run('sincronizar', { id: saved.id }, { wait: true, timeoutMs: 120000 });
      const result = await trebello.records.get('sincros', saved.id);
      const ok = codeOfImport(result.data.estado) === 'done';
      trebello.ui.toast(result.data.mensaje || (ok ? T.syncOk : T.importFailed), ok ? 'success' : 'danger');
    } catch (error) {
      trebello.ui.toast(failMessage(error), 'danger');
    } finally {
      go.disabled = false;
      openSections.add('sync');
      await render();
    }
  });
  const last = config && config.data.mensaje
    ? el('div', { class: 'vc-alert', style: `--vc-c:${codeOfImport(config.data.estado) === 'done' ? 'var(--t-success)' : 'var(--t-danger)'}` }, icon(codeOfImport(config.data.estado) === 'done' ? 'calendar-check' : 'triangle-alert'), el('span', {}, config.data.mensaje, typeof config.data.hecho === 'number' ? el('small', { class: 'vc-muted', style: 'display:block' }, trebello.format.dateTime(config.data.hecho)) : null))
    : null;
  return section(
    'sync',
    T.sectionSync,
    'calendar-sync',
    el('small', { class: 'vc-muted' }, T.syncHint),
    el('div', { class: 'vc-field' }, T.syncScope, scope),
    el('label', { class: 'vc-field' }, T.calendarId, calendar),
    el('small', { class: 'vc-muted' }, T.calendarIdHint),
    auto,
    last,
    el('div', { class: 'vc-actions' }, go),
  );
}

function helpSection() {
  return section(
    'help',
    T.sectionHelp,
    'calculator',
    el(
      'dl',
      { class: 'va-help' },
      el('dt', {}, V.computo.naturales),
      el('dd', {}, T.helpNatural),
      el('dt', {}, V.computo.laborables),
      el('dd', {}, T.helpWorking),
      el('dt', {}, V.computo.horas),
      el('dd', {}, T.helpHours),
      el('dt', {}, V.devengo.mensual),
      el('dd', {}, T.helpMonthly),
      el('dt', {}, T.carryTitle),
      el('dd', {}, T.helpCarry),
      el('dt', {}, T.sectionDays),
      el('dd', {}, T.helpDays),
      el('dt', {}, V.tipo.permiso),
      el('dd', {}, T.helpPermits),
      el('dt', {}, V.tipo.baja),
      el('dd', {}, T.helpSick),
    ),
  );
}

async function render() {
  data = await loadData();
  data.tasks = trebello.tasks ? await trebello.tasks.list().catch(() => []) : [];
  data.sincros = canManageAll() && ctx.collections.sincros && data.tasks.some((task) => task.id === 'sincronizar') ? (await trebello.records.list('sincros', { order: '-hecho', limit: 5 }).catch(() => ({ items: [] }))).items : null;
  const persona = currentPersona();
  const accordion = el('t-accordion', { multiple: true });
  accordion.addEventListener('toggle', (event) => {
    if (event.detail.open) openSections.add(event.detail.id);
    else openSections.delete(event.detail.id);
  });
  if (persona) {
    const editable = canEditPerson(data, persona);
    accordion.append(countSection(persona, editable), otherSection(persona, editable), yearsSection(persona, editable), profileSection(persona, editable));
  }
  accordion.append(holidaysSection(), ...(data.sincros ? [syncSection()] : []), helpSection());
  const header = persona
    ? el('div', { class: 'va-head' }, avatar(persona, 'lg'), el('div', { class: 'vc-grow' }, el('b', {}, persona.data.nombre), el('div', { class: 'vc-muted', style: 'font-size:.85rem' }, `${V.computo[settingsOf(persona).mode]} · ${amount(settingsOf(persona).allowance, unitOf(settingsOf(persona)))}`)))
    : el('div', { class: 'vc-alert', style: '--vc-c:var(--t-accent)' }, icon('user-round'), el('span', {}, T.noProfileYet));
  const notice = persona && !canEditPerson(data, persona) ? el('div', { class: 'vc-alert' }, icon('user-round'), el('span', {}, T.readOnlyProfile)) : null;
  content.replaceChildren(...[personPicker(), header, notice, accordion].filter(Boolean));
}

await render();
