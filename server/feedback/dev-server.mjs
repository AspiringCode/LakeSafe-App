import http from 'node:http';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { handleRequest } from './src/handler.js';

const port = Number(process.argv[2] || 8787);
const db = new DatabaseSync(process.argv[3] || fileURLToPath(new URL('./local-feedback.sqlite', import.meta.url)));
db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));

const DB = {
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
const env = { DB, IP_HASH_SALT: process.env.IP_HASH_SALT || 'local-development-salt-only', RATE_LIMIT_PER_HOUR: process.env.RATE_LIMIT_PER_HOUR || '5', DAILY_LIMIT: '300' };

http.createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const headers = new Headers(Object.entries(req.headers).filter(([, v]) => typeof v === 'string'));
  headers.set('CF-Connecting-IP', req.socket.remoteAddress || 'local');
  const request = new Request(`http://localhost:${port}${req.url}`, { method: req.method, headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
  const response = await handleRequest(request, env);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(await response.text());
  console.log(`${req.method} ${req.url} -> ${response.status}`);
}).listen(port, () => console.log(`LakeSafe feedback dev server on http://localhost:${port}/feedback`));
