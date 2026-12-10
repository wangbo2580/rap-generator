-- Site measurement events (owner-accounts.md, "Events").
-- Browser-relayed rows use ids "evt_" + 16 lowercase hex; the Worker itself writes the
-- billing events purchase, refund, checkout_started and checkout_completed with "evs_"
-- + 16 hex ids. Rows older than 90 days are deleted opportunistically on write
-- (src/server/site-events.ts).

CREATE TABLE shipsite_events (
  id TEXT PRIMARY KEY CHECK (length(id) = 20 AND (id GLOB 'evt_[0-9a-f]*' OR id GLOB 'evs_[0-9a-f]*')),
  name TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 40 AND name GLOB '[a-z][a-z0-9_]*'),
  path TEXT NOT NULL CHECK (length(path) BETWEEN 1 AND 300),
  props TEXT NOT NULL CHECK (json_valid(props) AND json_type(props) = 'object'),
  occurred_at TEXT NOT NULL CHECK (length(occurred_at) <= 32),
  sid TEXT NOT NULL DEFAULT '' CHECK (sid = '' OR (length(sid) = 16 AND sid GLOB '[0-9a-f]*'))
);

CREATE INDEX shipsite_events_occurred_idx ON shipsite_events(occurred_at);
CREATE INDEX shipsite_events_name_occurred_idx ON shipsite_events(name, occurred_at);

-- Hourly per-visitor write quota for POST /api/_site/events; rows older than
-- 7 days are removed together with the event retention sweep.
CREATE TABLE site_event_rate_limits (
  subject_key TEXT NOT NULL,
  window_start TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0 CHECK (count >= 0),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (subject_key, window_start)
);
