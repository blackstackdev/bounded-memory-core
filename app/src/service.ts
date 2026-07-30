import type {
  ApprovedMemoryMatch,
  EvidenceEmbedding,
  MemoryRepository,
  NewMemoryEvent,
  ProgrammeBriefInput,
  RecallResult,
  TaskRecord,
} from "./domain.js";
import {
  DecisionConflictError,
  RevisionUnavailableError,
  TaskNotFoundError,
  validateBrief,
  validateDecision,
  validateRecallQuery,
} from "./domain.js";
import type { EmbeddingProvider } from "./embeddings.js";
import { extractEvidence } from "./pathfinder.js";
import { buildDutyCheckRelay, buildProgrammeRelay } from "./relays.js";

export class ProgrammeMemoryService {
  constructor(
    private readonly repository: MemoryRepository,
    private readonly embeddings: EmbeddingProvider,
  ) {}

  async createBrief(input: unknown): Promise<TaskRecord> {
    const brief: ProgrammeBriefInput = validateBrief(input);
    const evidence = extractEvidence(brief);
    const approvedMemory = await this.findApprovedMemory(brief.question);
    const programmePlan = buildProgrammeRelay(brief, evidence, approvedMemory);
    const dutyCheck = buildDutyCheckRelay(
      brief,
      evidence,
      approvedMemory,
      programmePlan,
    );
    const events: NewMemoryEvent[] = [...evidence, programmePlan, dutyCheck];
    return this.repository.createTaskWithEvents(brief, events);
  }

  async recoverBrief(id: string): Promise<TaskRecord | null> {
    return this.repository.getTask(id);
  }

  async createRevision(id: string): Promise<TaskRecord> {
    const original = await this.repository.getTask(id);
    if (!original) {
      throw new TaskNotFoundError();
    }
    if (original.status !== "revision_requested") {
      throw new RevisionUnavailableError();
    }
    const existing = await this.repository.getChildRevision(id);
    if (existing) {
      return existing;
    }

    const decision = original.decisions.at(-1);
    if (!decision || decision.verdict !== "revision") {
      throw new RevisionUnavailableError();
    }
    const evidence: NewMemoryEvent[] = original.events
      .filter(
        (event) =>
          event.role === "pathfinder" && event.eventKind === "evidence",
      )
      .map((event) => ({
        role: event.role,
        eventKind: event.eventKind,
        content: event.content,
        sourceLabel: event.sourceLabel,
        sourceHash: event.sourceHash,
      }));
    if (evidence.length === 0) {
      throw new RevisionUnavailableError();
    }

    const revisionNumber = original.revisionNumber + 1;
    const revision = {
      parentTaskId: original.id,
      revisionNumber,
      adultFeedback: decision.feedback,
    };
    const brief: ProgrammeBriefInput = {
      question: original.question,
      fictionalConstraints: original.fictionalConstraints,
      sourceText: evidence.map((event) => event.content).join(" "),
      sourceLabel: evidence[0]?.sourceLabel ?? "Previous Pathfinder evidence",
    };
    const approvedMemory = await this.findApprovedMemory(brief.question);
    const programmePlan = buildProgrammeRelay(
      brief,
      evidence,
      approvedMemory,
      revision,
    );
    const dutyCheck = buildDutyCheckRelay(
      brief,
      evidence,
      approvedMemory,
      programmePlan,
      revision,
    );
    return this.repository.createTaskWithEvents(
      brief,
      [...evidence, programmePlan, dutyCheck],
      {
        parentTaskId: original.id,
        revisionNumber,
        revisionFeedback: decision.feedback,
      },
    );
  }

  async decideBrief(id: string, input: unknown): Promise<TaskRecord> {
    const decision = validateDecision(input);
    let evidenceEmbeddings: EvidenceEmbedding[] | undefined;
    if (decision.verdict === "approved") {
      const task = await this.repository.getTask(id);
      if (!task) {
        throw new TaskNotFoundError();
      }
      if (task.status !== "awaiting_adult_review") {
        throw new DecisionConflictError();
      }
      evidenceEmbeddings = [];
      for (const event of task.events) {
        evidenceEmbeddings.push({
          evidenceId: event.id,
          model: this.embeddings.model,
          values: await this.embeddings.embed(event.content),
        });
      }
    }
    return this.repository.recordDecision(id, decision, evidenceEmbeddings);
  }

  async recallApprovedMemory(input: unknown): Promise<RecallResult> {
    const query = validateRecallQuery(input);
    const values = await this.embeddings.embed(query);
    return {
      query,
      embeddingModel: this.embeddings.model,
      matches: await this.repository.searchApprovedMemory(
        values,
        this.embeddings.model,
        5,
      ),
    };
  }

  private async findApprovedMemory(query: string): Promise<ApprovedMemoryMatch[]> {
    const values = await this.embeddings.embed(query);
    return this.repository.searchApprovedMemory(values, this.embeddings.model, 3);
  }
}
