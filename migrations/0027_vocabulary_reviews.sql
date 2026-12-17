-- Review gate for the new vocabulary topics (cahier des charges, phase 4).
-- SQLite cannot change a CHECK constraint in place, so the owner-decisions table is copied into a table that also
-- accepts 'vocabulary', then swapped. Every existing decision is kept; no learner table is touched.
CREATE TABLE IF NOT EXISTS learning_content_reviews_next (
  content_id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('writing','conversation','shadowing','grammar','vocabulary')),
  status TEXT NOT NULL CHECK (status IN ('published','hidden')),
  updated_at INTEGER NOT NULL
);
INSERT OR IGNORE INTO learning_content_reviews_next(content_id,kind,status,updated_at)
  SELECT content_id,kind,status,updated_at FROM learning_content_reviews;
DROP TABLE learning_content_reviews;
ALTER TABLE learning_content_reviews_next RENAME TO learning_content_reviews;
