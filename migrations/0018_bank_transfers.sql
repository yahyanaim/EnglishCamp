-- Bank transfer payments with a receipt, checked by the owner.
-- Settings: one row. A price of 0 (or missing bank details) hides the option from learners.
CREATE TABLE IF NOT EXISTS cloud_transfer_settings (
 id INTEGER PRIMARY KEY CHECK(id=1),
 price_mad INTEGER NOT NULL DEFAULT 0,
 holder TEXT NOT NULL DEFAULT '',
 bank TEXT NOT NULL DEFAULT '',
 rib TEXT NOT NULL DEFAULT '',
 instructions TEXT NOT NULL DEFAULT '',
 updated_at INTEGER NOT NULL DEFAULT 0
);
-- One row per receipt a learner sends. An approved row grants paid access until paid_until.
-- The receipt image is deleted 90 days after the decision; the row (amount, dates, decision) is kept.
-- If the profile is deleted the row stays anonymous (learner_id NULL) with no receipt or reference.
CREATE TABLE IF NOT EXISTS cloud_transfer_requests (
 id TEXT PRIMARY KEY,
 learner_id TEXT REFERENCES cloud_learners(id) ON DELETE SET NULL,
 status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected')),
 amount_mad INTEGER NOT NULL,
 months INTEGER NOT NULL DEFAULT 6,
 reference TEXT,
 receipt BLOB,
 receipt_mime TEXT,
 receipt_size INTEGER NOT NULL DEFAULT 0,
 created_at INTEGER NOT NULL,
 decided_at INTEGER,
 decision_note TEXT,
 paid_from INTEGER,
 paid_until INTEGER
);
CREATE INDEX IF NOT EXISTS cloud_transfer_requests_learner ON cloud_transfer_requests(learner_id,created_at);
CREATE INDEX IF NOT EXISTS cloud_transfer_requests_status ON cloud_transfer_requests(status,created_at);
-- At most one receipt waiting per learner.
CREATE UNIQUE INDEX IF NOT EXISTS cloud_transfer_requests_one_pending ON cloud_transfer_requests(learner_id) WHERE status='pending';
