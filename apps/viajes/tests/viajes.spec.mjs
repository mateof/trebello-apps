import { DAY } from '../../../tools/trebello.mjs';
import { expect, test } from '../../../tests/harness/fixtures.mjs';

const ID = 'viajes';

async function seeded(trebello) {
  const slug = await trebello.install(ID);
  await trebello.seed(ID, slug);
  const trip = (await trebello.records(slug, 'viajes')).sort((a, b) => a.data.inicio - b.data.inicio)[0];
  return { slug, trip };
}

function digits(text) {
  return Number(text.replace(/\D/g, ''));
}

function tile(frame, label) {
  return frame.locator('.h-tile').filter({ hasText: label });
}

test.describe(ID, () => {
  test('the booked total adds tickets, stays and places of the trip and drops a place once it is discarded', async ({ trebello, page }) => {
    const { slug, trip } = await seeded(trebello);
    const { t, ui } = trebello.texts(ID);
    const place = await trebello.create(slug, 'lugares', { nombre: 'Museu do Azulejo', viaje: trip.id, precio: 1500, estado: t('v.toVisit') });
    const sum = async (collection) => (await trebello.records(slug, collection, { where: { viaje: trip.id } })).filter((record) => record.data.estado !== t('v.discarded')).reduce((total, record) => total + (record.data.precio ?? 0), 0);
    const expected = (await sum('transportes')) + (await sum('alojamientos')) + (await sum('lugares'));
    const computed = async () => (await trebello.api('GET', `/api/a/${slug}/computed`)).values;
    expect((await computed()).costeTotal).toBe(expected);
    const { frame } = await trebello.open(slug, 'viaje');
    await expect.poll(async () => digits(await tile(frame, ui('bookedTotal')).locator('.n').innerText())).toBe(expected);
    await expect(tile(frame, ui('bookedTotal'))).toContainText(ui('ofBudget').split('{')[0].trim());

    await trebello.action(slug, 'descartar', place.id);
    const after = await computed();
    expect(after.costeTotal).toBe(expected - 1500);
    expect(after.costeActividades).toBe(0);
    await page.reload();
    const again = page.frameLocator('iframe[title]').first();
    await expect.poll(async () => digits(await tile(again, ui('bookedTotal')).locator('.n').innerText())).toBe(expected - 1500);
    trebello.expectNoErrors();
  });

  test('the trip summary flags pending flight check-in until every flight is checked in, and its Tickets tile opens the tickets', async ({ trebello }) => {
    const { slug, trip } = await seeded(trebello);
    const { ui } = trebello.texts(ID);
    const flights = await trebello.records(slug, 'transportes', { where: { viaje: trip.id } });
    const { frame } = await trebello.open(slug, 'viaje');
    const tickets = tile(frame, ui('secBilletes'));
    await expect(tickets.locator('.n')).toHaveText(String(flights.length));
    await expect(tickets).toContainText(ui('checkinPending'));
    await trebello.tap(tickets);
    for (const flight of flights) await expect(frame.getByText(flight.data.titulo).first()).toBeVisible();
    for (const flight of flights) await trebello.action(slug, 'checkin', flight.id);
    const { frame: again } = await trebello.open(slug, 'viaje');
    await expect(tile(again, ui('secBilletes')).locator('.n')).toHaveText(String(flights.length));
    await expect(tile(again, ui('secBilletes'))).not.toContainText(ui('checkinPending'));
  });

  test('packing, pinning and to-do actions switch back and forth and refuse to repeat the same state', async ({ trebello }) => {
    const { slug, trip } = await seeded(trebello);
    const item = await trebello.create(slug, 'equipaje', { objeto: 'Crema solar', viaje: trip.id });
    const note = await trebello.create(slug, 'notas', { titulo: 'Tranvía 28 por la mañana', viaje: trip.id });
    const task = await trebello.create(slug, 'tareas', { tarea: 'Imprimir las tarjetas de embarque', viaje: trip.id, fechaLimite: trebello.today + 5 * DAY });
    const values = async () => (await trebello.api('GET', `/api/a/${slug}/computed`)).values;
    const start = await values();
    const pairs = [
      ['meter', 'sacar', 'equipaje', item, 'hecho'],
      ['fijar', 'desfijar', 'notas', note, 'fijada'],
      ['hecha', 'reabrir', 'tareas', task, 'hecha'],
    ];
    for (const [on, off, collection, record, field] of pairs) {
      expect(record.data[field]).toBe(false);
      expect((await trebello.action(slug, on, record.id)).record.data[field]).toBe(true);
      expect((await trebello.action(slug, on, record.id).catch((error) => error)).status).toBe(409);
      if (on === 'meter') expect((await values()).maletaHecha).toBe(start.maletaHecha + 1);
      if (on === 'hecha') expect((await values()).pendientes).toBe(start.pendientes - 1);
      expect((await trebello.action(slug, off, record.id)).record.data[field]).toBe(false);
      expect((await trebello.action(slug, off, record.id).catch((error) => error)).status).toBe(409);
      expect((await trebello.get(slug, collection, record.id)).data[field]).toBe(false);
    }
    expect(await values()).toMatchObject({ maletaHecha: start.maletaHecha, pendientes: start.pendientes });
  });

  test('a pinned note shows in the trip summary and leaves it once unpinned', async ({ trebello, page }) => {
    const { slug, trip } = await seeded(trebello);
    const { ui } = trebello.texts(ID);
    const note = await trebello.create(slug, 'notas', { titulo: 'Llevar el adaptador de enchufe', texto: 'El de tipo F sirve.', viaje: trip.id });
    await trebello.action(slug, 'fijar', note.id);
    const { frame } = await trebello.open(slug, 'viaje');
    const pinned = frame.locator('.h-card').filter({ hasText: ui('pinnedNotes') });
    await expect(pinned).toContainText(note.data.titulo);
    await expect(pinned).toContainText('El de tipo F sirve.');
    await trebello.action(slug, 'desfijar', note.id);
    await page.reload();
    const again = page.frameLocator('iframe[title]').first();
    await expect(again.locator('.h-tile').first()).toBeVisible();
    await expect(again.locator('.h-card').filter({ hasText: ui('pinnedNotes') })).toHaveCount(0);
    expect(await again.locator('body').innerText()).not.toMatch(/\bnull\b/);
  });
});
