import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { fakeTask, ok } from '../../../tests/harness/task-runtime.mjs';

const ID = 'recurrentes';
const DAY = 86400000;
const NOW = Date.parse('2026-12-24T09:00:00Z');
const day = (offset) => new Date(NOW + offset * DAY).toISOString().slice(0, 10);

function charge(party, amount, offset, indicator = 'DBIT') {
  return { transaction_amount: { amount: String(amount), currency: 'EUR' }, credit_debit_indicator: indicator, booking_date: day(offset), creditor: { name: party } };
}

function task(moves) {
  return fakeTask(ID, 'detectar', {
    now: NOW,
    connections: {
      banco: {
        session: async () => ok({ accounts: [{ uid: 'U1' }] }),
        transactions: async () => ok({ transactions: moves, continuation_key: null }),
      },
    },
  });
}

test.describe(ID, () => {
  test('monthly, yearly and weekly charges from the same merchant are suggested once, while irregular shops, one-off buys and stopped subscriptions are not', async () => {
    const moves = [
      ...[150, 120, 89, 59, 29, 1].map((offset) => charge('NETFLIX.COM 4029357733', 12.99, -offset)),
      charge('Seguros Lar S.A.', 210, -380),
      charge('Seguros Lar S.A.', 210, -15),
      ...[35, 28, 21, 14, 7].map((offset) => charge('Panaderia Lua', 4.5, -offset)),
      charge('Mercadona', 62.3, -40),
      charge('Mercadona', 12.1, -33),
      charge('Mercadona', 80, -5),
      charge('Amazon', 230, -50),
      ...[300, 270, 240, 210].map((offset) => charge('Gimnasio Zen', 35, -offset)),
      charge('Nomina ACME', 1500, -10, 'CRDT'),
    ];
    const run = task(moves);
    const result = await run.run();
    expect(result).toEqual(expect.objectContaining({ created: 3, updated: 0, rises: 0 }));
    const found = new Map(run.records.data('suscripciones').map((item) => [item.clave, item]));
    expect([...found.keys()].sort()).toEqual(['netflix', 'panaderia lua', 'seguros lar']);
    expect(found.get('netflix')).toEqual(expect.objectContaining({ importe: 1299, frecuencia: run.T.monthly, estado: run.T.proposed, cargos: 6 }));
    expect(found.get('seguros lar').frecuencia).toBe(run.T.yearly);
    expect(found.get('panaderia lua').frecuencia).toBe(run.T.weekly);
    expect(run.notices).toHaveLength(1);
    await run.run();
    expect(run.records.data('suscripciones')).toHaveLength(3);
    expect(run.notices).toHaveLength(1);
  });

  test('a confirmed subscription that charges more than last time is flagged as a price rise, and dismissed ones are never touched', async () => {
    const moves = [...[120, 89, 59, 29].map((offset) => charge('Spotify AB', 10.99, -offset)), charge('Spotify AB', 11.99, -1), ...[90, 60, 30, 2].map((offset) => charge('Mercadona', 50, -offset))];
    const run = task(moves);
    run.records.seed('suscripciones', { nombre: 'Spotify', clave: 'spotify ab', importe: 1099, frecuencia: run.T.monthly, ultimo: NOW - 29 * DAY, cargos: 4, estado: run.T.confirmed, subida: false });
    run.records.seed('suscripciones', { nombre: 'Mercadona', clave: 'mercadona', importe: 5000, frecuencia: run.T.monthly, ultimo: NOW - 30 * DAY, cargos: 3, estado: run.T.discarded });
    expect(await run.run()).toEqual(expect.objectContaining({ created: 0, updated: 1, rises: 1 }));
    const [spotify, mercadona] = run.records.data('suscripciones');
    expect(spotify).toEqual(expect.objectContaining({ importe: 1199, anterior: 1099, subida: true, cargos: 5 }));
    expect(mercadona).toEqual(expect.objectContaining({ cargos: 3, ultimo: NOW - 30 * DAY }));
  });

  test('confirming a suggestion from To review moves it to My subscriptions', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { t, ui } = trebello.texts(ID);
    const proposed = (await trebello.records(slug, 'suscripciones')).filter((item) => item.data.estado === ui('proposed')).sort((a, b) => b.data.importe - a.data.importe)[0];
    const { page } = await trebello.open(slug, 'revisar');
    const card = page.getByRole('listitem').filter({ hasText: proposed.data.nombre });
    await trebello.tap(card.getByRole('button', { name: t('actions.confirm') }));
    const confirm = page.getByRole('dialog').getByRole('button', { name: t('actions.confirm'), exact: true });
    if (await confirm.count()) await confirm.click();
    await expect.poll(async () => (await trebello.get(slug, 'suscripciones', proposed.id)).data.estado).toBe(ui('confirmed'));
    await trebello.open(slug, 'activas');
    await expect(page.getByText(proposed.data.nombre, { exact: true }).first()).toBeVisible();
    trebello.expectNoErrors();
  });
});
