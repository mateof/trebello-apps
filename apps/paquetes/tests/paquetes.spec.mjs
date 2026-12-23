import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { failed, fakeTask, ok } from '../../../tests/harness/task-runtime.mjs';

const DAY = 86400000;

function tracker(statuses, registered = []) {
  return {
    register: async (input) => {
      registered.push(...input.items.map((item) => item.number));
      return ok({ data: { accepted: input.items.map((item) => ({ number: item.number })), rejected: [] } });
    },
    info: async (input) =>
      ok({
        data: {
          accepted: input.items
            .filter((item) => statuses[item.number])
            .map((item) => ({
              number: item.number,
              track_info: {
                latest_status: { status: statuses[item.number].status },
                latest_event: { description: statuses[item.number].event, location: statuses[item.number].place, time_utc: statuses[item.number].at },
                tracking: { providers: [{ provider: { name: statuses[item.number].carrier } }] },
              },
            })),
        },
      }),
  };
}

test.describe('paquetes', () => {
  test('tracking registers each new number once, without spaces and in capitals, and never again once followed', async () => {
    const registered = [];
    const task = fakeTask('paquetes', 'seguir', { connections: { seguimiento: tracker({}, registered) } });
    task.records.seed('envios', { descripcion: 'Zapatillas', numero: ' ab 123 es ', estado: task.T.registered });
    task.records.seed('envios', { descripcion: 'Libro', numero: 'CD456', estado: task.T.transit, seguido: true });
    task.records.seed('envios', { descripcion: 'Sin número', estado: task.T.registered });
    expect(await task.run()).toEqual({ parcels: 2, registered: 1, changed: 0 });
    expect(registered).toEqual(['AB123ES']);
    expect(task.records.data('envios').find((item) => item.descripcion === 'Zapatillas').seguido).toBe(true);
    await task.run();
    expect(registered).toEqual(['AB123ES']);
  });

  test('a parcel 17track reports as delivered gets the Delivered state, its delivery date, last event and carrier', async () => {
    const at = '2026-12-20T10:30:00Z';
    const task = fakeTask('paquetes', 'seguir', {
      connections: { seguimiento: tracker({ ZX1: { status: 'Delivered', event: 'Entregado al destinatario', place: 'Lugo', at, carrier: 'Correos' } }) },
    });
    task.records.seed('envios', { descripcion: 'Cafetera', numero: 'zx1', estado: task.T.transit, seguido: true });
    expect(await task.run()).toEqual({ parcels: 1, registered: 0, changed: 1 });
    expect(task.records.data('envios')[0]).toEqual(
      expect.objectContaining({ estado: task.T.delivered, entregado: Date.parse(at), ultimaFecha: Date.parse(at), ultimoEvento: 'Entregado al destinatario · Lugo', transportista: 'Correos' }),
    );
  });

  for (const locale of ['es', 'gl', 'en']) {
    test(`every 17track status lands on one of the states of the app in ${locale}, and delivered parcels are not asked about again`, async () => {
      const statuses = { A1: 'InfoReceived', A2: 'InTransit', A3: 'AvailableForPickup', A4: 'OutForDelivery', A5: 'DeliveryFailure', A6: 'Exception', A7: 'Expired', A8: 'NotFound', A9: 'SomethingNew' };
      const task = fakeTask('paquetes', 'seguir', {
        locale,
        connections: { seguimiento: tracker(Object.fromEntries(Object.entries(statuses).map(([number, status]) => [number, { status }]))) },
      });
      for (const number of Object.keys(statuses)) task.records.seed('envios', { descripcion: number, numero: number, estado: task.T.registered, seguido: true });
      task.records.seed('envios', { descripcion: 'Ya llegó', numero: 'B1', estado: task.T.delivered, seguido: true });
      await task.run();
      const states = Object.fromEntries(task.records.data('envios').map((item) => [item.descripcion, item.estado]));
      expect(states).toEqual({
        A1: task.T.registered,
        A2: task.T.transit,
        A3: task.T.pickup,
        A4: task.T.delivery,
        A5: task.T.problem,
        A6: task.T.problem,
        A7: task.T.problem,
        A8: task.T.unknown,
        A9: task.T.unknown,
        'Ya llegó': task.T.delivered,
      });
      expect(task.calls.filter((call) => call.operation === 'info').flatMap((call) => call.input.items.map((item) => item.number))).not.toContain('B1');
    });
  }

  test('a 17track outage fails the run instead of marking parcels as unknown', async () => {
    const task = fakeTask('paquetes', 'seguir', { connections: { seguimiento: { register: async () => ok({ data: {} }), info: async () => failed(503) } } });
    task.records.seed('envios', { descripcion: 'Cafetera', numero: 'ZX1', estado: task.T.transit, seguido: true });
    await expect(task.run()).rejects.toThrow('17track_503');
    expect(task.records.data('envios')[0].estado).toBe(task.T.transit);
  });

  test('a parcel moves from On the way to Delivered in the panel when it is marked as delivered', async ({ trebello, page }) => {
    const slug = await trebello.install('paquetes');
    const { t } = trebello.texts('paquetes');
    const parcel = await trebello.create(slug, 'envios', { descripcion: 'Bicicleta plegable', numero: 'QQ1', estado: t('v.transit'), ultimaFecha: trebello.today - DAY });
    await trebello.open(slug, 'encamino');
    await expect(page.getByText('Bicicleta plegable').first()).toBeVisible();
    await trebello.update(slug, 'envios', parcel, { estado: t('v.delivered'), entregado: trebello.today });
    await trebello.open(slug, 'encamino');
    await expect(page.getByText('Bicicleta plegable')).toHaveCount(0);
    await trebello.tap(page.getByRole('link', { name: t('views.delivered') }).or(page.getByRole('tab', { name: t('views.delivered') })).first());
    await expect(page.getByText('Bicicleta plegable').first()).toBeVisible();
    const { items } = await trebello.api('GET', `/api/a/${slug}/tasks`);
    expect(items.find((item) => item.id === 'seguir').triggers).toEqual(expect.objectContaining({ manual: true, onRecord: { collection: 'envios', events: ['create'] } }));
  });
});
