import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  process.env.PORT = "0";
  delete process.env.PERSISTENCE_DRIVER;
  const module = await import("../src/local-server.js");
  server = module.server;
  if (!server.listening) {
    await once(server, "listening");
  }
  const address = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  if (server?.listening) {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

describe("local HTTP workflow", () => {
  it("serves the page, creates a task, and reloads it", async () => {
    const page = await fetch(`${baseUrl}/`);
    expect(page.status).toBe(200);
    expect(await page.text()).toContain("Plan with evidence.");

    const createdResponse = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: "Plan a safe fictional navigation evening.",
        fictionalConstraints: "Indoor fallback required.",
        sourceLabel: "Verification fixture",
        sourceText:
          "Navigation should match experience. Leaders should assess weather. Prepare an indoor alternative.",
      }),
    });
    expect(createdResponse.status).toBe(201);
    const created = (await createdResponse.json()) as {
      id: string;
      events: { role: string; eventKind: string }[];
    };
    expect(created.id).toBeTruthy();
    expect(created.events).toHaveLength(5);
    expect(created.events.map((event) => event.role)).toContain("programme_builder");
    expect(created.events.map((event) => event.role)).toContain("duty_checker");

    const recoveredResponse = await fetch(`${baseUrl}/api/tasks/${created.id}`);
    expect(recoveredResponse.status).toBe(200);
    const recovered = (await recoveredResponse.json()) as {
      id: string;
      status: string;
    };
    expect(recovered.id).toBe(created.id);
    expect(recovered.status).toBe("awaiting_adult_review");

    const decisionResponse = await fetch(
      `${baseUrl}/api/tasks/${created.id}/decisions`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          verdict: "approved",
          feedback: "Fixture evidence checked.",
        }),
      },
    );
    expect(decisionResponse.status).toBe(200);
    const decided = (await decisionResponse.json()) as {
      status: string;
      events: { approvalState: string }[];
      decisions: { verdict: string }[];
    };
    expect(decided.status).toBe("approved");
    expect(decided.events.every((event) => event.approvalState === "approved")).toBe(
      true,
    );
    expect(decided.decisions).toMatchObject([{ verdict: "approved" }]);

    const recallResponse = await fetch(`${baseUrl}/api/memory/recall`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "What should leaders assess?" }),
    });
    expect(recallResponse.status).toBe(200);
    const recall = (await recallResponse.json()) as {
      embeddingModel: string;
      matches: { taskId: string; approvalState: string; sourceLabel: string }[];
    };
    expect(recall.embeddingModel).toBe("prototype-hash-embed-v1");
    expect(recall.matches).toHaveLength(5);
    expect(recall.matches.every((match) => match.taskId === created.id)).toBe(true);
    expect(
      recall.matches.every((match) => match.approvalState === "approved"),
    ).toBe(true);

    const repeatedResponse = await fetch(
      `${baseUrl}/api/tasks/${created.id}/decisions`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verdict: "rejected", feedback: "Second decision." }),
      },
    );
    expect(repeatedResponse.status).toBe(409);
  });

  it("creates an idempotent linked task after an adult requests revision", async () => {
    const createdResponse = await fetch(`${baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: "Plan a revised fictional navigation evening.",
        fictionalConstraints: "Indoor fallback required.",
        sourceLabel: "Revision verification fixture",
        sourceText: "Leaders should assess weather before the activity.",
      }),
    });
    const created = (await createdResponse.json()) as { id: string };

    const decisionResponse = await fetch(
      `${baseUrl}/api/tasks/${created.id}/decisions`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          verdict: "revision",
          feedback: "Name the indoor fallback clearly.",
        }),
      },
    );
    expect(decisionResponse.status).toBe(200);

    const revisionResponse = await fetch(
      `${baseUrl}/api/tasks/${created.id}/revisions`,
      { method: "POST" },
    );
    expect(revisionResponse.status).toBe(201);
    const revision = (await revisionResponse.json()) as {
      id: string;
      parentTaskId: string;
      revisionNumber: number;
      revisionFeedback: string;
      status: string;
      events: { approvalState: string }[];
    };
    expect(revision).toMatchObject({
      parentTaskId: created.id,
      revisionNumber: 2,
      revisionFeedback: "Name the indoor fallback clearly.",
      status: "awaiting_adult_review",
    });
    expect(revision.events.every((event) => event.approvalState === "pending")).toBe(
      true,
    );

    const repeatedResponse = await fetch(
      `${baseUrl}/api/tasks/${created.id}/revisions`,
      { method: "POST" },
    );
    expect(repeatedResponse.status).toBe(201);
    const repeated = (await repeatedResponse.json()) as { id: string };
    expect(repeated.id).toBe(revision.id);
  });
});
