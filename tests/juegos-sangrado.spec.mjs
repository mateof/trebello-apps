import { expect, test } from '@playwright/test';
import { sangradoCorto } from '../tools/sangrado.mjs';

const lineas = (...todas) => todas.join('\n');

test('halves the indent of the code', () => {
  expect(sangradoCorto(lineas('if (a) {', '  b();', '    c();', '   d();', '}'))).toBe(lineas('if (a) {', ' b();', '  c();', '  d();', '}'));
});

test('keeps every space inside a template that spans lines', () => {
  const texto = lineas('const a = `uno', '    dos ${b ? `tres', '      cuatro` : "}"} cinco', '    seis`;');
  expect(sangradoCorto(texto)).toBe(texto);
});

test('shortens the code inside the holes of a template and goes back to its text', () => {
  expect(sangradoCorto(lineas('`${f({', '    a: 1,', '  })}', '    texto`;', '  g();'))).toBe(lineas('`${f({', '  a: 1,', ' })}', '    texto`;', ' g();'));
});

for (const [nombre, linea] of [
  ['a backtick in a string', `const a = 'it\\'s \`';`],
  ['a backtick in a regular expression', 'const a = b.replace(/[`/]/g, "");'],
  ['a regular expression after return', 'return /`/.test(b);'],
  ['a backtick in a comment', '// uno ` dos'],
  ['a division', 'const a = (b) / c / `d`.length;'],
  ['an escaped backtick', 'const a = `\\``;'],
]) {
  test(`is not confused by ${nombre}`, () => {
    expect(sangradoCorto(lineas(linea, '    e();'))).toBe(lineas(linea, '  e();'));
  });
}
