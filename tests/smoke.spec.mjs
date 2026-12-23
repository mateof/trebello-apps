import { appIds, loadApp, readJson } from '../tools/source.mjs';
import { evaluate, holds } from './harness/expressions.mjs';
import { expect, test } from './harness/fixtures.mjs';

const selected = process.env.TREBELLO_APPS ? process.env.TREBELLO_APPS.split(',').map((id) => id.trim()).filter(Boolean) : appIds();
const knownIssues = readJson('tests/known-issues.json');
const COLLECTION_VIEWS = new Set(['list', 'table', 'kanban', 'gallery']);
const MINUTE = 60000;

function withoutVariables(where) {
  return Object.fromEntries(Object.entries(where ?? {}).filter(([, value]) => !JSON.stringify(value).includes('"$var"')));
}

async function recordsOf(trebello, slug, view) {
  try {
    return await trebello.records(slug, view.collection, view.where ? { where: view.where } : {});
  } catch {
    return trebello.records(slug, view.collection, { where: withoutVariables(view.where) });
  }
}

function titleFieldOf(definition, view) {
  const collection = definition.collections[view.collection];
  const candidates = [view.title, collection.titleField, ...(view.columns ?? [])].filter(Boolean);
  return candidates.find((field) => ['string', 'text'].includes(collection.fields[field]?.type)) ?? null;
}

function inThisMonth(value) {
  if (typeof value !== 'number') return false;
  const date = new Date(value);
  const now = new Date();
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
}

function sameValue(actual, expected) {
  if (typeof expected === 'number' && typeof actual === 'number' && Math.abs(expected) > 1e11) return Math.abs(actual - expected) < 5 * MINUTE;
  return JSON.stringify(actual ?? null) === JSON.stringify(expected ?? null);
}

async function checkView({ id, trebello, page, slug, definition, view, withData }) {
  trebello.errors.length = 0;
  const { frame } = await trebello.open(slug, view.id, { custom: view.type === 'custom' });
  await page.waitForTimeout(300);
  const text = await trebello.visibleText(view.type === 'custom' ? { frame } : {});
  expect.soft(trebello.errors, `errors in ${view.id}`).toEqual([]);
  expect.soft(text.match(/%\{[a-zA-Z0-9_.-]+\}/)?.[0] ?? null, `raw text keys in ${view.id}`).toBeNull();
  expect.soft(text, `${view.id} shows its label`).toContain(view.label);
  const junk = trebello.junkText(text);
  const known = knownIssues[`${id}/${view.id}`];
  if (known) {
    test.info().annotations.push({ type: 'known issue', description: `${id}/${view.id}: ${known}` });
    if (withData) expect.soft(junk, `${id}/${view.id} no longer prints null text: remove it from tests/known-issues.json`).not.toBeNull();
  } else {
    expect.soft(junk, `${view.id} prints a JavaScript null, undefined, NaN or [object Object]`).toBeNull();
  }
  if (!withData) return;
  if (COLLECTION_VIEWS.has(view.type)) {
    const field = titleFieldOf(definition, view);
    const records = await recordsOf(trebello, slug, view);
    const titles = field ? records.map((record) => record.data[field]).filter((value) => typeof value === 'string' && value.trim()) : [];
    if (titles.length) expect.soft(titles.some((title) => text.includes(title)), `${view.id} shows one of ${JSON.stringify(titles.slice(0, 5))}`).toBe(true);
  } else if (view.type === 'calendar') {
    const field = titleFieldOf(definition, view);
    const records = (await recordsOf(trebello, slug, view)).filter((record) => inThisMonth(record.data[view.dateField]) && typeof record.data[field] === 'string');
    if (field && records.length) {
      const record = records[0];
      const days = page.getByRole('grid').first().getByRole('button');
      const first = (await days.allInnerTexts()).findIndex((label) => label.trim() === '1');
      await trebello.tap(days.nth(first + new Date(record.data[view.dateField]).getDate() - 1));
      await expect.soft(page.getByText(record.data[field], { exact: true }).filter({ visible: true }).first(), `${view.id} lists ${record.data[field]} on its day`).toBeVisible();
    }
  } else if (view.type === 'stats') {
    for (const widget of view.widgets ?? []) expect.soft(text, `${view.id} shows widget ${widget.id}`).toContain(widget.label);
  } else if (view.type === 'form') {
    const collection = definition.collections[view.collection];
    const labels = (view.fields ?? Object.keys(collection.fields)).map((field) => collection.fields[field]?.label).filter(Boolean);
    expect.soft(labels.some((label) => text.includes(label)), `${view.id} shows its fields`).toBe(true);
  } else if (view.type === 'custom') {
    expect.soft((await frame.locator('body').innerText()).trim().length, `${view.id} draws something`).toBeGreaterThan(0);
  }
}

