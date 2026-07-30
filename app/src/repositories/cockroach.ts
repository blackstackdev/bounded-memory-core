import { readFileSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { Pool, type PoolClient } from "pg";
import { EMBEDDING_DIMENSIONS } from "../domain.js";
import type {
  ApprovedMemoryMatch,
  AgentRole,
  DecisionInput,
  DecisionRecord,
  EvidenceEmbedding,
  MemoryEvent,
  MemoryEventKind,
  MemoryRepository,
  NewMemoryEvent,
  ProgrammeBriefInput,
  TaskLineage,
  TaskRecord,
  TaskStatus,
} from "../domain.js";
import { DecisionConflictError, TaskNotFoundError } from "../domain.js";

interface TaskRow {
  id: string;
  parent_task_id: string | null;
  revision_number: string | number;
  revision_feedback: string;
  question: string;
  fictional_constraints: string;
  status: TaskStatus;
  created_at: Date;
  updated_at: Date;
}

interface EvidenceRow {
  id: string;
  task_id: string;
  role: AgentRole;
  event_kind: MemoryEventKind;
  content: string;
  source_label: string;
  source_hash: string;
  approval_state: "pending" | "approved" | "rejected";
  embedding_model: string | null;
  embedded_at: Date | null;
  created_at: Date;
}

interface DecisionRow {
  id: string;
  task_id: string;
  verdict: "approved" | "rejected" | "revision";
  feedback: string;
  revision: string | number;
  created_at: Date;
}

export class CockroachRepository implements MemoryRepository {
  constructor(private readonly pool: Pool) {}

  static fromEnvironment(): CockroachRepository {
    return new CockroachRepository(createCockroachPoolFromEnvironment());
  }

  async createTaskWithEvents(
    brief: ProgrammeBriefInput,
    events: NewMemoryEvent[],
    lineage?: TaskLineage,
  ): Promise<TaskRecord> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const id = randomUUID();
      const taskResult = await client.query<TaskRow>(
        `INSERT INTO tasks (
           id, parent_task_id, revision_number, revision_feedback,
           question, fictional_constraints, status
         ) VALUES ($1, $2, $3, $4, $5, $6, 'awaiting_adult_review')
         RETURNING id, parent_task_id, revision_number, revision_feedback,
                   question, fictional_constraints, status, created_at, updated_at`,
        [
          id,
          lineage?.parentTaskId ?? null,
          lineage?.revisionNumber ?? 1,
          lineage?.revisionFeedback ?? "",
          brief.question,
          brief.fictionalConstraints,
        ],
      );
      const task = taskResult.rows[0];
      if (!task) {
        throw new Error("CockroachDB did not return the inserted task.");
      }

      for (const item of events) {
        await client.query(
          `INSERT INTO memory_events (
             id, task_id, role, event_kind, content, source_label,
             source_hash, approval_state
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')`,
          [
            randomUUID(),
            id,
            item.role,
            item.eventKind,
            item.content,
            item.sourceLabel,
            item.sourceHash,
          ],
        );
      }
      await client.query("COMMIT");
      return this.loadTask(client, task);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async getTask(id: string): Promise<TaskRecord | null> {
    const taskResult = await this.pool.query<TaskRow>(
      `SELECT id, parent_task_id, revision_number, revision_feedback,
              question, fictional_constraints, status, created_at, updated_at
       FROM tasks
       WHERE id = $1`,
      [id],
    );
    const task = taskResult.rows[0];
    return task ? this.loadTask(this.pool, task) : null;
  }

  async getChildRevision(parentTaskId: string): Promise<TaskRecord | null> {
    const taskResult = await this.pool.query<TaskRow>(
      `SELECT id, parent_task_id, revision_number, revision_feedback,
              question, fictional_constraints, status, created_at, updated_at
       FROM tasks
       WHERE parent_task_id = $1
       ORDER BY created_at, id
       LIMIT 1`,
      [parentTaskId],
    );
    const task = taskResult.rows[0];
    return task ? this.loadTask(this.pool, task) : null;
  }

  async recordDecision(
    id: string,
    decision: DecisionInput,
    embeddings: EvidenceEmbedding[] = [],
  ): Promise<TaskRecord> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const taskResult = await client.query<TaskRow>(
        `SELECT id, parent_task_id, revision_number, revision_feedback,
                question, fictional_constraints, status, created_at, updated_at
         FROM tasks
         WHERE id = $1
         FOR UPDATE`,
        [id],
      );
      const task = taskResult.rows[0];
      if (!task) {
        throw new TaskNotFoundError();
      }
      if (task.status !== "awaiting_adult_review") {
        throw new DecisionConflictError();
      }

      const status: TaskStatus =
        decision.verdict === "revision" ? "revision_requested" : decision.verdict;
      await client.query(
        `INSERT INTO decisions (
           id, task_id, verdict, feedback, revision
         ) VALUES ($1, $2, $3, $4, 1)`,
        [randomUUID(), id, decision.verdict, decision.feedback],
      );
      if (decision.verdict !== "revision") {
        await client.query(
          `UPDATE memory_events
           SET approval_state = $2
           WHERE task_id = $1`,
          [id, decision.verdict],
        );
      }
      if (decision.verdict === "approved") {
        for (const embedding of embeddings) {
          await client.query(
            `UPDATE memory_events
             SET embedding = $2::VECTOR,
                 embedding_model = $3,
                 embedded_at = now()
             WHERE id = $1
               AND task_id = $4
               AND approval_state = 'approved'`,
            [
              embedding.evidenceId,
              serializeVector(embedding.values),
              embedding.model,
              id,
            ],
          );
        }
      }
      const updatedResult = await client.query<TaskRow>(
        `UPDATE tasks
         SET status = $2, updated_at = now()
         WHERE id = $1
         RETURNING id, parent_task_id, revision_number, revision_feedback,
                   question, fictional_constraints, status, created_at, updated_at`,
        [id, status],
      );
      const updated = updatedResult.rows[0];
      if (!updated) {
        throw new Error("CockroachDB did not return the decided task.");
      }
      const decided = await this.loadTask(client, updated);
      await client.query("COMMIT");
      return decided;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async searchApprovedMemory(
    values: number[],
    model: string,
    limit: number,
  ): Promise<ApprovedMemoryMatch[]> {
    const vector = serializeVector(values);
    const result = await this.pool.query<
      EvidenceRow & { similarity: string | number }
    >(
      `SELECT id, task_id, role, event_kind, content, source_label, source_hash,
              approval_state, embedding_model, embedded_at, created_at,
              1 - (embedding <=> $1::VECTOR) AS similarity
       FROM memory_events
       WHERE approval_state = 'approved'
         AND embedding IS NOT NULL
         AND embedding_model = $2
       ORDER BY embedding <=> $1::VECTOR, created_at DESC
       LIMIT $3`,
      [vector, model, limit],
    );
    return result.rows.map((row) => ({
      id: row.id,
      taskId: row.task_id,
      role: row.role,
      eventKind: row.event_kind,
      content: row.content,
      sourceLabel: row.source_label,
      sourceHash: row.source_hash,
      approvalState: "approved",
      embeddingModel: row.embedding_model!,
      similarity: Number(row.similarity),
      createdAt: row.created_at.toISOString(),
    }));
  }

  async close(): Promise<void> {
    await this.pool.end();
  }

  private async loadTask(
    queryable: Pick<PoolClient, "query"> | Pool,
    task: TaskRow,
  ): Promise<TaskRecord> {
    const result = await queryable.query<EvidenceRow>(
      `SELECT id, task_id, role, event_kind, content, source_label, source_hash,
              approval_state, embedding_model, embedded_at, created_at
       FROM memory_events
       WHERE task_id = $1
       ORDER BY created_at, id`,
      [task.id],
    );
    const decisionResult = await queryable.query<DecisionRow>(
      `SELECT id, task_id, verdict, feedback, revision, created_at
       FROM decisions
       WHERE task_id = $1
       ORDER BY revision, created_at, id`,
      [task.id],
    );

    return {
      id: task.id,
      parentTaskId: task.parent_task_id,
      revisionNumber: Number(task.revision_number),
      revisionFeedback: task.revision_feedback,
      question: task.question,
      fictionalConstraints: task.fictional_constraints,
      status: task.status,
      createdAt: task.created_at.toISOString(),
      updatedAt: task.updated_at.toISOString(),
      events: result.rows.map(toMemoryEvent),
      decisions: decisionResult.rows.map(toDecision),
    };
  }
}

function toDecision(row: DecisionRow): DecisionRecord {
  return {
    id: row.id,
    taskId: row.task_id,
    verdict: row.verdict,
    feedback: row.feedback,
    revision: Number(row.revision),
    createdAt: row.created_at.toISOString(),
  };
}

export function createCockroachPoolFromEnvironment(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required for CockroachDB persistence.");
  }

  const ca = readCockroachCaFromEnvironment();
  return new Pool({
    connectionString,
    ssl: {
      ca,
      rejectUnauthorized: true,
    },
    max: 3,
    connectionTimeoutMillis: 8_000,
    idleTimeoutMillis: 30_000,
  });
}

