-- Every night old fits, tokens and accounts are deleted. For each deleted row the database has to look for
-- clicks, feedback and the like that point at it: without these it read those whole tables every time.
CREATE INDEX IF NOT EXISTS clicks_fit ON clicks(fit_id) WHERE fit_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS clicks_user ON clicks(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS feedback_fit ON feedback(fit_id) WHERE fit_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS feedback_user ON feedback(user_id);
CREATE INDEX IF NOT EXISTS consents_user ON consents(user_id);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS push_subscriptions_user ON push_subscriptions(user_id);
-- The fits nobody saved, oldest first, and what is looked up by address when someone signs up or leaves.
CREATE INDEX IF NOT EXISTS fits_unsaved ON fits(created_at) WHERE user_id IS NULL;
CREATE INDEX IF NOT EXISTS login_tokens_email ON login_tokens(email);
CREATE INDEX IF NOT EXISTS outbox_to ON outbox(to_email);
