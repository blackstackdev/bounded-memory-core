import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DecisionConflictError,
  InputError,
  RevisionUnavailableError,
  TaskNotFoundError,
  type MemoryRepository,
} from "./domain.js";
import { createEmbeddingProviderFromEnvironment } from "./embeddings.js";
import { CockroachRepository } from "./repositories/cockroach.js";
import { InMemoryRepository } from "./repositories/in-memory.js";
import { ProgrammeMemoryService } from "./service.js";

export interface WebRequest {
  method: string;
  url: string;
  body?: string;
}

export interface WebResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

const publicDirectory = process.env.LAMBDA_TASK_ROOT
  ? join(process.env.LAMBDA_TASK_ROOT, "public")
  : fileURLToPath(new URL("../public/", import.meta.url));
const repository: MemoryRepository =
  process.env.PERSISTENCE_DRIVER === "cockroach"
    ? CockroachRepository.fromEnvironment()
    : new InMemoryRepository();
const embeddingProvider = createEmbeddingProviderFromEnvironment();
const service = new ProgrammeMemoryService(repository, embeddingProvider);

export async function handleWebRequest(
  request: WebRequest,
): Promise<WebResponse> {
  try {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/api/health") {
      return jsonResponse(200, {
        ok: true,
        persistence:
          process.env.PERSISTENCE_DRIVER === "cockroach"
            ? "cockroachdb"
            : "memory",
        embeddingModel: embeddingProvider.model,
        runtime: process.env.AWS_LAMBDA_FUNCTION_NAME ? "aws-lambda" : "node",
      });
    }

    if (request.method === "POST" && url.pathname === "/api/tasks") {
      const task = await service.createBrief(readJsonBody(request.body));
      return jsonResponse(201, task);
    }

    if (request.method === "POST" && url.pathname === "/api/memory/recall") {
      const result = await service.recallApprovedMemory(
        readJsonBody(request.body),
      );
      return jsonResponse(200, result);
    }

    const decisionMatch = url.pathname.match(
      /^\/api\/tasks\/([0-9a-f-]+)\/decisions$/i,
    );
    if (request.method === "POST" && decisionMatch?.[1]) {
      const task = await service.decideBrief(
        decisionMatch[1],
        readJsonBody(request.body),
      );
      return jsonResponse(200, task);
    }

    const revisionMatch = url.pathname.match(
      /^\/api\/tasks\/([0-9a-f-]+)\/revisions$/i,
    );
    if (request.method === "POST" && revisionMatch?.[1]) {
      const task = await service.createRevision(revisionMatch[1]);
      return jsonResponse(201, task);
    }

    const taskMatch = url.pathname.match(/^\/api\/tasks\/([0-9a-f-]+)$/i);
    if (request.method === "GET" && taskMatch?.[1]) {
      const task = await service.recoverBrief(taskMatch[1]);
      return task
        ? jsonResponse(200, task)
        : jsonResponse(404, { error: "Stored brief not found." });
    }

    if (request.method === "GET") {
      return serveStatic(url.pathname);
    }
    return jsonResponse(404, { error: "Route not found." });
  } catch (error) {
    return errorResponse(error);
  }
}

export function errorResponse(error: unknown): WebResponse {
  if (error instanceof InputError) {
    return jsonResponse(400, { error: error.message });
  }
  if (error instanceof TaskNotFoundError) {
    return jsonResponse(404, { error: error.message });
  }
  if (error instanceof DecisionConflictError) {
    return jsonResponse(409, { error: error.message });
  }
  if (error instanceof RevisionUnavailableError) {
    return jsonResponse(409, { error: error.message });
  }
  console.error(error);
  return jsonResponse(500, {
    error: "Bounded Memory Core could not complete that request.",
  });
}

function readJsonBody(body: string | undefined): unknown {
  if (!body || Buffer.byteLength(body, "utf8") > 32_000) {
    throw new InputError(
      body ? "The request is too large." : "The request must contain valid JSON.",
    );
  }
  try {
    return JSON.parse(body);
  } catch {
    throw new InputError("The request must contain valid JSON.");
  }
}

async function serveStatic(pathname: string): Promise<WebResponse> {
  const relativePath =
    pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  if (relativePath.includes("..")) {
    return jsonResponse(400, { error: "Invalid path." });
  }
  try {
    const filePath = join(publicDirectory, relativePath);
    const contents = await readFile(filePath, "utf8");
    return {
      statusCode: 200,
      headers: responseHeaders(mimeType(filePath)),
      body: contents,
    };
  } catch {
    return jsonResponse(404, { error: "Page not found." });
  }
}

function jsonResponse(statusCode: number, value: unknown): WebResponse {
  return {
    statusCode,
    headers: responseHeaders("application/json; charset=utf-8"),
    body: JSON.stringify(value),
  };
}

function responseHeaders(contentType: string): Record<string, string> {
  return {
    "Content-Type": contentType,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "X-Frame-Options": "DENY",
  };
}

function mimeType(filePath: string): string {
  return (
    {
      ".css": "text/css; charset=utf-8",
      ".html": "text/html; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
    }[extname(filePath)] ?? "application/octet-stream"
  );
}
