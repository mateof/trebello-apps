import { expect, test } from '../../../tests/harness/fixtures.mjs';

const DAY = 86400000;

test.describe('salud', () => {
  test('Done closes a pending appointment with its result and is refused on a cancelled one', async ({ trebello }) => {
    const { t } = trebello.texts('salud');
    const slug = await trebello.install('salud');
    const person = await trebello.create(slug, 'personas', { nombre: 'Lucía' });
    const visit = await trebello.create(slug, 'citas', { motivo: 'Revisión', persona: person.id, fecha: trebello.today - DAY });
    const cancelled = await trebello.create(slug, 'citas', { motivo: 'Dentista', persona: person.id, fecha: trebello.today + DAY, estado: t('v.cancelled') });
    expect(visit.data.estado).toBe(t('v.pending'));
    const { record } = await trebello.action(slug, 'hecha', visit.id, { resultado: 'Todo bien' });
    expect(record.data).toMatchObject({ estado: t('v.done'), resultado: 'Todo bien' });
    await expect(trebello.action(slug, 'hecha', cancelled.id)).rejects.toMatchObject({ status: 409 });
  });

  test('Treatment finished keeps a planned end date and ends today a treatment that had none', async ({ trebello }) => {
    const slug = await trebello.install('salud');
    const person = await trebello.create(slug, 'personas', { nombre: 'Pablo' });
    const planned = await trebello.create(slug, 'medicacion', { medicamento: 'Amoxicilina', persona: person.id, inicio: trebello.today - 3 * DAY, fin: trebello.today + 4 * DAY });
    const open = await trebello.create(slug, 'medicacion', { medicamento: 'Ibuprofeno', persona: person.id, inicio: trebello.today - 10 * DAY });
    expect(open.data.activa).toBe(true);
    expect((await trebello.action(slug, 'terminada', planned.id)).record.data).toMatchObject({ activa: false, fin: trebello.today + 4 * DAY });
    expect((await trebello.action(slug, 'terminada', open.id)).record.data).toMatchObject({ activa: false, fin: trebello.today });
    await expect(trebello.action(slug, 'terminada', open.id)).rejects.toMatchObject({ status: 409 });
  });

  test('upcoming appointments count only pending ones from now on', async ({ trebello }) => {
    const { t } = trebello.texts('salud');
    const slug = await trebello.install('salud');
    const person = await trebello.create(slug, 'personas', { nombre: 'Ana' });
    const base = { persona: person.id };
    await trebello.create(slug, 'citas', { ...base, motivo: 'Futura', fecha: Date.now() + 2 * DAY });
    await trebello.create(slug, 'citas', { ...base, motivo: 'Otra futura', fecha: Date.now() + 9 * DAY });
    await trebello.create(slug, 'citas', { ...base, motivo: 'Pasada', fecha: Date.now() - 2 * DAY });
    await trebello.create(slug, 'citas', { ...base, motivo: 'Anulada', fecha: Date.now() + 3 * DAY, estado: t('v.cancelled') });
    await trebello.create(slug, 'citas', { ...base, motivo: 'Hecha', fecha: Date.now() + 3 * DAY, estado: t('v.done') });
    expect((await trebello.api('GET', `/api/a/${slug}/computed`)).values.citas).toBe(2);
  });

  test('tapping Treatment finished in Medication removes it from the active list of that person', async ({ trebello, page }) => {
    const { t } = trebello.texts('salud');
    const slug = await trebello.install('salud');
    const person = await trebello.create(slug, 'personas', { nombre: 'Marta' });
    const med = await trebello.create(slug, 'medicacion', { medicamento: 'Paracetamol', pauta: 'Cada 8 horas', persona: person.id, inicio: trebello.today - DAY });
    await trebello.open(slug, 'medicacion');
    await expect(page.getByText('Paracetamol').first()).toBeVisible();
    await trebello.tap(page.getByRole('button', { name: t('actions.finished'), exact: true }).first());
    const confirm = page.getByRole('dialog').getByRole('button', { name: t('actions.finished'), exact: true });
    if (await confirm.count()) await confirm.last().click();
    await expect.poll(async () => (await trebello.get(slug, 'medicacion', med.id)).data.activa).toBe(false);
    await expect(page.getByText('Paracetamol')).toHaveCount(0);
    trebello.expectNoErrors();
  });
});
