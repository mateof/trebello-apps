const say = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => (values[key] ?? ''));
const settings = (await records.list('ajustes', { limit: 1 })).items[0];
if (!settings) throw new Error('no_settings');
const minutes = Number((params.input && params.input.minutos) || settings.data.minutos || 15);
const answer = await connection('valvula').call('switch.set', { id: Number(settings.data.salida ?? 0), on: true, toggle_after: minutes * 60 });
const result = answer.ok ? say(T.opened, { minutes }) : say(T.failed, { code: answer.status });
await records.create('riegos', { fecha: Date.now(), minutos: answer.ok ? minutes : 0, modo: T.manual, resultado: result.slice(0, 300) });
return { ok: answer.ok, minutes };
