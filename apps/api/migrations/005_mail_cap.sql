-- When each sign-in/confirm link was made, for the site-wide cap on outgoing link mails.
ALTER TABLE login_tokens ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
CREATE INDEX IF NOT EXISTS login_tokens_created_at ON login_tokens (created_at);
