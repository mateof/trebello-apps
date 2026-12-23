import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { fakeTask } from '../../../tests/harness/task-runtime.mjs';

const FEED = 'https://api.wikimedia.org/feed/v1/wikipedia/';
const NOW = Date.UTC(2026, 11, 23, 4, 10);
const page = (title) => ({ titles: { normalized: title }, content_urls: { desktop: { page: `https://es.wikipedia.org/wiki/${encodeURIComponent(title)}` } }, extract: `${title}.` });

function web(language) {
  return {
    [`${FEED}${language}/onthisday/holidays/`]: () => ({
      holidays: [
        { text: 'Festivus.Celebración humorística.', pages: [page('Festivus')] },
        { text: 'San Juan de Kety, presbítero (1473).Nacido en Kęty, fue profesor en Cracovia.', pages: [page('Juan Cancio')] },
        { text: 'Beato Nicolás Factor, presbítero (1583).Nacido en Valencia.', pages: [page('Nicolás Factor')] },
      ],
    }),
    [`${FEED}${language}/onthisday/selected/`]: () => ({ selected: [{ year: 2013, text: 'Muere Mijaíl Kaláshnikov.', pages: [page('Mijaíl Kaláshnikov')] }] }),
    [`${FEED}${language}/onthisday/events/`]: () => ({
      events: [
        { year: 2013, text: 'Muere Mijaíl Kaláshnikov.', pages: [] },
        { year: 1990, text: 'Eslovenia vota su independencia.', pages: [page('Eslovenia')] },
        { year: 1888, text: 'Van Gogh se corta la oreja.', pages: [] },
      ],
    }),
  };
}

test.describe('vacaciones history task', () => {
  test('stores today and the next two days with the historical events first by year, the highlighted one marked and no duplicates', async () => {
    const task = fakeTask('vacaciones', 'efemerides', { now: NOW, web: web('es') });
    await task.run();
    const days = task.records.items('efemerides').map((item) => item.data).sort((a, b) => a.fecha - b.fecha);
    expect(days.map((day) => day.fecha)).toEqual([Date.UTC(2026, 11, 23), Date.UTC(2026, 11, 24), Date.UTC(2026, 11, 25)]);
    expect(days[0].eventos.map((item) => [item.anio, item.destacado])).toEqual([[2013, true], [1990, false], [1888, false]]);
  });

  test('takes the saints from the Spanish celebrations, names the first one shortly and leaves the other celebrations out', async () => {
    const task = fakeTask('vacaciones', 'efemerides', { now: NOW, web: web('es') });
    await task.run();
    const today = task.records.items('efemerides').find((item) => item.data.fecha === Date.UTC(2026, 11, 23)).data;
    expect(today.santo).toBe('San Juan de Kety');
    expect(today.santos.map((item) => item.nombre)).toEqual(['San Juan de Kety, presbítero (1473)', 'Beato Nicolás Factor, presbítero (1583)']);
    expect(today.santos[0].texto).toMatch(/^Nacido en Kęty/);
  });

  test('does not ask Wikipedia again for days it already has, and removes days older than a week', async () => {
    const task = fakeTask('vacaciones', 'efemerides', { now: NOW, web: web('es') });
    task.records.seed('efemerides', { fecha: Date.UTC(2026, 11, 1), santo: 'Viejo', santos: [], eventos: [{ anio: 1, texto: 'x', destacado: true }], idioma: 'es' });
    await task.run();
    const first = task.calls.length;
    await task.run();
    expect(task.calls.length).toBe(first);
    expect(task.records.items('efemerides').some((item) => item.data.santo === 'Viejo')).toBe(false);
  });

  test('reads the English feed when the app is in English and Spanish for Galician, which has no feed of its own', async () => {
    const english = fakeTask('vacaciones', 'efemerides', { locale: 'en', now: NOW, web: web('en') });
    await english.run();
    expect(english.calls.every((call) => call.url.startsWith(`${FEED}en/`))).toBe(true);
    const galician = fakeTask('vacaciones', 'efemerides', { locale: 'gl', now: NOW, web: web('es') });
    await galician.run();
    expect(galician.calls.every((call) => call.url.startsWith(`${FEED}es/`))).toBe(true);
  });
});
