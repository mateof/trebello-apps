import { expect, test } from '../../../tests/harness/fixtures.mjs';
import { failed, fakeTask, ok } from '../../../tests/harness/task-runtime.mjs';

const ID = 'servidor';

function kuma(beats) {
  return {
    status: async () => ok({ publicGroupList: [{ name: 'Casa', monitorList: [{ id: 1, name: 'Nextcloud' }, { id: 2, name: 'Jellyfin' }] }] }),
    heartbeats: async () => ok({ heartbeatList: beats }),
  };
}

test.describe(ID, () => {
  test('a monitor that goes down writes one event and its new state, and coming back writes another', async () => {
    let beats = { 1: [{ status: 1, ping: 80, msg: '200 - OK' }], 2: [{ status: 1, ping: 40, msg: '200 - OK' }] };
    const connections = { kuma: { status: async () => kuma(beats).status(), heartbeats: async () => ok({ heartbeatList: beats }) } };
    const task = fakeTask(ID, 'revisar', { connections });
    task.records.seed('ajustes', { paginaKuma: 'casa' });
    expect(await task.run()).toEqual({ checked: 2, changed: 0, detections: 0, skipped: ['frigate', 'immich', 'paperless'] });
    expect(task.records.data('eventos')).toEqual([]);
    beats = { ...beats, 2: [{ status: 1, ping: 40 }, { status: 0, msg: 'timeout' }] };
    await task.run();
    const jellyfin = task.records.data('servicios').find((item) => item.nombre === 'Jellyfin');
    expect(jellyfin).toEqual(expect.objectContaining({ estado: task.T.down, detalle: 'timeout', clave: 'kuma:2', latencia: null }));
    beats = { ...beats, 2: [{ status: 1, ping: 35, msg: '200 - OK' }] };
    await task.run();
    expect(task.records.data('eventos').map((item) => [item.servicio, item.tipo])).toEqual([
      ['Jellyfin', task.T.wentDown],
      ['Jellyfin', task.T.cameBack],
    ]);
  });

  test('Frigate counts its cameras and records each new detection, Immich and Paperless report version and documents, and an unreachable one is down', async () => {
    const task = fakeTask(ID, 'revisar', {
      connections: {
        frigate: { stats: async () => ok({ cameras: { entrada: {}, garaje: {} } }), events: async (input) => ok(input.labels === 'person' ? [{ label: 'person', camera: 'entrada', start_time: 1766570000 }] : []) },
        immich: { about: async () => ok({ version: 'v2.4.1' }) },
        paperless: { documents: async () => failed(502) },
      },
    });
    const result = await task.run();
    expect(result).toEqual({ checked: 3, changed: 0, detections: 1, skipped: ['kuma'] });
    const byKey = new Map(task.records.data('servicios').map((item) => [item.clave, item]));
    expect(byKey.get('frigate').detalle).toBe(task.T.cameras.replace('{n}', '2'));
    expect(byKey.get('immich')).toEqual(expect.objectContaining({ estado: task.T.up, detalle: task.T.version.replace('{version}', 'v2.4.1') }));
    expect(byKey.get('paperless')).toEqual(expect.objectContaining({ estado: task.T.down, detalle: task.T.httpError.replace('{status}', '502') }));
    expect(task.records.data('eventos')).toEqual([expect.objectContaining({ servicio: 'Frigate', tipo: task.T.detection, fecha: 1766570000000 })]);
  });

  test('the Down view lists only the services that do not answer', async ({ trebello }) => {
    const slug = await trebello.install(ID);
    await trebello.seed(ID, slug);
    const { page } = await trebello.open(slug, 'caidos');
    await expect(page.getByText('Jellyfin').first()).toBeVisible();
    await expect(page.getByText('Nextcloud')).toHaveCount(0);
    trebello.expectNoErrors();
  });
});
