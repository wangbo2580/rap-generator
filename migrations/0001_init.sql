PRAGMA foreign_keys = ON;

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  name TEXT,
  email_verified INTEGER NOT NULL DEFAULT 1 CHECK (email_verified IN (0, 1)),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'deletion_pending', 'deleted', 'blocked')),
  risk_state TEXT NOT NULL DEFAULT 'normal' CHECK (risk_state IN ('normal', 'review', 'blocked')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_active_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deletion_requested_at TEXT,
  deleted_at TEXT
);

CREATE TABLE daily_usage_limits (
  subject_key TEXT NOT NULL,
  usage_date TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('lyrics_draft', 'section_rewrite', 'audio_trial')),
  count INTEGER NOT NULL DEFAULT 0 CHECK (count >= 0),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (subject_key, usage_date, action)
);

CREATE TABLE lyrics_projects (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  anonymous_subject_hash TEXT,
  mode TEXT NOT NULL CHECK (mode IN ('rap', 'diss', 'roast')),
  title TEXT,
  brief_json TEXT NOT NULL,
  safety_state TEXT NOT NULL CHECK (safety_state IN ('allowed', 'soft_filtered', 'blocked')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'lyrics_ready', 'confirmed', 'deleted')),
  confirmed_version_id TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deleted_at TEXT,
  CHECK (user_id IS NOT NULL OR anonymous_subject_hash IS NOT NULL)
);
CREATE INDEX lyrics_projects_user_updated_idx ON lyrics_projects(user_id, updated_at DESC);
CREATE INDEX lyrics_projects_guest_updated_idx ON lyrics_projects(anonymous_subject_hash, updated_at DESC);

CREATE TABLE lyrics_versions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES lyrics_projects(id) ON DELETE CASCADE,
  parent_version_id TEXT REFERENCES lyrics_versions(id) ON DELETE SET NULL,
  source TEXT NOT NULL CHECK (source IN ('initial', 'rewrite', 'user_edit')),
  lyrics_text TEXT NOT NULL,
  structure_json TEXT NOT NULL,
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  prompt_version TEXT NOT NULL,
  input_chars INTEGER NOT NULL CHECK (input_chars >= 0),
  output_chars INTEGER NOT NULL CHECK (output_chars >= 0),
  provider_cost_microusd INTEGER,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX lyrics_versions_project_created_idx ON lyrics_versions(project_id, created_at DESC);

CREATE TABLE assets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  object_key TEXT NOT NULL UNIQUE,
  mime_type TEXT NOT NULL,
  byte_size INTEGER NOT NULL CHECK (byte_size >= 0),
  duration_ms INTEGER CHECK (duration_ms IS NULL OR duration_ms >= 0),
  sha256 TEXT NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'shared', 'deleted')),
  ai_generated INTEGER NOT NULL DEFAULT 1 CHECK (ai_generated IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deleted_at TEXT
);
CREATE INDEX assets_user_created_idx ON assets(user_id, created_at DESC);

CREATE TABLE generations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  project_id TEXT NOT NULL REFERENCES lyrics_projects(id) ON DELETE RESTRICT,
  lyrics_version_id TEXT NOT NULL REFERENCES lyrics_versions(id) ON DELETE RESTRICT,
  idempotency_key TEXT NOT NULL UNIQUE,
  usage_tier TEXT NOT NULL CHECK (usage_tier IN ('standard', 'distribution', 'sync')),
  estimated_credits INTEGER NOT NULL CHECK (estimated_credits > 0),
  settled_credits INTEGER CHECK (settled_credits IS NULL OR settled_credits >= 0),
  status TEXT NOT NULL CHECK (status IN ('reserved', 'submitted', 'processing', 'completed', 'failed', 'refunded', 'canceled')),
  provider TEXT,
  model TEXT,
  license_tier TEXT,
  provider_cost_microusd INTEGER,
  retry_count INTEGER NOT NULL DEFAULT 0 CHECK (retry_count >= 0),
  asset_id TEXT REFERENCES assets(id) ON DELETE SET NULL,
  error_code TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TEXT
);
CREATE INDEX generations_user_created_idx ON generations(user_id, created_at DESC);
CREATE INDEX generations_status_updated_idx ON generations(status, updated_at);

