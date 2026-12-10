-- M10: the achievement certificate needs a share of the plan's sessions done (admin setting, 75% by default).
-- Sessions are counted on the learner's device; the count they report is kept with each exam attempt.
ALTER TABLE cloud_exam_settings ADD COLUMN certificate_share INTEGER NOT NULL DEFAULT 75;
ALTER TABLE cloud_exam_attempts ADD COLUMN sessions_done INTEGER;
