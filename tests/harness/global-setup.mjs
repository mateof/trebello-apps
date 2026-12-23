import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { readJson } from '../../tools/source.mjs';
import { scratchDir, serveFolder } from './processes.mjs';

export default async function globalSetup() {
  const out = scratchDir('catalog');
  execFileSync(process.execPath, ['tools/build.mjs', '--ephemeral', '--out', out], { stdio: ['ignore', 'ignore', 'inherit'] });
  const server = await serveFolder(out);
  process.env.TREBELLO_TEST_CATALOG_DIR = out;
  process.env.TREBELLO_TEST_CATALOG_URL = server.url;
  process.env.TREBELLO_TEST_CATALOG_KEY = readJson(join(out, 'catalog.pub.json')).publicKey;
  return async () => {
    await server.close();
    rmSync(out, { recursive: true, force: true });
  };
}
