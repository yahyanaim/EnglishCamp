-- Review gate for new writing, conversation, shadowing and grammar lessons. Additive only.
-- A lesson marked `review: true` in the bundled data stays hidden from learners until the owner approves it here.
CREATE TABLE IF NOT EXISTS learning_content_reviews (
  content_id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('writing','conversation','shadowing','grammar')),
  status TEXT NOT NULL CHECK (status IN ('published','hidden')),
  updated_at INTEGER NOT NULL
);
