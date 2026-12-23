import { expect, test } from '../../../tests/harness/fixtures.mjs';

const DAY = 86400000;

function addMonths(value, months) {
  const from = new Date(value);
  const total = from.getUTCMonth() + months;
  const year = from.getUTCFullYear() + Math.floor(total / 12);
  const month = ((total % 12) + 12) % 12;
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return Date.UTC(year, month, Math.min(from.getUTCDate(), last));
}

test.describe('mantenimiento', () => {
  test('Done on a recurring job moves the next date by its months, clears the appointment and the km task logs it in the history', async ({ trebello }) => {
    const { t } = trebello.texts('mantenimiento');
    const slug = await trebello.install('mantenimiento');
    const boiler = await trebello.create(slug, 'cosas', { nombre: 'Caldera', tipo: t('v.boiler') });
    const job = await trebello.create(slug, 'tareas', { titulo: 'Revisión caldera', cosa: boiler.id, categoria: t('v.service'), proxima: trebello.today - 3 * DAY, cita: trebello.today + DAY, cada: 6, estado: t('v.pending') });
    const { record } = await trebello.action(slug, 'hecho', job.id, { coste: 9500, proveedor: 'Calefacciones Example' });
    expect(record.data.proxima).toBe(addMonths(trebello.today, 6));
    expect(record.data.ultima).toBe(trebello.today);
    expect(record.data.cita ?? null).toBeNull();
    expect(record.data.estado).toBe(t('v.pending'));
    await expect
      .poll(async () => (await trebello.records(slug, 'historial')).filter((entry) => entry.data.tarea === job.id).map((entry) => [entry.data.fecha, entry.data.coste, entry.data.proveedor, entry.data.cosa]))
      .toEqual([[trebello.today, 9500, 'Calefacciones Example', boiler.id]]);
  });

  test('Done on a job counted only in km sets the next km from the reading, raises the vehicle km and recomputes the km left', async ({ trebello }) => {
    const { t } = trebello.texts('mantenimiento');
    const slug = await trebello.install('mantenimiento');
    const car = await trebello.create(slug, 'cosas', { nombre: 'Coche', tipo: t('v.car'), kmActual: 100000 });
    const job = await trebello.create(slug, 'tareas', { titulo: 'Cambio de aceite', cosa: car.id, categoria: t('v.service'), proxima: trebello.today + 90 * DAY, cada: 0, cadaKm: 15000, proximaKm: 112000, estado: t('v.pending') });
    await expect.poll(async () => (await trebello.get(slug, 'tareas', job.id)).data.kmRestantes).toBe(12000);
    const { record } = await trebello.action(slug, 'hechoKm', job.id, { km: 120000 });
    expect(record.data.proximaKm).toBe(135000);
    expect(record.data.ultima).toBe(trebello.today);
    expect(record.data.proxima).toBe(trebello.today + 90 * DAY);
    await expect.poll(async () => (await trebello.get(slug, 'cosas', car.id)).data.kmActual).toBe(120000);
    await expect.poll(async () => (await trebello.get(slug, 'tareas', job.id)).data.kmRestantes).toBe(15000);
  });

  test('Writing new km on a vehicle dates the reading and recomputes the km left on its pending jobs', async ({ trebello }) => {
    const { t } = trebello.texts('mantenimiento');
    const slug = await trebello.install('mantenimiento');
    const car = await trebello.create(slug, 'cosas', { nombre: 'Moto', tipo: t('v.motorbike'), kmActual: 30000 });
    const job = await trebello.create(slug, 'tareas', { titulo: 'Revisión', cosa: car.id, categoria: t('v.service'), proxima: trebello.today + 200 * DAY, cada: 12, proximaKm: 36000, estado: t('v.pending') });
    await expect.poll(async () => (await trebello.get(slug, 'tareas', job.id)).data.kmRestantes).toBe(6000);
    const { record } = await trebello.action(slug, 'km', car.id, { kmActual: 37500 });
    expect(record.data.kmFecha).toBe(trebello.today);
    await expect.poll(async () => (await trebello.get(slug, 'tareas', job.id)).data.kmRestantes).toBe(-1500);
  });

  test('Postpone moves the next date one month and keeps it inside a shorter month', async ({ trebello }) => {
    const { t } = trebello.texts('mantenimiento');
    const slug = await trebello.install('mantenimiento');
    const year = new Date(trebello.today).getUTCFullYear() + 1;
    const job = await trebello.create(slug, 'tareas', { titulo: 'Seguro', categoria: t('v.insurance'), proxima: Date.UTC(year, 0, 31), cada: 12, estado: t('v.pending') });
    const { record } = await trebello.action(slug, 'posponer', job.id);
    expect(record.data.proxima).toBe(Date.UTC(year, 1, new Date(Date.UTC(year, 2, 0)).getUTCDate()));
  });

  test('tapping Done on a one-off job in Next marks it as done and moves it to the Done view', async ({ trebello, page }) => {
    const { t } = trebello.texts('mantenimiento');
    const slug = await trebello.install('mantenimiento');
    const job = await trebello.create(slug, 'tareas', { titulo: 'Arreglar persiana', categoria: t('v.repair'), proxima: trebello.today + 2 * DAY, cada: 0, estado: t('v.pending') });
    await trebello.open(slug, 'proximas');
    await trebello.tap(page.getByRole('button', { name: t('actions.done'), exact: true }).first());
    await page.getByRole('dialog').getByRole('button', { name: t('actions.done'), exact: true }).last().click();
    await expect(page.getByText(t('actions.done.once')).first()).toBeVisible();
    await expect.poll(async () => (await trebello.get(slug, 'tareas', job.id)).data.estado).toBe(t('v.done'));
    await trebello.open(slug, 'hechos');
    await expect(page.getByText('Arreglar persiana').first()).toBeVisible();
    trebello.expectNoErrors();
  });
});
