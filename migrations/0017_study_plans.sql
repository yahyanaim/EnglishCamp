-- The study plan a learner is following, so the owner can see who built a plan and the funnel to payment.
-- Only plan settings are stored (level, length, start, days, minutes), never answers or results.
-- At most one active row per learner; an archived row keeps archived_at. Profile deletion removes rows.
CREATE TABLE IF NOT EXISTS cloud_study_plans (
 learner_id TEXT NOT NULL REFERENCES cloud_learners(id) ON DELETE CASCADE,
 id TEXT NOT NULL,
 kind TEXT NOT NULL,
 starting_level TEXT NOT NULL,
 weeks INTEGER NOT NULL,
 start_date TEXT NOT NULL,
 days_per_week INTEGER NOT NULL,
 minutes INTEGER NOT NULL,
 tested INTEGER NOT NULL DEFAULT 0,
 created_at INTEGER NOT NULL,
 updated_at INTEGER NOT NULL,
 archived_at INTEGER,
 PRIMARY KEY(learner_id,id)
);
CREATE UNIQUE INDEX IF NOT EXISTS cloud_study_plans_active ON cloud_study_plans(learner_id) WHERE archived_at IS NULL;
CREATE INDEX IF NOT EXISTS cloud_study_plans_created ON cloud_study_plans(created_at);
