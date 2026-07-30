# Installation

Bounded Memory Core v0.7.0 is a development prototype, not an installable
desktop build.

## Requirements

- Windows PowerShell
- Node.js 22 or later
- CockroachDB Cloud Basic cluster
- CockroachDB Cloud CA certificate at
  `%APPDATA%\postgresql\root.crt`

## Safe local mode

```powershell
Set-Location -LiteralPath "C:\Users\deens\Documents\CrabDen\ScoutOS Memory Core\app"
npm install
npm run check
npm test
npm run dev
```

Open `http://127.0.0.1:4173`. Data in this mode is temporary.

## Private CockroachDB mode

1. In CockroachDB Cloud, create the `scoutos_app` SQL user and save its
   generated password privately.
2. Open the cluster connection panel and download the CA certificate once.
3. Copy the General connection string without sharing it.
4. Run `npm run db:configure`.
5. Paste the connection string and saved password only into the hidden local
   prompts.
6. Run:

```powershell
npm run db:migrate
npm run db:smoke
npm run dev:db
```

The helper writes `app/.env.local`, which Git ignores. Never upload, commit,
paste into chat, or include that file in a screenshot.

## Embedding modes

The default mode is `prototype-hash-embed-v1`. It is deterministic, uses no AWS
credentials, and makes no paid model calls.

The application also includes an opt-in Amazon Titan Text Embeddings V2 adapter
for model `amazon.titan-embed-text-v2:0` in `us-east-1`. Do not set
`EMBEDDING_DRIVER=bedrock` until the live Bedrock price, the
`bedrock:InvokeModel` permission, and the first paid call are explicitly
approved.

The price and minimum IAM policy have now been reviewed. See
[AWS_BEDROCK_GATE.md](AWS_BEDROCK_GATE.md) before enabling the driver. The
review does not authorize a model invocation.

## Read-only Managed MCP inspection

Managed MCP is configured separately from the application SQL connection. Use
the cluster-scoped OAuth procedure and aggregate-only judge proof in
[MANAGED_MCP.md](MANAGED_MCP.md). Never place the cluster identifier or OAuth
credentials in this repository.

## Lambda package

From `app`:

```powershell
npm run package:lambda
```

The ignored zip is written to
`release/builds/bounded-memory-core-lambda.zip`. See
[`AWS_LAMBDA_DEPLOYMENT.md`](AWS_LAMBDA_DEPLOYMENT.md) before creating any AWS
resource.

## Deployment status

- Public AWS Lambda deployment is live under a legacy technical identifier
- Live Amazon Bedrock reasoning or embedding invocation
- Semantic-quality validation with Titan V2
- production teardown automation
