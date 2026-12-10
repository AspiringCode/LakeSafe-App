import { handleRequest } from './handler.js';

const RETENTION_MS = 365 * 24 * 60 * 60 * 1000;

export default {
  fetch(request, env) {
    return handleRequest(request, env);
  },
  async scheduled(event, env) {
    const cutoff = new Date(event.scheduledTime - RETENTION_MS).toISOString();
    await env.DB.prepare('DELETE FROM feedback WHERE created_at <= ?').bind(cutoff).run();
  },
};
