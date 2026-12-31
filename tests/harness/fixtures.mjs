import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test as base, expect, request as playwrightRequest } from '@playwright/test';
import { loadApp, readJson } from '../../tools/source.mjs';
import { importReviewed, installFromCatalog, resolveSample, sampleOf, seedSample, setupOwner, todayUtc, totp, totpCounter } from '../../tools/trebello.mjs';
import { startTrebello } from './processes.mjs';

const PASSWORD = 'catalogue app tests on a throwaway server';
const STEP_UP_MARGIN = 7 * 60000;
const RAW_KEY = /%\{[a-zA-Z0-9_.-]+\}/;
export { expect };

const JUNK_TEXT = /(?:^|[^\p{L}\p{N}_])((?:null|undefined|NaN)+)(?=$|[^\p{L}\p{N}_])|(\[object Object\])/mu;
const JUNK_NODE = /^(?:null|undefined|NaN|\[object Object\])+$/;

export function junkText(text) {
  const match = JUNK_TEXT.exec(text);
  return match ? match[1] ?? match[2] : null;
}

async function junkNodes(root) {
  return root.evaluate((body, source) => {
    const pattern = new RegExp(source);
    const walker = body.ownerDocument.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    const found = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (!parent || ['SCRIPT', 'STYLE', 'TEMPLATE'].includes(parent.tagName) || !parent.checkVisibility()) continue;
      if (pattern.test(node.data.trim())) found.push(node.data.trim());
    }
    return found;
  }, JUNK_NODE.source);
}

function failure(method, path, status, body) {
  const error = new Error(`${method} ${path} answered ${status}: ${body}`);
  error.status = status;
  try {
    error.body = JSON.parse(body);
  } catch {
    error.body = body;
  }
  return error;
}

export function caller(requestContext, origin) {
  return async (method, path, data) => {
    const response = await requestContext.fetch(origin + path, { method, headers: { Origin: origin, 'Content-Type': 'application/json' }, ...(data !== undefined ? { data } : {}) });
    const text = await response.text();
    if (!response.ok()) throw failure(method, path, response.status(), text);
    return text ? JSON.parse(text) : null;
  };
}

class Owner {
  constructor(server, api, locale) {
    this.server = server;
    this.api = api;
    this.locale = locale;
    this.call = caller(api, server.base);
    this.catalogDir = process.env.TREBELLO_TEST_CATALOG_DIR;
    this.catalogIndex = readJson(join(this.catalogDir, 'catalog.json'));
  }

  async setup() {
    const { secret, counter } = await setupOwner(this.call, { code: this.server.code, locale: this.locale, password: PASSWORD });
    this.secret = secret;
    this.counter = counter;
    this.verifiedAt = Date.now();
  }

  async stepUp() {
    while (totpCounter() <= this.counter) await new Promise((done) => setTimeout(done, 500));
    this.counter = totpCounter();
    await this.call('POST', '/api/auth/step-up/password', { password: PASSWORD, method: 'totp', code: totp(this.secret, this.counter) });
    this.verifiedAt = Date.now();
    await this.onSessionChange?.();
  }

  async fresh() {
    if (Date.now() - this.verifiedAt > STEP_UP_MARGIN) await this.stepUp();
  }

  packageOf(id) {
    const entry = this.catalogIndex.apps.find((item) => item.id === id);
    if (!entry) throw new Error(`${id} is not in the test catalogue`);
    const listed = entry.packages[this.locale];
    if (!listed) throw new Error(`${id} has no package in ${this.locale}`);
    return readFileSync(join(this.catalogDir, listed.path), 'utf8');
  }

  async install(id, { fromCatalog = false } = {}) {
    await this.fresh();
    if (fromCatalog) return installFromCatalog(this.call, id, this.locale);
    const review = await this.call('POST', '/api/packages/review', JSON.parse(this.packageOf(id)));
    return importReviewed(this.call, review);
  }

  async cookies() {
    return (await this.api.storageState()).cookies;
  }
}

function textsOf(id, locale) {
  const entry = loadApp(id);
  const texts = entry.i18n[locale] ?? entry.i18n[entry.locales[0]];
  const pick = (table, key) => {
    if (!Object.prototype.hasOwnProperty.call(table ?? {}, key)) throw new Error(`${id}/${locale}: no text "${key}"`);
    return table[key];
  };
  return { entry, texts, t: (key) => pick(texts.t, key), ui: (key) => pick(texts.ui, key) };
}

