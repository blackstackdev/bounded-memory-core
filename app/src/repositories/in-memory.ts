import { randomUUID } from "node:crypto";
import { EMBEDDING_DIMENSIONS } from "../domain.js";
import type {
  ApprovedMemoryMatch,
  DecisionInput,
  EvidenceEmbedding,
  MemoryRepository,
  NewMemoryEvent,
  ProgrammeBriefInput,
  TaskLineage,
  TaskRecord,
} from "../domain.js";
import { DecisionConflictError, TaskNotFoundError } from "../domain.js";

export class InMemoryRepository implements MemoryRepository {
  readonly tasks = new Map<string, TaskRecord>();
  private readonly embeddings = new Map<
    string,
    { model: string; values: number[]; embeddedAt: string }
  >();

  async createTaskWithEvents(
    brief: ProgrammeBriefInput,
    events: NewMemoryEvent[],
    lineage?: TaskLineage,
  ): Promise<TaskRecord> {
    const now = new Date().toISOString();
    const id = randomUUID();
    const record: TaskRecord = {
      id,
      parentTaskId: lineage?.parentTaskId ?? null,
      revisionNumber: lineage?.revisionNumber ?? 1,
      revisionFeedback: lineage?.revisionFeedback ?? "",
      question: brief.question,
      fictionalConstraints: brief.fictionalConstraints,
      status: "awaiting_adult_review",
      createdAt: now,
      updatedAt: now,
      events: events.map((item) => ({
        id: randomUUID(),
        taskId: id,
        role: item.role,
        eventKind: item.eventKind,
        content: item.content,
        sourceLabel: item.sourceLabel,
        sourceHash: item.sourceHash,
        approvalState: "pending",
        embeddingModel: null,
        embeddedAt: null,
        createdAt: now,
      })),
      decisions: [],
    };
    this.tasks.set(id, structuredClone(record));
    return structuredClone(record);
  }

  async getTask(id: string): Promise<TaskRecord | null> {
    const record = this.tasks.get(id);
    return record ? structuredClone(record) : null;
  }

  async getChildRevision(parentTaskId: string): Promise<TaskRecord | null> {
    for (const record of this.tasks.values()) {
      if (record.parentTaskId === parentTaskId) {
        return structuredClone(record);
      }
    }
    return null;
  }

  async recordDecision(
    id: string,
    decision: DecisionInput,
    embeddings: EvidenceEmbedding[] = [],
  ): Promise<TaskRecord> {
    const record = this.tasks.get(id);
    if (!record) {
      throw new TaskNotFoundError();
    }
    if (record.status !== "awaiting_adult_review") {
      throw new DecisionConflictError();
    }

    const now = new Date().toISOString();
    record.status =
      decision.verdict === "revision" ? "revision_requested" : decision.verdict;
    record.updatedAt = now;
    record.events = record.events.map((event) => ({
      ...event,
      approvalState:
        decision.verdict === "approved"
          ? "approved"
          : decision.verdict === "rejected"
            ? "rejected"
            : "pending",
      embeddingModel:
        decision.verdict === "approved"
          ? (embeddings.find((embedding) => embedding.evidenceId === event.id)?.model ??
            null)
          : null,
      embeddedAt: decision.verdict === "approved" ? now : null,
    }));
    if (decision.verdict === "approved") {
      for (const embedding of embeddings) {
        this.embeddings.set(embedding.evidenceId, {
          model: embedding.model,
          values: [...embedding.values],
          embeddedAt: now,
        });
      }
    }
    record.decisions.push({
      id: randomUUID(),
      taskId: id,
      ...decision,
      revision: record.decisions.length + 1,
      createdAt: now,
    });
    this.tasks.set(id, structuredClone(record));
    return structuredClone(record);
  }

  async searchApprovedMemory(
    values: number[],
    model: string,
    limit: number,
  ): Promise<ApprovedMemoryMatch[]> {
    if (values.length !== EMBEDDING_DIMENSIONS) {
      throw new Error(`Embedding must contain ${EMBEDDING_DIMENSIONS} values.`);
    }
    const matches: ApprovedMemoryMatch[] = [];
    for (const task of this.tasks.values()) {
      for (const event of task.events) {
        const stored = this.embeddings.get(event.id);
        if (
          event.approvalState !== "approved" ||
          !stored ||
          stored.model !== model
        ) {
          continue;
        }
        matches.push({
          id: event.id,
          taskId: event.taskId,
          role: event.role,
          eventKind: event.eventKind,
          content: event.content,
          sourceLabel: event.sourceLabel,
          sourceHash: event.sourceHash,
          approvalState: "approved",
          embeddingModel: stored.model,
          similarity: cosineSimilarity(values, stored.values),
          createdAt: event.createdAt,
        });
      }
    }
    return matches
      .sort(
        (left, right) =>
          right.similarity - left.similarity ||
          right.createdAt.localeCompare(left.createdAt),
      )
      .slice(0, limit);
  }
}

function cosineSimilarity(left: number[], right: number[]): number {
  let dot = 0;
  let leftMagnitude = 0;
  let rightMagnitude = 0;
  for (let index = 0; index < left.length; index += 1) {
    const leftValue = left[index] ?? 0;
    const rightValue = right[index] ?? 0;
    dot += leftValue * rightValue;
    leftMagnitude += leftValue * leftValue;
    rightMagnitude += rightValue * rightValue;
  }
  const denominator = Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude);
  return denominator === 0 ? 0 : dot / denominator;
}
