ALTER TABLE tasks
  ADD COLUMN IF NOT EXISTS parent_task_id UUID REFERENCES tasks (id) ON DELETE SET NULL;

ALTER TABLE tasks
  ADD COLUMN IF NOT EXISTS revision_number INT8 NOT NULL DEFAULT 1;

ALTER TABLE tasks
  ADD COLUMN IF NOT EXISTS revision_feedback STRING NOT NULL DEFAULT '';

CREATE UNIQUE INDEX IF NOT EXISTS tasks_parent_task_unique_idx
  ON tasks (parent_task_id)
  WHERE parent_task_id IS NOT NULL;
