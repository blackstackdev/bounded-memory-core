# Features

| Feature | Status | User value | Notes |
| --- | --- | --- | --- |
| Fictional programme brief | Complete in v0.1.0 | Gives agents one bounded planning goal | No real member data |
| Pathfinder evidence extraction | Prototype in v0.1.0 | Grounds plans in supplied public text | Deterministic proof; Bedrock reasoning is not connected yet |
| Approved-memory retrieval | Prototype in v0.3.0 | Avoids repeating approved evidence while preserving provenance | Live CockroachDB cosine vector index; deterministic provider proves mechanics, Titan activation remains pending |
| Programme Builder relay | Prototype in v0.4.0 | Produces a source-aware two-hour proposal | Deterministic structured JSON; accepts only bounded Pathfinder evidence and approved memories |
| Duty Checker relay | Prototype in v0.4.0 | Exposes support gaps and feasibility questions | Deterministic structured JSON; always requires adult review and cannot approve its own result |
| Adult decision gate | Complete in v0.2.0 | Keeps the leader in control | One persistent approve, reject, or revise verdict; duplicate decisions blocked |
| Linked revision rerun | Complete in v0.5.0 | Turns adult feedback into a traceable second pass | Immutable parent, one idempotent child, feedback in both relays, and a fresh adult gate |
| Memory replay | Complete for tasks, revisions, all three agent roles, decisions, and approved vector matches in v0.5.0 | Makes handoffs, evidence, adult control, and recall auditable | Live CockroachDB revision smoke test passed while the unapproved original stayed excluded |
| Read-only MCP audit | Complete in v0.6.0 | Lets judges inspect live memory naturally | Cluster-scoped OAuth with `mcp:read`; live database, table, schema, and aggregate-query proof |
| AWS Lambda public runtime | Live in v0.7.0 | Hosts the same bounded workflow on AWS | Public buffered Function URL, CockroachDB persistence, three-day logs, and fictional acceptance flow verified; account quota `10`, provisioned concurrency off |
