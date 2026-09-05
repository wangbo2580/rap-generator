CREATE TABLE feedback_submissions (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  category TEXT NOT NULL CHECK (category IN ('bug', 'result_quality', 'improvement', 'feature_request', 'service_request', 'praise_other')),
  message TEXT NOT NULL,
  reason TEXT,
  usage_frequency TEXT CHECK (usage_frequency IS NULL OR usage_frequency IN ('once', 'monthly', 'weekly', 'daily')),
  value_signal TEXT CHECK (value_signal IS NULL OR value_signal IN ('nice_to_have', 'regular_need', 'would_pay')),
  follow_up_consent INTEGER NOT NULL DEFAULT 0 CHECK (follow_up_consent IN (0, 1)),
  reply_email TEXT,
  follow_up_state TEXT NOT NULL DEFAULT 'none' CHECK (follow_up_state IN ('none', 'pending', 'contacted')),
  source TEXT NOT NULL,
  page_path TEXT NOT NULL,
  plan TEXT NOT NULL,
  locale TEXT,
  viewport TEXT,
  task_id TEXT,
  result_id TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'planned', 'shipped', 'declined', 'resolved', 'closed')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (reply_email IS NULL OR follow_up_consent = 1)
);
CREATE INDEX feedback_submissions_created_idx ON feedback_submissions(created_at DESC);
CREATE INDEX feedback_submissions_status_created_idx ON feedback_submissions(status, created_at DESC);

CREATE TABLE feedback_rate_limits (
  subject_key TEXT NOT NULL,
  window_start TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0 CHECK (count >= 0),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (subject_key, window_start)
);
