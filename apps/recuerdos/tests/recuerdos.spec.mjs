import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { fakeTask, ok } from '../../../tests/harness/task-runtime.mjs';

const ID = 'recuerdos';

test.describe(ID, () => {
  test('every morning it replaces yesterday\'s memories with this day in past years, favourites first and a few per year', async () => {
    const asked = [];
    const assets = {
      2025: [
        { id: 'a', originalFileName: 'IMG_1.jpg', localDateTime: '2025-12-24T20:15:00.000Z', type: 'IMAGE', isFavorite: false, exifInfo: { city: 'Lugo', country: 'España' } },
        { id: 'b', originalFileName: 'IMG_2.jpg', localDateTime: '2025-12-24T21:00:00.000Z', type: 'IMAGE', isFavorite: true, exifInfo: {} },
        { id: 'c', originalFileName: 'VID_3.mp4', localDateTime: '2025-12-24T22:00:00.000Z', type: 'VIDEO', isFavorite: false },
      ],
      2023: [{ id: 'd', originalFileName: 'DSC_4.JPG', localDateTime: '2023-12-24T12:00:00.000Z', type: 'IMAGE' }],
    };
    const task = fakeTask(ID, 'buscar', {
      now: Date.UTC(2026, 11, 24, 6, 5),
      connections: {
        fotos: {
          search: async ({ query }) => {
            asked.push(query.takenAfter);
            return ok({ assets: { items: assets[new Date(Date.parse(query.takenAfter) + 12 * 3600000).getUTCFullYear()] || [] } });
          },
        },
      },
    });
    task.records.seed('ajustes', { porAnio: 2, anios: 3 });
    task.records.seed('recuerdos', { dia: '12-23', anios: 1, archivo: 'old.jpg' });
    expect(await task.run()).toEqual({ day: '12-24', found: 3 });
    expect(asked).toEqual(['2025-12-23T23:00:00.000Z', '2024-12-23T23:00:00.000Z', '2023-12-23T23:00:00.000Z']);
    const memories = task.records.data('recuerdos');
    expect(memories.map((item) => [item.anios, item.archivo, item.favorito, item.tipo])).toEqual([
      [1, 'IMG_2.jpg', true, task.T.photo],
      [1, 'IMG_1.jpg', false, task.T.photo],
      [3, 'DSC_4.JPG', false, task.T.photo],
    ]);
    expect(memories[1]).toEqual(expect.objectContaining({ lugar: 'Lugo, España', titulo: task.T.oneYear, dia: '12-24' }));
    expect(memories[2].titulo).toBe(task.T.years.replace('{n}', '3'));
  });

  test('the On this day view groups memories by year and offers to open each one in Immich', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { ui } = trebello.texts(ID);
    const { frame } = await trebello.open(slug, 'hoy');
    await expect(frame.locator('section.rc-year')).toHaveCount(3);
    await expect(frame.locator('section.rc-year').first().locator('h3')).toHaveText(ui('oneYear'));
    await expect(frame.getByRole('button', { name: ui('open') })).toHaveCount(4);
    trebello.expectNoErrors();
  });
});
