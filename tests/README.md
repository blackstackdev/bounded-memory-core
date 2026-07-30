# Tests

Executable TypeScript tests currently live beside the Node package in
`../app/tests/`. This root folder records the acceptance suite that later spans
local, CockroachDB, AWS, and browser verification.

Current automated coverage:

- normal fictional programme brief;
- empty brief;
- task creation, evidence extraction, and task replay over HTTP;
- structured Programme Builder and Duty Checker relay contracts;
- persistence and replay of all three agent roles;
- approve and revision state transitions;
- linked-revision eligibility, idempotency, lineage, and feedback propagation;
- required feedback and duplicate-decision protection;
- adult decision and evidence-trust replay over HTTP;
- approved-memory recall over HTTP;
- pending and rejected evidence excluded from recall;
- page reload recovers durable task and decision state in live CockroachDB mode.
- Lambda Function URL event mapping, base64 request decoding, static delivery,
  and validation errors;
- the packaged Lambda handler serves health and the application page.

Current result: 5 test files and 14 automated tests pass in v0.7.0. The live
CockroachDB smoke test additionally verifies an immutable original task, one
linked revision with 5 pending events, a fresh adult approval, and 5 recall
matches belonging only to the approved child.

Planned acceptance coverage:

- unreachable public source;
- source without adequate evidence;
- Titan semantic-quality retrieval after explicit Bedrock activation;
- read-only MCP identity cannot write.
