# AWS Lambda Deployment Gate

Bounded Memory Core v0.7.0 is packaged for a Node.js 22 Lambda Function URL.
The public Function URL, live CockroachDB health check, three-day log
retention, and fictional workflow acceptance are verified.

## What the package does

- serves the same interface and API as the local Node.js server;
- connects to the existing CockroachDB Cloud cluster;
- keeps the application SQL credentials outside source control;
- uses deterministic 256-dimension embeddings by default;
- does not invoke Amazon Bedrock;
- limits Lambda to 256 MB and a 15-second timeout; the reference template also
  requests reserved concurrency `1`;
- retains CloudWatch logs for three days when deployed through the template.

Reserved concurrency is a scaling throttle, not a hard dollar cap. The existing
AWS budget and free-plan alerts remain necessary. On this new account, AWS
rejected reserved concurrency `1` because the account concurrency quota is
`10` and the service requires at least `100` unreserved concurrency. The live
function therefore uses the account-wide cap. Do not add provisioned
concurrency; remove the Function URL for an immediate public-access stop.

## Verified local package

From `app`:

```powershell
npm run package:lambda
```

This command:

1. bundles `src/lambda-handler.ts` and its runtime dependencies;
2. copies the public interface;
3. invokes the packaged handler with Function URL fixtures;
4. writes the ignored deployment archive to
   `release/builds/bounded-memory-core-lambda.zip`.

The archive contains `index.mjs` at its root, so the Lambda handler setting is
`index.handler`.

## Console deployment

Use the `Raiden-Admin` IAM user, not the root user.

### CockroachDB preflight

1. Create a separate SQL user named `scoutos_runtime` with a generated password.
2. From `app`, run `npm run db:grant-runtime` with the existing ignored owner
   connection. The command applies `infra/cockroach/runtime-grants.sql`.
3. Confirm the command reports no admin role, no system privileges, no schema
   creation, and only `SELECT`, `INSERT`, and `UPDATE` on `tasks`,
   `memory_events`, and `decisions`. The script also removes an initial
   console-created `admin` membership if present and revokes the default
   `public` schema-creation privilege.
4. Build the Lambda `DATABASE_URL` for `scoutos_runtime`, not `scoutos_app`.
5. Review the cluster IP allowlist. Lambda Function URL egress is not a fixed
   address without additional VPC/NAT infrastructure. Do not change the
   allowlist silently; record the temporary prototype decision and remove any
   broad rule before production use.

Use `npm run db:configure-runtime` from `app` to prepare the ignored private
values without displaying them, then run `npm run db:smoke-runtime`. The
runtime smoke rolls back its temporary insert/update and confirms that delete
and create are denied. Use `scripts/copy-lambda-env-value.ps1` later to copy
each Lambda secret to the clipboard without printing it.

Verified 2026-07-30: the live `scoutos_runtime` credential passed this smoke.
`SELECT`, `INSERT`, and `UPDATE` were allowed; `DELETE` and `CREATE` were
denied; and the transaction left zero persistent probe rows.

Reviewed 2026-07-30: the Basic cluster has its default `0.0.0.0/0`
**Default - Allow all** rule. Keep it temporarily for the fictional-data
hackathon prototype so dynamic Lambda egress can connect. The least-privilege
runtime SQL identity limits database actions, but it does not make the public
network rule safe for real data or production. Delete this broad rule after the
demo or when the public Lambda is removed.

### Lambda console

1. Open AWS Lambda in `us-east-1`.
2. Create a function named `bounded-memory-core-demo`.
3. Choose **Node.js 22.x**, **x86_64**, and a new basic Lambda execution role.
4. Upload `release/builds/bounded-memory-core-lambda.zip`.
5. Confirm the handler is `index.handler`.
6. Set memory to `256 MB` and timeout to `15 seconds`.
7. Attempt to set reserved concurrency to `1`. If AWS reports that unreserved
   concurrency cannot fall below `100`, cancel without saving and retain the
   new-account concurrency cap. Never substitute provisioned concurrency.
8. Add these environment variables without displaying their values publicly:

   - `PERSISTENCE_DRIVER=cockroach`
   - `EMBEDDING_DRIVER=deterministic`
   - `DATABASE_URL=<private scoutos_runtime connection string>`
   - `COCKROACH_CA_CERT_BASE64=<base64 root certificate>`

9. Create a Function URL with auth type `NONE`.
10. Do not configure CORS; the interface and API share the same origin.

The reference SAM/CloudFormation configuration is
`infra/lambda/template.json`. It documents the same limits for a later
repeatable deployment but is not required for the first console upload.

Verified 2026-07-30: the live function was created under the legacy technical
identifier `scoutos-memory-core-demo` in `us-east-1`
with Node.js 22, x86_64, 256 MB memory, a 15-second timeout, the verified ZIP,
and four private environment variables. A synchronous `GET /api/health`
fixture returned HTTP `200`, `persistence: "cockroachdb"`, deterministic
embedding provenance, and `runtime: "aws-lambda"`.

Verified 2026-07-30: the public Function URL uses auth type `NONE`, buffered
responses, and no CORS configuration because the interface and API share one
origin. The page loaded successfully, displayed CockroachDB persistence, and
completed the fictional acceptance flow. The initial task remained untrusted
after an adult requested revision; the linked child carried the adult
headcount requirement, required fresh approval, and returned five
approved-only vector matches with provenance after approval. CloudWatch log
retention is three days. No Bedrock call occurred.

## Private value preparation

Never paste either value into chat, source files, screenshots, or Devpost.

Copy the CockroachDB root certificate to the clipboard as base64:

```powershell
[Convert]::ToBase64String(
  [IO.File]::ReadAllBytes("$env:APPDATA\postgresql\root.crt")
) | Set-Clipboard
```

Keep the runtime connection string in the Lambda environment only. Do not
replace the local migration connection in `app/.env.local`, and do not show
either connection string during screen recording.

## Live acceptance checks — passed 2026-07-30

Run only fictional fixtures:

1. `GET /api/health` returned HTTP `200`, `cockroachdb`, and `aws-lambda`.
2. The public page loaded and displayed CockroachDB persistence.
3. One fictional programme brief created an auditable relay task.
4. An adult revision request kept the original out of trusted recall and
   created a linked child that began awaiting adult review.
5. The linked child visibly carried the adult headcount requirement.
6. Fresh adult approval made the child eligible for recall.
7. Approved-only vector search returned five provenance-labelled matches and
   identified the deterministic prototype provider with no Bedrock charge.
8. CloudWatch log retention was set to three days.

## Emergency stop and teardown

- Fast stop: delete the Function URL and its resource policy.
- If the account quota later permits reserved concurrency, setting it to `0`
  also stops invocations with HTTP `429`.
- Full teardown: delete the Lambda function and its CloudWatch log group.
- Never delete the CockroachDB cluster as part of Lambda teardown.

## Primary AWS references

- [Node.js Lambda runtimes](https://docs.aws.amazon.com/lambda/latest/dg/lambda-nodejs.html)
- [Lambda Function URLs](https://docs.aws.amazon.com/lambda/latest/dg/urls-configuration.html)
- [Reserved concurrency](https://docs.aws.amazon.com/lambda/latest/dg/configuration-concurrency.html)
- [TypeScript zip deployment packages](https://docs.aws.amazon.com/lambda/latest/dg/typescript-package.html)
