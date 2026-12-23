import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { failed, fakeTask, ok } from '../../../tests/harness/task-runtime.mjs';

const say = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));

const MESSAGES = {
  msg1: {
    internalDate: '1797800000000',
    payload: {
      headers: [
        { name: 'Subject', value: 'Factura diciembre' },
        { name: 'From', value: 'Luz <luz@example.org>' },
      ],
      parts: [
        { filename: 'factura.pdf', mimeType: 'application/pdf', body: { attachmentId: 'a1', size: 1000 } },
        { filename: 'foto.jpg', mimeType: 'image/jpeg', body: { attachmentId: 'a2', size: 2000000 } },
        { filename: 'todo.zip', mimeType: 'application/zip', body: { attachmentId: 'a3', size: 500 } },
      ],
    },
  },
  msg2: { internalDate: '1797800000000', payload: { headers: [{ name: 'From', value: 'nadie@example.org' }], parts: [] } },
};

function services({ upload = async () => ok('task-42') } = {}) {
  return {
    correo: {
      messages: async () => ok({ messages: [{ id: 'msg1' }, { id: 'msg2' }] }),
      message: async ({ id }) => ok(MESSAGES[id]),
      attachment: async () => ok({ data: 'aGVsbG8_-w' }),
    },
    archivo: {
      tags: async () => ok({ results: [{ id: 1, name: 'Facturas' }, { id: 2, name: 'luz' }, { id: 3, name: 'Otros' }] }),
      upload,
    },
  };
}

function checkTask(locale = 'es', options) {
  const task = fakeTask('papeles', 'revisar', { locale, connections: services(options) });
  task.records.seed('reglas', { nombre: 'Facturas de la luz', busqueda: 'from:luz@example.org', etiquetas: 'facturas, Luz, inventada', activa: true });
  task.records.seed('reglas', { nombre: 'Apagada', busqueda: 'from:apagada@example.org', activa: false });
  return task;
}

test.describe('papeles', () => {
  for (const locale of ['es', 'gl', 'en']) {
    test(`a check uploads usable attachments with the rule tags and records why it skips the rest in ${locale}`, async () => {
      const task = checkTask(locale);
      expect(await task.run()).toEqual({ rules: 1, sent: 1, skipped: 3, failed: 0 });
      const byKey = Object.fromEntries(task.records.data('documentos').map((item) => [item.clave, item]));
      expect(byKey['msg1|0']).toEqual(expect.objectContaining({ asunto: 'Factura diciembre', remitente: 'Luz <luz@example.org>', fichero: 'factura.pdf', estado: task.T.sent, detalle: say(task.T.queued, { task: 'task-42' }), fecha: 1797800000000 }));
      expect(byKey['msg1|1']).toEqual(expect.objectContaining({ estado: task.T.skipped, detalle: task.T.tooBig }));
      expect(byKey['msg1|2']).toEqual(expect.objectContaining({ estado: task.T.skipped, detalle: say(task.T.notDocument, { type: 'application/zip' }) }));
      expect(byKey['msg2|none']).toEqual(expect.objectContaining({ asunto: task.T.noSubject, estado: task.T.skipped, detalle: task.T.noFiles }));
    });
  }

  test('a check only searches active rules and sends the attachment in standard base64 with the tag ids that exist', async () => {
    const task = checkTask();
    await task.run();
    expect(task.calls.filter((call) => call.operation === 'messages').map((call) => call.input.q)).toEqual(['from:luz@example.org has:attachment newer_than:14d']);
    const upload = task.calls.find((call) => call.operation === 'upload').input;
    expect(upload).toEqual({ document: { filename: 'factura.pdf', contentType: 'application/pdf', base64: 'aGVsbG8/+w==' }, title: 'Factura diciembre', tags: [1, 2] });
  });

  test('a message already handled is not downloaded again on the next check', async () => {
    const task = checkTask();
    await task.run();
    const fetched = task.calls.filter((call) => call.operation === 'message').length;
    expect(await task.run()).toEqual({ rules: 1, sent: 0, skipped: 0, failed: 0 });
    expect(task.calls.filter((call) => call.operation === 'message').length).toBe(fetched);
    expect(task.records.data('documentos')).toHaveLength(4);
  });

  test('an upload Paperless refuses is recorded as failed with the error', async () => {
    const task = checkTask('es', { upload: async () => failed(500) });
    expect(await task.run()).toEqual(expect.objectContaining({ sent: 0, failed: 1 }));
    expect(task.records.data('documentos').find((item) => item.clave === 'msg1|0')).toEqual(expect.objectContaining({ estado: task.T.failed, detalle: 'paperless_500' }));
  });

  test('the documents list can be narrowed to failed uploads and opening one shows why it failed', async ({ trebello, page }) => {
    const slug = await trebello.install('papeles');
    const { t } = trebello.texts('papeles');
    await trebello.create(slug, 'documentos', { clave: 'x|0', asunto: 'Recibo del agua', fecha: trebello.today, estado: t('v.sent'), detalle: 'ok' });
    await trebello.create(slug, 'documentos', { clave: 'y|0', asunto: 'Seguro del coche', fecha: trebello.today, estado: t('v.failed'), detalle: 'paperless_500' });
    await trebello.open(slug, 'documentos');
    await expect(page.getByText('Recibo del agua').first()).toBeVisible();
    await page.getByRole('combobox', { name: t('f.status') }).first().selectOption({ label: t('v.failed') });
    await expect(page.getByText('Recibo del agua')).toHaveCount(0);
    await trebello.tap(page.getByText('Seguro del coche').first());
    await expect(page.getByRole('dialog').getByText('paperless_500')).toBeVisible();
  });
});
