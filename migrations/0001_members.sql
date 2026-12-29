CREATE TABLE members (
  id TEXT PRIMARY KEY,
  first_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,               -- always lower case
  joined_at TEXT NOT NULL,
  consent_at TEXT NOT NULL,                 -- when they last ticked "I'd like to receive updates"
  subscribed INTEGER NOT NULL DEFAULT 1,
  unsubscribed_at TEXT,
  unsubscribe_token TEXT NOT NULL UNIQUE,
  -- waiting > sent (Resend took it) > delivered, or bounced / complained / failed
  email_status TEXT NOT NULL DEFAULT 'waiting',
  email_attempts INTEGER NOT NULL DEFAULT 0,
  email_sent_at TEXT,
  email_next_try_at TEXT,                   -- empty: nothing to retry
  email_error TEXT,
  resend_id TEXT
);
CREATE INDEX members_to_email ON members (email_next_try_at) WHERE email_next_try_at IS NOT NULL;
CREATE INDEX members_by_resend_id ON members (resend_id);

CREATE TABLE codes (
  code TEXT PRIMARY KEY,
  member_id TEXT NOT NULL REFERENCES members (id),
  event TEXT NOT NULL,
  percent INTEGER NOT NULL CHECK (percent BETWEEN 1 AND 100),
  created_at TEXT NOT NULL,
  redeemed_at TEXT,                         -- empty: not used yet
  order_ref TEXT,
  UNIQUE (member_id, event)                 -- one code per member per event
);
