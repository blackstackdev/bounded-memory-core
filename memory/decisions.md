# Decisions

## 2026-07-28 — Prototype relationship

Decision: ScoutOS is the future full product. ScoutOS Memory Core is a separate
hackathon prototype proving its persistent-memory and structured-relay foundation.

Reason: This preserves the larger vision while keeping the entry newly built,
bounded, and demonstrable.

Tradeoff: The prototype will not represent the full ScoutOS experience.

## 2026-07-28 — Demonstration workflow

Decision: Demonstrate one fictional Scout programme-planning workflow with
Pathfinder, Programme Builder, Duty Checker, and an adult approval gate.

Reason: It proves memory, handoffs, evidence, and human control in one coherent
story.

Tradeoff: Autonomous web search and other ScoutOS modes remain parked.

## 2026-07-28 — Data boundary

Decision: Use public sources and fictional or anonymised constraints only.

Reason: Youth privacy and Scouts.Digital access controls are non-negotiable.

Tradeoff: The prototype cannot demonstrate live official-record integration.

## 2026-07-28 — Required tools

Decision: Use CockroachDB Distributed Vector Indexing and Cloud Managed MCP,
with AWS Lambda and Amazon Bedrock.

Reason: Each integration has a visible, meaningful job in the prototype and
meets the validated hackathon requirements.

Tradeoff: The cloud-dependent prototype is an explicit exception to CrabDen's
normal offline-first standard.

## 2026-07-29 — Deterministic Pathfinder first

Decision: Prove the first Pathfinder task with deterministic extraction before
adding Amazon Bedrock reasoning.

Reason: This validates the task contract, evidence trail, persistence, and
reload behaviour without nondeterminism or paid model calls.

Tradeoff: The first slice demonstrates bounded evidence extraction rather than
model-generated reasoning.

## 2026-07-29 — Private local database configuration

Decision: Store the CockroachDB connection only in ignored `app/.env.local`,
created through hidden PowerShell password prompts.

Reason: Database credentials must not appear in the repository, terminal
history, screenshots, or chat.

Tradeoff: Each trusted development machine requires its own local setup.

## 2026-07-29 — One immutable adult verdict

Decision: Each Pathfinder task accepts one approve, reject, or request-revision
verdict. A second verdict is rejected instead of overwriting the audit trail.

Reason: Human control is credible only when the original decision remains
visible and tamper-evident at the application level.

Tradeoff: A revision request requires a separate linked task and fresh adult
decision instead of changing the original task in place.

## 2026-07-29 — Trust-state mapping

Decision: Approval marks evidence approved, rejection marks it rejected, and a
revision request leaves it pending. Only approved evidence may become eligible
for future semantic recall.

Reason: Revision preserves the original evidence for audit without accidentally
promoting it to trusted memory.

Tradeoff: Eligibility is recorded now, but vector indexing and recall are not
implemented yet.

## 2026-07-29 — Compatible deterministic vector proof first

Decision: Store 256-dimension vectors only for adult-approved evidence and
filter recall by both approval state and embedding model. Use a deterministic
provider by default while keeping an opt-in Titan Text Embeddings V2 adapter.

Reason: This proves the CockroachDB vector index, persistence, retrieval,
provenance, and rejection boundary without silently spending AWS credits.

Tradeoff: The current provider supports repeatable lexical similarity, not a
claim of production semantic quality. Titan activation and semantic evaluation
remain a separate approved brick.

## 2026-07-29 — Deterministic structured relays before Bedrock reasoning

Decision: Implement Programme Builder and Duty Checker as deterministic,
structured JSON relays before enabling Bedrock-generated reasoning.

Reason: This proves the three-role handoff, evidence references, approved-memory
boundary, persistence, adult gate, and recall behaviour without paid or
nondeterministic inference.

Tradeoff: The relay outputs are credible workflow contracts, not a claim of
model reasoning quality. Bedrock activation remains a separately approved
brick.

