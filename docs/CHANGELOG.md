# Changelog

## v0.7.0 - 2026-07-30

Added:

- A shared web application handler used by both the local Node.js server and
  AWS Lambda.
- A Lambda Function URL adapter with base64-body decoding and structured error
  responses.
- Reproducible esbuild packaging, packaged-handler smoke checks, and an ignored
  console-upload zip.
- A cost-bounded SAM/CloudFormation reference using Node.js 22, 256 MB, a
  15-second timeout, reserved concurrency `1`, and three-day logs.
- A public-safe console deployment, acceptance, emergency-stop, and teardown
  runbook.
- A separate `scoutos_runtime` grant script limited to `SELECT`, `INSERT`, and
  `UPDATE` on the three application tables.
- An idempotent runtime-grant verifier covering inherited roles, system
  privileges, schema privileges, and table privileges.
- A private Lambda-runtime setup helper, non-printing clipboard helper, and
  transactional runtime-credential smoke check.
- Two Lambda adapter tests, bringing the suite to 14 automated tests.

Changed:

- Renamed the public project from ScoutOS Memory Core to Bounded Memory Core,
  with the subtitle `Human-Governed Agent Memory for Scouting`.
- Kept already-deployed `scoutos_*` database and Lambda identifiers unchanged
  as legacy technical names so the verified live demonstration remains stable.
- CockroachDB can load its public root certificate from a base64 Lambda
  environment variable without committing it.
- Static and API responses share consistent no-store and browser-hardening
  headers.
- The live `scoutos_runtime` identity had its console-created `admin`
  membership removed, and `CREATE` was revoked from the inherited `public`
  schema role.

Verified:

- Type checking and all 14 automated tests pass.
- The production bundle serves health and the application page through
  packaged Function URL fixtures.
- The deployment archive is created locally without invoking AWS or Bedrock.
- The live `scoutos-memory-core-demo` Lambda in `us-east-1` uses Node.js 22,
  x86_64, 256 MB memory, a 15-second timeout, deterministic embeddings, and
  the private least-privilege runtime credential.
- A synchronous `GET /api/health` fixture returned HTTP `200` with
  `persistence: "cockroachdb"` and `runtime: "aws-lambda"`.
- The public Function URL is live with auth type `NONE`, buffered responses,
  same-origin CORS left disabled, and three-day CloudWatch log retention.
- The public page loaded from Lambda, displayed CockroachDB persistence, and
  completed the fictional acceptance flow: initial adult review, revision
  request, linked child, fresh child approval, and five approved-only vector
  matches with provenance.
- The revision-requested original remained excluded from trusted recall until
  its revised child received a fresh adult approval.
- Public negative-path checks passed: empty planning goals and missing supplied
  source text were blocked by required-field validation without replacing the
  stored task; a uniquely labelled climbing fixture was rejected across its
  relay events and remained absent from approved-memory recall.
- Two consecutive runtime-grant checks prove no admin role, no system
  privileges, no schema creation, and only `SELECT`, `INSERT`, and `UPDATE` on
  the three application tables.
- Both PowerShell helpers parse, type checking passes, all 14 tests pass, and
  the private Lambda environment path is ignored by Git.
- The live `scoutos_runtime` credential passed a transactional smoke:
  `SELECT`, `INSERT`, and `UPDATE` succeeded; `DELETE` and `CREATE` were
  denied; and rollback left zero persistent probe rows.

Known Issues:

- The new AWS account has an account concurrency quota of `10`. AWS rejected
  reserved concurrency `1` because it requires at least `100` unreserved
  concurrency, so the live function currently uses the account-wide cap.
- The temporary CockroachDB `0.0.0.0/0` allowlist rule must be removed when the
  fictional public demo is retired.
- No paid Titan V2 call has occurred.

## v0.6.0 - 2026-07-30

Added:

- A cluster-scoped CockroachDB Cloud Managed MCP configuration using OAuth with
  only the `mcp:read` scope.
- A public-safe setup and judge-demonstration guide that never contains the
  real cluster identifier, OAuth credentials, or SQL connection string.
