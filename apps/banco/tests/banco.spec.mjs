import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { fakeTask, ok } from '../../../tests/harness/task-runtime.mjs';

const DAY = 86400000;
const NOW = Date.parse('2026-12-23T12:00:00Z');
const say = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));

function move(reference, amount, indicator, { concept, party, status = 'BOOK', date = '2026-12-20' } = {}) {
  return {
    entry_reference: reference,
    transaction_amount: { amount: String(amount), currency: 'EUR' },
    credit_debit_indicator: indicator,
    booking_date: date,
    status,
    ...(concept ? { remittance_information: [concept] } : {}),
    ...(party ? (indicator === 'DBIT' ? { creditor: { name: party } } : { debtor: { name: party } }) : {}),
  };
}

function bank({ moves, validUntil = NOW + 90 * DAY }) {
  return {
    session: async () => ok({ accounts: [{ uid: 'U1' }], access: { valid_until: new Date(validUntil).toISOString() } }),
    details: async () => ok({ name: 'Cuenta nómina', account_id: { iban: 'ES0000000000001234' } }),
    balances: async () => ok({ balances: [{ balance_type: 'CLBD', balance_amount: { amount: '900.00' } }, { balance_type: 'ITAV', balance_amount: { amount: '1234.56' } }] }),
    transactions: async () => ok({ transactions: moves(), continuation_key: null }),
  };
}

function syncTask(options, locale = 'es') {
  const task = fakeTask('banco', 'sincronizar', { locale, now: NOW, connections: { banco: bank(options) } });
  return task;
}

test.describe('banco', () => {
  for (const locale of ['es', 'gl', 'en']) {
    test(`sync files each movement under the first rule its concept contains, and under Other when none does, in ${locale}`, async () => {
      const task = syncTask({ moves: () => [move('m1', 45.2, 'DBIT', { concept: 'COMPRA MERCADONA VALENCIA' }), move('m2', 1500, 'CRDT', { concept: 'Nomina ACME diciembre' }), move('m3', 30, 'DBIT', { party: 'Gimnasio Zen' })] }, locale);
      const values = task.definition.collections.reglas.fields.categoria.values;
      task.records.seed('reglas', { texto: 'Mercadona', categoria: values[1] });
      task.records.seed('reglas', { texto: 'nomina', categoria: values[9] });
      expect(await task.run()).toEqual({ accounts: 1, created: 3, updated: 0, more: false });
      const byKey = Object.fromEntries(task.records.data('movimientos').map((item) => [item.clave, item]));
      expect(byKey.m1).toEqual(expect.objectContaining({ concepto: 'COMPRA MERCADONA VALENCIA', importe: -4520, gasto: 4520, categoria: values[1], pendiente: false, fecha: Date.parse('2026-12-20') }));
      expect(byKey.m2).toEqual(expect.objectContaining({ importe: 150000, gasto: 0, categoria: values[9] }));
      expect(byKey.m3).toEqual(expect.objectContaining({ concepto: 'Gimnasio Zen', categoria: task.T.other }));
    });
  }

  test('sync creates the account with its name and IBAN and keeps the available balance over the booked one', async () => {
    const task = syncTask({ moves: () => [] });
    await task.run();
    expect(task.records.data('cuentas')).toEqual([expect.objectContaining({ uid: 'U1', nombre: 'Cuenta nómina', iban: 'ES0000000000001234', saldo: 123456, actualizada: NOW })]);
  });

  test('sync never duplicates a movement it already has, only updates its pending flag, and asks for two years only the first time', async () => {
    let pending = 'PDNG';
    const task = syncTask({ moves: () => [move('m1', 12, 'DBIT', { concept: 'Farmacia', status: pending })] });
    await task.run();
    expect(task.records.data('movimientos')).toEqual([expect.objectContaining({ clave: 'm1', pendiente: true })]);
    pending = 'BOOK';
    expect(await task.run()).toEqual({ accounts: 1, created: 0, updated: 1, more: false });
    expect(task.records.data('movimientos')).toEqual([expect.objectContaining({ clave: 'm1', pendiente: false })]);
    const asked = task.calls.filter((call) => call.operation === 'transactions').map((call) => call.input);
    expect(asked[0]).toEqual(expect.objectContaining({ date_from: new Date(NOW - 730 * DAY).toISOString().slice(0, 10), strategy: 'longest' }));
    expect(asked[1]).toEqual({ account: 'U1', date_from: new Date(NOW - 10 * DAY).toISOString().slice(0, 10) });
  });

  test('sync warns only once when the bank permission expires within a week', async () => {
    const validUntil = Date.parse('2026-12-27T00:00:00Z');
    const task = syncTask({ moves: () => [], validUntil });
    await task.run();
    await task.run();
    expect(task.notices).toEqual([{ title: task.T.expiringTitle, text: say(task.T.expiringBody, { date: '27/12/2026' }) }]);
  });

  test('the movements list filters by category and the spending view only counts money going out', async ({ trebello, page }) => {
    const slug = await trebello.install('banco');
    const { t } = trebello.texts('banco');
    await trebello.create(slug, 'movimientos', { fecha: trebello.today, concepto: 'Compra semanal', importe: -8000, gasto: 8000, categoria: t('v.groceries') });
    await trebello.create(slug, 'movimientos', { fecha: trebello.today, concepto: 'Cena con amigos', importe: -4550, gasto: 4550, categoria: t('v.eating') });
    await trebello.create(slug, 'movimientos', { fecha: trebello.today, concepto: 'Nómina', importe: 200000, gasto: 0, categoria: t('v.income') });
    await trebello.open(slug, 'movimientos');
    await expect(page.getByText('Cena con amigos').first()).toBeVisible();
    await page.getByRole('combobox', { name: t('f.category') }).first().selectOption({ label: t('v.groceries') });
    await expect(page.getByText('Compra semanal').first()).toBeVisible();
    await expect(page.getByText('Cena con amigos')).toHaveCount(0);
    const spent = await trebello.api('POST', `/api/a/${slug}/c/movimientos/aggregate`, { where: { gasto: { $gt: 0 } }, groupBy: ['categoria'], metrics: ['sum:gasto'] });
    const totals = Object.fromEntries(spent.groups.map((group) => [group.key.categoria, group.metrics['sum:gasto']]));
    expect(totals).toEqual({ [t('v.groceries')]: 8000, [t('v.eating')]: 4550 });
    await trebello.open(slug, 'gastos');
    await expect(page.getByText(t('w.byCategory')).first()).toBeVisible();
  });
});
