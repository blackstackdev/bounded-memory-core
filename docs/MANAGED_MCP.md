# CockroachDB Cloud Managed MCP

Bounded Memory Core uses CockroachDB Cloud Managed MCP as a separate,
read-only inspection path for judges and operators. It is not the
application's SQL connection and it does not receive the `scoutos_app`
password.

## Verified configuration

- Endpoint: `https://cockroachlabs.cloud/mcp`
- Authentication: CockroachDB Cloud OAuth
- Requested OAuth scope: `mcp:read`
- Scope boundary: the single prototype cluster through the
  `mcp-cluster-id` header
- Secrets in source control: none

The real cluster identifier and OAuth credentials live only in the operator's
private Codex configuration. Never put either value in this repository, a
screen recording, or a judge-facing screenshot.

## Codex setup

Add the following private entry to `%USERPROFILE%\.codex\config.toml`, replacing
the placeholder with the cluster ID shown in CockroachDB Cloud:

```toml
[mcp_servers.cockroachdb-cloud]
url = "https://cockroachlabs.cloud/mcp"
http_headers = { "mcp-cluster-id" = "<cockroachdb-cloud-cluster-id>" }
```

Then authorize only read operations:

```powershell
codex mcp login cockroachdb-cloud --scopes mcp:read
codex mcp get cockroachdb-cloud
```

The second command should show the endpoint and a redacted cluster header. Do
not use the default broad `mcp:read mcp:write` authorization for this judging
path. If a broader grant was created previously, replace it:

```powershell
codex mcp logout cockroachdb-cloud
codex mcp login cockroachdb-cloud --scopes mcp:read
```

## Live proof recorded on 2026-07-30

Using only Managed MCP read tools against the cluster-scoped server:

- `list_databases` returned `defaultdb`;
- `list_tables` returned `tasks`, `memory_events`, and `decisions`;
- `get_table_schema` confirmed the `tasks.status` field;
- `select_query` returned aggregate task counts without exposing row-level
  fictional data.

The recorded aggregate was:

| Status | Count |
| --- | ---: |
| approved | 6 |
| awaiting_adult_review | 4 |
| revision_requested | 1 |

CockroachDB advertises write-capable tools in the server catalogue even when
the OAuth grant requests only `mcp:read`. No write tool was allowed to reach
the database during verification, and no database mutation was used as proof.
The security evidence is the explicit OAuth scope plus successful operation of
the read tools above.

## Safe judge demonstration

Ask the connected agent to:

1. list databases;
2. list tables in `defaultdb`;
3. inspect the `tasks` schema;
4. run:

```sql
SELECT status, count(*) AS task_count
FROM tasks
GROUP BY status
ORDER BY status;
```

Keep the demonstration aggregate-only. Do not display connection strings,
credentials, cluster or account identifiers, or row-level data.

## References

- [CockroachDB Cloud Managed MCP connection guide](https://www.cockroachlabs.com/docs/cockroachcloud/connect-to-the-cockroachdb-cloud-mcp-server)
- [CockroachDB Cloud release notes](https://www.cockroachlabs.com/docs/releases/cloud)
