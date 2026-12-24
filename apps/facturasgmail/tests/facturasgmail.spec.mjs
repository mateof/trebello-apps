import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { fakeTask, ok } from '../../../tests/harness/task-runtime.mjs';

const ID = 'facturasgmail';
const DAY = 86400000;
const NOW = Date.parse('2026-12-24T09:00:00Z');
const b64 = (text) => Buffer.from(text, 'utf8').toString('base64url');

function message(id, { from, subject, text, html, files = [], date = NOW - DAY }) {
  const parts = [];
  if (text) parts.push({ mimeType: 'text/plain', body: { data: b64(text) } });
  if (html) parts.push({ mimeType: 'text/html', body: { data: b64(html) } });
  for (const name of files) parts.push({ mimeType: 'application/pdf', filename: name, body: { attachmentId: `a-${name}` } });
  return { id, internalDate: String(date), payload: { mimeType: 'multipart/mixed', headers: [{ name: 'From', value: from }, { name: 'Subject', value: subject }], parts } };
}

function gmail(byRule) {
  const asked = [];
  return {
    asked,
    handlers: {
      messages: async (input) => {
        asked.push(input.q);
        const key = Object.keys(byRule).find((query) => input.q.startsWith(query));
        return ok({ messages: (byRule[key] || []).map((item) => ({ id: item.id })) });
      },
      message: async (input) => ok(Object.values(byRule).flat().find((item) => item.id === input.id)),
    },
  };
}

test.describe(ID, () => {
  test('an invoice email gets its issuer, Spanish amount, due date and PDF names, and is not added twice', async () => {
    const fake = gmail({
      'from:luz': [message('m1', { from: '"Eléctrica Norte" <facturas@electrica.example.com>', subject: 'Tu factura de noviembre', text: 'Hola,\nTotal a pagar: 1.234,56 €\nFecha de vencimiento: 05/01/2027\nGracias', files: ['factura.pdf'] })],
      'from:tel': [message('m2', { from: 'billing@operador.example.net', subject: 'Invoice available', html: '<p>Your invoice is ready.</p>', files: ['F-1.pdf'] })],
    });
    const task = fakeTask(ID, 'leer', { now: NOW, connections: { correo: fake.handlers } });
    const categories = task.definition.collections.reglas.fields.categoria.values;
    task.records.seed('reglas', { nombre: 'Luz', busqueda: 'from:luz', categoria: categories[0], diasPago: 0, activa: true });
    task.records.seed('reglas', { nombre: 'Teléfono', busqueda: 'from:tel', categoria: categories[2], diasPago: 10, activa: true });
    task.records.seed('reglas', { nombre: 'Apagada', busqueda: 'from:off', activa: false });
    expect(await task.run()).toEqual({ rules: 2, created: 2, review: 1 });
    expect(fake.asked).toEqual(['from:luz newer_than:30d', 'from:tel newer_than:30d']);
    const [light, phone] = task.records.data('facturas');
    expect(light).toEqual(expect.objectContaining({ emisor: 'Eléctrica Norte', importe: 123456, vence: Date.UTC(2027, 0, 5), estado: task.T.pending, categoria: categories[0], adjuntos: 'factura.pdf', clave: 'm1' }));
    expect(light.enlace).toBe('https://mail.google.com/mail/u/0/#all/m1');
    const day = Date.UTC(2026, 11, 23);
    expect(phone).toEqual(expect.objectContaining({ emisor: 'operador.example.net', fecha: day, vence: day + 10 * DAY, estado: task.T.review, adjuntos: 'F-1.pdf' }));
    expect(phone.importe).toBeUndefined();
    expect(await task.run()).toEqual({ rules: 2, created: 0, review: 0 });
  });

  test('amounts are read from labelled totals first, then from euro figures in HTML, in Spanish and English formats', async () => {
    const fake = gmail({
      x: [
        message('h1', { from: 'A <a@example.com>', subject: 'Recibo', html: '<table><tr><td>Base</td><td>10,00 €</td></tr><tr><td>IVA</td><td>2,10&nbsp;€</td></tr><tr><td>12,10&euro;</td></tr></table>' }),
        message('h2', { from: 'B <b@example.com>', subject: 'Your bill', text: 'Amount due: 1,049.90\nDue date: 3/2/27' }),
      ],
    });
    const task = fakeTask(ID, 'leer', { now: NOW, connections: { correo: fake.handlers } });
    task.records.seed('reglas', { nombre: 'Todo', busqueda: 'x', activa: true, diasPago: 0 });
    await task.run();
    const [first, second] = task.records.data('facturas');
    expect(first.importe).toBe(1210);
    expect([second.importe, second.vence]).toEqual([104990, Date.UTC(2027, 1, 3)]);
  });

  test('marking an invoice paid from To pay takes it off the list', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { t } = trebello.texts(ID);
    const invoice = (await trebello.records(slug, 'facturas')).filter((item) => item.data.estado === t('v.pending')).sort((a, b) => a.data.vence - b.data.vence)[0];
    const { page } = await trebello.open(slug, 'pagar');
    const card = page.getByRole('listitem').filter({ hasText: invoice.data.concepto }).first();
    await trebello.tap(card.getByRole('button', { name: t('actions.pay'), exact: true }));
    const confirm = page.getByRole('dialog').getByRole('button', { name: t('actions.pay'), exact: true });
    if (await confirm.count()) await confirm.click();
    await expect.poll(async () => (await trebello.get(slug, 'facturas', invoice.id)).data.estado).toBe(t('v.paid'));
    trebello.expectNoErrors();
  });
});
