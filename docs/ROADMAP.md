# Roadmap

## Completed Brick — Foundation

- Created the fresh repository.
- Locked scope, architecture, privacy boundaries, and acceptance criteria.
- Created cost-controlled AWS and CockroachDB development accounts.
- Added root and IAM MFA, billing alerts, and an AWS zero-spend guard.
- Created the CockroachDB Basic cluster and private application SQL user.

Hackathon registration status still needs to be recorded explicitly.

## Completed Brick — Thin Vertical Slice

- One-page fictional programme brief.
- One deterministic Pathfinder result from supplied public text.
- Persist one task and up to three evidence events in CockroachDB.
- Reload and recover the stored task.
- Keep evidence pending until the adult decision gate.

## Completed Brick — Memory Relay

- Adult approve, reject, and revise decision gate completed in v0.2.0.
- Approved-only vector storage and recall completed in v0.3.0.
- Structured Programme Builder and Duty Checker relays completed in v0.4.0.
- All three roles persist, replay, and enter trusted recall only after adult
  approval.

## Completed Brick — Linked Revision

- A revision-requested task creates one immutable linked child in v0.5.0.
- Adult feedback is carried visibly into Programme Builder and Duty Checker.
- The revised events remain pending until a fresh adult decision.
- Approved-only recall excludes the original and returns the approved child.

## Completed Brick - Cloud Inspection

- Configured CockroachDB Cloud Managed MCP against only the prototype cluster.
- Replaced the default broad OAuth grant with explicit `mcp:read` scope.
- Proved live database, table, schema, and aggregate task-status inspection.
- Kept the application SQL password and all cluster identifiers out of source
  control and judge-facing output.

## Completed Brick - Lambda Package

- Titan Text Embeddings V2 price and least-privilege permission are reviewed.
- Keep the first paid Titan call blocked until Raiden explicitly approves the
  one-call, sub-1,000-token fixture in `AWS_BEDROCK_GATE.md`.
- The local Node.js server and Lambda Function URL use the same application
  handler.
- The Node.js 22 Lambda archive builds reproducibly and passes packaged-handler
  smoke tests.
- The reference infrastructure limits memory, timeout, concurrency, and log
  retention without granting Bedrock access.

## Completed Brick - Live AWS Runtime

- Created the least-privilege `scoutos_runtime` SQL user and applied only the
  checked-in runtime grants.
- Reviewed the Basic-cluster network allowlist before accepting Lambda's dynamic
  public egress.
- Deployed the verified archive through the authenticated AWS console.
- Verified the fictional-data workflow against CockroachDB through the public
  Function URL.
- Set CloudWatch retention to three days and kept the existing AWS budget
  alerts enabled.
- Recorded the new-account concurrency exception: AWS rejected reserved
  concurrency `1`, so the function uses the account-wide quota of `10` and
  provisioned concurrency remains off.

## Submission Brick

- Demonstrate the verified read-only MCP inspection.
- Completed the public normal, empty, rejected, and bounded missing-source
  paths. The missing-source check covers the prototype's supplied-text
  boundary; it does not claim autonomous URL fetching.
- Publish the open-source repository and licence.
- Record a public video shorter than three minutes.
- Complete the Devpost submission.

## Parked Beyond the Hackathon

- Real Scouts.Digital integration.
- Full scouting operations shell.
- Real troop or youth data.
- Authentication and multi-group access.
- Mobile applications.
- Autonomous web search.
- Notifications and external actions.
