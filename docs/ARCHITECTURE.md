# Architecture

## Components

### Web and orchestration

AWS Lambda serves the small web interface and runs the bounded three-agent
workflow through the same shared handler as the local Node.js server. A Lambda
Function URL is the preferred first deployment path to avoid an unnecessary
API gateway.

### Agent reasoning

Amazon Bedrock will provide one economical text model used with three distinct
role contracts:

- Pathfinder: evidence extraction only.
- Programme Builder: retrieval-assisted planning.
- Duty Checker: claim-to-evidence and feasibility checking.

Amazon Bedrock can provide Titan Text Embeddings V2 at 256 dimensions after
explicit activation. Until then, a deterministic 256-dimension provider proves
the same persistence and retrieval contract without paid inference.

Version 0.5.0 implements deterministic versions of the three role
contracts. Pathfinder emits bounded evidence events. Programme Builder emits a
structured two-hour plan referencing those events and any adult-approved
memories. Duty Checker emits support checks and an adult question, never an
approval. This proves the relay, persistence, and trust contracts before
Bedrock-generated reasoning is enabled.

When an adult requests revision, the service leaves the original task and
decision immutable and creates one linked child task. The child records
`parent_task_id`, an incremented `revision_number`, and the adult feedback.
Programme Builder and Duty Checker receive that same revision context. All
child events start pending and require their own adult decision, so revision
lineage never inherits trust.

### Persistent memory

CockroachDB Cloud stores tasks, append-only evidence, programme-plan, and
duty-check events, plus human decisions. Distributed Vector Indexing retrieves
related approved events.

### Operational inspection

CockroachDB Cloud Managed MCP Server is scoped to the prototype cluster through
the `mcp-cluster-id` header and authorized with only the `mcp:read` OAuth scope.
It provides a separate natural-language inspection path for tasks, evidence,
relays, and decisions without receiving the application's SQL credentials.

## Minimum Data Model

### tasks

- id
- question
- fictional_constraints
- status
- parent_task_id
- revision_number
- revision_feedback
- created_at
- updated_at

### memory_events

- id
- task_id
- role
- event_kind
- content
- source_url
- source_hash
- approval_state
- embedding
- embedding_model
- embedded_at
- created_at

### decisions

- id
- task_id
- verdict
- feedback
- revision
- created_at

## Safety Controls

- HTTPS URLs only.
- Block private, loopback, and link-local network targets.
- Limit source count, response size, redirects, and fetch duration.
- Store extracted evidence rather than complete copyrighted pages.
- Use a least-privileged application database user.
- Use a separate read-only identity for MCP inspection.
- Keep secrets in cloud configuration, never source control.
- Cap concurrency and model usage for cost control.
- Filter recall to approved evidence and the query's embedding model.
