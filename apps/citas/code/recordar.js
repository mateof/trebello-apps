const DAY = 86400000;
const two = (n) => String(n).padStart(2, '0');
const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const digits = (phone) => String(phone || '').replace(/[^\d]/g, '').replace(/^(00)?34(?=\d{9}$)/, '');
const shop = (params && params.app && params.app.name) || T.shopFallback;

function lastSunday(year, month) {
  const last = new Date(Date.UTC(year, month + 1, 0));
  return Date.UTC(year, month, last.getUTCDate() - last.getUTCDay(), 1);
}

function localText(ms) {
  const year = new Date(ms).getUTCFullYear();
  const offset = ms >= lastSunday(year, 2) && ms < lastSunday(year, 9) ? 2 : 1;
  const shifted = new Date(ms + offset * 3600000);
  return `${two(shifted.getUTCDate())}/${two(shifted.getUTCMonth() + 1)} ${two(shifted.getUTCHours())}:${two(shifted.getUTCMinutes())}`;
}

const now = Date.now();
const soon = (await records.list('citas', { where: { estado: T.confirmed, recordada: false, inicio: { $gte: now, $lt: now + DAY + DAY / 2 } }, limit: 200 })).items;
const result = { reminded: 0, without: 0 };
for (const item of soon) {
  const body = fill(T.msgReminder, { shop, when: localText(item.data.inicio) });
  let sent = false;
  const to = digits(item.data.telefono);
  try {
    if (to) {
      const answer = await connection('whatsapp').call('send', { message: { messaging_product: 'whatsapp', to: to.length === 9 ? `34${to}` : to, type: 'text', text: { body } } });
      sent = Boolean(answer && answer.ok !== false);
    }
  } catch (error) {
    if (!error || error.name !== 'connection_missing') log('whatsapp failed', error && error.name);
  }
  if (!sent && item.data.email) {
    try {
      const answer = await connection('outlook').call('mail.send', { message: { subject: fill(T.subject, { shop }), body: { contentType: 'Text', content: body }, toRecipients: [{ emailAddress: { address: item.data.email } }] }, saveToSentItems: true });
      sent = Boolean(answer && answer.ok !== false);
    } catch (error) {
      if (!error || error.name !== 'connection_missing') log('mail failed', error && error.name);
    }
  }
  await records.update('citas', item.id, { recordada: true });
  if (sent) result.reminded++;
  else result.without++;
}
return result;
