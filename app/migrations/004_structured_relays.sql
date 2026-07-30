ALTER TABLE memory_events DROP CONSTRAINT IF EXISTS check_role;

ALTER TABLE memory_events DROP CONSTRAINT IF EXISTS memory_events_role_check;

ALTER TABLE memory_events ADD CONSTRAINT memory_events_role_check CHECK (
  role IN ('pathfinder', 'programme_builder', 'duty_checker')
);

ALTER TABLE memory_events DROP CONSTRAINT IF EXISTS check_event_kind;

ALTER TABLE memory_events DROP CONSTRAINT IF EXISTS memory_events_event_kind_check;

ALTER TABLE memory_events ADD CONSTRAINT memory_events_event_kind_check CHECK (
  event_kind IN ('evidence', 'programme_plan', 'duty_check')
);
