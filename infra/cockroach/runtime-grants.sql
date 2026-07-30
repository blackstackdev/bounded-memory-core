-- Run as the table-owning migration identity only after the CockroachDB Cloud
-- console creates the login user scoutos_runtime with a generated password.

REVOKE admin FROM scoutos_runtime;
REVOKE CREATE ON SCHEMA public FROM public;

GRANT CONNECT ON DATABASE defaultdb TO scoutos_runtime;
GRANT USAGE ON SCHEMA public TO scoutos_runtime;

GRANT SELECT, INSERT, UPDATE
  ON TABLE tasks, memory_events, decisions
  TO scoutos_runtime;

SHOW GRANTS ON TABLE tasks, memory_events, decisions
  FOR scoutos_runtime;
