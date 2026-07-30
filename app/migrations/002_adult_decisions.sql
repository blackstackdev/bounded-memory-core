ALTER TABLE tasks DROP CONSTRAINT IF EXISTS check_status;

ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_status_check;

ALTER TABLE tasks ADD CONSTRAINT tasks_status_check CHECK (
  status IN (
    'awaiting_adult_review',
    'approved',
    'rejected',
    'revision_requested'
  )
);
