function md(text) {
  return String(text ?? '').replace(/[\\|*_`#[\]<>~]/g, '\\$&').replace(/\s+/g, ' ').trim();
}

function plainName(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function entryDescription(persona, entry, info) {
  const lines = [V.tipo[info.kind] ?? ''];
  if (info.kind === 'permiso' && info.permit) lines.push(V.permiso[info.permit]);
  if (info.half !== 'completo') lines.push(V.medio[info.half]);
  if (info.planned) lines.push(V.estado.prevista);
  if (entry.data.notas) lines.push(String(entry.data.notas));
  lines.push(fill(T.icsFrom, { app: ctx.app.name, name: persona.data.nombre }));
  return lines.filter(Boolean).join('\n');
}

function icsEvents(data, personas, team) {
  const events = [];
  const ids = new Set(personas.map((persona) => persona.id));
  for (const entry of data.ausencias) {
    if (!ids.has(entry.data.persona)) continue;
    const info = entryInfo(entry);
    if (info.start === null) continue;
    const persona = data.byId.get(info.person);
    const title = entryTitle(entry, info);
    events.push({ id: `vacaciones-${entry.id}`, title: team ? `${persona.data.nombre}: ${title}` : title, start: info.start, end: info.end + DAY, allDay: true, description: entryDescription(persona, entry, info) });
  }
  return events.sort((a, b) => a.start - b.start);
}

async function exportIcs(data, personas, team, name) {
  const events = icsEvents(data, personas, team);
  if (!events.length) {
    trebello.ui.toast(T.exportNothing, 'info');
    return;
  }
  const text = trebello.files.ics(events, { name });
  const file = `${plainName(name) || 'vacaciones'}.ics`;
  const saved = await trebello.ui.download(file, text);
  if (saved) trebello.ui.toast(fill(T.exportDone, { n: events.length }), 'success');
}

function personSummary(data, persona, year) {
  const bal = balance(data, persona, year);
  const unit = bal.unit;
  const rows = [
    [T.sumBase, amount(bal.base, unit)],
    bal.carry > 0 ? [fill(T.carryFromYear, { year: year - 1 }), bal.carryUntil ? `${amount(bal.carry, unit)} (${fill(T.sumUntil, { date: fmtDayYear.format(bal.carryUntil) })})` : amount(bal.carry, unit)] : null,
    bal.carryLost > 0 ? [T.sumLost, amount(bal.carryLost, unit)] : null,
    bal.adjust ? [T.sumAdjust, amount(bal.adjust, unit)] : null,
    [T.sumTotal, amount(bal.total, unit)],
    [T.sumTaken, amount(bal.taken, unit)],
    [T.sumBooked, amount(Math.max(0, bal.used - bal.taken), unit)],
    bal.closed > 0 ? [V.dia.cierre, amount(bal.closed, unit)] : null,
    bal.sickReturned > 0 ? [T.sumReturned, amount(bal.sickReturned, unit)] : null,
    [T.left, amount(bal.remaining, unit)],
  ].filter(Boolean);
  const other = [
    bal.personal.total || bal.personal.used ? [V.tipo.asuntos, fill(T.usedOf, { used: num(bal.personal.used), total: num(bal.personal.total) })] : null,
    bal.company.total || bal.company.used ? [V.tipo.empresa, fill(T.usedOf, { used: num(bal.company.used), total: num(bal.company.total) })] : null,
    ...Object.entries(bal.permits).map(([key, value]) => [`${V.tipo.permiso}: ${V.permiso[key] ?? key}`, plural(value, T.dayOne, T.dayMany)]),
    ...['baja', 'festivo', 'ausencia', 'otro'].filter((kind) => bal.byKind[kind] > 0).map((kind) => [V.tipo[kind], plural(bal.byKind[kind], T.dayOne, T.dayMany)]),
  ].filter(Boolean);
  const detail = bal.entries
    .slice()
    .sort((a, b) => a.info.start - b.info.start)
    .map(({ entry, info, total }) => [rangeText(info.start, info.end), V.tipo[info.kind], entryTitle(entry, info), amount(total, unitOf(bal.settings, info.kind)), info.planned ? V.estado.prevista : V.estado.confirmada]);
  return { bal, rows, other, detail };
}

function table(head, rows) {
  if (!rows.length) return '';
  return [`| ${head.map(md).join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((row) => `| ${row.map(md).join(' | ')} |`)].join('\n');
}

function summaryMarkdown(data, personas, year, team) {
  const out = [`# ${md(fill(team ? T.sumTeamTitle : T.sumTitle, { year, name: personas[0] ? personas[0].data.nombre : '' }))}`, md(fill(T.sumMade, { date: fmtDayYear.format(todayUtc()), app: ctx.app.name }))];
  if (team) {
    out.push(
      `## ${md(T.sumTeam)}`,
      table(
        [T.person, T.sumTotal, T.sumUsed, T.left, V.tipo.asuntos, V.tipo.permiso, V.tipo.baja],
        personas.map((persona) => {
          const bal = balance(data, persona, year);
          return [persona.data.nombre, amount(bal.total, bal.unit), amount(bal.used, bal.unit), amount(bal.remaining, bal.unit), num(bal.byKind.asuntos), num(bal.byKind.permiso), num(bal.byKind.baja)];
        }),
      ),
    );
  }
  for (const persona of personas) {
    const { bal, rows, other, detail } = personSummary(data, persona, year);
    out.push(`## ${md(team ? persona.data.nombre : T.balance)}`, md(`${V.computo[bal.settings.mode]} · ${V.semana[bal.settings.week]}`), table([T.sumConcept, T.sumAmount], rows));
    if (other.length) out.push(`### ${md(T.sumOther)}`, table([T.kind, T.sumAmount], other));
    out.push(`### ${md(T.sumDetail)}`, detail.length ? table([T.date, T.kind, T.name, T.sumAmount, T.status], detail) : md(T.sumNothing));
  }
  return out.filter(Boolean).join('\n\n');
}

async function printSummary(data, personas, year, team) {
  if (!personas.length) return;
  const title = fill(team ? T.sumTeamTitle : T.sumTitle, { year, name: personas[0].data.nombre });
  await trebello.ui.print({ title, markdown: summaryMarkdown(data, personas, year, team) });
}

function toolButton(iconName, label, onClick) {
  return el('button', { type: 'button', class: 'vc-btn', style: 'min-height:2.75rem;padding:0 .9rem;font-size:.9rem', onclick: (event) => void Promise.resolve().then(() => onClick(event)).catch((error) => trebello.ui.toast(error && error.code === 'busy' ? T.busyTryAgain : failMessage(error), 'danger')) }, icon(iconName, 17), label);
}

function toolsRow(...buttons) {
  return el('div', { class: 'vc-row', style: 'flex-wrap:wrap;gap:.5rem' }, buttons);
}
