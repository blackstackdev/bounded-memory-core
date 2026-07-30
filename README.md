# Bounded Memory Core

**Human-Governed Agent Memory for Scouting**

Bounded Memory Core is a fresh hackathon prototype proving that specialist
agents can research and plan together, retain only adult-approved memory, and
remain under a human leader's control.

This repository is intentionally separate from any future full scouting
operations product. Only code and assets created during the CockroachDB x AWS
hackathon submission period belong here.

## Why This Exists

- **Scouts.Digital today:** the existing service our Scout group uses for
  official administration and records.
- **Scouting operations tomorrow:** a future intelligent layer for programme
  planning, coordination, safety checks, and institutional memory.
- **Bounded Memory Core now:** the hackathon proof that specialist agents can
  hand work forward while an adult controls what becomes trusted memory.

This prototype uses fictional data only. It does not connect to, scrape, or
modify Scouts.Digital. The relationship is product context, not a live
integration.

## Prototype Job

Given a programme-planning goal and a small set of public Scouting sources:

1. Pathfinder extracts source-grounded requirements.
2. Programme Builder combines them with approved prototype memory.
3. Duty Checker identifies unsupported, conflicting, or impractical claims.
4. An adult leader approves, rejects, or requests revision.
5. Only approved conclusions are eligible for future recall.

## Locked Boundaries

- Fictional troop and anonymised demonstration data only.
- No connection to, scraping of, or modification of Scouts.Digital.
- No youth names, contact details, dates of birth, or other personal data.
- No autonomous publishing or changes to official Scout records.
- No production claim: this is a bounded proof of the memory-and-relay core.

## Required Hackathon Integrations

- CockroachDB Distributed Vector Indexing for semantic memory retrieval.
- CockroachDB Cloud Managed MCP Server for read-only memory inspection.
- AWS Lambda for the hosted application and orchestration.
- Amazon Bedrock for agent reasoning and text embeddings.

See [docs/README.md](docs/README.md) for the full prototype contract.

## Current Proof

Version `0.7.0` implements the complete three-role relay, approved-memory
slice, read-only operational-inspection path, and live Lambda deployment:

- a one-page fictional programme brief;
- deterministic Pathfinder extraction from supplied public text;
- a structured Programme Builder proposal grounded in bounded evidence and
  approved memory only;
- a structured Duty Checker report that exposes support gaps and always
  returns control to an adult;
- task, evidence, programme-plan, and duty-check event persistence in
  CockroachDB Cloud;
- reload and recovery by stored task ID;
- a persistent adult approve, reject, or revise decision gate;
- all approved relay events marked eligible for future trusted recall;
- rejected and revision-requested events kept out of trusted recall;
- an immutable linked-revision flow that carries adult feedback into both
  downstream relays and requires a fresh adult decision;
- 256-dimension embeddings stored only after adult approval;
- a live CockroachDB cosine vector index and approved-only recall endpoint;
- cluster-scoped CockroachDB Cloud Managed MCP authorization using only the
  `mcp:read` OAuth scope;
- live Managed MCP inspection of the databases, prototype tables, task schema,
  and aggregate task status without exposing row-level data;
- visible recall provenance, approval state, model label, and similarity;
- an uninvoked Amazon Titan Text Embeddings V2 adapter;
- a reviewed Titan V2 price and one-model `bedrock:InvokeModel` IAM policy,
  still gated before the first paid call;
- a shared local-and-Lambda request handler plus Function URL adapter;
- a reproducible Node.js 22 deployment archive with packaged-handler smoke
  coverage;
- a live public Lambda Function URL using 256 MB, a 15-second timeout,
  buffered same-origin responses, three-day logs, and no Bedrock permission;
- a temporary in-memory adapter for safe local tests.

The default deterministic vector provider proves storage, indexing, filtering,
and recall without claiming semantic quality. Amazon Titan activation and
its first paid invocation remain gated bricks. The public Lambda acceptance
flow passed with fictional data only; no paid AWS model call occurred.

The public-safe Managed MCP setup and live proof are documented in
[docs/MANAGED_MCP.md](docs/MANAGED_MCP.md).

The exact Bedrock price, least-privilege policy, and first-call approval
boundary are documented in
[docs/AWS_BEDROCK_GATE.md](docs/AWS_BEDROCK_GATE.md).

The verified Lambda package, console settings, acceptance checks, emergency
stop, and teardown procedure are documented in
[docs/AWS_LAMBDA_DEPLOYMENT.md](docs/AWS_LAMBDA_DEPLOYMENT.md).

## Local Run

```powershell
cd app
npm install
npm run dev
```

The private CockroachDB path is documented in [docs/INSTALL.md](docs/INSTALL.md).
Never commit `app/.env.local`.

Version: `0.7.0`

Independent fictional-data prototype; not affiliated with or endorsed by a
Scouting organisation.
