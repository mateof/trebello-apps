import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { failed, fakeTask, ok } from '../../../tests/harness/task-runtime.mjs';

const HOUR = 3600000;
const DAY = 24 * HOUR;
const NOW = Date.parse('2026-12-23T12:00:00Z');

const google = {
  calendars: async () =>
    ok({
      items: [
        { id: 'primary', primary: true, summary: 'Personal' },
        { id: 'hidden', selected: false, summary: 'Oculto' },
        { id: 'work', selected: true, summary: 'Trabajo', summaryOverride: 'Curro' },
      ],
    }),
  'events.list': async ({ calendarId }) =>
    ok({
      items:
        calendarId === 'primary'
          ? [
              { id: 'e1', summary: 'Dentista', location: 'Rúa Nova 1', start: { dateTime: '2026-12-24T10:00:00Z' }, end: { dateTime: '2026-12-24T11:00:00Z' } },
              { id: 'e2', summary: 'Cancelado', status: 'cancelled', start: { dateTime: '2026-12-24T12:00:00Z' }, end: { dateTime: '2026-12-24T13:00:00Z' } },
              { id: 'e3', summary: 'Navidad', start: { date: '2026-12-25' }, end: { date: '2026-12-26' } },
              { id: 'e4', summary: 'Muy lejos', start: { dateTime: '2027-03-01T10:00:00Z' }, end: { dateTime: '2027-03-01T11:00:00Z' } },
            ]
          : [{ id: 'e5', start: { dateTime: '2026-12-28T08:00:00Z' }, end: { dateTime: '2026-12-28T09:00:00Z' } }],
    }),
};

function caldav(events) {
  return {
    principal: async () => ok({ propstat: [{ prop: { 'current-user-principal': { href: '/p/ana/' } } }] }),
    home: async () => ok({ 'calendar-home-set': { href: ['/cal/ana/'] } }),
    calendars: async () => ok({ items: [{ calendar: true, href: '/cal/ana/casa/', name: 'Casa' }, { calendar: false, href: '/cal/ana/inbox/' }] }),
    events: async () => ok({ items: [{ events }] }),
  };
}

