-- Certificates issued by EnglishCamp, checked by anyone at /certificate/<id>.
-- The level is re-graded on the server from the test answers; it is never taken from the browser.
-- kind: 'placement' (level test) or 'achievement' (final test after the 6-month plan, step M10).
CREATE TABLE IF NOT EXISTS cloud_certificates (
 id TEXT PRIMARY KEY,
 learner_id TEXT NOT NULL REFERENCES cloud_learners(id) ON DELETE CASCADE,
 kind TEXT NOT NULL CHECK(kind IN ('placement','achievement')),
 result_id TEXT NOT NULL,
 name_on_certificate TEXT NOT NULL,
 level TEXT NOT NULL,
 skills_json TEXT NOT NULL,
 test_version TEXT NOT NULL,
 start_level TEXT,
 sessions_done INTEGER,
 hours INTEGER,
 public INTEGER NOT NULL DEFAULT 1,
 issued_at INTEGER NOT NULL,
 revoked_at INTEGER,
 revoked_reason TEXT,
 UNIQUE(learner_id,kind,result_id)
);
CREATE INDEX IF NOT EXISTS cloud_certificates_learner ON cloud_certificates(learner_id,issued_at);
CREATE INDEX IF NOT EXISTS cloud_certificates_issued ON cloud_certificates(issued_at);
-- Proof that a writing or speaking assessment came from EnglishCamp's own assessment endpoint for this learner.
-- Only a fingerprint (hash) of the scores is kept, never the text, audio or feedback.
CREATE TABLE IF NOT EXISTS cloud_assessment_receipts (
 learner_id TEXT NOT NULL REFERENCES cloud_learners(id) ON DELETE CASCADE,
 fingerprint TEXT NOT NULL,
 created_at INTEGER NOT NULL,
 PRIMARY KEY(learner_id,fingerprint)
);
