import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createCockroachPoolFromEnvironment } from "../repositories/cockroach.js";

interface GrantRow {
  grantee: string;
  privilege_type: string;
  database_name?: string;
  schema_name?: string;
  table_name?: string;
}

const runtimeUser = "scoutos_runtime";
const grantsPath = fileURLToPath(
  new URL("../../../infra/cockroach/runtime-grants.sql", import.meta.url),
);
const requiredTablePrivileges = new Set(["INSERT", "SELECT", "UPDATE"]);
const forbiddenTablePrivileges = new Set([
  "ALL",
  "CREATE",
  "DELETE",
  "DROP",
  "GRANT",
  "ZONECONFIG",
]);

const pool = createCockroachPoolFromEnvironment();

try {
  const sql = await readFile(grantsPath, "utf8");
  const statements = sql
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await pool.query(statement);
  }

  const databaseGrants = await pool.query<GrantRow>(
    `SHOW GRANTS ON DATABASE defaultdb`,
  );
  const schemaGrants = await pool.query<GrantRow>(
    `SHOW GRANTS ON SCHEMA public`,
  );
  const tableGrants = await pool.query<GrantRow>(
    `SHOW GRANTS ON TABLE tasks, memory_events, decisions`,
  );
  const systemGrants = await pool.query<GrantRow>(
    `SHOW SYSTEM GRANTS FOR scoutos_runtime`,
  );
  const roleGrants = await pool.query<{
    role_name: string;
    member: string;
    is_admin: boolean;
  }>(`SHOW GRANTS ON ROLE FOR scoutos_runtime`);
  const effectiveGrantees = new Set([
    runtimeUser,
    "public",
    ...roleGrants.rows.map((row) => row.role_name),
  ]);
  const effectiveDatabaseGrants = databaseGrants.rows.filter((row) =>
    effectiveGrantees.has(row.grantee),
  );
  const effectiveSchemaGrants = schemaGrants.rows.filter((row) =>
    effectiveGrantees.has(row.grantee),
  );
  const effectiveTableGrants = tableGrants.rows.filter((row) =>
    effectiveGrantees.has(row.grantee),
  );
  console.log(
    `Reported role grants: ${
      roleGrants.rows
        .map((row) => `${row.role_name}->${row.member}`)
        .sort()
        .join(", ") || "none"
    }`,
  );
  console.log(
    `Effective grantees checked: ${[...effectiveGrantees].sort().join(", ")}`,
  );

  const directTablePrivileges = new Set(
    effectiveTableGrants
      .filter((row) => row.grantee === runtimeUser)
      .map((row) => row.privilege_type),
  );
  for (const privilege of requiredTablePrivileges) {
    if (!directTablePrivileges.has(privilege)) {
      throw new Error(`Missing runtime table privilege: ${privilege}`);
    }
  }

  const effectiveForbiddenTableGrants = effectiveTableGrants.filter((row) =>
    forbiddenTablePrivileges.has(row.privilege_type),
  );
  if (effectiveForbiddenTableGrants.length > 0) {
    throw new Error(
      `Runtime inherited forbidden table privileges: ${effectiveForbiddenTableGrants
        .map((row) => `${row.grantee}:${row.privilege_type}`)
        .join(", ")}`,
    );
  }
  if (systemGrants.rows.length > 0) {
    throw new Error("Runtime user must not have system-level privileges.");
  }
  if (roleGrants.rows.some((row) => row.is_admin || row.role_name === "admin")) {
    throw new Error("Runtime user must not inherit the admin role.");
  }
  if (
    effectiveSchemaGrants.some(
      (row) => row.privilege_type === "ALL" || row.privilege_type === "CREATE",
    )
  ) {
    throw new Error("Runtime user must not be able to create schema objects.");
  }
  if (
    !effectiveSchemaGrants.some((row) => row.privilege_type === "USAGE")
  ) {
    throw new Error("Runtime user needs USAGE on the public schema.");
  }

  console.log("Runtime grants applied and verified.");
  console.log(
    `Database: ${summarizeGrants(effectiveDatabaseGrants) || "none"}`,
  );
  console.log(`Schema: ${summarizeGrants(effectiveSchemaGrants) || "none"}`);
  console.log(`Tables: ${summarizeGrants(effectiveTableGrants)}`);
  console.log(`System privileges: ${systemGrants.rows.length}`);
  console.log(`Admin role: no`);
} finally {
  await pool.end();
}

function summarizeGrants(rows: GrantRow[]): string {
  return rows
    .map((row) => `${row.grantee}:${row.privilege_type}`)
    .sort()
    .join(", ");
}
