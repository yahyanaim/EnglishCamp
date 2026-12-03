-- Owner-saved daily caps. A missing key means the Worker variable (or its built-in default) applies.
CREATE TABLE IF NOT EXISTS cloud_usage_settings (
 key TEXT PRIMARY KEY,
 value INTEGER NOT NULL,
 updated_at INTEGER NOT NULL
);
