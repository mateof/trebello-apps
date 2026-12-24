const DAY = 86400000;
const MAX_MESSAGES = 10;
const mail = connection('correo');
const MONEY = '(\\d{1,3}(?:[.\\s]\\d{3})+,\\d{2}|\\d{1,3}(?:,\\d{3})+\\.\\d{2}|\\d+,\\d{2}|\\d+\\.\\d{2})(?!\\d)';
const LABELLED = new RegExp(`(?:total a pagar|importe total|total factura|total|importe|amount due|amount|a pagar)[^\\d\\n]{0,40}${MONEY}`, 'gi');
const EUROS = new RegExp(`${MONEY}\\s*(?:€|eur\\b)|(?:€|eur)\\s*${MONEY}`, 'gi');
const DUE = /(?:fecha de vencimiento|vencimiento|vence el|vence|fecha de cargo|se cargar[aá]|pagar antes del?|due date|due on|due)[^\d\n]{0,30}(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/i;
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function decode(data) {
  const clean = String(data || '').replace(/-/g, '+').replace(/_/g, '/').replace(/[^A-Za-z0-9+/]/g, '');
  const bytes = [];
  let buffer = 0;
  let bits = 0;
  for (const char of clean) {
    buffer = (buffer << 6) | B64.indexOf(char);
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >> bits) & 255);
    }
  }
  let out = '';
  for (let index = 0; index < bytes.length; index++) {
    const byte = bytes[index];
    if (byte < 128) out += String.fromCharCode(byte);
    else if (byte >= 192 && byte < 224) out += String.fromCharCode(((byte & 31) << 6) | (bytes[++index] & 63));
    else if (byte >= 224 && byte < 240) out += String.fromCharCode(((byte & 15) << 12) | ((bytes[++index] & 63) << 6) | (bytes[++index] & 63));
    else {
      const code = ((byte & 7) << 18) | ((bytes[++index] & 63) << 12) | ((bytes[++index] & 63) << 6) | (bytes[++index] & 63);
      out += String.fromCodePoint(code);
    }
  }
  return out;
}

function walk(node, out = []) {
  if (!node) return out;
  out.push(node);
  for (const child of node.parts || []) walk(child, out);
  return out;
}

function textOf(message) {
  const nodes = walk(message.payload);
  const plain = nodes.filter((node) => node.mimeType === 'text/plain' && node.body && node.body.data).map((node) => decode(node.body.data));
  if (plain.length) return plain.join('\n');
  const html = nodes.filter((node) => node.mimeType === 'text/html' && node.body && node.body.data).map((node) => decode(node.body.data));
  if (html.length) return html.join('\n').replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<br\s*\/?>|<\/p>|<\/tr>|<\/div>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&euro;/g, '€').replace(/&amp;/g, '&');
  return String(message.snippet || '');
}

function cents(text) {
  let value = String(text).replace(/\s/g, '');
  if (/,\d{2}$/.test(value)) value = value.replace(/\./g, '').replace(',', '.');
  else value = value.replace(/,/g, '');
  const number = Number(value);
  return Number.isFinite(number) && number > 0 && number < 1000000 ? Math.round(number * 100) : null;
}

function amountOf(text) {
  for (const match of text.matchAll(LABELLED)) {
    const value = cents(match[1]);
    if (value) return value;
  }
  const values = [...text.matchAll(EUROS)].map((match) => cents(match[1] || match[2])).filter(Boolean);
  return values.length ? Math.max(...values) : null;
}

function dueOf(text) {
  const match = text.match(DUE);
  if (!match) return null;
  const year = Number(match[3]) < 100 ? 2000 + Number(match[3]) : Number(match[3]);
  const month = Number(match[2]);
  const day = Number(match[1]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return Date.UTC(year, month - 1, day);
}

const header = (message, name) => ((message.payload && message.payload.headers) || []).find((item) => String(item.name).toLowerCase() === name)?.value || '';

function senderName(from) {
  const named = String(from).match(/^\s*"?([^"<]+?)"?\s*</);
  if (named && named[1].trim()) return named[1].trim();
  const domain = String(from).match(/@([^>\s]+)/);
  return domain ? domain[1].replace(/^(mail|email|facturas|billing|noreply|no-reply)\./i, '') : String(from).trim();
}

const rules = [];
let cursor;
do {
  const page = await records.list('reglas', { where: { activa: true }, limit: 100, cursor });
  rules.push(...page.items);
  cursor = page.cursor;
} while (cursor);
if (!rules.length) return { rules: 0, created: 0 };

let created = 0;
let review = 0;
for (const rule of rules) {
  const list = await mail.call('messages', { q: `${rule.data.busqueda} newer_than:30d`, maxResults: MAX_MESSAGES });
  if (!list.ok) throw new Error(`gmail_${list.status}`);
  for (const { id } of (list.data && list.data.messages) || []) {
    if ((await records.list('facturas', { where: { clave: id }, limit: 1 })).items.length) continue;
    const answer = await mail.call('message', { id, format: 'full' });
    if (!answer.ok || !answer.data) continue;
    const message = answer.data;
    const text = `${header(message, 'subject')}\n${textOf(message)}`;
    const received = Number(message.internalDate) || Date.now();
    const date = Date.UTC(new Date(received).getUTCFullYear(), new Date(received).getUTCMonth(), new Date(received).getUTCDate());
    const amount = amountOf(text);
    const due = dueOf(text) ?? (Number(rule.data.diasPago) > 0 ? date + Number(rule.data.diasPago) * DAY : null);
    const files = walk(message.payload).filter((node) => node.filename && (/pdf/i.test(node.mimeType || '') || /\.pdf$/i.test(node.filename))).map((node) => node.filename);
    await records.create('facturas', {
      emisor: String(rule.data.emisor || senderName(header(message, 'from')) || rule.data.nombre).slice(0, 120),
      concepto: (header(message, 'subject') || T.noSubject).slice(0, 300),
      fecha: date,
      ...(amount ? { importe: amount } : {}),
      ...(due ? { vence: due } : {}),
      estado: amount ? T.pending : T.review,
      categoria: rule.data.categoria,
      adjuntos: files.join('\n').slice(0, 1000),
      enlace: `https://mail.google.com/mail/u/0/#all/${id}`,
      clave: id,
      regla: rule.id,
    });
    created += 1;
    if (!amount) review += 1;
  }
}

return { rules: rules.length, created, review };
