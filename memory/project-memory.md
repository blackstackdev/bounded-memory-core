# Bounded Memory Core

Project purpose: Fresh CockroachDB x AWS hackathon prototype proving
human-governed agent memory for scouting.

Current version: 0.7.0

Current status: Pathfinder evidence, structured Programme Builder and Duty
Checker relays, the adult decision gate, linked revision reruns, and
approved-only 256-dimension vector recall are complete locally and verified
against the live CockroachDB Cloud Basic cluster. Cluster-scoped Managed MCP
inspection is also live under an explicit `mcp:read` OAuth grant.
The same application handler now runs locally and in the live
`scoutos-memory-core-demo` Lambda in AWS `us-east-1`. A synchronous health
fixture returns HTTP `200` with CockroachDB persistence and the AWS Lambda
runtime. Its public buffered Function URL, same-origin interface, three-day
CloudWatch retention, and fictional acceptance flow are verified.
The separate live `scoutos_runtime` SQL login now passes the checked-in
least-privilege verifier.
Public negative-path checks also pass: required-field validation blocks empty
briefs and missing supplied source text without replacing the stored task, and
a rejected climbing fixture remains excluded from approved-only recall.

The web explanation, project documentation, overview PDF, and timed demo
narration now share one judge-facing story: Scouts.Digital today, intelligent
scouting operations tomorrow, and Bounded Memory Core as the proof between
them.

Last shipped build: None; v0.7.0 is a development prototype.

Main files:

- `README.md`
- `docs/README.md`
- `docs/ARCHITECTURE.md`
- `docs/ROADMAP.md`
- `output/pdf/Bounded-Memory-Core-Hackathon-Overview.pdf`
- `docs/DEMO_SCRIPT.md`
- `memory/decisions.md`
- `app/src/local-server.ts`
- `app/src/web-app.ts`
- `app/src/lambda-handler.ts`
- `app/src/repositories/cockroach.ts`
- `app/migrations/001_foundation.sql`
- `app/migrations/002_adult_decisions.sql`
- `app/migrations/003_approved_vector_memory.sql`
- `app/migrations/004_structured_relays.sql`
- `app/migrations/005_linked_revisions.sql`
- `app/src/embeddings.ts`
- `app/src/relays.ts`
- `infra/lambda/template.json`
- `infra/cockroach/runtime-grants.sql`
- `scripts/configure-lambda-runtime.ps1`
- `scripts/copy-lambda-env-value.ps1`
- `app/src/database/smoke-runtime.ts`
- `docs/AWS_LAMBDA_DEPLOYMENT.md`

Important decisions:

- Bounded Memory Core is the public prototype name.
- The subtitle is `Human-Governed Agent Memory for Scouting`.
- Existing `scoutos_*` cloud identifiers remain legacy technical names until
  after the hackathon so the live proof is not destabilised.
- This repository is a separate, newly built hackathon prototype.
- The prototype demonstrates one fictional Scout programme-planning workflow.
- CockroachDB Vector Indexing and Managed MCP are the two required database
  tools.
- AWS Lambda and Amazon Bedrock are the initial AWS services.
- No real youth data or private Scouts.Digital integration is permitted.
- v0.1.0 proves deterministic extraction and persistence before Bedrock
  reasoning is introduced.
- v0.2.0 permits one immutable adult verdict per task; only approved evidence
  becomes eligible for future trusted recall.
- v0.3.0 stores vectors only after approval, filters recall by approval and
  embedding model, and exposes source provenance with every match.
- v0.4.0 persists deterministic programme-plan and duty-check relay events,
  approves or excludes them as one adult-controlled task, and makes approved
  relay outputs available to future recall.
- v0.5.0 creates one immutable linked child after a revision request, carries
  the adult feedback into both relays, and requires fresh approval before the
  child can enter recall.
- v0.5.1 adds judge-facing product context without changing the locked
  prototype boundary or claiming a live Scouts.Digital integration.
- v0.6.0 adds cluster-scoped, read-only Managed MCP inspection of the same live
  memory without sharing application SQL credentials.
- v0.7.0 adds a shared local-and-Lambda handler, a verified Node.js 22 Function
  URL archive, reserved concurrency `1`, a 15-second timeout, 256 MB memory,
  three-day logs, and no Bedrock permission.
