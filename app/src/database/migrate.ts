import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createCockroachPoolFromEnvironment } from "../repositories/cockroach.js";

const migrationsDirectory = fileURLToPath(
  new URL("../../migrations/", import.meta.url),
);

const pool = createCockroachPoolFromEnvironment();

try {
  const migrationFiles = (await readdir(migrationsDirectory))
    .filter((file) => file.endsWith(".sql"))
    .sort();
  for (const migrationFile of migrationFiles) {
    const sql = await readFile(`${migrationsDirectory}/${migrationFile}`, "utf8");
    const statements = sql
      .split(";")
      .map((statement) => statement.trim())
      .filter(Boolean);
    for (const statement of statements) {
      await pool.query(statement);
    }
    console.log(`Applied ${migrationFile}`);
  }
  const result = await pool.query<{ table_name: string }>(
    `SELECT table_name
     FROM information_schema.tables
     WHERE table_schema = 'public'
       AND table_name IN ('tasks', 'memory_events', 'decisions')
     ORDER BY table_name`,
  );
  console.log(`Migration complete: ${result.rows.map((row) => row.table_name).join(", ")}`);
} finally {
  await pool.end();
}