- A reviewed Titan V2 activation gate and IAM policy granting only
  `bedrock:InvokeModel` on the one 256-dimension embedding model.

Verified:

- Managed MCP listed `defaultdb`, the `tasks`, `memory_events`, and `decisions`
  tables, and the `tasks` schema.
- An aggregate-only query returned 6 approved, 4 awaiting-review, and 1
  revision-requested task without exposing row-level data.
- No write tool reached the database and no database mutation was used as
  authorization proof.

Known Issues:

- Lambda and paid Bedrock model invocation remain deliberately unfinished.
- The first paid Titan call remains blocked pending explicit approval of the
  one-call, sub-1,000-token, maximum-USD-0.00002 fixture.
- The MCP server catalogue can advertise write-capable tool names under a
  read-only grant; the configured OAuth scope remains explicitly `mcp:read`.

## v0.5.1 - 2026-07-30

Added:

- A judge-facing "Why this exists" webpage section that distinguishes
  Scouts.Digital today, intelligent scouting operations tomorrow, and the
  bounded memory proof.
- A timed sub-three-minute demo narration with screen directions and an honest
  integration-status close.
- The same product context and explicit fictional-data boundary in the root and
  prototype-contract documentation.

Changed:

- Refreshed the project overview PDF with the current three-relay, linked
  revision, 12-test, and five-migration proof.
- Strengthened the explanation that Scouts.Digital is context only and is not
  connected to, scraped by, or modified by the prototype.

Verified:

- Type checking and all 12 automated tests pass.
- Desktop and mobile browser QA show the new context without console errors or
  horizontal overflow.
- The refreshed PDF renders cleanly and retains selectable text.

Known Issues:

- Lambda, read-only Managed MCP, and paid Bedrock model invocation remain
  deliberately unfinished.

## v0.5.0 - 2026-07-30

Added:

- Linked revision tasks with immutable parent lineage, revision number, and
  the adult's recorded feedback.
- CockroachDB migration `005_linked_revisions.sql`.
- A revision API and browser action that rerun Programme Builder and Duty
  Checker against the adult request.
- Focused service and HTTP tests for revision eligibility, idempotency,
  lineage, feedback propagation, and approved-only recall.

Changed:

- Programme Builder and Duty Checker now display and persist the revision
  context they received.
- A requested revision creates at most one child task and never overwrites the
  original task or decision.
- The child begins with pending events and must pass a new adult gate before
  any revised event enters trusted recall.

Verified:

- Type checking and all 12 automated tests pass.
- Migrations `001` through `005` apply idempotently to the live CockroachDB
  Cloud Basic cluster.
- The live smoke test proves the original remains excluded while the approved
  revision returns five trusted recall matches.
- The browser workflow passes request revision, linked rerun, fresh approval,
  and approved-only recall with no console warnings or desktop/mobile
  horizontal overflow.

Known Issues:

- Programme Builder and Duty Checker remain deterministic workflow proofs;
  Bedrock reasoning is deliberately disabled.
- Lambda and read-only Managed MCP remain unimplemented.

## v0.4.0 - 2026-07-29

Added:

- A deterministic Programme Builder relay that emits a structured two-hour
  fictional programme with evidence and approved-memory references.
- A deterministic Duty Checker relay that records support checks, gaps, and an
  explicit adult-review question without approving its own result.
- Agent role and memory-event kind contracts for Pathfinder evidence,
  programme plans, and duty checks.
- CockroachDB migration `004_structured_relays.sql`.
- Browser rendering for structured programme and duty-check events.
- Focused relay contract tests.

Changed:

- Task persistence and replay now use the broader `events` contract instead of
  evidence-only records.
- Adult approval embeds all events in the approved task, while rejected and
  revision-requested events remain excluded from trusted recall.
- Approved-memory retrieval can return Pathfinder, Programme Builder, and Duty
  Checker events with role and event-kind provenance.
- The live smoke test now verifies five persisted relay events and five
  approved recall matches.

Verified:

- Type checking and all nine automated tests pass.
- Migrations `001` through `004` apply idempotently to the live CockroachDB
  Cloud Basic cluster.
