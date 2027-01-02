import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { parse } from 'acorn';
import { sangradoCorto } from '../tools/sangrado.mjs';
import { INDENT, loadApp, modulePath, moduleSource } from '../tools/source.mjs';

const fichas = (texto) => {
  const todas = [];
  parse(texto, { ecmaVersion: 2024, sourceType: 'script', allowAwaitOutsideFunction: true, allowReturnOutsideFunction: true, onToken: ({ type, start, end }) => todas.push(`${type.label} ${texto.slice(start, end)}`) });
  return todas;
};
const lineas = (...todas) => todas.join('\n');

test('halves the indent of the code', () => {
  expect(sangradoCorto(lineas('if (a) {', '  b();', '    c();', '   d();', '}'))).toBe(lineas('if (a) {', ' b();', '  c();', '  d();', '}'));
});

test('takes the whole indent away when a level is worth nothing, and only from the code', () => {
  expect(sangradoCorto(lineas('if (a) {', '  b(`', '    texto`);', '    c();', '}'), 0)).toBe(lineas('if (a) {', 'b(`', '    texto`);', 'c();', '}'));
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
  ['a regular expression after the head of an if', 'if (a) /`/.test(b);'],
  ['a regular expression after the head of a while', 'while (a(b)) /`/.exec(c);'],
  ['a division after a call inside the head of an if', 'if (a(b) / 2 + `c / d`.length) e;'],
  ['a division after an increment', 'a = i++ / 2 + `b / c`.length;'],
  ['a division after a decrement', 'a = i-- / 2 + `b / c`.length;'],
  ['a division after a property named like a keyword', 'a = o.in / 2 + `b / c`.length;'],
  ['a regular expression after a spread', 'a = [.../`/.exec(b)];'],
  ['a division after a comment', 'a = b /* c */ / 2 + `b / c`.length;'],
  ['a regular expression after a comment', 'a = /* c */ /`/;'],
  ['a comment that starts like its end', '/*/ uno ` dos */'],
  ['a division after a template', 'a = `b` / 2 + `b / c`.length;'],
]) {
  test(`is not confused by ${nombre}`, () => {
    const texto = lineas(linea, '    e();', 'const f = `', '    g`;');
    expect(sangradoCorto(texto)).toBe(lineas(linea, '  e();', 'const f = `', '    g`;'));
    expect(fichas(sangradoCorto(texto))).toEqual(fichas(texto));
  });
}

for (const [id, porNivel] of Object.entries(INDENT)) {
  test(`acorn reads the same tokens and templates in every module of ${id} with the short indent`, () => {
    const entrada = loadApp(id);
    const ficheros = [...new Set(entrada.definition.code.map(({ file }) => modulePath(entrada, file)))];
    expect(ficheros.length).toBeGreaterThan(20);
    let ahorro = 0;
    for (const fichero of ficheros) {
      const texto = readFileSync(fichero, 'utf8');
      const corto = sangradoCorto(texto, porNivel);
      ahorro += texto.length - corto.length;
      expect(fichas(corto), fichero).toEqual(fichas(texto));
    }
    expect(ahorro).toBeGreaterThan(10000);
  });
}

for (const id of ['baraja', 'fiesta', 'tablero']) {
  test(`the package of ${id} carries its code without indent`, () => {
    const entrada = loadApp(id);
    for (const modulo of entrada.definition.code) {
      const fuente = moduleSource(entrada, modulo, 'es');
      expect(fuente, modulo.id).toBe(sangradoCorto(fuente, 0));
    }
  });
}
