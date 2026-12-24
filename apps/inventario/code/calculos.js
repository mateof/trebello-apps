const worth = (item) => (Number(item.data.valor) > 0 ? Number(item.data.valor) : Number(item.data.precio) > 0 ? Number(item.data.precio) : 0);

function roomTotals(rooms, items, noRoom) {
  const groups = new Map(rooms.map((room) => [room.id, { id: room.id, name: room.data.nombre, items: [], value: 0 }]));
  for (const item of items) {
    const key = groups.has(item.data.estancia) ? item.data.estancia : '';
    if (!groups.has(key)) groups.set(key, { id: '', name: noRoom, items: [], value: 0 });
    const group = groups.get(key);
    group.items.push(item);
    group.value += worth(item);
  }
  const list = [...groups.values()].filter((group) => group.items.length).sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
  for (const group of list) group.items.sort((a, b) => worth(b) - worth(a));
  return { rooms: list, total: list.reduce((sum, group) => sum + group.value, 0), count: items.length };
}

const fillText = (template, values) => template.replace(/\{(\w+)\}/g, (_match, key) => String(values[key] ?? ''));
const mdSafe = (text) => String(text ?? '').replace(/([\\`*_[\]#|>])/g, '\\$1');

function reportMarkdown(totals, labels, format) {
  const lines = [`# ${labels.reportTitle}`, '', fillText(labels.reportDate, { date: format.date(Date.now()) }), '', `**${fillText(labels.reportTotal, { value: format.money(totals.total), n: totals.count })}**`, ''];
  for (const room of totals.rooms) {
    lines.push(`## ${fillText(labels.reportRoom, { room: mdSafe(room.name), value: format.money(room.value) })}`, '');
    lines.push(`| ${labels.colName} | ${labels.colBrand} | ${labels.colModel} | ${labels.colSerial} | ${labels.colBought} | ${labels.colValue} | ${labels.colPhoto} | ${labels.colReceipt} |`);
    lines.push('|---|---|---|---|---|---|---|---|');
    for (const item of room.items) {
      const data = item.data;
      lines.push(`| ${mdSafe(data.nombre)} | ${mdSafe(data.marca)} | ${mdSafe(data.modelo)} | ${mdSafe(data.serie)} | ${typeof data.fechaCompra === 'number' ? format.date(data.fechaCompra) : ''} | ${format.money(worth(item))} | ${data.foto ? labels.yes : labels.no} | ${data.factura ? labels.yes : labels.no} |`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

function csvRows(totals, labels) {
  const euros = (cents) => (cents ? Number((cents / 100).toFixed(2)) : '');
  const rows = [[labels.colName, labels.colRoom, labels.colCategory, labels.colBrand, labels.colModel, labels.colSerial, labels.colBought, labels.colPrice, labels.colValue, labels.colPhoto, labels.colReceipt]];
  for (const room of totals.rooms) {
    for (const item of room.items) {
      const data = item.data;
      rows.push([data.nombre, room.name, data.categoria || '', data.marca || '', data.modelo || '', data.serie || '', typeof data.fechaCompra === 'number' ? new Date(data.fechaCompra).toISOString().slice(0, 10) : '', euros(data.precio), euros(worth(item)), data.foto ? labels.yes : labels.no, data.factura ? labels.yes : labels.no]);
    }
  }
  return rows;
}
