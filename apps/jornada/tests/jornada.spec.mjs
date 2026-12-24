import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { loadModules } from '../../../tests/harness/modules.mjs';
import { fakeTask } from '../../../tests/harness/task-runtime.mjs';

const ID = 'jornada';
const KINDS = { in: 'IN', out: 'OUT', pauseStart: 'P1', pauseEnd: 'P2', fix: 'FIX' };
const at = (day, hour, minute = 0) => new Date(2026, 11, day, hour, minute).getTime();
const entry = (persona, tipo, momento, extra = {}) => ({ id: `${persona}${momento}`, createdBy: persona, data: { persona, tipo, momento, ...extra } });

test.describe(ID, () => {
  test('worked time is clock-in to clock-out minus breaks, replaced entries are ignored and a day without clock-out is flagged instead of counted', async () => {
    const calc = loadModules(ID, ['code/horas.js']);
    const entries = [
      entry('ana', 'IN', at(14, 8)),
      entry('ana', 'P1', at(14, 11)),
      entry('ana', 'P2', at(14, 11, 30)),
      entry('ana', 'OUT', at(14, 16)),
      entry('ana', 'OUT', at(14, 13), { sustituido: true }),
      entry('ana', 'IN', at(15, 8, 15)),
      entry('ana', 'OUT', at(15, 14, 15), { origen: 'FIX' }),
      entry('luis', 'IN', at(15, 9)),
    ];
    const sessions = calc.sessionsOf(entries, KINDS, at(15, 18));
    expect(sessions.map((session) => [session.persona, session.day, session.workedMs / 60000, session.pauseMs / 60000, session.end === null, session.corrected])).toEqual([
      ['ana', '2026-12-14', 450, 30, false, false],
      ['ana', '2026-12-15', 360, 0, false, true],
      ['luis', '2026-12-15', 540, 0, true, false],
    ]);
    const summary = calc.summaryOf(sessions);
    expect(summary.map((item) => [item.persona, item.days, calc.hoursText(item.workedMs), item.open, item.corrected])).toEqual([
      ['ana', 2, '13:30', 0, 1],
      ['luis', 1, '0:00', 1, 0],
    ]);
    expect(calc.stateOf(entries.filter((item) => item.data.persona === 'luis'), KINDS)).toBe('in');
    const rows = calc.inspectionRows(sessions, (id) => id.toUpperCase(), { person: 'p', day: 'd', start: 's', end: 'e', pause: 'b', worked: 'w', corrected: 'c' }, 'Y', 'N');
    expect(rows.slice(1)).toEqual([
      ['ANA', '2026-12-14', '08:00', '16:00', 30, '7:30', 'N'],
      ['ANA', '2026-12-15', '08:15', '14:15', 0, '6:00', 'Y'],
      ['LUIS', '2026-12-15', '09:00', '', 0, '', 'N'],
    ]);
  });

  test('an approved correction adds the right entry and marks the wrong one as replaced, once, and pending or rejected ones change nothing', async () => {
    const task = fakeTask(ID, 'aplicar');
    const { T } = task;
    const wrong = task.records.seed('fichajes', { persona: 'ana', tipo: T.kindOut, momento: 1000, origen: T.originClock, sustituido: false });
    const approved = task.records.seed('correcciones', { persona: 'ana', fichaje: wrong.id, tipo: T.kindOut, momento: 5000, motivo: 'Salí más tarde', estado: T.approved, aplicada: false });
    task.records.seed('correcciones', { persona: 'ana', tipo: T.kindIn, momento: 100, motivo: 'x', estado: T.rejected, aplicada: false });
    task.records.seed('correcciones', { persona: 'ana', tipo: T.kindIn, momento: 200, motivo: 'y', estado: T.pending, aplicada: false });
    expect(await task.run()).toEqual({ applied: 1 });
    const entries = task.records.data('fichajes');
    expect(entries).toEqual([
      expect.objectContaining({ momento: 1000, sustituido: true }),
      expect.objectContaining({ persona: 'ana', tipo: T.kindOut, momento: 5000, origen: T.originFix, correccion: approved.id, nota: 'Salí más tarde' }),
    ]);
    expect(await task.run()).toEqual({ applied: 0 });
    expect(task.records.data('fichajes')).toHaveLength(2);
  });

  test('clocking in and then starting a break from the Clock view saves both entries and shows the break state', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    const { t, ui } = trebello.texts(ID);
    const { frame } = await trebello.open(slug, 'fichar');
    await expect(frame.locator('.jr-state')).toContainText(ui('stateOut'));
    await trebello.tap(frame.getByRole('button', { name: ui('clockIn') }));
    await expect(frame.locator('.jr-state')).toContainText(ui('stateIn'));
    await trebello.tap(frame.getByRole('button', { name: ui('startPause') }));
    await expect(frame.locator('.jr-state')).toContainText(ui('statePause'));
    await expect(frame.getByRole('button', { name: ui('backFromPause') })).toBeVisible();
    const entries = (await trebello.records(slug, 'fichajes')).map((item) => item.data.tipo).sort();
    expect(entries).toEqual([t('v.in'), t('v.pauseStart')].sort());
    trebello.expectNoErrors();
  });

  test('the monthly summary adds up the closed days of the sample and warns about the clock-in without clock-out', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { ui } = trebello.texts(ID);
    const entries = await trebello.records(slug, 'fichajes');
    const month = new Date(Math.max(...entries.map((item) => item.data.momento)));
    const { frame } = await trebello.open(slug, `resumen?m=${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`);
    const card = frame.locator('.jr-person').first();
    await expect(card).toBeVisible();
    await expect(card.locator('.jr-warn')).toHaveText(ui('openWarn').replace('{n}', '1'));
    trebello.expectNoErrors();
  });
});
