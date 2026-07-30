import { createHash } from "node:crypto";
import type {
  ApprovedMemoryMatch,
  NewMemoryEvent,
  ProgrammeBriefInput,
} from "./domain.js";

export interface ProgrammePlan {
  schemaVersion: 1;
  objective: string;
  revision?: RevisionRelayContext;
  phases: {
    name: "Opening" | "Main activity" | "Close";
    durationMinutes: number;
    activity: string;
  }[];
  fallback: string;
  evidenceReferences: string[];
  approvedMemoryReferences: string[];
}

export interface DutyCheck {
  schemaVersion: 1;
  outcome: "requires_adult_review";
  revision?: RevisionRelayContext;
  checks: {
    name: string;
    result: "supported" | "needs_review";
    note: string;
  }[];
  adultQuestions: string[];
}

export interface RevisionRelayContext {
  parentTaskId: string;
  revisionNumber: number;
  adultFeedback: string;
}

export function buildProgrammeRelay(
  brief: ProgrammeBriefInput,
  evidence: NewMemoryEvent[],
  approvedMemory: ApprovedMemoryMatch[],
  revision?: RevisionRelayContext,
): NewMemoryEvent {
  const plan: ProgrammePlan = {
    schemaVersion: 1,
    objective: brief.question,
    ...(revision ? { revision } : {}),
    phases: [
      {
        name: "Opening",
        durationMinutes: 15,
        activity:
          "Adult leader confirms the fictional goal, boundaries, equipment, and stop conditions.",
      },
      {
        name: "Main activity",
        durationMinutes: 75,
        activity:
          evidence[0]?.content ??
          "Run the bounded activity only after an adult supplies suitable evidence.",
      },
      {
        name: "Close",
        durationMinutes: 30,
        activity:
          "Debrief the fictional activity, record observations, and leave approval to the adult gate.",
      },
    ],
    fallback: [
      revision ? `Address the adult revision request: ${revision.adultFeedback}` : "",
      brief.fictionalConstraints
        ? `Apply the stated fictional constraints: ${brief.fictionalConstraints}`
        : "An adult must define a safe fallback before this proposal can be approved.",
    ]
      .filter(Boolean)
      .join(" "),
    evidenceReferences: evidence.map((event) => event.sourceHash),
    approvedMemoryReferences: approvedMemory.map((match) => match.id),
  };
  return structuredEvent(
    "programme_builder",
    "programme_plan",
    plan,
    revision
      ? `Programme Builder revision ${revision.revisionNumber}`
      : "Programme Builder relay",
  );
}

export function buildDutyCheckRelay(
  brief: ProgrammeBriefInput,
  evidence: NewMemoryEvent[],
  approvedMemory: ApprovedMemoryMatch[],
  programmePlan: NewMemoryEvent,
  revision?: RevisionRelayContext,
): NewMemoryEvent {
  const plan = JSON.parse(programmePlan.content) as ProgrammePlan;
  const hasFallback =
    /fallback|alternative|indoor/i.test(brief.fictionalConstraints) ||
    evidence.some((event) => /fallback|alternative|indoor/i.test(event.content));
  const check: DutyCheck = {
    schemaVersion: 1,
    outcome: "requires_adult_review",
    ...(revision ? { revision } : {}),
    checks: [
      ...(revision
        ? [
            {
              name: "Adult revision request",
              result: "supported" as const,
              note: `Revision ${revision.revisionNumber} explicitly carries: ${revision.adultFeedback}`,
            },
          ]
        : []),
      {
        name: "Evidence coverage",
        result: evidence.length > 0 ? "supported" : "needs_review",
        note:
          evidence.length > 0
            ? `${evidence.length} bounded Pathfinder event${evidence.length === 1 ? "" : "s"} support the proposal.`
            : "No bounded evidence supports the proposal.",
      },
      {
        name: "Duration",
        result:
          plan.phases.reduce((total, phase) => total + phase.durationMinutes, 0) ===
          120
            ? "supported"
            : "needs_review",
        note: "The three proposed phases total two hours.",
      },
      {
        name: "Fallback",
        result: hasFallback ? "supported" : "needs_review",
        note: hasFallback
          ? "A fictional fallback or alternative is present."
          : "An adult must add a fallback before approval.",
      },
      {
        name: "Prior approved memory",
        result: approvedMemory.length > 0 ? "supported" : "needs_review",
        note:
          approvedMemory.length > 0
            ? `${approvedMemory.length} approved memory reference${approvedMemory.length === 1 ? "" : "s"} were available.`
            : "No prior approved memory was reused; treat this as a fresh proposal.",
      },
    ],
    adultQuestions: [
      ...(revision
        ? ["Does this rerun fully address the recorded adult revision request?"]
        : []),
      "Do the proposed activities fit the fictional participants and setting?",
      "Are the fallback and stop conditions sufficient?",
      "Does every material claim remain traceable to evidence or approved memory?",
    ],
  };
  return structuredEvent(
    "duty_checker",
    "duty_check",
    check,
    revision
      ? `Duty Checker revision ${revision.revisionNumber}`
      : "Duty Checker relay",
  );
}

function structuredEvent(
  role: "programme_builder" | "duty_checker",
  eventKind: "programme_plan" | "duty_check",
  value: ProgrammePlan | DutyCheck,
  sourceLabel: string,
): NewMemoryEvent {
  const content = JSON.stringify(value);
  return {
    role,
    eventKind,
    content,
    sourceLabel,
    sourceHash: createHash("sha256").update(content).digest("hex"),
  };
}
