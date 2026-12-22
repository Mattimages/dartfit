-- Small facts about the database itself. First use: the hash of the catalogue it holds, so a server
-- that starts up copies the bundled catalogue in only when it changed (it used to run 417 queries
-- on every start, before the first page, photo or click was answered).
CREATE TABLE IF NOT EXISTS meta (
  key         text PRIMARY KEY,
  value       text NOT NULL,
  updated_at  timestamptz NOT NULL DEFAULT now()
);
