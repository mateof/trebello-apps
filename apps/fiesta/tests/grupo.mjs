import { loadApp, modulePath } from '../../../tools/source.mjs';
import { loadRules, randomFrom, Table } from '../../../tests/harness/rules.mjs';

const entry = loadApp('fiesta');
const pathOf = (id, locale) => modulePath(entry, entry.definition.code.find((module) => module.id === id).file, locale);

export function rulesOf(id, locale = 'es') {
  const game = entry.definition.rooms.games.find((item) => item.id === id);
  return loadRules([...game.include, game.module].map((module) => pathOf(module, locale)))[id];
}

export const tableOf = (id, settings, locale) => new Table(rulesOf(id, locale), settings);

export function wait(table, ms) {
  table.now += ms;
  return table;
}

export function expire(table) {
  const { until } = table.state;
  if (until !== null) table.now = until;
  for (const seat of table.turn()) if (!table.result() && table.turn().includes(seat)) table.timeout(seat);
  return table;
}

export const refusal = (work) => {
  try {
    work();
  } catch (error) {
    return error.illegal ?? error;
  }
  return null;
};

export { randomFrom };
