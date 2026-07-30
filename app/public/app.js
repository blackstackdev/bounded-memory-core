const form = document.querySelector("#brief-form");
const submitButton = document.querySelector("#submit-button");
const formMessage = document.querySelector("#form-message");
const persistenceStatus = document.querySelector("#persistence-status");
const emptyResult = document.querySelector("#empty-result");
const taskResult = document.querySelector("#task-result");
const reloadButton = document.querySelector("#reload-button");
const adultReview = document.querySelector("#adult-review");
const decisionResult = document.querySelector("#decision-result");
const decisionMessage = document.querySelector("#decision-message");
const decisionButtons = [...document.querySelectorAll("[data-verdict]")];
const revisionButton = document.querySelector("#revision-button");
const taskLineage = document.querySelector("#task-lineage");
const recallForm = document.querySelector("#recall-form");
const recallButton = document.querySelector("#recall-button");
const recallMessage = document.querySelector("#recall-message");
const recallSummary = document.querySelector("#recall-summary");

let currentTaskId = "";

checkHealth();

recallForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  recallButton.disabled = true;
  recallMessage.textContent = "Searching approved vectors…";
  try {
    const response = await fetch("/api/memory/recall", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: document.querySelector("#recall-query").value,
      }),
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error ?? "Approved memory could not be searched.");
    }
    renderRecall(payload);
    recallMessage.textContent = payload.matches.length
      ? `${payload.matches.length} approved memory match${payload.matches.length === 1 ? "" : "es"} found.`
      : "No approved memory matches yet.";
  } catch (error) {
    recallSummary.hidden = true;
    recallMessage.textContent = error.message;
  } finally {
    recallButton.disabled = false;
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setBusy(true, "Pathfinder is extracting evidence…");
  try {
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: document.querySelector("#question").value,
        fictionalConstraints: document.querySelector("#constraints").value,
        sourceLabel: document.querySelector("#source-label").value,
        sourceText: document.querySelector("#source-text").value,
      }),
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error ?? "The brief could not be stored.");
    }
    renderTask(payload);
    formMessage.textContent = "Task and structured relay trail stored.";
  } catch (error) {
    formMessage.textContent = error.message;
  } finally {
    setBusy(false);
  }
});

reloadButton.addEventListener("click", async () => {
  if (!currentTaskId) return;
  reloadButton.disabled = true;
  formMessage.textContent = "Reloading stored task…";
  try {
    const response = await fetch(`/api/tasks/${currentTaskId}`);
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error ?? "Stored task could not be recovered.");
    }
    renderTask(payload);
    formMessage.textContent = "Stored task recovered successfully.";
  } catch (error) {
    formMessage.textContent = error.message;
  } finally {
    reloadButton.disabled = false;
  }
});

