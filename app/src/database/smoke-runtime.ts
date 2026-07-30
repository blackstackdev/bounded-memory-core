import { randomUUID } from "node:crypto";
import { createCockroachPoolFromEnvironment } from "../repositories/cockroach.js";

const pool = createCockroachPoolFromEnvironment();

try {
  const identity = await pool.query<{ current_user: string }>(
    `SELECT current_user`,
  );
  if (identity.rows[0]?.current_user !== "scoutos_runtime") {
    throw new Error("Runtime smoke must connect as scoutos_runtime.");
  }

  for (const table of ["tasks", "memory_events", "decisions"]) {
    await pool.query(`SELECT count(*) FROM ${table}`);
  }

  const writeClient = await pool.connect();
  try {
    await writeClient.query("BEGIN");
    const id = randomUUID();
    await writeClient.query(
      `INSERT INTO tasks (
         id, question, fictional_constraints, status
       ) VALUES ($1, $2, $3, 'awaiting_adult_review')`,
      [
        id,
        "Temporary runtime permission probe",
        "Fictional fixture; transaction must be rolled back.",
      ],
    );
    await writeClient.query(
      `UPDATE tasks
       SET question = 'Updated temporary runtime permission probe'
       WHERE id = $1`,
      [id],
    );
  } finally {
    await writeClient.query("ROLLBACK");
    writeClient.release();
  }

  await expectInsufficientPrivilege(
    `DELETE FROM tasks WHERE false`,
    "DELETE",
  );
  await expectInsufficientPrivilege(
    `CREATE TABLE runtime_forbidden_probe (id UUID PRIMARY KEY)`,
    "CREATE",
  );

  console.log("Runtime credential smoke passed.");
  console.log("Identity: scoutos_runtime");
  console.log("SELECT, INSERT, UPDATE: allowed");
  console.log("DELETE, CREATE: denied");
  console.log("Persistent probe rows: 0");
} finally {
  await pool.end();
}

async function expectInsufficientPrivilege(
  statement: string,
  label: string,
): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    try {
      await client.query(statement);
      throw new Error(`${label} unexpectedly succeeded for scoutos_runtime.`);
    } catch (error) {
      if (
        error instanceof Error &&
        "code" in error &&
        error.code === "42501"
      ) {
        return;
      }
      throw error;
    }
  } finally {
    await client.query("ROLLBACK");
    client.release();
  }
}