- The live database smoke test passes with one decision record and five
  approved recall matches.
- The browser workflow passes from brief through all three roles, adult
  approval, and approved-only recall, with no console warnings or errors.

Known Issues:

- Programme Builder and Duty Checker prove the relay contracts
  deterministically; Bedrock reasoning remains deliberately disabled.
- A request-revision verdict does not yet launch a new relay pass.
- Lambda and Managed MCP remain unimplemented.

## v0.3.0 - 2026-07-29

Added:

- A 256-dimension embedding provider contract with deterministic and Amazon
  Titan Text Embeddings V2 implementations.
- CockroachDB vector columns, embedding provenance, and a cosine vector index.
- Approved-memory recall service and HTTP endpoint.
- Browser recall panel with approval, source, source hash, model, and similarity.
- Automated pending/rejected exclusion coverage.
- A nine-page project and hackathon overview PDF covering purpose, completed
  work, architecture, trust controls, verification, requirements, and remaining
  submission work.

Changed:

- Adult approval now stores embeddings in the same decision transaction.
- Recall filters by approved state and embedding model.
- Live database smoke verification now proves approved vector recall.

Fixed:

- The migration runner executes cluster settings separately from schema
  statements as required by CockroachDB.

Known Issues:

- The default deterministic provider validates vector mechanics but does not
  claim semantic quality.
- Titan V2 is coded but deliberately disabled pending explicit cost and AWS
  permission approval.
- Programme Builder, Duty Checker, Lambda, and Managed MCP remain unimplemented.

## v0.2.0 - 2026-07-29

Added:

- Persistent adult approve, reject, and request-revision decisions.
- Decision audit records returned with each stored task.
- Visible evidence trust states and adult feedback in the browser interface.
- CockroachDB migration for decided task statuses.
- Automated approval, revision, validation, duplicate-decision, and HTTP tests.

Changed:

- Approved evidence becomes eligible for future trusted recall.
- Rejected evidence is excluded, while revision-requested evidence remains
  pending and untrusted.
- Live smoke verification now persists and recovers an adult approval.

Fixed:

- Removed both possible CockroachDB names for the original task-status
  constraint during migration.
- Preserved server validation feedback after decision controls are re-enabled.

Known Issues:

- Approved-memory vector retrieval is not implemented yet.
- Pathfinder still uses deterministic extraction rather than Bedrock.
- Programme Builder, Duty Checker, Lambda, and Managed MCP remain unimplemented.

## v0.1.0 - 2026-07-29

Added:

- Node.js 22 and TypeScript application with a one-page fictional programme
  brief.
- Deterministic Pathfinder evidence extraction from bounded supplied text.
- In-memory and CockroachDB persistence adapters.
- CockroachDB foundation migration for tasks, memory events, and decisions.
- Private hidden-input database configuration helper.
- Type, service, HTTP workflow, and live CockroachDB smoke verification.

Changed:

- Advanced the prototype from a planning scaffold to its first executable
  vertical slice.
- Recorded the secure AWS and CockroachDB account foundation.

Fixed:

- Ensured the empty result state disappears after Pathfinder produces evidence.
- Corrected the test harness location and ephemeral-port status output.

Known Issues:

- Pathfinder is deterministic and does not use Bedrock yet.
- Vector embeddings, approved-memory recall, the two remaining agent relays,
  adult decisions, Lambda deployment, and Managed MCP remain unimplemented.

## v0.0.1 - 2026-07-28

Added:

- Fresh hackathon prototype repository scaffold.
- Locked prototype contract and ScoutOS separation.
- Architecture, roadmap, feature ledger, and safety boundaries.
- Demo acceptance criteria and MIT licence.

Changed:

- Reframed the earlier generic Agent Web Memory concept as the memory-and-relay
  prototype beneath the future ScoutOS.

Fixed:

- Prevented accidental scope expansion into the full ScoutOS or private
  Scouts.Digital integration.

Known Issues:

- No executable application exists.
- AWS and CockroachDB accounts are not configured.
- The public project name remains unscreened.
