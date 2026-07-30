export const MAX_QUESTION_LENGTH = 500;
export const MAX_CONSTRAINTS_LENGTH = 1_500;
export const MAX_SOURCE_LENGTH = 6_000;
export const MAX_DECISION_FEEDBACK_LENGTH = 1_000;
export const MAX_RECALL_QUERY_LENGTH = 500;
export const EMBEDDING_DIMENSIONS = 256;

export type ApprovalState = "pending" | "approved" | "rejected";
export type DecisionVerdict = "approved" | "rejected" | "revision";
export type AgentRole = "pathfinder" | "programme_builder" | "duty_checker";
export type MemoryEventKind = "evidence" | "programme_plan" | "duty_check";
export type TaskStatus =
  | "awaiting_adult_review"
  | "approved"
  | "rejected"
  | "revision_requested";

export interface ProgrammeBriefInput {
  question: string;
  fictionalConstraints: string;
  sourceText: string;
  sourceLabel?: string;
}

export interface MemoryEvent {
  id: string;
  taskId: string;
  role: AgentRole;
  eventKind: MemoryEventKind;
  content: string;
  sourceLabel: string;
  sourceHash: string;
  approvalState: ApprovalState;
  embeddingModel: string | null;
  embeddedAt: string | null;
  createdAt: string;
}

export interface DecisionInput {
  verdict: DecisionVerdict;
  feedback: string;
}

export interface DecisionRecord extends DecisionInput {
  id: string;
  taskId: string;
  revision: number;
  createdAt: string;
}

export interface TaskRecord {
  id: string;
  parentTaskId: string | null;
  revisionNumber: number;
  revisionFeedback: string;
  question: string;
  fictionalConstraints: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
  events: MemoryEvent[];
  decisions: DecisionRecord[];
}

export interface TaskLineage {
  parentTaskId: string;
  revisionNumber: number;
  revisionFeedback: string;
}

export interface NewMemoryEvent {
  role: AgentRole;
  eventKind: MemoryEventKind;
  content: string;
  sourceLabel: string;
  sourceHash: string;
}

export interface EvidenceEmbedding {
  evidenceId: string;
  model: string;
  values: number[];
}

export interface ApprovedMemoryMatch {
  id: string;
  taskId: string;
  role: AgentRole;
  eventKind: MemoryEventKind;
  content: string;
  sourceLabel: string;
  sourceHash: string;
  approvalState: "approved";
  embeddingModel: string;
  similarity: number;
  createdAt: string;
}

export interface RecallResult {
  query: string;
  embeddingModel: string;
  matches: ApprovedMemoryMatch[];
}

export interface MemoryRepository {
  createTaskWithEvents(
    brief: ProgrammeBriefInput,
    events: NewMemoryEvent[],
    lineage?: TaskLineage,
  ): Promise<TaskRecord>;
  getTask(id: string): Promise<TaskRecord | null>;
  getChildRevision(parentTaskId: string): Promise<TaskRecord | null>;
  recordDecision(
    id: string,
    decision: DecisionInput,
    embeddings?: EvidenceEmbedding[],
  ): Promise<TaskRecord>;
  searchApprovedMemory(
    values: number[],
    model: string,
    limit: number,
  ): Promise<ApprovedMemoryMatch[]>;
}

export class InputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InputError";
  }
}

export class TaskNotFoundError extends Error {
  constructor() {
    super("Stored brief not found.");
    this.name = "TaskNotFoundError";
  }
}

export class DecisionConflictError extends Error {
  constructor() {
    super("This task already has an adult decision.");
    this.name = "DecisionConflictError";
  }
}

export class RevisionUnavailableError extends Error {
  constructor() {
    super("A linked revision is available only after an adult requests revision.");
    this.name = "RevisionUnavailableError";
  }
}

export function validateBrief(value: unknown): ProgrammeBriefInput {
  if (!value || typeof value !== "object") {
    throw new InputError("A programme brief is required.");
  }

  const candidate = value as Record<string, unknown>;
  const question = cleanText(candidate.question);
  const fictionalConstraints = cleanText(candidate.fictionalConstraints);
  const sourceText = cleanText(candidate.sourceText);
  const sourceLabel = cleanText(candidate.sourceLabel) || "Supplied public text";

  if (!question) {
    throw new InputError("Describe the fictional programme-planning goal.");
  }
  if (!sourceText) {
    throw new InputError("Supply a short public-source excerpt for Pathfinder.");
  }
  if (question.length > MAX_QUESTION_LENGTH) {
    throw new InputError(`The goal must be ${MAX_QUESTION_LENGTH} characters or fewer.`);
  }
  if (fictionalConstraints.length > MAX_CONSTRAINTS_LENGTH) {
    throw new InputError(
      `Constraints must be ${MAX_CONSTRAINTS_LENGTH} characters or fewer.`,
    );
  }
  if (sourceText.length > MAX_SOURCE_LENGTH) {
    throw new InputError(
      `Source text must be ${MAX_SOURCE_LENGTH} characters or fewer.`,
    );
  }

  return { question, fictionalConstraints, sourceText, sourceLabel };
}

export function validateDecision(value: unknown): DecisionInput {
  if (!value || typeof value !== "object") {
    throw new InputError("An adult decision is required.");
  }

  const candidate = value as Record<string, unknown>;
  const verdict = cleanText(candidate.verdict);
  const feedback = cleanText(candidate.feedback);
  if (!["approved", "rejected", "revision"].includes(verdict)) {
    throw new InputError("Choose approve, reject, or request revision.");
  }
  if (feedback.length > MAX_DECISION_FEEDBACK_LENGTH) {
    throw new InputError(
      `Adult feedback must be ${MAX_DECISION_FEEDBACK_LENGTH} characters or fewer.`,
    );
  }
  if ((verdict === "rejected" || verdict === "revision") && !feedback) {
    throw new InputError("Explain why the result is rejected or needs revision.");
  }

  return { verdict: verdict as DecisionVerdict, feedback };
}

export function validateRecallQuery(value: unknown): string {
  if (!value || typeof value !== "object") {
    throw new InputError("A recall question is required.");
  }
  const query = cleanText((value as Record<string, unknown>).query);
  if (!query) {
    throw new InputError("Ask a question to search approved memory.");
  }
  if (query.length > MAX_RECALL_QUERY_LENGTH) {
    throw new InputError(
      `The recall question must be ${MAX_RECALL_QUERY_LENGTH} characters or fewer.`,
    );
  }
  return query;
}

function cleanText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}
