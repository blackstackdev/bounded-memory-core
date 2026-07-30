import { CockroachRepository } from "../repositories/cockroach.js";
import { ProgrammeMemoryService } from "../service.js";
import { DeterministicEmbeddingProvider } from "../embeddings.js";

const repository = CockroachRepository.fromEnvironment();
const service = new ProgrammeMemoryService(
  repository,
  new DeterministicEmbeddingProvider(),
);

try {
  const created = await service.createBrief({
    question: "Plan a safe two-hour navigation evening for a fictional Scout troop.",
    fictionalConstraints:
      "Twenty fictional Scouts, four adults, modest equipment, indoor fallback required.",
    sourceLabel: "Bounded Memory Core verification fixture",
    sourceText:
      "Navigation activities should match the experience of participants. " +
      "Leaders should assess the location and weather before the activity. " +
      "Participants should understand how to summon help if separated. " +
      "A suitable indoor alternative should be prepared when conditions may change.",
  });
  const recovered = await service.recoverBrief(created.id);
  if (!recovered || recovered.id !== created.id) {
    throw new Error("The live CockroachDB task could not be recovered.");
  }
  if (recovered.events.some((event) => event.approvalState !== "pending")) {
    throw new Error("A relay event became trusted without adult approval.");
  }
  if (
    !recovered.events.some((event) => event.role === "programme_builder") ||
    !recovered.events.some((event) => event.role === "duty_checker")
  ) {
    throw new Error("The structured agent relays were not persisted.");
  }
  const requested = await service.decideBrief(created.id, {
    verdict: "revision",
    feedback: "Make the indoor fallback explicit in the revised relay.",
  });
  if (requested.status !== "revision_requested") {
    throw new Error("The adult revision request was not persisted.");
  }
  const revised = await service.createRevision(created.id);
  if (
    revised.parentTaskId !== created.id ||
    revised.revisionNumber !== 2 ||
    revised.revisionFeedback !==
      "Make the indoor fallback explicit in the revised relay."
  ) {
    throw new Error("The linked revision lineage was not persisted.");
  }
  if (revised.events.some((event) => event.approvalState !== "pending")) {
    throw new Error("A revised relay event became trusted without adult approval.");
  }
  const decided = await service.decideBrief(revised.id, {
    verdict: "approved",
    feedback: "The revised fallback now addresses the adult request.",
  });
  if (decided.status !== "approved") {
    throw new Error("The revised task approval was not persisted.");
  }
  if (decided.events.some((event) => event.approvalState !== "approved")) {
    throw new Error("Approved revised events did not enter trusted recall.");
  }
  if (decided.events.some((event) => !event.embeddingModel)) {
    throw new Error("Approved relay events were not embedded.");
  }
  const recall = await service.recallApprovedMemory({
    query: "What should leaders assess before navigation?",
  });
  if (!recall.matches.some((match) => match.taskId === revised.id)) {
    throw new Error("Approved revised evidence was not returned by vector recall.");
  }
  if (recall.matches.some((match) => match.taskId === created.id)) {
    throw new Error("The unapproved original task entered trusted recall.");
  }
  if (recall.matches.some((match) => match.approvalState !== "approved")) {
    throw new Error("Unapproved evidence entered trusted recall.");
  }

  console.log(
    [
      "CockroachDB smoke test passed.",
      `Original task: ${recovered.id}`,
      `Revised task: ${revised.id}`,
      `Revision number: ${revised.revisionNumber}`,
      `Revised events: ${revised.events.length}`,
      `State: ${decided.status}`,
      `Original decisions: ${requested.decisions.length}`,
      `Revised decisions: ${decided.decisions.length}`,
      `Approved recall matches: ${recall.matches.length}`,
      `Embedding model: ${recall.embeddingModel}`,
    ].join("\n"),
  );
} finally {
  await repository.close();
}