CREATE TABLE provider_jobs (
  id TEXT PRIMARY KEY,
  generation_id TEXT NOT NULL UNIQUE REFERENCES generations(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  external_job_id TEXT UNIQUE,
  idempotency_key TEXT NOT NULL UNIQUE,
  webhook_state TEXT NOT NULL DEFAULT 'pending' CHECK (webhook_state IN ('pending', 'received', 'verified', 'failed')),
  last_poll_at TEXT,
  provider_status TEXT,
  raw_metadata_json TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE credit_grants (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  source TEXT NOT NULL CHECK (source IN ('subscription', 'purchase', 'trial', 'manual_adjustment')),
  source_id TEXT NOT NULL,
  credits_total INTEGER NOT NULL CHECK (credits_total > 0),
  credits_remaining INTEGER NOT NULL CHECK (credits_remaining >= 0 AND credits_remaining <= credits_total),
  valid_from TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (source, source_id)
);
CREATE INDEX credit_grants_spend_idx ON credit_grants(user_id, source, expires_at, credits_remaining);

CREATE TRIGGER credit_grants_no_negative
BEFORE UPDATE OF credits_remaining ON credit_grants
WHEN NEW.credits_remaining < 0
BEGIN
  SELECT RAISE(ABORT, 'INSUFFICIENT_CREDITS');
END;

CREATE TABLE credit_reservations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  generation_id TEXT NOT NULL UNIQUE REFERENCES generations(id) ON DELETE RESTRICT,
  credits INTEGER NOT NULL CHECK (credits > 0),
  status TEXT NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved', 'settled', 'released')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TEXT
);

CREATE TABLE credit_reservation_allocations (
  reservation_id TEXT NOT NULL REFERENCES credit_reservations(id) ON DELETE RESTRICT,
  grant_id TEXT NOT NULL REFERENCES credit_grants(id) ON DELETE RESTRICT,
  credits INTEGER NOT NULL CHECK (credits > 0),
  PRIMARY KEY (reservation_id, grant_id)
);

CREATE TABLE credit_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  grant_id TEXT REFERENCES credit_grants(id) ON DELETE RESTRICT,
  reservation_id TEXT REFERENCES credit_reservations(id) ON DELETE RESTRICT,
  order_id TEXT,
  delta INTEGER NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('grant', 'reserve', 'release', 'expire', 'refund', 'manual_adjustment')),
  idempotency_key TEXT NOT NULL UNIQUE,
  metadata_json TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX credit_ledger_user_created_idx ON credit_ledger(user_id, created_at DESC);

CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  provider TEXT NOT NULL CHECK (provider = 'creem'),
  mode TEXT NOT NULL CHECK (mode IN ('test', 'prod')),
  plan TEXT NOT NULL CHECK (plan IN ('starter', 'pro_monthly')),
  product_id TEXT NOT NULL,
  provider_checkout_id TEXT UNIQUE,
  provider_order_id TEXT UNIQUE,
  provider_subscription_id TEXT,
  provider_customer_id TEXT,
  amount_minor INTEGER,
  currency TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'failed', 'refunded', 'disputed')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TEXT,
  refunded_at TEXT
);
CREATE INDEX orders_user_status_idx ON orders(user_id, status, updated_at DESC);

CREATE TABLE subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  provider TEXT NOT NULL CHECK (provider = 'creem'),
  provider_subscription_id TEXT NOT NULL UNIQUE,
  provider_customer_id TEXT,
  product_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'active', 'trialing', 'scheduled_cancel', 'past_due', 'canceled', 'expired', 'paused', 'refunded', 'disputed')),
  current_period_start TEXT,
  current_period_end TEXT,
  cancel_at_period_end INTEGER NOT NULL DEFAULT 0 CHECK (cancel_at_period_end IN (0, 1)),
  last_event_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX subscriptions_user_status_idx ON subscriptions(user_id, status, updated_at DESC);

CREATE TABLE subscription_payments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  provider_subscription_id TEXT NOT NULL REFERENCES subscriptions(provider_subscription_id) ON DELETE RESTRICT,
  provider_transaction_id TEXT UNIQUE,
  provider_order_id TEXT,
  grant_source_id TEXT NOT NULL UNIQUE,
  amount_minor INTEGER,
  currency TEXT,
  period_start TEXT NOT NULL,
  period_end TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('paid', 'refunded', 'disputed')),
  paid_at TEXT NOT NULL,
  refunded_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX subscription_payments_user_paid_idx ON subscription_payments(user_id, paid_at DESC);
CREATE INDEX subscription_payments_subscription_paid_idx ON subscription_payments(provider_subscription_id, paid_at DESC);

CREATE TABLE webhook_events (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  event_type TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('processing', 'completed', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 1 CHECK (attempts > 0),
  error_code TEXT,
  received_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TEXT
);

CREATE TABLE moderation_events (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  project_id TEXT REFERENCES lyrics_projects(id) ON DELETE SET NULL,
  category TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('allow', 'soft_filter', 'block')),
  rule_version TEXT NOT NULL,
  input_hash TEXT NOT NULL,
  details_json TEXT,
  appeal_state TEXT NOT NULL DEFAULT 'none' CHECK (appeal_state IN ('none', 'requested', 'reviewed')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX moderation_user_created_idx ON moderation_events(user_id, created_at DESC);

CREATE TABLE share_links (
  id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE consent_records (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  anonymous_subject_hash TEXT,
  analytics INTEGER NOT NULL CHECK (analytics IN (0, 1)),
  marketing INTEGER NOT NULL CHECK (marketing IN (0, 1)),
  policy_version TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TEXT NOT NULL,
  CHECK (user_id IS NOT NULL OR anonymous_subject_hash IS NOT NULL)
);
