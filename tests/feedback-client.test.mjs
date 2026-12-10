import test from 'node:test';
import assert from 'node:assert/strict';
import { validateFeedbackInput, normalizeMessage, FEEDBACK_LIMITS } from '../src/shared/feedbackRules.js';
import { submitFeedback, createSubmissionId, createSubmitGuard, resolveEndpoint } from '../src/logic/feedback.js';

const ENDPOINT = 'https://feedback.example.org/feedback';
const payload = { id: createSubmissionId(), message: 'The quiz was really helpful for my class.', topic: 'App idea', platform: 'ios', appVersion: '1.0.0' };
const jsonResponse = (status, body) => ({ ok: status >= 200 && status < 300, status, headers: { get: () => null }, json: async () => body });

test('validation rejects empty, short and overly long messages', () => {
  assert.equal(validateFeedbackInput({ message: '   ' }).ok, false);
  assert.match(validateFeedbackInput({ message: 'too short' }).errors.message, /at least/);
  const long = 'a'.repeat(FEEDBACK_LIMITS.maxLength + 1);
  assert.match(validateFeedbackInput({ message: long }).errors.message, /2000/);
});

test('validation accepts a normal message and optional topic', () => {
  const r = validateFeedbackInput({ message: '  Please add Spanish signage info.  ', topic: 'Content request' });
  assert.equal(r.ok, true);
  assert.equal(r.value.message, 'Please add Spanish signage info.');
  assert.equal(validateFeedbackInput({ message: 'A useful suggestion here', topic: 'Hacker' }).ok, false);
  assert.equal(validateFeedbackInput({ message: 'A useful suggestion here' }).value.topic, null);
});

test('normalizeMessage strips control characters but keeps line breaks', () => {
  assert.equal(normalizeMessage('hi\u0000 there\n\n\n\n\nbye\u0007'), 'hi there\n\nbye');
});

test('submission ids are unique and well-formed', () => {
  const a = createSubmissionId(), b = createSubmissionId();
  assert.notEqual(a, b);
  assert.match(a, /^[0-9a-f-]{36}$/);
});

test('resolveEndpoint only accepts https (or local dev hosts)', () => {
  assert.equal(resolveEndpoint(undefined), null);
  assert.equal(resolveEndpoint('http://evil.example.com/feedback'), null);
  assert.equal(resolveEndpoint(ENDPOINT), ENDPOINT);
  assert.equal(resolveEndpoint('http://10.0.2.2:8787/feedback'), 'http://10.0.2.2:8787/feedback');
});

test('success only when the server confirms storage', async () => {
  const ok = await submitFeedback({ endpoint: ENDPOINT, payload, fetchImpl: async () => jsonResponse(201, { ok: true, id: payload.id }) });
  assert.deepEqual(ok, { ok: true });
  const unconfirmed = await submitFeedback({ endpoint: ENDPOINT, payload, fetchImpl: async () => jsonResponse(200, { hello: 'world' }) });
  assert.equal(unconfirmed.ok, false);
  assert.equal(unconfirmed.kind, 'server');
});

test('sends JSON with the submission id', async () => {
  let seen;
  await submitFeedback({ endpoint: ENDPOINT, payload, fetchImpl: async (url, init) => { seen = { url, init }; return jsonResponse(201, { ok: true }); } });
  assert.equal(seen.url, ENDPOINT);
  assert.equal(seen.init.method, 'POST');
  assert.equal(seen.init.headers['Content-Type'], 'application/json');
  assert.equal(JSON.parse(seen.init.body).id, payload.id);
});

test('maps failures to actionable kinds', async () => {
  const cases = [
    [async () => { throw new TypeError('Network request failed'); }, 'network'],
    [async () => jsonResponse(429, { ok: false, error: 'rate_limited' }), 'rate_limited'],
    [async () => jsonResponse(400, { ok: false, error: 'invalid', fields: { message: 'Too short' } }), 'rejected'],
    [async () => jsonResponse(500, { ok: false }), 'server'],
    [async () => ({ ok: true, status: 201, json: async () => { throw new SyntaxError('bad json'); } }), 'server'],
  ];
  for (const [fetchImpl, kind] of cases) {
    const r = await submitFeedback({ endpoint: ENDPOINT, payload, fetchImpl });
    assert.equal(r.ok, false);
    assert.equal(r.kind, kind);
    assert.ok(r.message.length > 10, 'has a user-facing message');
  }
});

test('missing endpoint fails without a network call', async () => {
  let called = false;
  const r = await submitFeedback({ endpoint: null, payload, fetchImpl: async () => { called = true; } });
  assert.equal(r.kind, 'not_configured');
  assert.equal(called, false);
});

test('times out a hanging request', async () => {
  const fetchImpl = (url, { signal }) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' }))));
  const r = await submitFeedback({ endpoint: ENDPOINT, payload, fetchImpl, timeoutMs: 20 });
  assert.equal(r.kind, 'timeout');
});

test('submit guard prevents duplicate concurrent submissions', async () => {
  const guard = createSubmitGuard();
  let calls = 0, release;
  const task = () => { calls += 1; return new Promise((r) => { release = r; }); };
  const p1 = guard.run(task);
  const p2 = guard.run(task);
  assert.equal(p1, p2);
  assert.equal(guard.busy, true);
  release({ ok: true });
  await p1;
  assert.equal(calls, 1);
  assert.equal(guard.busy, false);
  guard.run(async () => { calls += 1; });
  assert.equal(calls, 2, 'a new submission is allowed after the first settles');
});

test('rejects non-string messages and invisible-only text', () => {
  assert.equal(validateFeedbackInput({ message: ['aaaaaaaaaaaa'] }).ok, false);
  assert.equal(validateFeedbackInput({ message: { a: 1 } }).ok, false);
  assert.equal(validateFeedbackInput({ message: '​'.repeat(12) }).ok, false);
  assert.equal(normalizeMessage('safe‮ text\u2028here'), 'safe text\nhere');
});

test('uses an injected UUID generator when provided', () => {
  assert.equal(createSubmissionId(() => '123e4567-e89b-42d3-a456-426614174000'), '123e4567-e89b-42d3-a456-426614174000');
});
