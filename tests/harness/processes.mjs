import { spawn } from 'node:child_process';
import { createWriteStream, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { createServer as createNetServer } from 'node:net';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';

const RESERVED_PORTS = new Set([3320, 3321, 8765]);
const TYPES = { '.json': 'application/json', '.html': 'text/html', '.trebello': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

export function trebelloDir() {
  return resolve(process.env.TREBELLO_DIR || '../Trebello');
}

export function scratchDir(prefix) {
  return mkdtempSync(join(tmpdir(), `trebello-apps-${prefix}-`));
}

export async function freePort() {
  for (;;) {
    const port = await new Promise((done, fail) => {
      const server = createNetServer();
      server.unref();
      server.on('error', fail);
      server.listen(0, '127.0.0.1', () => {
        const { port: chosen } = server.address();
        server.close(() => done(chosen));
      });
    });
    if (!RESERVED_PORTS.has(port)) return port;
  }
}

export async function serveFolder(folder) {
  const root = resolve(folder);
  const server = createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const file = normalize(join(root, path));
    if (!file.startsWith(root) || !existsSync(file) || path.endsWith('/')) {
      response.writeHead(404, { 'Content-Type': 'text/plain' }).end('not found');
      return;
    }
    response.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
  });
  const port = await freePort();
  await new Promise((done) => server.listen(port, '127.0.0.1', done));
  return { url: `http://127.0.0.1:${port}`, close: () => new Promise((done) => server.close(() => done())) };
}

async function waitFor(check, { timeout, what }) {
  const until = Date.now() + timeout;
  for (;;) {
    const value = await check();
    if (value) return value;
    if (Date.now() > until) throw new Error(`Timed out waiting for ${what}`);
    await new Promise((done) => setTimeout(done, 100));
  }
}

export async function startTrebello({ catalogUrl, catalogKey, breachUrl, label }) {
  const dir = trebelloDir();
  const entry = join(dir, 'server', 'dist', 'index.js');
  if (!existsSync(entry)) throw new Error(`Trebello is not built: ${entry} is missing. Set TREBELLO_DIR and run npm ci && npm run build there.`);
  const port = await freePort();
  const base = `http://localhost:${port}`;
  const home = scratchDir(`server-${label}`);
  const logPath = join(home, 'trebello.log');
  const log = createWriteStream(logPath);
  let output = '';
  const child = spawn(process.execPath, [entry], {
    cwd: home,
    env: {
      PATH: process.env.PATH,
      HOME: home,
      TMPDIR: home,
      NODE_ENV: 'development',
      HOST: '127.0.0.1',
      PORT: String(port),
      LAN_PORT: '0',
      PUBLIC_URL: base,
      SHARE_URL: `http://127.0.0.1:${port}`,
      TZ: process.env.TZ || 'Europe/Madrid',
      LOG_LEVEL: 'warn',
      OTEL_SDK_DISABLED: 'true',
      TREBELLO_CATALOG_URL: `${catalogUrl}/catalog.json`,
      TREBELLO_CATALOG_KEY: catalogKey,
      PASSWORD_BREACH_API_URL: breachUrl,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const collect = (chunk) => {
    output += chunk;
    log.write(chunk);
  };
  child.stdout.on('data', collect);
  child.stderr.on('data', collect);
  let exited = null;
  child.on('exit', (code, signal) => {
    exited = { code, signal };
  });
  const stop = async () => {
    if (exited === null) {
      process.kill(child.pid, 'SIGTERM');
      await waitFor(() => exited !== null, { timeout: 5000, what: 'Trebello to stop' }).catch(() => {
        if (exited === null) process.kill(child.pid, 'SIGKILL');
      });
    }
    log.end();
    if (!process.env.TREBELLO_KEEP_LOGS) rmSync(home, { recursive: true, force: true });
  };
  try {
    const code = await waitFor(
      () => {
        if (exited !== null) throw new Error(`Trebello exited (${JSON.stringify(exited)}):\n${output.slice(-4000)}`);
        return /\b([A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4})\b/.exec(output)?.[1];
      },
      { timeout: 30000, what: 'the setup code in the Trebello log' },
    );
    await waitFor(
      async () => {
        try {
          return (await fetch(`${base}/api/health`)).ok;
        } catch {
          return false;
        }
      },
      { timeout: 30000, what: 'Trebello to answer /api/health' },
    );
    return { base, code, pid: child.pid, logPath, output: () => output, stop };
  } catch (error) {
    await stop();
    throw error;
  }
}
