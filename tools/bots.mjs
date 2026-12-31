import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ENGINE = 1;
const COPY = fileURLToPath(new URL(`bots/v${ENGINE}.js`, import.meta.url));
const ORIGIN = fileURLToPath(new URL(`bots/v${ENGINE}.json`, import.meta.url));
const SOURCE = `server/src/rooms/bots/v${ENGINE}.ts`;

const digest = (text) => createHash('sha256').update(text).digest('hex');

export const botsLibrary = () => readFileSync(COPY, 'utf8');

async function published(folder) {
  const source = join(folder, SOURCE);
  const compat = join(folder, 'shared', 'dist', 'index.js');
  for (const path of [source, compat]) if (!existsSync(path)) throw new Error(`${path} is missing`);
  const { [`BOTS_V${ENGINE}`]: text } = await import(pathToFileURL(source).href);
  const { SDK_TREBELLO, SDK_FEATURES } = await import(pathToFileURL(compat).href);
  return { text, trebello: SDK_TREBELLO[SDK_FEATURES['rooms.bots']] };
}

export async function botsProblems(folder = process.env.TREBELLO_DIR) {
  const text = botsLibrary();
  const origin = JSON.parse(readFileSync(ORIGIN, 'utf8'));
  const problems = [];
  if (digest(text) !== origin.sha256) problems.push('the copy does not match its SHA-256: run npm run bots:sync');
  if (folder && (await published(folder)).text !== text) problems.push('the copy differs from the library in TREBELLO_DIR: run npm run bots:sync');
  return problems;
}

async function sync(folder) {
  if (!folder) throw new Error('Set TREBELLO_DIR to the folder with the Trebello code');
  const { text, trebello } = await published(folder);
  const origin = { engine: ENGINE, trebello, source: SOURCE, sha256: digest(text), license: 'MIT' };
  writeFileSync(COPY, text);
  writeFileSync(ORIGIN, `${JSON.stringify(origin, null, 2)}\n`);
  console.log(`tools/bots/v${ENGINE}.js comes from Trebello ${trebello} (${origin.sha256})`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await sync(process.env.TREBELLO_DIR);
