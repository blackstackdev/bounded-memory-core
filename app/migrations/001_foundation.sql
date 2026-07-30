CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY,
  question STRING NOT NULL,
  fictional_constraints STRING NOT NULL DEFAULT '',
  status STRING NOT NULL CHECK (
    status IN (
      'awaiting_adult_review',
      'approved',
      'rejected',
      'revision_requested'
    )
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS memory_events (
  id UUID PRIMARY KEY,
  task_id UUID NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
  role STRING NOT NULL CHECK (role IN ('pathfinder')),
  event_kind STRING NOT NULL CHECK (event_kind IN ('evidence')),
  content STRING NOT NULL,
  source_label STRING NOT NULL,
  source_hash STRING NOT NULL,
  approval_state STRING NOT NULL CHECK (
    approval_state IN ('pending', 'approved', 'rejected')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  INDEX memory_events_task_created_idx (task_id, created_at)
);

CREATE TABLE IF NOT EXISTS decisions (
  id UUID PRIMARY KEY,
  task_id UUID NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
  verdict STRING NOT NULL CHECK (verdict IN ('approved', 'rejected', 'revision')),
  feedback STRING NOT NULL DEFAULT '',
  revision INT8 NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  INDEX decisions_task_created_idx (task_id, created_at)
);