test.describe('agenda', () => {
  for (const locale of ['es', 'gl', 'en']) {
    test(`sync from Google keeps primary and selected calendars, skips cancelled and far away events and stores all-day events as whole days in ${locale}`, async () => {
      const task = fakeTask('agenda', 'sincronizar', { locale, now: NOW, connections: { google } });
      expect(await task.run()).toEqual(expect.objectContaining({ sources: [task.T.google], failed: [], events: 3 }));
      const byTitle = Object.fromEntries(task.records.data('eventos').map((item) => [item.titulo, item]));
      expect(Object.keys(byTitle).sort()).toEqual(['Dentista', 'Navidad', task.T.untitled].sort());
      expect(byTitle.Dentista).toEqual(expect.objectContaining({ inicio: Date.parse('2026-12-24T10:00:00Z'), fin: Date.parse('2026-12-24T11:00:00Z'), lugar: 'Rúa Nova 1', calendario: 'Personal', origen: task.T.google, todoElDia: false }));
      expect(byTitle.Navidad).toEqual(expect.objectContaining({ inicio: Date.UTC(2026, 11, 25), fin: Date.UTC(2026, 11, 26), todoElDia: true }));
      expect(byTitle[task.T.untitled].calendario).toBe('Curro');
      expect(task.calls.filter((call) => call.operation === 'events.list').map((call) => call.input.calendarId)).toEqual(['primary', 'work']);
    });
  }

  test('sync expands a weekly CalDAV event on its weekdays for the next 45 days, minus the excluded dates and the ones already over', async () => {
    const monday = Date.parse('2026-12-21T17:00:00Z');
    const task = fakeTask('agenda', 'sincronizar', {
      now: NOW,
      connections: { caldav: caldav([{ uid: 'swim', title: 'Natación', start: monday, end: monday + HOUR, rrule: 'FREQ=WEEKLY;BYDAY=MO,WE', exdates: [monday + 7 * DAY] }]) },
    });
    await task.run();
    const starts = task.records.data('eventos').map((item) => new Date(item.inicio).toISOString().slice(0, 10)).sort();
    expect(starts).toEqual(['2026-12-23', '2026-12-30', '2027-01-04', '2027-01-06', '2027-01-11', '2027-01-13', '2027-01-18', '2027-01-20', '2027-01-25', '2027-01-27', '2027-02-01', '2027-02-03']);
    expect(task.records.data('eventos').every((item) => item.fin - item.inicio === HOUR && item.calendario === 'Casa' && item.origen === task.T.caldav)).toBe(true);
  });

  test('sync honours COUNT and UNTIL in CalDAV repeat rules', async () => {
    const start = Date.parse('2026-12-23T09:00:00Z');
    const task = fakeTask('agenda', 'sincronizar', {
      now: NOW,
      connections: {
        caldav: caldav([
          { uid: 'pill', title: 'Pastilla', start, end: start + HOUR, rrule: 'FREQ=DAILY;COUNT=3' },
          { uid: 'rent', title: 'Alquiler', start, end: start + HOUR, rrule: 'FREQ=MONTHLY;UNTIL=20270124' },
        ]),
      },
    });
    await task.run();
    const count = (title) => task.records.data('eventos').filter((item) => item.titulo === title).length;
    expect(count('Pastilla')).toBe(3);
    expect(count('Alquiler')).toBe(2);
  });

  test('sync deletes events gone from a source, but not those of a source that failed or is not connected', async () => {
    const task = fakeTask('agenda', 'sincronizar', { now: NOW, connections: { google, outlook: { 'calendar.view': async () => failed(503) } } });
    const values = task.definition.collections.eventos.fields.origen.values;
    task.records.seed('eventos', { clave: 'gone', titulo: 'Borrado en Google', inicio: NOW + DAY, fin: NOW + DAY + HOUR, origen: task.T.google });
    task.records.seed('eventos', { clave: 'kept-outlook', titulo: 'De Outlook', inicio: NOW + DAY, fin: NOW + DAY + HOUR, origen: task.T.outlook });
    task.records.seed('eventos', { clave: 'kept-caldav', titulo: 'De CalDAV', inicio: NOW + DAY, fin: NOW + DAY + HOUR, origen: task.T.caldav });
    task.records.seed('eventos', { clave: 'ancient', titulo: 'Antiguo', inicio: NOW - 90 * DAY, fin: NOW - 90 * DAY + HOUR, origen: task.T.caldav });
    const result = await task.run();
    expect(result).toEqual(expect.objectContaining({ sources: [task.T.google], failed: [task.T.outlook], removed: 1 }));
    const titles = task.records.data('eventos').map((item) => item.titulo);
    expect(titles).not.toContain('Borrado en Google');
    expect(titles).not.toContain('Antiguo');
    expect(titles).toEqual(expect.arrayContaining(['De Outlook', 'De CalDAV', 'Dentista']));
    expect(values).toEqual([task.T.google, task.T.caldav, task.T.outlook]);
  });

  test('upcoming lists events that have not ended yet, and opening one shows where it is', async ({ trebello, page }) => {
    const slug = await trebello.install('agenda');
    const { t } = trebello.texts('agenda');
    const now = Date.now();
    await trebello.create(slug, 'eventos', { titulo: 'Cena terminada', inicio: now - 5 * HOUR, fin: now - 3 * HOUR, origen: t('v.google') });
    await trebello.create(slug, 'eventos', { titulo: 'Reunión en curso', inicio: now - HOUR, fin: now + HOUR, origen: t('v.caldav') });
    await trebello.create(slug, 'eventos', { titulo: 'Médico', inicio: now + 2 * DAY, fin: now + 2 * DAY + HOUR, lugar: 'Centro de salud', origen: t('v.outlook') });
    await trebello.open(slug, 'proximos');
    await expect(page.getByText('Reunión en curso').first()).toBeVisible();
    await expect(page.getByText('Médico').first()).toBeVisible();
    await expect(page.getByText('Cena terminada')).toHaveCount(0);
    await trebello.tap(page.getByText('Médico').first());
    await expect(page.getByRole('dialog').getByText('Centro de salud')).toBeVisible();
  });
});
