-- Sessions of the learner's CEFR plan marked done, kept on the server so the certificate rule is counted here.
-- The server accepts only sessions of the active plan whose week has started; it records when each was marked.
CREATE TABLE IF NOT EXISTS cloud_plan_sessions (
 learner_id TEXT NOT NULL REFERENCES cloud_learners(id) ON DELETE CASCADE,
 plan_id TEXT NOT NULL,
 session INTEGER NOT NULL,
 done_at INTEGER NOT NULL,
 PRIMARY KEY(learner_id,plan_id,session)
);
