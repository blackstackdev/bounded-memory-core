# Application

The v0.7.0 Node.js 22 and TypeScript application implements Pathfinder
evidence persistence, deterministic Programme Builder and Duty Checker relays,
the adult decision gate, immutable linked revisions, and approved-only vector
recall defined in `../docs/ROADMAP.md`.

## Commands

```powershell
npm install
npm run check
npm test
npm run dev
npm run package:lambda
```

`npm run dev` uses temporary in-memory persistence. After private database
configuration, use:

```powershell
npm run db:migrate
npm run db:grant-runtime
npm run db:configure-runtime
npm run db:smoke-runtime
npm run db:smoke
npm run dev:db
```

`npm run db:grant-runtime` is idempotent. It applies and verifies the bounded
Lambda SQL identity without printing any database password.

`npm run db:configure-runtime` privately combines the copied
`scoutos_runtime` URL, saved password, and existing CA certificate in the
ignored `app/.env.lambda.local`. `npm run db:smoke-runtime` proves the runtime
can select, insert, and update while delete and create remain denied; its write
fixture is rolled back.

The application never reads or stores real youth data and has no
Scouts.Digital integration.

`npm run package:lambda` bundles the same application handler used locally,
smoke-tests it with Lambda Function URL fixtures, and writes an ignored
console-upload zip. No AWS resource or paid call is created by that command.
See `../docs/AWS_LAMBDA_DEPLOYMENT.md`.

CockroachDB Cloud Managed MCP is configured outside the application as a
cluster-scoped, `mcp:read` OAuth inspection path. It never receives the
application SQL password. See `../docs/MANAGED_MCP.md`.

The default `prototype-hash-embed-v1` driver is deterministic and free. It
validates the memory pipeline but is not a semantic model. The included Titan
V2 adapter remains disabled until Bedrock permissions, live pricing, and first
paid invocation are explicitly approved.

The two downstream relays are also deterministic in v0.5.0. Their structured
JSON contracts prove evidence-bounded handoffs, persistence, adult review, and
recall before paid Bedrock reasoning is introduced. When an adult requests
revision, the application creates one linked child task, carries the feedback
into both relays, and keeps that child pending until a fresh decision.
