import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../server/feedback/src/worker.js';

test('scheduled retention deletes expired feedback regardless of review status', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(readFileSync(new URL('../server/feedback/schema.sql', import.meta.url), 'utf8'));
    const insert = db.prepare('INSERT INTO feedback (id, created_at, message, ip_hash, status) VALUES (?, ?, ?, ?, ?)');
    insert.run('old-new', '2025-12-03T23:59:59.999Z', 'Old feedback', 'hash', 'new');
    insert.run('old-reviewed', '2025-01-01T00:00:00.000Z', 'Old feedback', 'hash', 'reviewed');
    insert.run('exact-cutoff', '2025-12-04T00:00:00.000Z', 'Expired feedback', 'hash', 'archived');
    insert.run('recent', '2025-12-04T00:00:00.001Z', 'Recent feedback', 'hash', 'reviewed');

    await worker.scheduled({ scheduledTime: Date.parse('2026-12-04T00:00:00.000Z') }, {
      DB: { prepare: (sql) => ({ bind: (...args) => ({ run: async () => db.prepare(sql).run(...args) }) }) },
    });
    assert.deepEqual(db.prepare('SELECT id FROM feedback').all().map(({ id }) => id), ['recent']);
  } finally {
    db.close();
  }
});
