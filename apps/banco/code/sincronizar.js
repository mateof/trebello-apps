const DAY = 86400000;
const MAX_CREATES = 400;
const say = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => (values[key] ?? ''));
const isoDay = (ms) => new Date(ms).toISOString().slice(0, 10);
const bank = connection('banco');

async function all(collection, where) {
  const out = [];
  let cursor;
  do {
    const page = await records.list(collection, { where, limit: 200, cursor });
    out.push(...page.items);
    cursor = page.cursor;
  } while (cursor);
  return out;
}

const session = await bank.call('session', {});
if (!session.ok) throw new Error(`session_${session.status}`);
const uids = (session.data.accounts || []).map((item) => (typeof item === 'string' ? item : item && item.uid)).filter(Boolean);
const validUntil = session.data.access && Date.parse(session.data.access.valid_until);

const rules = (await all('reglas')).map((item) => ({ text: String(item.data.texto || '').toLowerCase(), category: item.data.categoria })).filter((item) => item.text);
const categoryOf = (concept) => (rules.find((rule) => concept.toLowerCase().includes(rule.text)) || { category: T.other }).category;
const accounts = new Map((await all('cuentas')).map((item) => [item.data.uid, item]));

let created = 0;
let updated = 0;
let more = false;

for (const uid of uids) {
  let account = accounts.get(uid);
  if (!account) {
    const details = await bank.call('details', { account: uid });
    const info = (details.ok && details.data) || {};
    const iban = (info.account_id && info.account_id.iban) || '';
    const name = info.name || info.product || (iban ? `${T.account} ${iban.slice(-4)}` : T.account);
    account = await records.create('cuentas', { uid, nombre: String(name).slice(0, 120), iban });
    accounts.set(uid, account);
  }
  const balances = await bank.call('balances', { account: uid });
  const list = (balances.ok && balances.data && balances.data.balances) || [];
  const preferred = ['ITAV', 'CLAV', 'ITBD', 'CLBD', 'XPCD'];
  const balance = list.slice().sort((a, b) => preferred.indexOf(a.balance_type) - preferred.indexOf(b.balance_type))[0];
  if (balance && balance.balance_amount) await records.update('cuentas', account.id, { saldo: Math.round(Number(balance.balance_amount.amount) * 100), actualizada: Date.now() });

  const progress = (await state.get(`progress:${uid}`)) || {};
  const first = !(await state.get(`synced:${uid}`));
  const from = progress.from || isoDay(Date.now() - (first ? 730 : 10) * DAY);
  const known = new Map((await all('movimientos', { cuenta: account.id, fecha: { $gte: Date.parse(from) - DAY } })).map((item) => [item.data.clave, item]));
  let continuation = progress.continuation;
  do {
    const input = { account: uid, date_from: from, ...(continuation ? { continuation_key: continuation } : {}), ...(first ? { strategy: 'longest' } : {}) };
    const answer = await bank.call('transactions', input);
    if (!answer.ok) throw new Error(`transactions_${answer.status}`);
    for (const move of answer.data.transactions || []) {
      const amount = Number(move.transaction_amount && move.transaction_amount.amount);
      if (!Number.isFinite(amount)) continue;
      const cents = Math.round(Math.abs(amount) * 100) * (move.credit_debit_indicator === 'DBIT' ? -1 : 1);
      const date = move.booking_date || move.value_date || move.transaction_date;
      if (!date || Date.parse(date) < Date.parse(from)) continue;
      const party = move.credit_debit_indicator === 'DBIT' ? move.creditor && move.creditor.name : move.debtor && move.debtor.name;
      const concept = ([].concat(move.remittance_information || []).join(' ').trim() || party || T.noConcept).slice(0, 300);
      const pending = move.status === 'PDNG';
      const key = move.entry_reference || move.transaction_id || (await crypto.hash(`${uid}|${date}|${cents}|${concept}`, { algorithm: 'sha256', encoding: 'hex' }));
      const existing = known.get(key);
      if (existing) {
        if (existing.data.pendiente !== pending) {
          await records.update('movimientos', existing.id, { pendiente: pending });
          updated += 1;
        }
        continue;
      }
      if (created >= MAX_CREATES) {
        more = true;
        break;
      }
      const record = await records.create('movimientos', { clave: key, fecha: Date.parse(date), concepto: concept, importe: cents, gasto: cents < 0 ? -cents : 0, categoria: categoryOf(concept), cuenta: account.id, pendiente: pending });
      known.set(key, record);
      created += 1;
    }
    if (more) break;
    continuation = answer.data.continuation_key || null;
  } while (continuation);
  if (more) {
    await state.set(`progress:${uid}`, { from, continuation });
    break;
  }
  await state.delete(`progress:${uid}`);
  await state.set(`synced:${uid}`, Date.now());
}

if (validUntil && validUntil - Date.now() < 7 * DAY && !(await state.get(`expiry:${isoDay(validUntil)}`))) {
  await notify({ title: T.expiringTitle, text: say(T.expiringBody, { date: isoDay(validUntil).split('-').reverse().join('/') }) });
  await state.set(`expiry:${isoDay(validUntil)}`, Date.now());
}

return { accounts: uids.length, created, updated, more };
