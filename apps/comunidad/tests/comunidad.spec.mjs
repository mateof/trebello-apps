import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { loadModules } from '../../../tests/harness/modules.mjs';

const ID = 'comunidad';

test.describe(ID, () => {
  test('the month fees are created once per flat with a fee, and debts add up only what is unpaid', async () => {
    const calc = loadModules(ID, ['code/calculos.js']);
    const flats = [
      { id: 'a', data: { piso: '1A', cuota: 6000 } },
      { id: 'b', data: { piso: '1B', cuota: 6500 } },
      { id: 'c', data: { piso: 'Local', cuota: 0 } },
    ];
    const december = Date.UTC(2026, 11, 1);
    const fees = [
      { id: 'f1', data: { piso: 'a', mes: Date.UTC(2026, 11, 15), importe: 6000, pagada: false } },
      { id: 'f2', data: { piso: 'b', mes: Date.UTC(2026, 10, 1), importe: 6500, pagada: false } },
      { id: 'f3', data: { piso: 'b', mes: Date.UTC(2026, 9, 1), importe: 6500, pagada: true } },
    ];
    expect(calc.feesToCreate(flats, fees, december, 'Cuota')).toEqual([{ concepto: 'Cuota', piso: 'b', mes: december, importe: 6500, pagada: false }]);
    expect(calc.monthStart(Date.UTC(2026, 11, 24, 18))).toBe(december);
    expect(calc.debtsByFlat(flats, fees).map((entry) => [entry.name, entry.count, entry.amount])).toEqual([
      ['1B', 1, 6500],
      ['1A', 1, 6000],
    ]);
  });

  test('a vote counts each option and lists the flats that have not voted yet', async () => {
    const calc = loadModules(ID, ['code/calculos.js']);
    const flats = [{ id: 'a', data: { piso: '1A' } }, { id: 'b', data: { piso: '1B' } }, { id: 'c', data: { piso: '2A' } }];
    const poll = { id: 'p', data: { opciones: 'Sí\n No \n\nSí' } };
    const ballots = [
      { data: { votacion: 'p', piso: 'a', opcion: 'Sí' } },
      { data: { votacion: 'p', piso: 'c', opcion: 'No' } },
      { data: { votacion: 'other', piso: 'b', opcion: 'Sí' } },
    ];
    expect(calc.tally(poll, ballots, flats)).toEqual({ options: [{ option: 'Sí', count: 1 }, { option: 'No', count: 1 }], total: 2, missing: ['1B'] });
  });

  test('voting from the overview saves one ballot per flat and changing it does not add a second one', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const poll = (await trebello.records(slug, 'votaciones'))[0];
    const voted = new Set((await trebello.records(slug, 'votos')).map((ballot) => ballot.data.piso));
    const flat = (await trebello.records(slug, 'pisos')).find((item) => !voted.has(item.id));
    const options = poll.data.opciones.split('\n');
    const { frame } = await trebello.open(slug, 'resumen');
    const card = frame.locator(`[data-poll="${poll.id}"]`);
    await card.locator('select').selectOption(flat.id);
    await trebello.tap(card.getByRole('button', { name: options[1], exact: true }));
    await expect(card.getByRole('button', { name: options[1], exact: true })).toHaveAttribute('aria-pressed', 'true');
    await trebello.tap(card.getByRole('button', { name: options[0], exact: true }));
    await expect(card.getByRole('button', { name: options[0], exact: true })).toHaveAttribute('aria-pressed', 'true');
    const mine = (await trebello.records(slug, 'votos')).filter((ballot) => ballot.data.piso === flat.id && ballot.data.votacion === poll.id);
    expect(mine.map((ballot) => ballot.data.opcion)).toEqual([options[0]]);
    trebello.expectNoErrors();
  });
});
