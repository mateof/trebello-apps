import { DAY } from '../../../tools/trebello.mjs';
import { expect, test } from '../../../tests/harness/fixtures.mjs';

const ID = 'menusemanal';

function fill(template, values) {
  return template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
}

function lines(recipe) {
  return String(recipe.data.ingredientes ?? '').split('\n').map((line) => line.replace(/^[\s\-*•·]+/, '').trim()).filter(Boolean);
}

async function seeded(trebello) {
  const slug = await trebello.install(ID);
  await trebello.seed(ID, slug);
  return slug;
}

test.describe(ID, () => {
  test('the week view puts every planned meal in its day and slot and offers to add the empty ones', async ({ trebello }) => {
    const slug = await seeded(trebello);
    const { t, ui } = trebello.texts(ID);
    const monday = trebello.today - ((new Date(trebello.today).getUTCDay() + 6) % 7) * DAY;
    const menu = await trebello.records(slug, 'menu');
    const { frame } = await trebello.open(slug, 'semana');
    const days = frame.locator('section.mw-day');
    await expect(days).toHaveCount(7);
    for (let index = 0; index < 7; index++) {
      const planned = menu.filter((entry) => entry.data.fecha === monday + index * DAY);
      const slots = days.nth(index).locator('.mw-slot');
      await expect(slots).toHaveCount(2);
      for (const [slot, meal] of [t('v.lunch'), t('v.dinner')].entries()) {
        const entry = planned.find((item) => item.data.momento === meal);
        if (entry) await expect(slots.nth(slot)).toContainText(entry.data.plato);
        else await expect(slots.nth(slot)).toHaveText(fill(ui('addMeal'), { meal }));
      }
    }
    await expect(days.filter({ has: frame.locator('.mw-slot.filled') })).toHaveCount(new Set(menu.filter((entry) => entry.data.fecha >= monday && entry.data.fecha < monday + 7 * DAY).map((entry) => entry.data.fecha)).size);
    trebello.expectNoErrors();
  });

  test('moving to next week shows an empty week and This week brings the planned one back', async ({ trebello }) => {
    const slug = await seeded(trebello);
    const { ui } = trebello.texts(ID);
    const { frame } = await trebello.open(slug, 'semana');
    await expect(frame.locator('.mw-slot.filled').first()).toBeVisible();
    await trebello.tap(frame.getByRole('button', { name: ui('next') }));
    await expect(frame.locator('.mw-slot.filled')).toHaveCount(0);
    await trebello.tap(frame.getByRole('button', { name: ui('thisWeek') }));
    await expect(frame.locator('.mw-slot.filled').first()).toBeVisible();
    await expect(frame.getByRole('button', { name: ui('thisWeek') })).toHaveCount(0);
  });

  test('Make the shopping list offers each ingredient of the week once, leaves out what is already on the list and adds only the ticked ones', async ({ trebello }) => {
    const slug = await seeded(trebello);
    const { ui } = trebello.texts(ID);
    const monday = trebello.today - ((new Date(trebello.today).getUTCDay() + 6) % 7) * DAY;
    const recipes = new Map((await trebello.records(slug, 'recetas')).map((recipe) => [recipe.id, recipe]));
    const week = (await trebello.records(slug, 'menu')).filter((entry) => entry.data.fecha >= monday && entry.data.fecha < monday + 7 * DAY && entry.data.receta);
    const offered = [...new Map(week.flatMap((entry) => lines(recipes.get(entry.data.receta)).map((line) => [line.toLowerCase(), { line, recipe: recipes.get(entry.data.receta).data.nombre }]))).values()];
    const before = await trebello.records(slug, 'compra');
    const known = new Set(before.filter((item) => !item.data.comprado).map((item) => item.data.articulo.toLowerCase()));
    const fresh = offered.filter((item) => !known.has(item.line.toLowerCase()));
    expect(fresh.length).toBeLessThan(offered.length);

    const { frame } = await trebello.open(slug, 'semana');
    await trebello.tap(frame.getByRole('button', { name: ui('makeList') }));
    const panel = frame.getByRole('region', { name: ui('panelTitle') });
    await expect(panel.locator('label')).toHaveCount(offered.length);
    await expect(panel.locator('label').filter({ hasText: ui('already') })).toHaveCount(offered.length - fresh.length);
    await expect(panel.locator('label').filter({ hasText: ui('already') }).locator('input')).not.toBeChecked();
    const skipped = panel.locator('label').filter({ hasText: fresh[0].line }).locator('input');
    await expect(async () => {
      await skipped.uncheck({ timeout: 2000 });
      await expect(panel.getByRole('button', { name: fill(ui('addN'), { n: fresh.length - 1 }) })).toBeVisible({ timeout: 1000 });
    }).toPass();
    await expect(async () => {
      await panel.getByRole('button', { name: fill(ui('addN'), { n: fresh.length - 1 }) }).click({ timeout: 2000 });
      await expect(panel).toHaveCount(0, { timeout: 3000 });
    }).toPass();

    const after = await trebello.records(slug, 'compra');
    const added = after.filter((item) => !before.some((old) => old.id === item.id));
    expect(added.map((item) => item.data.articulo).sort()).toEqual(fresh.slice(1).map((item) => item.line).sort());
    for (const item of added) expect(item.data.para).toBe(fresh.find((entry) => entry.line === item.data.articulo).recipe);
  });

  test('Bought moves an item to Already bought, Again puts it back and Delete removes it for good', async ({ trebello, page }) => {
    const slug = await seeded(trebello);
    const { t } = trebello.texts(ID);
    const item = (await trebello.records(slug, 'compra')).find((record) => !record.data.comprado);
    const toBuy = async () => (await trebello.api('GET', `/api/a/${slug}/computed`)).values.pendientes;
    const count = await toBuy();
    await trebello.open(slug, 'compra');
    await trebello.tap(page.getByRole('listitem').filter({ hasText: item.data.articulo }).getByRole('button', { name: t('actions.bought'), exact: true }));
    await expect.poll(async () => (await trebello.get(slug, 'compra', item.id)).data.comprado).toBe(true);
    expect(await toBuy()).toBe(count - 1);
    await trebello.open(slug, 'comprado');
    const row = page.getByRole('listitem').filter({ hasText: item.data.articulo });
    await trebello.tap(row.getByRole('button', { name: t('actions.again'), exact: true }));
    await expect.poll(async () => (await trebello.get(slug, 'compra', item.id)).data.comprado).toBe(false);
    expect(await toBuy()).toBe(count);
    await trebello.action(slug, 'comprado', item.id);
    await page.reload();
    await trebello.tap(page.getByRole('listitem').filter({ hasText: item.data.articulo }).getByRole('button', { name: t('actions.delete'), exact: true }));
    const confirm = page.getByRole('dialog').getByRole('button', { name: t('actions.delete'), exact: true });
    if (await confirm.count()) await confirm.click();
    await expect.poll(async () => (await trebello.records(slug, 'compra')).some((record) => record.id === item.id)).toBe(false);
  });
});
