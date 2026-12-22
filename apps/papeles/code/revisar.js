const MAX_BYTES = 950000;
const MAX_MESSAGES = 10;
const ACCEPTED = /^(application\/pdf|image\/(jpeg|png|tiff|webp|gif)|text\/plain|application\/vnd\.openxmlformats-officedocument\.(wordprocessingml\.document|spreadsheetml\.sheet)|application\/vnd\.oasis\.opendocument\.text)$/i;
const say = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => (values[key] ?? ''));
const mail = connection('correo');
const archive = connection('archivo');

const rules = [];
let cursor;
do {
  const page = await records.list('reglas', { where: { activa: true }, limit: 100, cursor });
  rules.push(...page.items);
  cursor = page.cursor;
} while (cursor);
if (!rules.length) return { rules: 0 };

const tagAnswer = await archive.call('tags', { page_size: 1000 });
const tagList = (tagAnswer.ok && tagAnswer.data && tagAnswer.data.results) || [];
const tagIds = (text) =>
  String(text || '')
    .split(',')
    .map((name) => name.trim().toLowerCase())
    .filter(Boolean)
    .map((name) => tagList.find((tag) => String(tag.name).toLowerCase() === name))
    .filter(Boolean)
    .map((tag) => tag.id);

function parts(node, out = []) {
  if (!node) return out;
  if (node.filename && node.body && node.body.attachmentId) out.push(node);
  for (const child of node.parts || []) parts(child, out);
  return out;
}

const header = (message, name) => ((message.payload && message.payload.headers) || []).find((item) => String(item.name).toLowerCase() === name)?.value || '';
const toBase64 = (value) => {
  const plain = String(value).replace(/-/g, '+').replace(/_/g, '/');
  return plain + '='.repeat((4 - (plain.length % 4)) % 4);
};

let sent = 0;
let skipped = 0;
let failed = 0;

for (const rule of rules) {
  const list = await mail.call('messages', { q: `${rule.data.busqueda} has:attachment newer_than:14d`, maxResults: MAX_MESSAGES });
  if (!list.ok) throw new Error(`gmail_${list.status}`);
  for (const { id } of (list.data && list.data.messages) || []) {
    if ((await records.list('documentos', { where: { clave: { $startsWith: `${id}|` } }, limit: 1 })).items.length) continue;
    const answer = await mail.call('message', { id, format: 'full' });
    if (!answer.ok) continue;
    const message = answer.data;
    const subject = (header(message, 'subject') || T.noSubject).slice(0, 300);
    const from = header(message, 'from').slice(0, 300);
    const date = Number(message.internalDate) || Date.now();
    const files = parts(message.payload);
    if (!files.length) {
      await records.create('documentos', { clave: `${id}|none`, asunto: subject, remitente: from, fecha: date, regla: rule.id, estado: T.skipped, detalle: T.noFiles });
      skipped += 1;
      continue;
    }
    const usable = files.filter((file) => ACCEPTED.test(file.mimeType || '') && (file.body.size || 0) <= MAX_BYTES).length;
    for (const [index, file] of files.entries()) {
      const base = { clave: `${id}|${index}`, asunto: subject, remitente: from, fecha: date, regla: rule.id, fichero: String(file.filename).slice(0, 200) };
      if (!ACCEPTED.test(file.mimeType || '')) {
        await records.create('documentos', { ...base, estado: T.skipped, detalle: say(T.notDocument, { type: file.mimeType || '?' }) });
        skipped += 1;
        continue;
      }
      if ((file.body.size || 0) > MAX_BYTES) {
        await records.create('documentos', { ...base, estado: T.skipped, detalle: T.tooBig });
        skipped += 1;
        continue;
      }
      try {
        const content = await mail.call('attachment', { message: id, id: file.body.attachmentId });
        if (!content.ok || !content.data || !content.data.data) throw new Error(`gmail_${content.status}`);
        const tags = tagIds(rule.data.etiquetas);
        const upload = await archive.call('upload', {
          document: { filename: file.filename, contentType: file.mimeType, base64: toBase64(content.data.data) },
          title: usable > 1 ? `${subject} (${file.filename})`.slice(0, 120) : subject.slice(0, 120),
          ...(tags.length ? { tags } : {}),
        });
        if (!upload.ok) throw new Error(`paperless_${upload.status}`);
        await records.create('documentos', { ...base, estado: T.sent, detalle: say(T.queued, { task: String(upload.data || '').slice(0, 60) }) });
        sent += 1;
      } catch (error) {
        await records.create('documentos', { ...base, estado: T.failed, detalle: String((error && (error.message || error.name)) || 'error').slice(0, 300) });
        failed += 1;
      }
    }
  }
}

return { rules: rules.length, sent, skipped, failed };
