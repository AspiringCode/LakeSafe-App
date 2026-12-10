import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { handleRequest } from '../server/feedback/src/handler.js';

const schema = readFileSync(new URL('../server/feedback/schema.sql', import.meta.url), 'utf8');

function d1(db) {
  return {
    prepare(sql) {
      const stmt = db.prepare(sql);
      const make = (args) => ({
        bind: (...a) => make(a),
        first: async () => stmt.get(...args) ?? null,
        run: async () => ({ success: true, meta: { changes: Number(stmt.run(...args).changes) } }),
        all: async () => ({ results: stmt.all(...args) }),
      });
      return make([]);
    },
  };
}

function setup(overrides = {}) {
  const db = new DatabaseSync(':memory:');
  db.exec(schema);
  const env = { DB: d1(db), IP_HASH_SALT: 'test-salt-value-1234567890', RATE_LIMIT_PER_HOUR: '3', DAILY_LIMIT: '100', ...overrides };
  return { db, env };
}

let n = 0;
const body = (extra = {}) => ({ id: `0000000000000000-test-${String(++n).padStart(4, '0')}`, message: 'Please add more lessons for teens.', topic: 'App idea', audience: 'Educators', platform: 'android', appVersion: '1.0.0', ...extra });
const post = (data, { ip = '203.0.113.5', headers = {}, raw } = {}) =>
  new Request('https://feedback.example.org/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip, ...headers },
    body: raw ?? JSON.stringify(data),
  });
const call = async (env, req, now = new Date('2026-10-17T12:00:00Z')) => {
  const res = await handleRequest(req, env, { now: () => now });
  return { status: res.status, json: await res.json().catch(() => null), headers: res.headers };
};

test('stores valid feedback and confirms with 201', async () => {
  const { db, env } = setup();
  const data = body();
  const r = await call(env, post(data));
  assert.equal(r.status, 201);
  assert.deepEqual(r.json, { ok: true, id: data.id });
  const row = db.prepare('SELECT * FROM feedback WHERE id = ?').get(data.id);
  assert.equal(row.message, data.message);
  assert.equal(row.status, 'new');
  assert.notEqual(row.ip_hash, '203.0.113.5', 'raw IP is never stored');
  assert.match(row.ip_hash, /^[0-9a-f]{64}$/);
});

test('retrying the same submission id stores it once and still succeeds', async () => {
  const { db, env } = setup();
  const data = body();
  assert.equal((await call(env, post(data))).status, 201);
  const again = await call(env, post(data));
  assert.equal(again.status, 200);
  assert.equal(again.json.ok, true);
  assert.equal(db.prepare('SELECT COUNT(*) AS c FROM feedback').get().c, 1);
});

test('rejects invalid input with field errors and stores nothing', async () => {
  const { db, env } = setup();
  for (const bad of [body({ message: 'short' }), body({ topic: 'Spam' }), body({ id: 'x' }), body({ platform: 'toaster' }), body({ audience: 'Admins' })]) {
    const r = await call(env, post(bad));
    assert.equal(r.status, 400, JSON.stringify(bad));
    assert.equal(r.json.ok, false);
  }
  assert.equal(db.prepare('SELECT COUNT(*) AS c FROM feedback').get().c, 0);
});

test('rejects malformed JSON, wrong content type, oversized bodies and other methods', async () => {
  const { env } = setup();
  assert.equal((await call(env, post(null, { raw: '{not json' }))).status, 400);
  assert.equal((await call(env, post(body(), { headers: { 'Content-Type': 'text/plain' } }))).status, 415);
  assert.equal((await call(env, post(null, { raw: JSON.stringify(body({ message: 'a'.repeat(20000) })) }))).status, 413);
  const get = await call(env, new Request('https://feedback.example.org/feedback'));
  assert.equal(get.status, 405);
  const other = await call(env, new Request('https://feedback.example.org/admin', { method: 'POST' }));
  assert.equal(other.status, 404);
});

test('rate limits per client IP within an hour', async () => {
  const { env } = setup();
  for (let i = 0; i < 3; i++) assert.equal((await call(env, post(body()))).status, 201);
  const limited = await call(env, post(body()));
  assert.equal(limited.status, 429);
  assert.ok(limited.headers.get('Retry-After'));
  assert.equal((await call(env, post(body(), { ip: '198.51.100.9' }))).status, 201, 'other clients unaffected');
  assert.equal((await call(env, post(body()), new Date('2026-10-17T13:30:00Z'))).status, 201, 'window expires');
});

test('enforces a global daily cap', async () => {
  const { env } = setup({ DAILY_LIMIT: '2', RATE_LIMIT_PER_HOUR: '10' });
  assert.equal((await call(env, post(body(), { ip: '192.0.2.1' }))).status, 201);
  assert.equal((await call(env, post(body(), { ip: '192.0.2.2' }))).status, 201);
  assert.equal((await call(env, post(body(), { ip: '192.0.2.3' }))).status, 429);
});

test('honeypot submissions are accepted silently but not stored', async () => {
  const { db, env } = setup();
  const r = await call(env, post(body({ website: 'http://spam.example' })));
  assert.equal(r.status, 200);
  assert.equal(db.prepare('SELECT COUNT(*) AS c FROM feedback').get().c, 0);
});

test('fails closed when the salt secret is missing and hides internals on storage errors', async () => {
  const { env } = setup({ IP_HASH_SALT: '' });
  const r = await call(env, post(body()));
  assert.equal(r.status, 500);
  const broken = { ...setup().env, DB: { prepare: () => { throw new Error('D1 exploded: secret table info'); } } };
  const r2 = await call(broken, post(body()));
  assert.equal(r2.status, 500);
  assert.doesNotMatch(JSON.stringify(r2.json), /exploded|secret/);
});

test('responses never grant cross-origin browser access', async () => {
  const { env } = setup();
  const r = await call(env, post(body()));
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), null);
  const pre = await call(env, new Request('https://feedback.example.org/feedback', { method: 'OPTIONS' }));
  assert.equal(pre.status, 405);
});

test('health check', async () => {
  const { env } = setup();
  const r = await call(env, new Request('https://feedback.example.org/health'));
  assert.equal(r.status, 200);
  assert.equal(r.json.ok, true);
});

test('IPv6 addresses in the same /64 share one rate limit', async () => {
  const { env } = setup();
  for (let i = 1; i <= 3; i++) assert.equal((await call(env, post(body(), { ip: `2001:db8:1:2::${i}` }))).status, 201);
  assert.equal((await call(env, post(body(), { ip: '2001:db8:1:2::99' }))).status, 429);
  assert.equal((await call(env, post(body(), { ip: '2001:db8:1:3::1' }))).status, 201);
});

test('rejects oversized bodies even without a Content-Length header', async () => {
  const { env } = setup();
  const big = JSON.stringify(body({ message: 'a'.repeat(20000) }));
  const stream = new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode(big)); c.close(); } });
  const req = new Request('https://feedback.example.org/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: stream, duplex: 'half' });
  assert.equal((await call(env, req)).status, 413);
});

test('a reused id with different text is not silently dropped', async () => {
  const { db, env } = setup();
  const data = body();
  assert.equal((await call(env, post(data))).status, 201);
  const r = await call(env, post({ ...data, message: 'A completely different message.' }));
  assert.equal(r.status, 409);
  assert.equal(db.prepare('SELECT message FROM feedback WHERE id = ?').get(data.id).message, data.message);
});
