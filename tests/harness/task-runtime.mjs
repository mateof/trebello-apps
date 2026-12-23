import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadApp, translate } from '../../tools/source.mjs';

const AsyncFunction = (async () => {}).constructor;

function matches(where, data) {
  return Object.entries(where ?? {}).every(([field, condition]) => {
    const value = data[field];
    if (condition && typeof condition === 'object' && !Array.isArray(condition)) {
      return Object.entries(condition).every(([op, expected]) => {
        if (op === '$ne') return value !== expected;
        if (op === '$gt') return value > expected;
        if (op === '$gte') return value >= expected;
        if (op === '$lt') return value < expected;
        if (op === '$lte') return value <= expected;
        if (op === '$startsWith') return typeof value === 'string' && value.startsWith(expected);
        throw new Error(`the fake runtime does not know ${op}`);
      });
    }
    return value === condition;
  });
}

class FakeRecords {
  constructor(definition) {
    this.definition = definition;
    this.store = new Map(Object.keys(definition.collections).map((name) => [name, []]));
    this.next = 1;
  }

  check(collection, data) {
    const fields = this.definition.collections[collection]?.fields;
    if (!fields) throw new Error(`unknown collection ${collection}`);
    for (const [field, value] of Object.entries(data)) {
      if (!fields[field]) throw new Error(`${collection}.${field} is not a field`);
      if (fields[field].type === 'enum' && value !== null && value !== undefined && !fields[field].values.includes(value)) throw new Error(`${collection}.${field} has no value "${value}"`);
    }
  }

  items(collection) {
    return this.store.get(collection);
  }

  data(collection) {
    return this.items(collection).map((item) => item.data);
  }

  seed(collection, data) {
    this.check(collection, data);
    const record = { id: `r${this.next++}`, data: { ...data } };
    this.items(collection).push(record);
    return record;
  }

  async list(collection, { where, limit = 200 } = {}) {
    return { items: this.items(collection).filter((item) => matches(where, item.data)).slice(0, limit).map((item) => structuredClone(item)), cursor: null };
  }

  async get(collection, id) {
    return structuredClone(this.items(collection).find((item) => item.id === id) ?? null);
  }

  async create(collection, data) {
    return structuredClone(this.seed(collection, data));
  }

  async update(collection, id, data) {
    this.check(collection, data);
    const record = this.items(collection).find((item) => item.id === id);
    if (!record) throw new Error(`no ${collection} ${id}`);
    Object.assign(record.data, data);
    return structuredClone(record);
  }

  async upsert(collection, key, data) {
    const record = this.items(collection).find((item) => item.data[key] === data[key]);
    return record ? this.update(collection, record.id, data) : this.create(collection, data);
  }

  async delete(collection, id) {
    this.store.set(collection, this.items(collection).filter((item) => item.id !== id));
  }
}

export function fakeTask(id, moduleId, { locale = 'es', connections = {}, now, input, web = {} } = {}) {
  const entry = loadApp(id);
  const texts = entry.i18n[locale];
  const definition = translate(entry.definition, texts.t ?? {}, `${id}/${locale}`);
  const module = definition.code.find((item) => item.id === moduleId);
  const source = readFileSync(join(entry.dir, module.file), 'utf8');
  const records = new FakeRecords(definition);
  const state = new Map();
  const notices = [];
  const logs = [];
  const calls = [];
  const connection = (name) => {
    const handlers = connections[name];
    if (!handlers) {
      const error = new Error(`connection ${name} is missing`);
      error.name = 'connection_missing';
      throw error;
    }
    return {
      async call(operation, payload) {
        calls.push({ connection: name, operation, input: payload });
        const handler = handlers[operation];
        if (!handler) throw new Error(`${name}.${operation} is not faked`);
        return handler(payload);
      },
    };
  };
  const clock = now ?? Date.now();
  const FixedDate = class extends Date {
    constructor(...args) {
      super(...(args.length ? args : [clock]));
    }

    static now() {
      return clock;
    }
  };
  const http = {
    async get(url) {
      calls.push({ http: 'GET', url });
      const handler = Object.entries(web).find(([prefix]) => url.startsWith(prefix));
      if (!handler) {
        const error = new Error(`no fake answer for ${url}`);
        error.name = 'host_not_allowed';
        throw error;
      }
      const body = await handler[1](url);
      const status = body === null ? 404 : 200;
      return { status, ok: status === 200, json: async () => body, text: async () => JSON.stringify(body) };
    },
  };
  const runtime = {
    T: texts.ui ?? {},
    http,
    connection,
    records,
    state: { get: async (key) => state.get(key) ?? null, set: async (key, value) => void state.set(key, value), delete: async (key) => void state.delete(key) },
    notify: async (message) => void notices.push(message),
    log: (...args) => void logs.push(args),
    crypto: { hash: async (text, { algorithm = 'sha256', encoding = 'hex' } = {}) => createHash(algorithm).update(text).digest(encoding) },
    params: { input: input ?? {} },
    Date: FixedDate,
  };
  const run = new AsyncFunction(...Object.keys(runtime), source);
  return {
    definition,
    records,
    state,
    notices,
    logs,
    calls,
    T: runtime.T,
    run: () => run(...Object.values(runtime)),
  };
}

export function ok(data) {
  return { ok: true, status: 200, data };
}

export function failed(status) {
  return { ok: false, status, data: null };
}
