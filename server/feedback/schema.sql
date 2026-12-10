CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  message TEXT NOT NULL,
  topic TEXT,
  audience TEXT,
  platform TEXT,
  app_version TEXT,
  ip_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'
);

CREATE INDEX IF NOT EXISTS idx_feedback_ip_time ON feedback (ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_feedback_status_time ON feedback (status, created_at);
CREATE INDEX IF NOT EXISTS idx_feedback_created ON feedback (created_at);
