const DAY = 86400000;
const RISE = 1.02;
const MAX_PAGES = 20;
const PERIODS = [
  { label: T.weekly, days: 7, tolerance: 2, min: 4 },
  { label: T.monthly, days: 30.4, tolerance: 5, min: 3 },
  { label: T.quarterly, days: 91, tolerance: 10, min: 3 },
  { label: T.yearly, days: 365, tolerance: 20, min: 2 },
];
const STOP = new Set(['sl', 'sa', 'slu', 'sau', 'www', 'com', 'es', 'eur', 'pago', 'compra', 'recibo', 'cargo', 'domiciliado', 'domiciliacion', 'tarjeta', 'tarj', 'card', 'payment', 'ref', 'adeudo', 'de', 'en', 'la', 'el', 'del']);
const say = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => (values[key] ?? ''));
const bank = connection('banco');

function keyOf(text) {
  const plain = String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return plain
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((word) => word.length > 1 && !STOP.has(word) && !/\d/.test(word))
    .slice(0, 4)
    .join(' ')
    .slice(0, 60);
}

function median(values) {
  const sorted = values.slice().sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function detect(charges, now) {
  if (charges.length < 2) return null;
  const intervals = charges.slice(1).map((charge, index) => (charge.date - charges[index].date) / DAY);
  const typical = median(intervals);
  const period = PERIODS.find((item) => Math.abs(typical - item.days) <= item.tolerance);
  if (!period || charges.length < period.min) return null;
  if (intervals.filter((gap) => Math.abs(gap - period.days) <= period.tolerance).length / intervals.length < 0.7) return null;
  const usual = median(charges.map((charge) => charge.cents));
  if (charges.filter((charge) => Math.abs(charge.cents - usual) <= usual * 0.25).length / charges.length < 0.7) return null;
  const last = charges[charges.length - 1];
  if (now - last.date > (2 * period.days + period.tolerance) * DAY) return null;
  return { frequency: period.label, last, previous: charges[charges.length - 2], count: charges.length, next: last.date + Math.round(period.days) * DAY };
}

async function all(collection) {
  const out = [];
  let cursor;
  do {
    const page = await records.list(collection, { limit: 200, cursor });
    out.push(...page.items);
    cursor = page.cursor;
  } while (cursor);
  return out;
}

const session = await bank.call('session', {});
if (!session.ok) throw new Error(`session_${session.status}`);
const uids = (session.data.accounts || []).map((item) => (typeof item === 'string' ? item : item && item.uid)).filter(Boolean);
const now = Date.now();
const from = new Date(now - 400 * DAY).toISOString().slice(0, 10);

const groups = new Map();
let charges = 0;
for (const uid of uids) {
  let continuation = null;
  let pages = 0;
  do {
    const answer = await bank.call('transactions', { account: uid, date_from: from, ...(continuation ? { continuation_key: continuation } : {}) });
    if (!answer.ok) throw new Error(`transactions_${answer.status}`);
    for (const move of answer.data.transactions || []) {
      if (move.credit_debit_indicator !== 'DBIT') continue;
      const amount = Math.round(Math.abs(Number(move.transaction_amount && move.transaction_amount.amount)) * 100);
      const day = move.booking_date || move.value_date || move.transaction_date;
      if (!amount || !day) continue;
      const party = (move.creditor && move.creditor.name) || [].concat(move.remittance_information || []).join(' ');
      const key = keyOf(party);
      if (!key) continue;
      const group = groups.get(key) || { name: '', charges: [] };
      group.charges.push({ date: Date.parse(day), cents: amount });
      group.name = String(party).replace(/\s+/g, ' ').trim().slice(0, 120);
      groups.set(key, group);
      charges += 1;
    }
    continuation = answer.data.continuation_key || null;
    pages += 1;
  } while (continuation && pages < MAX_PAGES);
}

const existing = new Map((await all('suscripciones')).map((item) => [item.data.clave, item]));
const fresh = [];
let updated = 0;
let rises = 0;

for (const [key, group] of groups) {
  group.charges.sort((a, b) => a.date - b.date);
  const found = detect(group.charges, now);
  if (!found) continue;
  const known = existing.get(key);
  if (!known) {
    await records.create('suscripciones', { nombre: group.name || key, clave: key, importe: found.last.cents, frecuencia: found.frequency, ultimo: found.last.date, proximo: found.next, cargos: found.count, estado: T.proposed, subida: false });
    fresh.push(group.name || key);
    continue;
  }
  if (known.data.estado === T.discarded) continue;
  const isNew = typeof known.data.ultimo !== 'number' || found.last.date > known.data.ultimo;
  if (!isNew && known.data.cargos === found.count) continue;
  const change = { importe: found.last.cents, frecuencia: found.frequency, ultimo: found.last.date, proximo: found.next, cargos: found.count };
  if (isNew && typeof known.data.importe === 'number' && found.last.cents > known.data.importe * RISE) {
    change.anterior = known.data.importe;
    change.subida = true;
    rises += 1;
  }
  await records.update('suscripciones', known.id, change);
  updated += 1;
}

if (fresh.length) await notify({ title: say(T.newTitle, { n: fresh.length }), text: say(T.newBody, { names: fresh.slice(0, 5).join(', ') }) });

return { accounts: uids.length, charges, found: fresh.length + updated, created: fresh.length, updated, rises };
