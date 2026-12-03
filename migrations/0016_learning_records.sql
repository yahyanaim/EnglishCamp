-- Placement, study-plan and mock-exam summaries a learner chose to share with the owner.
-- A row exists only while the learner consents; withdrawing consent deletes it.
CREATE TABLE IF NOT EXISTS cloud_learning_records (
 learner_id TEXT PRIMARY KEY REFERENCES cloud_learners(id) ON DELETE CASCADE,
 records_json TEXT NOT NULL,
 updated_at TEXT NOT NULL
);
