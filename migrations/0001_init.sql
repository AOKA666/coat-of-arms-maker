-- Coat of Arms Maker — the site's own D1 tables.
-- The contact form stores messages; the event kit stores aggregate events.

CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL DEFAULT '/contact/',
  payload TEXT NOT NULL,
  ip_hash TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contact_ip_time ON shipsite_contact_messages (ip_hash, created_at);

CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL DEFAULT '/',
  props TEXT NOT NULL DEFAULT '{}',
  sid TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_events_name_time ON shipsite_events (name, created_at);