function readCockroachCaFromEnvironment(): string {
  const encoded = process.env.COCKROACH_CA_CERT_BASE64;
  if (encoded) {
    const decoded = Buffer.from(encoded, "base64").toString("utf8");
    if (!decoded.includes("BEGIN CERTIFICATE")) {
      throw new Error("COCKROACH_CA_CERT_BASE64 is not a PEM certificate.");
    }
    return decoded;
  }
  const certPath =
    process.env.COCKROACH_CA_CERT ??
    join(process.env.APPDATA ?? "", "postgresql", "root.crt");
  return readFileSync(certPath, "utf8");
}

function toMemoryEvent(row: EvidenceRow): MemoryEvent {
  return {
    id: row.id,
    taskId: row.task_id,
    role: row.role,
    eventKind: row.event_kind,
    content: row.content,
    sourceLabel: row.source_label,
    sourceHash: row.source_hash,
    approvalState: row.approval_state,
    embeddingModel: row.embedding_model,
    embeddedAt: row.embedded_at?.toISOString() ?? null,
    createdAt: row.created_at.toISOString(),
  };
}

function serializeVector(values: number[]): string {
  if (
    values.length !== EMBEDDING_DIMENSIONS ||
    values.some((value) => !Number.isFinite(value))
  ) {
    throw new Error(
      `Embedding must contain ${EMBEDDING_DIMENSIONS} finite values.`,
    );
  }
  return `[${values.join(",")}]`;
}
