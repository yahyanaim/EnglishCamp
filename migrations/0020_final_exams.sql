-- End-of-programme exam (step 8). The papers live in the Worker code (cloudflare/exams); the database keeps the
-- owner's approval of each paper, the exam settings, paid unlocks and attempts. Keys never leave the Worker.
CREATE TABLE IF NOT EXISTS cloud_exam_settings (
 id INTEGER PRIMARY KEY CHECK(id=1),
 price_mad INTEGER NOT NULL DEFAULT 0,
 pass_overall INTEGER NOT NULL DEFAULT 60,
 pass_section INTEGER NOT NULL DEFAULT 40,
 updated_at INTEGER NOT NULL DEFAULT 0
);
-- A paper is offered to learners only after the owner approves that exact version.
CREATE TABLE IF NOT EXISTS cloud_exam_papers (
 paper_id TEXT NOT NULL,
 version INTEGER NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('approved','withdrawn')),
 decided_at INTEGER NOT NULL,
 note TEXT,
 PRIMARY KEY(paper_id,version)
);
-- One paid (or owner-granted) right to sit one exam at one level. Kept anonymous if the profile is deleted.
CREATE TABLE IF NOT EXISTS cloud_exam_unlocks (
 id TEXT PRIMARY KEY,
 learner_id TEXT REFERENCES cloud_learners(id) ON DELETE SET NULL,
 level TEXT NOT NULL,
 method TEXT NOT NULL CHECK(method IN ('paypal','transfer','admin')),
 status TEXT NOT NULL CHECK(status IN ('pending','paid','used','cancelled')),
 reference TEXT,
 amount TEXT,
 created_at INTEGER NOT NULL,
 paid_at INTEGER,
 used_at INTEGER
);
CREATE UNIQUE INDEX IF NOT EXISTS cloud_exam_unlocks_reference ON cloud_exam_unlocks(method,reference) WHERE reference IS NOT NULL;
CREATE INDEX IF NOT EXISTS cloud_exam_unlocks_learner ON cloud_exam_unlocks(learner_id,level,status);
CREATE TABLE IF NOT EXISTS cloud_exam_attempts (
 id TEXT PRIMARY KEY,
 learner_id TEXT NOT NULL REFERENCES cloud_learners(id) ON DELETE CASCADE,
 unlock_id TEXT NOT NULL UNIQUE,
 level TEXT NOT NULL,
 paper_id TEXT NOT NULL,
 paper_version INTEGER NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('in_progress','submitted','confirmed')),
 started_at INTEGER NOT NULL,
 deadline INTEGER NOT NULL,
 submitted_at INTEGER,
 confirmed_at INTEGER,
 answers_json TEXT NOT NULL DEFAULT '{}',
 productive_json TEXT NOT NULL DEFAULT '{}',
 assess_count INTEGER NOT NULL DEFAULT 0,
 score_json TEXT,
 passed INTEGER,
 certificate_id TEXT,
 review_note TEXT
);
CREATE INDEX IF NOT EXISTS cloud_exam_attempts_learner ON cloud_exam_attempts(learner_id,started_at);
CREATE INDEX IF NOT EXISTS cloud_exam_attempts_status ON cloud_exam_attempts(status,submitted_at);
-- Bank transfers can now pay for an exam as well as membership. One pending receipt per learner and purpose.
ALTER TABLE cloud_transfer_requests ADD COLUMN purpose TEXT NOT NULL DEFAULT 'membership';
DROP INDEX IF EXISTS cloud_transfer_requests_one_pending;
CREATE UNIQUE INDEX IF NOT EXISTS cloud_transfer_requests_one_pending ON cloud_transfer_requests(learner_id,purpose) WHERE status='pending';