for (const id of selected) {
  const entry = loadApp(id);
  test.describe(id, () => {
    test.beforeEach(({ appLocale }) => {
      test.skip(!entry.locales.includes(appLocale), `${id} is not translated to ${appLocale}`);
    });

    test('installs from the catalogue, seeds its sample data and shows it in every view without errors or raw text keys', async ({ trebello, page }) => {
      const installed = await trebello.installApp(id, { fromCatalog: true });
      expect(installed.slug).toBeTruthy();
      const slug = installed.slug;
      const detail = await trebello.api('GET', `/api/a/${slug}`);
      const definition = detail.definition;
      await test.step('the installed definition keeps every view, action, task and agent skill of the package', async () => {
        expect(definition.views.map((view) => view.id)).toEqual(entry.definition.views.map((view) => view.id));
        expect((definition.actions ?? []).map((action) => action.id)).toEqual((entry.definition.actions ?? []).map((action) => action.id));
        expect((definition.tasks ?? []).map((task) => task.id)).toEqual((entry.definition.tasks ?? []).map((task) => task.id));
        expect((definition.agent?.skills ?? []).map((skill) => skill.id)).toEqual((entry.definition.agent?.skills ?? []).map((skill) => skill.id));
      });
      await test.step('the sample data is accepted without validation errors', async () => {
        const seeded = await trebello.seed(id, slug);
        expect(seeded.created.length).toBe(seeded.sample?.records?.length ?? 0);
      });
      for (const view of definition.views.filter((item) => !item.hidden)) {
        await test.step(`view ${view.id} (${view.type})`, () => checkView({ id, trebello, page, slug, definition, view, withData: true }));
      }
    });

    test('shows every view of an empty install without errors, raw text keys or null text', async ({ trebello, page }) => {
      const slug = await trebello.install(id);
      const { definition } = await trebello.api('GET', `/api/a/${slug}`);
      for (const view of definition.views.filter((item) => !item.hidden)) {
        await test.step(`view ${view.id} (${view.type})`, () => checkView({ id, trebello, page, slug, definition, view, withData: false }));
      }
    });

    const actions = (entry.definition.actions ?? []).filter((action) => action.kind !== 'create');
    if (actions.length) {
      test('every action does what its values say on a seeded record that meets its condition', async ({ trebello }) => {
        const slug = await trebello.install(id);
        await trebello.seed(id, slug);
        const { definition } = await trebello.api('GET', `/api/a/${slug}`);
        for (const action of definition.actions.filter((item) => item.kind !== 'create')) {
          await test.step(`action ${action.id} (${action.kind})`, async () => {
            const candidates = (await trebello.records(slug, action.collection)).filter((record) => holds(action.condition, record.data));
            if (!candidates.length) {
              test.info().annotations.push({ type: 'uncovered action', description: `${id}: no sample record meets the condition of ${action.id}; its app tests must cover it` });
              return;
            }
            const before = candidates[0];
            const countBefore = (await trebello.records(slug, action.collection)).length;
            const result = await trebello.action(slug, action.id, before.id);
            if (action.kind === 'delete') {
              expect(result.deleted).toBe(true);
              expect((await trebello.records(slug, action.collection)).some((record) => record.id === before.id)).toBe(false);
              return;
            }
            if (action.kind === 'duplicate') {
              expect(result.record.id).not.toBe(before.id);
              expect((await trebello.records(slug, action.collection)).length).toBe(countBefore + 1);
              const field = definition.collections[action.collection].titleField;
              if (field) expect(result.record.data[field]).toEqual(before.data[field]);
              return;
            }
            const after = result.record.data;
            const expected = {};
            if (action.kind === 'update') {
              for (const [field, value] of Object.entries(action.values ?? {})) expected[field] = value && typeof value === 'object' && '$expr' in value ? evaluate(value.$expr, before.data) : value;
            } else if (action.kind === 'setField') {
              expected[action.field] = action.value && typeof action.value === 'object' && '$expr' in action.value ? evaluate(action.value.$expr, before.data) : action.value;
            } else {
              const current = typeof before.data[action.field] === 'number' ? before.data[action.field] : 0;
              expected[action.field] = current + (action.kind === 'increment' ? 1 : -1) * (action.amount ?? 1);
            }
            for (const [field, value] of Object.entries(expected)) expect.soft(sameValue(after[field], value), `${action.id} sets ${field} to ${JSON.stringify(value)}, got ${JSON.stringify(after[field])}`).toBe(true);
            if (action.done) expect.soft(action.done).not.toMatch(/%\{/);
          });
        }
      });
    }

    const tasks = entry.definition.tasks ?? [];
    if (tasks.length || entry.rules.length) {
      test('installs every declared task and notification rule', async ({ trebello }) => {
        const slug = await trebello.install(id);
        if (tasks.length) {
          const { items } = await trebello.api('GET', `/api/a/${slug}/tasks`);
          expect(items.map((item) => item.id).sort()).toEqual(tasks.map((task) => task.id).sort());
          for (const task of tasks) expect(items.find((item) => item.id === task.id).hosts.sort()).toEqual([...(task.hosts ?? [])].sort());
        }
        if (entry.rules.length) {
          const { items } = await trebello.api('GET', `/api/a/${slug}/rules`);
          expect(items.map((item) => item.id).sort()).toEqual(entry.rules.map((rule) => `pkg-${rule.id}`).sort());
          expect(JSON.stringify(items.map((item) => [item.name, item.spec.template]))).not.toMatch(/%\{/);
        }
      });
    }
  });
}