for (const button of decisionButtons) {
  button.addEventListener("click", async () => {
    if (!currentTaskId) return;
    const verdict = button.dataset.verdict;
    const feedback = document.querySelector("#decision-feedback").value.trim();
    setDecisionBusy(true, "Saving the adult decision...");
    try {
      const response = await fetch(`/api/tasks/${currentTaskId}/decisions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verdict, feedback }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error ?? "The adult decision could not be stored.");
      }
      renderTask(payload);
      decisionMessage.textContent = "";
      formMessage.textContent = "Adult decision stored in the audit trail.";
    } catch (error) {
      decisionMessage.textContent = error.message;
    } finally {
      setDecisionBusy(false);
    }
  });
}

revisionButton.addEventListener("click", async () => {
  if (!currentTaskId) return;
  revisionButton.disabled = true;
  formMessage.textContent = "Running the linked revision relay…";
  try {
    const response = await fetch(`/api/tasks/${currentTaskId}/revisions`, {
      method: "POST",
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error ?? "The linked revision could not be created.");
    }
    renderTask(payload);
    formMessage.textContent =
      `Revision ${payload.revisionNumber} stored with the adult feedback attached.`;
  } catch (error) {
    formMessage.textContent = error.message;
  } finally {
    revisionButton.disabled = false;
  }
});

async function checkHealth() {
  try {
    const response = await fetch("/api/health");
    const health = await response.json();
    persistenceStatus.textContent =
      health.persistence === "cockroachdb"
        ? "CockroachDB persistence"
        : "Temporary test memory";
  } catch {
    persistenceStatus.textContent = "Service unavailable";
  }
}

function renderTask(task) {
  currentTaskId = task.id;
  emptyResult.hidden = true;
  taskResult.hidden = false;
  document.querySelector("#task-status").textContent = task.status.replaceAll("_", " ");
  document.querySelector("#task-id").textContent = task.id;
  taskLineage.hidden = !task.parentTaskId;
  taskLineage.textContent = task.parentTaskId
    ? `Revision ${task.revisionNumber} · linked to ${task.parentTaskId} · adult request: ${task.revisionFeedback}`
    : "";
  document.querySelector("#task-question").textContent = task.question;
  const list = document.querySelector("#events-list");
  list.replaceChildren(
    ...task.events.map((event) => {
      const item = document.createElement("li");
      item.className = `memory-event ${event.eventKind}`;
      const header = document.createElement("div");
      header.className = "memory-event-header";
      const role = document.createElement("strong");
      role.className = "event-role";
      role.textContent = roleLabel(event.role);
      const kind = document.createElement("span");
      kind.className = "event-kind";
      kind.textContent = event.eventKind.replaceAll("_", " ");
      header.append(role, kind);
      const content = document.createElement("p");
      content.className = "evidence-content";
      content.append(renderEventContent(event));
      const state = document.createElement("span");
      state.className = "evidence-state";
      state.textContent = event.approvalState;
      item.append(header, content, state);
      return item;
    }),
  );
  const decision = task.decisions.at(-1);
  adultReview.hidden = Boolean(decision);
  decisionResult.hidden = !decision;
  revisionButton.hidden = !decision || decision.verdict !== "revision";
  if (decision) {
    document.querySelector("#decision-verdict").textContent =
      decision.verdict === "revision" ? "revision requested" : decision.verdict;
    document.querySelector("#decision-feedback-result").textContent =
      decision.feedback || "Approved without an additional note.";
    document.querySelector("#decision-trust-result").textContent =
      decision.verdict === "approved"
        ? "Evidence is now eligible for future trusted recall."
        : "Evidence remains excluded from trusted recall.";
  }
}

function renderRecall(result) {
  recallSummary.hidden = false;
  document.querySelector("#recall-model").textContent =
    result.embeddingModel === "prototype-hash-embed-v1"
      ? "Deterministic prototype vectors · no Bedrock charge"
      : `Amazon Titan Text Embeddings V2 · ${result.embeddingModel}`;
  const list = document.querySelector("#recall-list");
  list.replaceChildren(
    ...result.matches.map((match) => {
      const item = document.createElement("li");
      const header = document.createElement("div");
      header.className = "recall-item-header";
      const state = document.createElement("span");
      state.className = "evidence-state approved";
      state.textContent = match.approvalState;
      const score = document.createElement("span");
      score.className = "similarity";
      score.textContent = `${Math.round(match.similarity * 100)}% vector similarity`;
      header.append(state, score);
      const content = document.createElement("p");
      content.className = "evidence-content";
      content.append(renderEventContent(match));
      const source = document.createElement("small");
      source.textContent = `${roleLabel(match.role)} · Source: ${match.sourceLabel} · ${match.sourceHash.slice(0, 12)}…`;
      item.append(header, content, source);
      return item;
    }),
  );
}

function renderEventContent(event) {
  if (event.eventKind === "programme_plan") {
    const plan = parseStructuredContent(event.content);
    if (!plan) return document.createTextNode(event.content);
    const wrapper = document.createElement("div");
    wrapper.className = "structured-content";
    const objective = document.createElement("p");
    objective.textContent = plan.objective;
    const revision = renderRevisionContext(plan.revision);
    const phases = document.createElement("ul");
    phases.replaceChildren(
      ...plan.phases.map((phase) => {
        const item = document.createElement("li");
        item.textContent = `${phase.name} · ${phase.durationMinutes} min · ${phase.activity}`;
        return item;
      }),
    );
    const fallback = document.createElement("small");
    fallback.textContent = `Fallback: ${plan.fallback}`;
    wrapper.append(...[revision, objective, phases, fallback].filter(Boolean));
    return wrapper;
  }
  if (event.eventKind === "duty_check") {
    const check = parseStructuredContent(event.content);
    if (!check) return document.createTextNode(event.content);
    const wrapper = document.createElement("div");
    wrapper.className = "structured-content";
    const outcome = document.createElement("p");
    outcome.textContent = "Outcome: requires adult review";
    const revision = renderRevisionContext(check.revision);
    const checks = document.createElement("ul");
    checks.replaceChildren(
      ...check.checks.map((entry) => {
        const item = document.createElement("li");
        item.textContent = `${entry.result === "supported" ? "Supported" : "Needs review"} · ${entry.name}: ${entry.note}`;
        return item;
      }),
    );
    const question = document.createElement("small");
    question.textContent = `Adult question: ${check.adultQuestions[0]}`;
    wrapper.append(...[revision, outcome, checks, question].filter(Boolean));
    return wrapper;
  }
  return document.createTextNode(event.content);
}

function renderRevisionContext(revision) {
  if (!revision) return null;
  const note = document.createElement("small");
  note.className = "revision-context";
  note.textContent =
    `Revision ${revision.revisionNumber} · adult request: ${revision.adultFeedback}`;
  return note;
}

function parseStructuredContent(content) {
  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
}

function roleLabel(role) {
  return (
    {
      pathfinder: "Pathfinder",
      programme_builder: "Programme Builder",
      duty_checker: "Duty Checker",
    }[role] ?? role
  );
}

function setBusy(isBusy, message = "") {
  submitButton.disabled = isBusy;
  submitButton.textContent = isBusy ? "Running Pathfinder…" : "Run Pathfinder";
  formMessage.textContent = message;
}

function setDecisionBusy(isBusy, message) {
  for (const button of decisionButtons) {
    button.disabled = isBusy;
  }
  if (message !== undefined) {
    decisionMessage.textContent = message;
  }
}
