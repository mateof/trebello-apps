import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { loadModules } from '../../../tests/harness/modules.mjs';

const ID = 'vacaciones';
function base() {
  return loadModules(ID, ['code/base.js'], { globals: { trebello: { context: { locale: 'es' }, ui: {} }, document: {} } });
}

function data(ausencias = [], calendario = []) {
  return { personas: [], anios: [], ausencias, calendario, days: new Map(), local: new Map(), byId: new Map() };
}

const worker = { id: 'p1', data: { computo: 'laborables', semana: 'lv', dias: 23 } };

test.describe(`${ID} form and counting`, () => {
  test('each kind of day only asks for what makes sense: no half day, status or hours for sick leave or a personal holiday', () => {
    const b = base();
    expect(b.fieldsFor('vacaciones', worker, null)).toEqual({ half: true, status: true, hours: false });
    expect(b.fieldsFor('vacaciones', { id: 'p2', data: { computo: 'horas' } }, null).hours).toBe(true);
    expect(b.fieldsFor('baja', worker, null)).toEqual({ half: false, status: false, hours: false });
    expect(b.fieldsFor('festivo', worker, null)).toEqual({ half: false, status: false, hours: false });
    expect(b.fieldsFor('permiso', worker, 'matrimonio').hours).toBe(false);
    expect(b.fieldsFor('permiso', worker, 'fuerza').hours).toBe(true);
    expect(b.fieldsFor('asuntos', worker, null)).toEqual({ half: true, status: true, hours: true });
  });

  test('a marriage proposes 15 calendar days and a move that starts on Saturday ends on the next working day', () => {
    const b = base();
    const saturday = Date.UTC(2026, 9, 10);
    expect(b.permitEnd(data(), worker, Date.UTC(2026, 9, 5), 'matrimonio', false)).toBe(Date.UTC(2026, 9, 19));
    expect(b.permitEnd(data(), worker, saturday, 'mudanza', false)).toBe(Date.UTC(2026, 9, 12));
    expect(b.permitEnd(data(), worker, Date.UTC(2026, 9, 5), 'fallecimiento', true)).toBe(Date.UTC(2026, 9, 8));
  });

  test('holiday days that fall inside a sick leave are not deducted and are reported as given back', () => {
    const b = base();
    const d = data([
      { id: 'v', data: { persona: 'p1', tipo: 'vacaciones', inicio: Date.UTC(2026, 7, 3), fin: Date.UTC(2026, 7, 7) } },
      { id: 's', data: { persona: 'p1', tipo: 'baja', inicio: Date.UTC(2026, 7, 5), fin: Date.UTC(2026, 7, 6) } },
    ]);
    d.personas = [worker];
    d.byId = new Map([['p1', worker]]);
    const balance = b.balance(d, worker, 2026);
    expect(balance.byKind.vacaciones).toBe(3);
    expect(balance.sickReturned).toBe(2);
    expect(balance.byKind.baja).toBe(2);
  });

  test('the add sheet hides the reason of a paid leave for a holiday and shows it, with the travel box only for a death, for a paid leave', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.create(slug, 'personas', { nombre: 'Ana', usuario: 'owner', computo: 'Días laborables', dias: 23, semana: 'De lunes a viernes' });
    const { ui } = trebello.texts(ID);
    const { frame } = await trebello.open(slug, 'mis');
    await trebello.tap(frame.getByRole('button', { name: ui('addAbsence') }).first());
    const sheet = frame.locator('t-sheet[open]');
    const choose = async (name) => trebello.tap(sheet.getByRole('radio', { name }).or(sheet.getByRole('button', { name })).first());
    await expect(sheet.locator(`t-chips[label="${ui('permitReason')}"]`)).toBeHidden();
    await expect(sheet.getByText(ui('permitTravel'))).toBeHidden();
    await choose(ui('vPermit'));
    await expect(sheet.locator(`t-chips[label="${ui('permitReason')}"]`)).toBeVisible();
    await expect(sheet.getByText(ui('permitTravel'))).toBeHidden();
    await choose(ui('vPermDeath'));
    await expect(sheet.getByText(ui('permitTravel'))).toBeVisible();
    await choose(ui('vSick'));
    await expect(sheet.locator(`t-segmented[label="${ui('halfDay')}"]`)).toBeHidden();
    trebello.expectNoErrors();
  });

  test('tapping a public holiday in my calendar shows its name, scope and source instead of a blank form', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.create(slug, 'personas', { nombre: 'Ana', usuario: 'owner', computo: 'Días laborables', dias: 23, semana: 'De lunes a viernes' });
    const year = new Date().getUTCFullYear();
    await trebello.create(slug, 'calendario', { nombre: 'Navidad', fecha: Date.UTC(year, 11, 25), tipo: 'Festivo', origen: 'BOE', enlace: 'https://www.boe.es/' });
    const { ui } = trebello.texts(ID);
    const { frame } = await trebello.open(slug, 'mis');
    await trebello.tap(frame.locator('.vc-d.vc-shared', { hasText: /^25$/ }).last());
    const sheet = frame.locator('t-sheet[open]');
    await expect(sheet.getByText('Navidad').first()).toBeVisible();
    await expect(sheet.getByText(ui('wholeTeam'))).toBeVisible();
    await expect(sheet.getByRole('button', { name: ui('openSource') })).toBeVisible();
    trebello.expectNoErrors();
  });
});
