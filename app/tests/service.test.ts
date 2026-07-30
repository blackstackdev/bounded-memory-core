import { describe, expect, it } from "vitest";
import {
  DecisionConflictError,
  InputError,
  RevisionUnavailableError,
} from "../src/domain.js";
import { InMemoryRepository } from "../src/repositories/in-memory.js";
import { ProgrammeMemoryService } from "../src/service.js";
import { DeterministicEmbeddingProvider } from "../src/embeddings.js";

function createService(repository = new InMemoryRepository()) {
  return {
    repository,
    service: new ProgrammeMemoryService(
      repository,
      new DeterministicEmbeddingProvider(),
    ),
  };
}

describe("ProgrammeMemoryService", () => {
  it("stores and recovers a fictional brief with pending evidence", async () => {
    const { service } = createService();
    const created = await service.createBrief({
      question: "Plan a fictional navigation evening.",
      fictionalConstraints: "Four adults and an indoor fallback.",
      sourceText:
        "Leaders should assess weather. Navigation should match participant experience.",
    });

    const recovered = await service.recoverBrief(created.id);
    expect(recovered).toEqual(created);
    expect(recovered?.status).toBe("awaiting_adult_review");
    expect(recovered?.events.every((event) => event.approvalState === "pending")).toBe(
      true,
    );
    expect(recovered?.events.map((event) => event.role)).toEqual([
      "pathfinder",
      "pathfinder",
      "programme_builder",
      "duty_checker",
    ]);
    expect(recovered?.decisions).toEqual([]);
  });

  it("rejects an empty goal before storing anything", async () => {
    const { repository, service } = createService();

    await expect(
      service.createBrief({ question: "", sourceText: "Some public guidance." }),
    ).rejects.toBeInstanceOf(InputError);
    expect(repository.tasks.size).toBe(0);
  });

  it("approves evidence once and preserves an adult audit record", async () => {
    const { service } = createService();
    const created = await service.createBrief({
      question: "Plan a fictional navigation evening.",
      sourceText: "Leaders should assess weather.",
    });

    const decided = await service.decideBrief(created.id, {
      verdict: "approved",
      feedback: "Evidence checked.",
    });
    expect(decided.status).toBe("approved");
    expect(decided.events.every((event) => event.approvalState === "approved")).toBe(
      true,
    );
    expect(decided.events.every((event) => event.embeddingModel)).toBe(true);
    expect(decided.decisions).toMatchObject([
      { verdict: "approved", feedback: "Evidence checked.", revision: 1 },
    ]);
    await expect(
      service.decideBrief(created.id, { verdict: "rejected", feedback: "Changed." }),
    ).rejects.toBeInstanceOf(DecisionConflictError);
  });

  it("keeps evidence untrusted when revision is requested", async () => {
    const { service } = createService();
    const created = await service.createBrief({
      question: "Plan a fictional navigation evening.",
      sourceText: "Leaders should assess weather.",
    });

    const decided = await service.decideBrief(created.id, {
      verdict: "revision",
      feedback: "Add a clearer indoor fallback.",
    });
    expect(decided.status).toBe("revision_requested");
    expect(decided.events.every((event) => event.approvalState === "pending")).toBe(
      true,
    );
  });

  it("creates one linked rerun that carries adult feedback through both relays", async () => {
    const { service } = createService();
    const created = await service.createBrief({
      question: "Plan a fictional navigation evening.",
      fictionalConstraints: "Indoor fallback required.",
      sourceText: "Leaders should assess weather.",
    });
    await service.decideBrief(created.id, {
      verdict: "revision",
      feedback: "Make the indoor fallback explicit.",
    });

    const revised = await service.createRevision(created.id);
    const repeated = await service.createRevision(created.id);
    expect(repeated.id).toBe(revised.id);
    expect(revised).toMatchObject({
      parentTaskId: created.id,
      revisionNumber: 2,
      revisionFeedback: "Make the indoor fallback explicit.",
      status: "awaiting_adult_review",
    });
    expect(revised.events.every((event) => event.approvalState === "pending")).toBe(
      true,
    );
    const programme = JSON.parse(
      revised.events.find((event) => event.role === "programme_builder")!.content,
    );
    const duty = JSON.parse(
      revised.events.find((event) => event.role === "duty_checker")!.content,
    );
    expect(programme.revision).toMatchObject({
      parentTaskId: created.id,
      revisionNumber: 2,
      adultFeedback: "Make the indoor fallback explicit.",
    });
    expect(duty.revision).toEqual(programme.revision);
    expect(duty.checks).toContainEqual(
      expect.objectContaining({ name: "Adult revision request" }),
    );

    const approved = await service.decideBrief(revised.id, {
      verdict: "approved",
      feedback: "The revision now addresses the request.",
    });
    expect(approved.events.every((event) => event.approvalState === "approved")).toBe(
      true,
    );
    const original = await service.recoverBrief(created.id);
    expect(original?.status).toBe("revision_requested");
    expect(original?.events.every((event) => event.approvalState === "pending")).toBe(
      true,
    );
    const recall = await service.recallApprovedMemory({
      query: "What should leaders assess before navigation?",
    });
    expect(recall.matches).toHaveLength(revised.events.length);
    expect(recall.matches.every((match) => match.taskId === revised.id)).toBe(true);
  });

  it("does not create a linked rerun without an adult revision request", async () => {
    const { service } = createService();
    const created = await service.createBrief({
      question: "Plan a fictional navigation evening.",
      sourceText: "Leaders should assess weather.",
    });

    await expect(service.createRevision(created.id)).rejects.toBeInstanceOf(
      RevisionUnavailableError,
    );
  });

  it("requires feedback for rejection or revision", async () => {
    const { service } = createService();
    const created = await service.createBrief({
      question: "Plan a fictional navigation evening.",
      sourceText: "Leaders should assess weather.",
    });

    await expect(
      service.decideBrief(created.id, { verdict: "revision", feedback: "" }),
    ).rejects.toBeInstanceOf(InputError);
  });

  it("recalls approved evidence and excludes pending and rejected evidence", async () => {
    const { service } = createService();
    const approved = await service.createBrief({
      question: "Plan a fictional navigation evening.",
      sourceLabel: "Approved fixture",
      sourceText: "Leaders should assess weather before navigation.",
    });
    const pending = await service.createBrief({
      question: "Plan a fictional cooking evening.",
      sourceLabel: "Pending fixture",
      sourceText: "Cooking equipment should be checked.",
    });
    const rejected = await service.createBrief({
      question: "Plan a fictional climbing evening.",
      sourceLabel: "Rejected fixture",
      sourceText: "Climbing equipment should be checked.",
    });

    await service.decideBrief(approved.id, {
      verdict: "approved",
      feedback: "Source checked.",
    });
    await service.decideBrief(rejected.id, {
      verdict: "rejected",
      feedback: "Source not suitable.",
    });

    const result = await service.recallApprovedMemory({
      query: "What should leaders assess before navigation?",
    });
    expect(result.embeddingModel).toBe("prototype-hash-embed-v1");
    expect(result.matches).toHaveLength(3);
    expect(result.matches.every((match) => match.taskId === approved.id)).toBe(true);
    expect(result.matches.some((match) => match.role === "programme_builder")).toBe(
      true,
    );
    expect(result.matches.some((match) => match.role === "duty_checker")).toBe(true);
    expect(result.matches.some((match) => match.taskId === pending.id)).toBe(false);
    expect(result.matches.some((match) => match.taskId === rejected.id)).toBe(false);
  });
});
