const NOTIFY = [T.waitingApproval, T.repaired, T.notRepairable];
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const shop = (params && params.app && params.app.name) || T.shopFallback;
const euros = (cents) => (typeof cents === 'number' ? `${(cents / 100).toFixed(2).replace('.', ',')} €` : '');

async function all(where) {
  const out = [];
  let cursor;
  do {
    const page = await records.list('reparaciones', { where, limit: 200, cursor });
    out.push(...page.items);
    cursor = page.cursor;
  } while (cursor);
  return out;
}

function newCode() {
  let code = '';
  for (let i = 0; i < 6; i++) code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return code;
}

const year = new Date().getFullYear();
const counter = (await state.get('counter')) || {};
let next = counter.year === year ? counter.n : 0;
let numbered = 0;
for (const item of (await all({})).filter((repair) => !repair.data.numero)) {
  next++;
  await records.update('reparaciones', item.id, { numero: `R-${year}-${String(next).padStart(4, '0')}`, ...(item.data.codigo ? {} : { codigo: newCode() }), ...(item.data.entrada ? {} : { entrada: Date.now() }) });
  numbered++;
}
if (numbered) await state.set('counter', { year, n: next });

function messageOf(repair) {
  const values = { shop, numero: repair.data.numero || '', equipo: [repair.data.equipo, repair.data.marca, repair.data.modelo].filter(Boolean).join(' '), presupuesto: euros(repair.data.presupuesto), codigo: repair.data.codigo || '' };
  const key = repair.data.estado === T.waitingApproval ? 'msgApproval' : repair.data.estado === T.repaired ? 'msgRepaired' : 'msgNotRepairable';
  return { subject: fill(T.msgSubject, values), body: fill(T[key], values) };
}

function base64url(text) {
  return crypto.toBase64(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function sendMail(to, message) {
  try {
    const answer = await connection('outlook').call('mail.send', { message: { subject: message.subject, body: { contentType: 'Text', content: message.body }, toRecipients: [{ emailAddress: { address: to } }] }, saveToSentItems: true });
    return answer;
  } catch (error) {
    if (!error || error.name !== 'connection_missing') throw error;
  }
  const mime = [`To: ${to}`, `Subject: =?UTF-8?B?${crypto.toBase64(message.subject)}?=`, 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', '', message.body].join('\r\n');
  return connection('gmail').call('send', { raw: base64url(mime) });
}

async function deliver(client, message) {
  const channel = client.data.canal;
  if (channel === T.whatsapp) {
    const to = String(client.data.telefono || '').replace(/[^\d]/g, '');
    if (!to) return { channel, to: '', skipped: true };
    return { channel, to, answer: await connection('whatsapp').call('send', { message: { messaging_product: 'whatsapp', to, type: 'text', text: { body: message.body } } }) };
  }
  if (channel === T.telegram) {
    const to = String(client.data.telegram || '').trim();
    if (!to) return { channel, to: '', skipped: true };
    return { channel, to, answer: await connection('telegram').call('send', { chat_id: to, text: message.body }) };
  }
  if (channel === T.mail) {
    const to = String(client.data.email || '').trim();
    if (!to) return { channel, to: '', skipped: true };
    return { channel, to, answer: await sendMail(to, message) };
  }
  return { channel, to: '', skipped: true };
}

const result = { numbered, sent: 0, failed: 0, skipped: 0 };
for (const status of NOTIFY) {
  for (const repair of await all({ estado: status })) {
    if (repair.data.avisado === status) continue;
    await records.update('reparaciones', repair.id, { avisado: status });
    const client = repair.data.cliente ? await records.get('clientes', repair.data.cliente) : null;
    if (!client || !client.data.consentimiento || client.data.canal === T.noNotices) {
      result.skipped++;
      continue;
    }
    const message = messageOf(repair);
    let outcome;
    try {
      outcome = await deliver(client, message);
    } catch (error) {
      outcome = { channel: client.data.canal, to: '', error: (error && (error.name || error.message)) || 'error' };
    }
    if (outcome.skipped) {
      result.skipped++;
      continue;
    }
    const ok = !outcome.error && outcome.answer && outcome.answer.ok !== false;
    await records.create('avisos', {
      reparacion: repair.id,
      canal: outcome.channel,
      destino: outcome.to,
      texto: message.body.slice(0, 2000),
      estado: ok ? T.sent : T.failedStatus,
      detalle: ok ? '' : String(outcome.error || (outcome.answer && outcome.answer.status) || '').slice(0, 200),
      fecha: Date.now(),
    });
    if (ok) result.sent++;
    else result.failed++;
  }
}
return result;
