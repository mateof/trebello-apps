import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { fakeTask, ok } from '../../../tests/harness/task-runtime.mjs';

const ID = 'biblioteca';

const library = {
  books: async ({ bibkeys }) =>
    ok(bibkeys === 'ISBN:9788420412146' ? { [bibkeys]: { title: 'Don Quijote de la Mancha', authors: [{ name: 'Miguel de Cervantes Saavedra' }], publishers: [{ name: 'Alfaguara' }], number_of_pages: 1249, publish_date: '2015' } } : {}),
};

const bgg = {
  search: async ({ query, exact }) => ok(query === 'catan' && !exact ? { items: { '@total': '2', item: [{ '@id': '13' }, { '@id': '27710' }] } } : { items: { '@total': '0' } }),
  thing: async () =>
    ok({ items: { item: { '@id': '13', name: [{ '@type': 'primary', '@value': 'CATAN' }, { '@type': 'alternate', '@value': 'Colonos de Catán' }], yearpublished: { '@value': '1995' }, minplayers: { '@value': '3' }, maxplayers: { '@value': '4' }, playingtime: { '@value': '120' }, minage: { '@value': '10' }, statistics: { ratings: { average: { '@value': '7.08' } } } } } }),
};

test.describe(ID, () => {
  test('books are filled in by ISBN from Open Library and games by name from BoardGameGeek, keeping what was typed by hand', async () => {
    const task = fakeTask(ID, 'buscar', { connections: { libros: library, juegos: bgg } });
    const { T } = task;
    task.records.seed('items', { codigo: '978-84-204-1214-6', tipo: T.book, busqueda: T.searching });
    task.records.seed('items', { codigo: '8436017220100', titulo: 'catan', tipo: T.game, busqueda: T.searching, edad: 8 });
    task.records.seed('items', { codigo: '9780000000002', tipo: T.book, busqueda: T.searching });
    task.records.seed('items', { codigo: 'X-1', titulo: 'Puzzle 1000 piezas', tipo: T.other, busqueda: T.searching });
    expect(await task.run()).toEqual({ books: 1, games: 1, notFound: 1, named: 1 });
    const [quijote, catan, unknown, puzzle] = task.records.data('items');
    expect(quijote).toEqual(expect.objectContaining({ titulo: 'Don Quijote de la Mancha', autores: 'Miguel de Cervantes Saavedra', editorial: 'Alfaguara', paginas: 1249, anio: 2015, busqueda: T.found }));
    expect(catan).toEqual(expect.objectContaining({ titulo: 'CATAN', bggId: '13', jugadores: '3-4', duracion: 120, edad: 8, puntuacion: 7.1, anio: 1995, busqueda: T.found }));
    expect(unknown.busqueda).toBe(T.notFound);
    expect(puzzle.busqueda).toBe(T.manual);
  });

  test('without the BoardGameGeek connection a game is left without data instead of failing the run', async () => {
    const task = fakeTask(ID, 'buscar', { connections: { libros: library } });
    task.records.seed('items', { titulo: 'Dixit', tipo: task.T.game, busqueda: task.T.searching });
    expect(await task.run()).toEqual({ books: 0, games: 0, notFound: 1, named: 0 });
  });

  test('typing an ISBN already on the shelf points to it, and lending a game records the loan and who has it', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { ui } = trebello.texts(ID);
    const { page, frame } = await trebello.open(slug, 'estanteria');
    await frame.locator('#bl-code').fill('9788420412146');
    await frame.locator('#bl-code').press('Enter');
    await expect(frame.locator('.bl-item.hit')).toContainText('Don Quijote de la Mancha');
    const game = frame.locator('.bl-item', { hasText: 'Carcassonne' });
    await trebello.tap(game.getByRole('button', { name: ui('lend') }));
    await page.getByRole('dialog').getByRole('textbox').fill('Abuela');
    await page.getByTestId('sandbox-dialog-ok').click();
    await page.getByRole('dialog').getByRole('textbox').fill('7');
    await page.getByTestId('sandbox-dialog-ok').click();
    await expect(frame.locator('.bl-item', { hasText: 'Carcassonne' })).toContainText('Abuela');
    const loans = (await trebello.records(slug, 'prestamos')).filter((item) => item.data.persona === 'Abuela');
    expect(loans).toHaveLength(1);
    expect(loans[0].data).toEqual(expect.objectContaining({ titulo: 'Carcassonne', abierto: true }));
    const item = (await trebello.records(slug, 'items')).find((entry) => entry.data.titulo === 'Carcassonne');
    expect(item.data).toEqual(expect.objectContaining({ prestado: true, prestadoA: 'Abuela' }));
    trebello.expectNoErrors();
  });
});