export const test = base.extend({
  appLocale: ['es', { option: true, scope: 'worker' }],

  owner: [
    async ({ appLocale }, use, workerInfo) => {
      const server = await startTrebello({
        catalogUrl: process.env.TREBELLO_TEST_CATALOG_URL,
        catalogKey: process.env.TREBELLO_TEST_CATALOG_KEY,
        breachUrl: process.env.TREBELLO_TEST_CATALOG_URL,
        label: `${appLocale}-${workerInfo.workerIndex}`,
      });
      const api = await playwrightRequest.newContext({ baseURL: server.base });
      try {
        const owner = new Owner(server, api, appLocale);
        await owner.setup();
        await use(owner);
      } finally {
        await api.dispose();
        await server.stop();
      }
    },
    { scope: 'worker', timeout: 90000 },
  ],

  baseURL: async ({ owner }, use) => use(owner.server.base),
  locale: async ({ appLocale }, use) => use(appLocale),
  storageState: async ({ owner }, use) => use(await owner.api.storageState()),

  trebello: async ({ owner, page, context, appLocale }, use, testInfo) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(`console: ${message.text()}`);
    });
    const base = owner.server.base;
    const api = caller(context.request, base);
    const syncCookies = async () => context.addCookies(await owner.cookies());
    owner.onSessionChange = syncCookies;
    const helpers = {
      locale: appLocale,
      base,
      errors,
      api,
      today: todayUtc(),
      texts: (id) => textsOf(id, appLocale),
      sample: (id) => sampleOf(id),
      resolve: (id, value, refs = new Map()) => resolveSample(value, { texts: textsOf(id, appLocale).texts.t ?? {}, refs, locale: appLocale }),
      async installApp(id, options) {
        const result = await owner.install(id, options);
        await syncCookies();
        return result;
      },
      async install(id, options) {
        return (await helpers.installApp(id, options)).slug;
      },
      async seed(id, slug) {
        return seedSample(api, slug, id, appLocale);
      },
      async create(slug, collection, data) {
        return api('POST', `/api/a/${slug}/c/${collection}`, { data });
      },
      async update(slug, collection, record, data) {
        return api('PATCH', `/api/a/${slug}/c/${collection}/${record.id}`, { data, expectedVersion: record.version });
      },
      async get(slug, collection, id) {
        return api('GET', `/api/a/${slug}/c/${collection}/${id}`);
      },
      async records(slug, collection, query = {}) {
        const items = [];
        let cursor = null;
        do {
          const page = await api('POST', `/api/a/${slug}/c/${collection}/query`, { limit: 500, ...query, ...(cursor ? { cursor } : {}) });
          items.push(...page.items);
          cursor = page.cursor ?? null;
        } while (cursor);
        return items;
      },
      async action(slug, actionId, recordId, data) {
        return api('POST', `/api/a/${slug}/actions/${actionId}`, { ...(recordId ? { recordId } : {}), ...(data ? { data } : {}) });
      },
      async open(slug, view, { custom } = {}) {
        await page.goto(`/panel/a/${slug}/${view}`);
        await page.waitForLoadState('networkidle');
        const frame = page.frameLocator('iframe[title]').first();
        const isCustom = custom ?? (await page.locator('iframe[title]').count()) > 0;
        if (isCustom) {
          await expect(frame.locator('body')).not.toBeEmpty({ timeout: 15000 });
          await page.waitForTimeout(400);
        }
        return { page, frame };
      },
      async tap(locator) {
        let last = null;
        let still = 0;
        for (let turn = 0; turn < 50 && still < 3; turn++) {
          await locator.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }), undefined, { timeout: 10000 });
          await page.waitForTimeout(100);
          const box = JSON.stringify(await locator.boundingBox());
          still = box === last ? still + 1 : 0;
          last = box;
        }
        await locator.click({ timeout: 10000 });
      },
      async visibleText({ frame } = {}) {
        const outer = await page.locator('body').innerText();
        const inner = frame ? await frame.locator('body').innerText().catch(() => '') : '';
        const nodes = [...(await junkNodes(page.locator('body'))), ...(frame ? await junkNodes(frame.locator('body')).catch(() => []) : [])];
        return `${outer}\n${inner}${nodes.length ? `\n${nodes.join('\n')}` : ''}`;
      },
      expectNoErrors() {
        expect(errors, 'page and console errors').toEqual([]);
      },
      junkText,
      async expectNoJunkText({ frame } = {}) {
        expect(junkText(await helpers.visibleText({ frame })), 'null, undefined, NaN or [object Object] on screen').toBeNull();
      },
      expectNoRawKeys(text) {
        expect(text.match(RAW_KEY)?.[0] ?? null, 'raw %{...} text keys on screen').toBeNull();
      },
    };
    await use(helpers);
    owner.onSessionChange = null;
    if (testInfo.status !== testInfo.expectedStatus) {
      await testInfo.attach('trebello.log', { body: owner.server.output().split('\n').slice(-300).join('\n'), contentType: 'text/plain' });
      if (errors.length) await testInfo.attach('page-errors.txt', { body: errors.join('\n'), contentType: 'text/plain' });
    }
  },
});