- The deterministic vector provider is the free default; the Titan V2 adapter
  is present but no paid Bedrock invocation has occurred.
- Titan V2 pricing is reviewed at USD 0.00002 per 1,000 input tokens in
  `us-east-1`; the one-model `bedrock:InvokeModel` policy is ready, but the
  first paid call still requires explicit approval.
- Deterministic structured relays prove handoff contracts before paid Bedrock
  reasoning is enabled.
- Secrets live only in ignored `app/.env.local`.

Current blockers:

- AWS rejected reserved concurrency `1` because this new account has a
  concurrency quota of `10` and the service requires at least `100` unreserved
  concurrency. The live function currently uses the account-wide cap, and
  provisioned concurrency remains off.
- The first paid Titan V2 embedding call requires explicit approval of the
  one-call, sub-1,000-token fixture.
- The CockroachDB Basic-cluster allowlist intentionally retains its default
  `0.0.0.0/0` rule for the fictional-data demo because Lambda egress is
  dynamic. It must be removed after the demo and is forbidden for real data.

Next tasks:

1. Record Devpost registration status and use the public repository at
   `https://github.com/blackstackdev/bounded-memory-core`.
2. Obtain explicit approval for one sub-1,000-token Titan V2 call, then stop
   after validating its 256-dimension response.
3. Record the sub-three-minute video.
4. Complete the Devpost submission.

Latest verification:

- `npm run check` passes.
- All 14 automated tests pass across 5 test files.
- The Lambda bundle and portable zip build reproducibly; packaged Function URL
  fixtures serve health and the application page.
- The infrastructure reference parses with deterministic embeddings, 256 MB,
  a 15-second timeout, reserved concurrency `1`, and no Bedrock permission.
- The live `scoutos-memory-core-demo` Lambda uses Node.js 22, x86_64, 256 MB,
  a 15-second timeout, deterministic embeddings, and the private
  `scoutos_runtime` connection.
- A synchronous live `GET /api/health` fixture returns HTTP `200`,
  `persistence: "cockroachdb"`, and `runtime: "aws-lambda"`.
- The public Function URL uses auth type `NONE`, buffered responses, and no
  cross-origin configuration. The public page loads and identifies
  CockroachDB persistence.
- The public fictional flow passed revision request, linked child creation,
  fresh child approval, and approved-only recall. The original stayed
  untrusted while pending, and the approved child returned five vector matches
  with approval state and provenance. The page explicitly identified the
  deterministic provider and no Bedrock charge.
- Public negative-path checks passed: empty planning goals and missing supplied
  source text were blocked by required-field validation without replacing the
  stored task. A uniquely labelled climbing fixture was rejected across all
  relay events, and a targeted climbing-equipment query returned five approved
  matches without exposing the rejected fixture.
- CloudWatch retention is three days.
- CockroachDB migrations `001` through `005` apply idempotently.
- CockroachDB Managed MCP lists the live database, prototype tables, task schema,
  and aggregate statuses under an explicit `mcp:read` OAuth grant.
- `npm run db:grant-runtime` passes twice with no admin role, no system
  privileges, no schema creation, and only `SELECT`, `INSERT`, and `UPDATE` on
  `tasks`, `memory_events`, and `decisions`.
- The private runtime setup and clipboard PowerShell helpers parse, type
  checking and all 14 tests pass, and `app/.env.lambda.local` is ignored. A
  live transactional smoke selected, inserted, and updated as
  `scoutos_runtime`; `DELETE` and `CREATE` were denied, and rollback left zero
  persistent probe rows.
- Live smoke: the original revision-requested task remains excluded, the
  linked child persists 5 events and 1 fresh approval, and 5 approved recall
  matches return only the child.
- Browser flow passes revision request, linked rerun, fresh approval, and
  approved-only recall with no console warnings or errors and no mobile or
  desktop horizontal overflow.
- Judge-context browser QA passes at 1280 x 720 and 390 x 844 with three
  context cards, a visible fictional-data boundary, no horizontal overflow, and
  no console warnings or errors.
- The refreshed nine-page overview PDF renders without clipping, contains
  selectable text on every page, and carries the current 12-test,
  five-migration, linked-revision proof.
