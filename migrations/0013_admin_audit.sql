-- Owner actions that change a learner's access or billing records. No emails, payment details or free text.
CREATE TABLE IF NOT EXISTS cloud_admin_audit (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 request_id TEXT UNIQUE,
 at INTEGER NOT NULL,
 action TEXT NOT NULL,
 learner_id TEXT REFERENCES cloud_learners(id) ON DELETE SET NULL,
 detail TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS cloud_admin_audit_at ON cloud_admin_audit(at);