## 2026-07-30 — Immutable linked revisions

Decision: A revision-requested task may create one idempotent child task. The
child increments the revision number, records its parent and the adult
feedback, passes that feedback into both downstream relays, and begins pending.

Reason: The prototype must show that adult feedback changes the next handoff
without overwriting history or inheriting approval from an earlier draft.

Tradeoff: Revision branching is deliberately limited to one child per parent;
parallel alternatives and arbitrary revision trees remain outside this
prototype.

## 2026-07-30 - Managed MCP authorization

Decision: Configure CockroachDB Cloud Managed MCP as a cluster-scoped,
OAuth-authorized inspection path with only the `mcp:read` scope.

Reason: Judges need a natural-language view of the same persistent memory, but
the inspection path must remain separate from the application SQL credentials
and must not receive write authorization.

Tradeoff: The Managed MCP server catalogue may advertise write-capable tool
names even under a read-only grant, so the recorded proof relies on explicit
OAuth scope and successful read operations without using database mutation.

## 2026-07-30 - Bedrock first-call cost gate

Decision: Restrict the initial Titan V2 test to one fictional input under 1,000
tokens, one `bedrock:InvokeModel` call, 256 normalized dimensions, and the
single model ARN in `us-east-1`.

Reason: The current USD 0.00002 per 1,000-token rate makes the test extremely
small, but any paid model use still needs explicit human authorization and a
least-privilege runtime policy.

Tradeoff: The gate proves access and response shape only. It does not authorize
bulk re-embedding, agent reasoning, or ongoing model use.

## 2026-07-30 - Shared cost-bounded Lambda runtime

Decision: Run the local server and Lambda Function URL through one shared web
handler. Package Node.js 22 with 256 MB memory, a 15-second timeout, reserved
concurrency `1`, three-day logs, deterministic embeddings, and no Bedrock
permission.

Reason: AWS deployment must prove the existing agent workflow rather than fork
it, while limiting scaling and preserving the no-spend Bedrock gate.

Tradeoff: Reserved concurrency throttles scale but is not a hard dollar cap.
The public Function URL still requires budget alerts, monitoring, and a clear
emergency-stop procedure.

## 2026-07-30 - Separate Lambda database identity

Decision: Deploy with a new `scoutos_runtime` SQL user that receives only
`SELECT`, `INSERT`, and `UPDATE` on `tasks`, `memory_events`, and `decisions`.
Keep schema ownership and migrations with the existing private identity.

Reason: A public demo function must not be able to create, alter, drop, or
delete database objects.

Tradeoff: Raiden must create one additional private SQL credential and the
Basic-cluster allowlist still needs explicit review because Lambda egress is
dynamic without paid private networking.

## 2026-07-30 - Runtime inherited-privilege hardening

Decision: Revoke the console-created `admin` membership from
`scoutos_runtime`, revoke `CREATE` from the inherited `public` schema role,
grant the runtime explicit schema `USAGE`, and verify effective role, system,
schema, and table privileges idempotently before deployment.

Reason: Direct table grants alone did not reveal that the newly created login
initially inherited full cluster administration and public schema creation.

Tradeoff: Schema creation is no longer available through the generic `public`
role on this dedicated cluster; migration ownership remains with the existing
private administrative identity.

## 2026-07-30 - Temporary public database network rule

Decision: Keep the Basic cluster's default `0.0.0.0/0` allowlist entry only
for the fictional-data hackathon prototype so the Lambda Function URL can
connect without paid fixed-egress networking. Remove it when the public demo is
retired.

Reason: Basic Lambda egress is dynamic, while the bounded prototype must prove
a live AWS-to-CockroachDB path. The runtime SQL login now has no admin, system,
schema-creation, delete, or drop capability.

Tradeoff: The database endpoint remains reachable from all networks and is
therefore exposed to denial-of-service and password-attack risk. This is not an
acceptable production or real-youth-data configuration.
