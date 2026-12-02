-- Owner review of the AI-drafted route lessons. A missing row means "not reviewed yet".
CREATE TABLE IF NOT EXISTS learning_route_reviews (
 lesson_id TEXT PRIMARY KEY,
 status TEXT NOT NULL CHECK(status IN ('unreviewed','approved','needs-fix')),
 note TEXT NOT NULL DEFAULT '',
 updated_at INTEGER NOT NULL
);
