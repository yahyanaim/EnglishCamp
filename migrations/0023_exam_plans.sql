-- M6: exam preparation calendars use the same plan record with kind 'exam', the exam and its date.
-- A learner may have one active CEFR plan and one active exam plan at the same time.
ALTER TABLE cloud_study_plans ADD COLUMN exam TEXT;
ALTER TABLE cloud_study_plans ADD COLUMN exam_date TEXT;
DROP INDEX IF EXISTS cloud_study_plans_active;
CREATE UNIQUE INDEX IF NOT EXISTS cloud_study_plans_active_kind ON cloud_study_plans(learner_id, kind = 'exam') WHERE archived_at IS NULL;
