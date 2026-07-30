SET CLUSTER SETTING feature.vector_index.enabled = true;

SET sql_safe_updates = false;

ALTER TABLE memory_events
  ADD COLUMN IF NOT EXISTS embedding VECTOR(256);

ALTER TABLE memory_events
  ADD COLUMN IF NOT EXISTS embedding_model STRING;

ALTER TABLE memory_events
  ADD COLUMN IF NOT EXISTS embedded_at TIMESTAMPTZ;

CREATE VECTOR INDEX IF NOT EXISTS memory_events_approved_embedding_idx
  ON memory_events (
    approval_state,
    embedding_model,
    embedding vector_cosine_ops
  );
