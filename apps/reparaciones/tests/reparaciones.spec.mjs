import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { fakeTask, ok } from '../../../tests/harness/task-runtime.mjs';

const ID = 'reparaciones';

function messaging(sent) {
  return {
    whatsapp: { send: async (input) => (sent.push({ via: 'whatsapp', ...input }), ok({ messages: [{ id: 'w1' }] })) },
    outlook: { 'mail.send': async (input) => (sent.push({ via: 'outlook', ...input }), ok(null)) },
  };
}

test.describe(ID, () => {
  test('new repairs get consecutive numbers of the year and a tracking code, and the count goes on in the next run', async () => {
    const task = fakeTask(ID, 'avisos', { now: Date.UTC(2026, 11, 24, 10) });
    const { T } = task;
    const client = task.records.seed('clientes', { nombre: 'Ana', canal: T.noNotices, consentimiento: false });
    task.records.seed('reparaciones', { cliente: client.id, equipo: 'Portátil', averia: 'x', estado: T.received });
    task.records.seed('reparaciones', { cliente: client.id, equipo: 'Móvil', averia: 'y', estado: T.received, codigo: 'KEEPME' });
    expect(await task.run()).toEqual({ numbered: 2, sent: 0, failed: 0, skipped: 0 });
    task.records.seed('reparaciones', { cliente: client.id, equipo: 'Tablet', averia: 'z', estado: T.received });
    await task.run();
    const data = task.records.data('reparaciones');
    expect(data.map((item) => item.numero)).toEqual(['R-2026-0001', 'R-2026-0002', 'R-2026-0003']);
    expect(data[0].codigo).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
    expect(data[1].codigo).toBe('KEEPME');
    expect(data.every((item) => typeof item.entrada === 'number')).toBe(true);
  });

  test('a repaired device is announced once on the channel the customer chose, only with consent, and a missing connection is logged as failed', async () => {
    const sent = [];
    const task = fakeTask(ID, 'avisos', { connections: messaging(sent) });
    const { T } = task;
    const whatsapp = task.records.seed('clientes', { nombre: 'Ana', telefono: '+34 600 11 22 33', canal: T.whatsapp, consentimiento: true });
    const mail = task.records.seed('clientes', { nombre: 'Luis', email: 'luis@example.org', canal: T.mail, consentimiento: true });
    const noConsent = task.records.seed('clientes', { nombre: 'Marta', telefono: '600', canal: T.whatsapp, consentimiento: false });
    const telegram = task.records.seed('clientes', { nombre: 'Pablo', telegram: '12345', canal: T.telegram, consentimiento: true });
    const base = { averia: 'x', numero: 'R-2026-0001', codigo: 'K7P2QA', marca: 'Lenovo' };
    task.records.seed('reparaciones', { ...base, cliente: whatsapp.id, equipo: 'Portátil', estado: T.repaired });
    task.records.seed('reparaciones', { ...base, numero: 'R-2026-0002', cliente: mail.id, equipo: 'Móvil', estado: T.waitingApproval, presupuesto: 4950 });
    task.records.seed('reparaciones', { ...base, numero: 'R-2026-0003', cliente: noConsent.id, equipo: 'Tablet', estado: T.repaired });
    task.records.seed('reparaciones', { ...base, numero: 'R-2026-0004', cliente: telegram.id, equipo: 'Router', estado: T.notRepairable });
    task.records.seed('reparaciones', { ...base, numero: 'R-2026-0005', cliente: whatsapp.id, equipo: 'Ratón', estado: T.diagnosing });
    expect(await task.run()).toEqual({ numbered: 0, sent: 2, failed: 1, skipped: 1 });
    const byVia = Object.fromEntries(sent.map((item) => [item.via, item]));
    expect(byVia.whatsapp).toEqual({ via: 'whatsapp', message: { messaging_product: 'whatsapp', to: '34600112233', type: 'text', text: { body: expect.stringContaining('K7P2QA') } } });
    expect(byVia.outlook.message.toRecipients).toEqual([{ emailAddress: { address: 'luis@example.org' } }]);
    expect(byVia.outlook.message.body.content).toContain('49,50 €');
    const log = task.records.data('avisos');
    expect(log.map((item) => [item.canal, item.estado]).sort()).toEqual(
      [
        [T.whatsapp, T.sent],
        [T.mail, T.sent],
        [T.telegram, T.failedStatus],
      ].sort(),
    );
    expect(log.find((item) => item.canal === T.telegram).detalle).toBe('connection_missing');
    expect(await task.run()).toEqual({ numbered: 0, sent: 0, failed: 0, skipped: 0 });
    expect(sent).toHaveLength(2);
  });

  test('at the counter a repair is found by its serial number, shows its QR and moves to Repaired with one tap', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { t, ui } = trebello.texts(ID);
    const repair = (await trebello.records(slug, 'reparaciones')).find((item) => item.data.serie === 'PF3XK2LM');
    const { frame } = await trebello.open(slug, 'mostrador');
    await frame.getByRole('searchbox', { name: ui('search') }).fill('pf3xk2');
    await expect(frame.locator('.rp-item')).toHaveCount(1);
    await trebello.tap(frame.locator('.rp-item').first());
    const card = frame.locator(`.rp-card[data-repair="${repair.id}"]`);
    await expect(card.locator('t-qr')).toHaveAttribute('value', repair.data.codigo);
    await expect(card.getByRole('button', { name: ui('printReceipt') })).toBeVisible();
    const repaired = card.getByRole('button', { name: t('v.repaired'), exact: true });
    await repaired.evaluate((button) => button.scrollIntoView({ block: 'center' }));
    await trebello.tap(repaired);
    await expect(card.locator('.rp-status')).toHaveText(t('v.repaired'));
    expect((await trebello.get(slug, 'reparaciones', repair.id)).data.estado).toBe(t('v.repaired'));
    trebello.expectNoErrors();
  });
});
