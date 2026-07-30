# Known Issues

## Titan semantic-quality validation is pending

Severity: Expected for v0.5.0

Status: Open

Fix plan: Verify the live Titan V2 price and least-privilege AWS permission,
obtain explicit approval for the first paid invocation, then re-embed a bounded
fixture set and compare semantic recall quality.

## Public working name conflicts with existing products

Severity: Blocking for repository publication

Status: Resolved 2026-07-30

Finding: `ScoutOS` is already used by scout-group management software at
`https://scoutos.com.ar/`, an AI platform at `https://www.scoutos.com/`, and
the GitHub organisation at `https://github.com/scoutos`.

Resolution: Raiden approved `Bounded Memory Core` as the public name with the
subtitle `Human-Governed Agent Memory for Scouting`. The
`blackstackdev/bounded-memory-core` GitHub slug was unused when checked on
2026-07-30. Already-deployed `scoutos_*` database identities and the legacy
Lambda resource name remain technical identifiers so the verified live demo is
not destabilised.

## Runtime database login

Severity: High before deployment

Status: Resolved 2026-07-30

Resolution: Created `scoutos_runtime`, removed its initial `admin` membership,
revoked inherited `CREATE` on the public schema, and verified twice that it has
no system privileges and only `SELECT`, `INSERT`, and `UPDATE` on the three
application tables.

## Public Lambda acceptance

Severity: Blocking for hackathon deployment

Status: Resolved 2026-07-30

Managed MCP was completed in v0.6.0 with a cluster-scoped `mcp:read` OAuth
grant and live aggregate inspection.

The v0.7.0 archive is deployed publicly through `scoutos-memory-core-demo` in
AWS `us-east-1`. Node.js 22, x86_64, 256 MB memory, a 15-second timeout, the
private runtime environment, three-day CloudWatch retention, a
CockroachDB-backed HTTP `200` health check, and the buffered same-origin
Function URL are verified.

The public fictional-data flow passed initial adult review, revision request,
linked child creation, fresh child approval, and approved-only vector recall
with provenance. The original remained excluded from trusted recall while
revision was pending.

The public empty-brief and missing-supplied-source paths were blocked by native
required-field validation without replacing the prior stored task. A uniquely
labelled rejected fixture remained rejected across its relay events and did not
appear in a targeted approved-memory search. Because this bounded prototype
accepts supplied text rather than fetching URLs, this is the honest
failed-source boundary and not an autonomous web-fetch claim.

The new account concurrency quota is `10`. AWS rejected reserved concurrency
`1` because the service requires at least `100` unreserved concurrency, so the
live function uses the account-wide cap. Provisioned concurrency remains off.

The CockroachDB allowlist was reviewed on 2026-07-30 and retains its default
`0.0.0.0/0` rule only for the fictional-data prototype because Basic Lambda
egress is not fixed without additional networking.

Remaining teardown action: remove the Function URL and broad database rule
when the fictional public demo is no longer required.

## Live Scouts.Digital integration is intentionally absent

Severity: Not a defect

Status: Accepted boundary

Fix plan: Consider only after the hackathon and only with formal authorisation
and an approved integration method.
