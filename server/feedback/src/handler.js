import {
  validateFeedbackInput, isValidSubmissionId, FEEDBACK_AUDIENCES, FEEDBACK_PLATFORMS,
} from '../../../src/shared/feedbackRules.js';

const MAX_BODY_BYTES = 8 * 1024;
const HOUR_MS = 60 * 60 * 1000;

const json = (status, data, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers },
  });

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function readCapped(request, max) {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let offset = 0;
  for (const c of chunks) { all.set(c, offset); offset += c.byteLength; }
  return new TextDecoder().decode(all);
}

function rateKey(ip) {
  if (!ip.includes(':')) return ip;
  const [head] = ip.split('::');
  const groups = head.split(':').filter(Boolean);
  if (ip.includes('::') && groups.length < 4) return `${groups.join(':')}::/64`;
  return `${ip.split(':').slice(0, 4).join(':')}::/64`;
}

const intEnv = (value, fallback) => {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

function validatePayload(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, fields: { body: 'Expected a JSON object.' } };
  const base = validateFeedbackInput({ message: data.message, topic: data.topic });
  const fields = { ...base.errors };
  if (!isValidSubmissionId(data.id)) fields.id = 'Invalid submission id.';
  if (data.audience != null && !FEEDBACK_AUDIENCES.includes(data.audience)) fields.audience = 'Unknown audience.';
  if (data.platform != null && !FEEDBACK_PLATFORMS.includes(data.platform)) fields.platform = 'Unknown platform.';
  if (data.appVersion != null && !(typeof data.appVersion === 'string' && /^[0-9A-Za-z.+-]{1,32}$/.test(data.appVersion))) fields.appVersion = 'Invalid app version.';
  if (Object.keys(fields).length) return { ok: false, fields };
  return {
    ok: true,
    value: { id: data.id, ...base.value, audience: data.audience ?? null, platform: data.platform ?? null, appVersion: data.appVersion ?? null },
  };
}

async function postFeedback(request, env, now) {
  if (!env.IP_HASH_SALT || env.IP_HASH_SALT.length < 16) {
    console.error('IP_HASH_SALT secret is missing or too short');
    return json(500, { ok: false, error: 'server_error' });
  }
  const type = request.headers.get('Content-Type') || '';
  if (!type.toLowerCase().startsWith('application/json')) return json(415, { ok: false, error: 'unsupported_media_type' });
  const declared = Number(request.headers.get('Content-Length') || 0);
  if (declared > MAX_BODY_BYTES) return json(413, { ok: false, error: 'too_large' });
  const raw = await readCapped(request, MAX_BODY_BYTES);
  if (raw === null) return json(413, { ok: false, error: 'too_large' });

  let data;
  try { data = JSON.parse(raw); } catch { return json(400, { ok: false, error: 'invalid_json' }); }

  if (data && typeof data === 'object' && data.website) return json(200, { ok: true });

  const checked = validatePayload(data);
  if (!checked.ok) return json(400, { ok: false, error: 'invalid', fields: checked.fields });
  const fb = checked.value;

  const db = env.DB;
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const ipHash = await sha256Hex(`${env.IP_HASH_SALT}:${rateKey(ip)}`);
  const nowMs = now().getTime();
  const hourAgo = new Date(nowMs - HOUR_MS).toISOString();
  const dayAgo = new Date(nowMs - 24 * HOUR_MS).toISOString();

  const result = await db
    .prepare(
      `INSERT INTO feedback (id, created_at, message, topic, audience, platform, app_version, ip_hash)
       SELECT ?, ?, ?, ?, ?, ?, ?, ?
       WHERE (SELECT COUNT(*) FROM feedback WHERE ip_hash = ? AND created_at > ?) < ?
         AND (SELECT COUNT(*) FROM feedback WHERE created_at > ?) < ?
       ON CONFLICT(id) DO NOTHING`,
    )
    .bind(
      fb.id, new Date(nowMs).toISOString(), fb.message, fb.topic, fb.audience, fb.platform, fb.appVersion, ipHash,
      ipHash, hourAgo, intEnv(env.RATE_LIMIT_PER_HOUR, 5), dayAgo, intEnv(env.DAILY_LIMIT, 300),
    )
    .run();
  if (!result?.success) throw new Error('insert failed');
  if (result.meta?.changes > 0) return json(201, { ok: true, id: fb.id });

  const existing = await db.prepare('SELECT message FROM feedback WHERE id = ?').bind(fb.id).first();
  if (existing) {
    return existing.message === fb.message
      ? json(200, { ok: true, id: fb.id, duplicate: true })
      : json(409, { ok: false, error: 'id_conflict' });
  }
  return json(429, { ok: false, error: 'rate_limited' }, { 'Retry-After': '3600' });
}

export async function handleRequest(request, env, { now = () => new Date() } = {}) {
  const { pathname } = new URL(request.url);
  try {
    if (pathname === '/health') return json(200, { ok: true });
    if (pathname !== '/feedback') return json(404, { ok: false, error: 'not_found' });
    if (request.method !== 'POST') return json(405, { ok: false, error: 'method_not_allowed' }, { Allow: 'POST' });
    return await postFeedback(request, env, now);
  } catch (e) {
    console.error('feedback error', e?.message);
    return json(500, { ok: false, error: 'server_error' });
  }
}
