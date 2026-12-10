const DEV_HOST = /^http:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2)(:\d+)?\//;

export function resolveEndpoint(value) {
  if (typeof value !== 'string' || !value) return null;
  if (value.startsWith('https://') || DEV_HOST.test(value)) return value;
  return null;
}

export function createSubmissionId(randomUUID) {
  if (randomUUID) return randomUUID();
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const rand = Math.random;
  const hex = Array.from({ length: 32 }, () => Math.floor(rand() * 16).toString(16)).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-${'89ab'[Math.floor(rand() * 4)]}${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

const MESSAGES = {
  not_configured: 'Feedback sending is not set up in this version of the app yet. Your message is still here.',
  network: 'Could not reach LakeSafe. Check your connection and try again. Your message is still here.',
  timeout: 'The request took too long. Check your connection and try again. Your message is still here.',
  rate_limited: 'LakeSafe is receiving a lot of feedback right now. Please wait a while and try again. Your message is still here.',
  rejected: 'LakeSafe could not accept this message. Please review it and try again.',
  server: 'Something went wrong on our side, so your feedback was not saved. Please try again later.',
};
const fail = (kind, extra) => ({ ok: false, kind, message: MESSAGES[kind], ...extra });

export async function submitFeedback({ endpoint, payload, fetchImpl = fetch, timeoutMs = 15000 }) {
  if (!endpoint) return fail('not_configured');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res;
  try {
    res = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch (e) {
    return fail(e?.name === 'AbortError' ? 'timeout' : 'network');
  } finally {
    clearTimeout(timer);
  }
  let body = null;
  try { body = await res.json(); } catch { body = null; }
  if (res.ok && body?.ok === true) return { ok: true };
  if (res.status === 429) return fail('rate_limited');
  if (res.status === 408) return fail('timeout');
  if (res.status === 409) return fail('server');
  if (res.status >= 400 && res.status < 500) return fail('rejected', { fields: body?.fields });
  return fail('server');
}

export function createSubmitGuard() {
  let current = null;
  return {
    get busy() { return current !== null; },
    run(task) {
      if (current) return current;
      let started;
      try { started = Promise.resolve(task()); } catch (e) { started = Promise.reject(e); }
      current = started.finally(() => { current = null; });
      return current;
    },
  };
}
