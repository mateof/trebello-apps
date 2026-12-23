import { DAY } from '../../../tools/trebello.mjs';
import { expect, test } from '../../../tests/harness/fixtures.mjs';

const ID = 'colegio';

async function seeded(trebello) {
  const slug = await trebello.install(ID);
  await trebello.seed(ID, slug);
  const kids = await trebello.records(slug, 'peques');
  const kid = (name) => kids.find((item) => item.data.nombre === name);
  return { slug, kids, kid };
}

function money(cents, locale) {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(cents / 100).replace(/\s/g, ' ');
}

test.describe(ID, () => {
  test('To do and Week only show the child picked in the focus selector', async ({ trebello, page }) => {
    const { slug, kid } = await seeded(trebello);
    const { t } = trebello.texts(ID);
    const sara = kid('Sara');
    await trebello.create(slug, 'pendientes', { titulo: 'Traer el disfraz de Carnaval', peque: sara.id, tipo: t('v.supplies'), fecha: trebello.today + 3 * DAY });
    await trebello.create(slug, 'horario', { actividad: 'Psicomotricidad', peque: sara.id, dia: t('v.fri'), inicio: '16:00', fin: '17:00', tipo: t('v.extra') });
    await trebello.open(slug, 'pendientes');
    const focus = page.getByRole('combobox', { name: t('focus') });
    await expect(focus).toHaveValue(/.+/);
    const list = page.getByRole('list', { name: t('views.todo') });
    await expect(list.getByText('Traer el disfraz de Carnaval')).toHaveCount(0);
    await focus.selectOption({ label: 'Sara' });
    await expect(list.getByRole('listitem')).toHaveCount(1);
    await expect(list.getByRole('listitem')).toContainText('Traer el disfraz de Carnaval');
    await page.getByRole('tab', { name: t('views.week') }).click();
    await expect(page.getByRole('region', { name: t('v.fri') })).toContainText('Psicomotricidad');
    await expect(page.getByRole('region', { name: t('v.mon') }).getByRole('listitem')).toHaveCount(0);
    trebello.expectNoErrors();
  });

  test('Done in To do marks the item done and takes it off the list, the calendar and the pending count', async ({ trebello, page }) => {
    const { slug } = await seeded(trebello);
    const { t } = trebello.texts(ID);
    const pending = (await trebello.records(slug, 'pendientes')).sort((a, b) => a.data.fecha - b.data.fecha);
    const target = pending[0];
    const before = await trebello.api('GET', `/api/a/${slug}/computed`);
    await trebello.open(slug, 'pendientes');
    await trebello.tap(page.getByRole('listitem').filter({ hasText: target.data.titulo }).getByRole('button', { name: t('actions.done'), exact: true }));
    await expect.poll(async () => (await trebello.get(slug, 'pendientes', target.id)).data.estado).toBe(t('v.done'));
    await expect(page.getByRole('list', { name: t('views.todo') }).getByText(target.data.titulo)).toHaveCount(0);
    const after = await trebello.api('GET', `/api/a/${slug}/computed`);
    expect(before.values.pendientes).toBe(pending.length);
    expect(after.values.pendientes).toBe(pending.length - 1);
    const calendar = await trebello.records(slug, 'pendientes', { where: { estado: t('v.pending') } });
    expect(calendar.map((item) => item.id)).not.toContain(target.id);
  });

  test('Activities leaves school classes out and Fees adds up every monthly fee', async ({ trebello, page }) => {
    const { slug, kid } = await seeded(trebello);
    const { t } = trebello.texts(ID);
    await trebello.create(slug, 'horario', { actividad: 'Lengua', peque: kid('Leo').id, dia: t('v.mon'), inicio: '09:00', fin: '10:00', tipo: t('v.class'), cuota: 1000 });
    await trebello.open(slug, 'actividades');
    await expect(page.getByText('Lengua', { exact: true })).toHaveCount(0);
    const total = (await trebello.records(slug, 'horario')).reduce((sum, item) => sum + (item.data.cuota ?? 0), 0);
    await trebello.open(slug, 'cuotas');
    const metric = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: t('w.total') }) }).getByRole('paragraph');
    await expect(metric).toHaveText(money(total, trebello.locale));
  });
});
