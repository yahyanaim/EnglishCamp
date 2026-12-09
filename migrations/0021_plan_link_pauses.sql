-- M5: the owner can pause one study-plan link (a session block's page) while it is fixed.
-- Learners then get the section page instead of the exact page. Nothing else changes.
CREATE TABLE IF NOT EXISTS cloud_plan_link_pauses (
  href TEXT PRIMARY KEY,
  paused_at INTEGER NOT NULL,
  note TEXT NOT NULL DEFAULT ''
);
