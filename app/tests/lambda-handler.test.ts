import { describe, expect, it } from "vitest";
import type { LambdaFunctionURLEvent } from "aws-lambda";
import { handleLambdaEvent } from "../src/lambda-handler.js";

describe("Lambda Function URL adapter", () => {
  it("serves the application and health endpoint", async () => {
    const page = structured(await handleLambdaEvent(eventFor("GET", "/")));
    expect(page).toMatchObject({
      statusCode: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "X-Frame-Options": "DENY",
      },
    });
    expect(responseBody(page)).toContain("Plan with evidence.");

    const health = structured(
      await handleLambdaEvent(eventFor("GET", "/api/health")),
    );
    expect(health.statusCode).toBe(200);
    expect(JSON.parse(responseBody(health))).toMatchObject({
      ok: true,
      persistence: "memory",
      embeddingModel: "prototype-hash-embed-v1",
    });
  });

  it("decodes a base64 request body and preserves validation errors", async () => {
    const body = JSON.stringify({
      question: "Plan a safe fictional navigation evening.",
      fictionalConstraints: "Indoor fallback required.",
      sourceLabel: "Lambda adapter fixture",
      sourceText: "Leaders should assess weather and prepare an alternative.",
    });
    const created = structured(
      await handleLambdaEvent(
        eventFor(
          "POST",
          "/api/tasks",
          Buffer.from(body).toString("base64"),
          true,
        ),
      ),
    );
    expect(created.statusCode).toBe(201);
    expect(JSON.parse(responseBody(created))).toMatchObject({
      status: "awaiting_adult_review",
    });

    const invalid = structured(
      await handleLambdaEvent(eventFor("POST", "/api/tasks", "{not-json")),
    );
    expect(invalid.statusCode).toBe(400);
    expect(JSON.parse(responseBody(invalid))).toEqual({
      error: "The request must contain valid JSON.",
    });
  });
});

function eventFor(
  method: string,
  rawPath: string,
  body?: string,
  isBase64Encoded = false,
): LambdaFunctionURLEvent {
  return {
    version: "2.0",
    routeKey: "$default",
    rawPath,
    rawQueryString: "",
    headers: { host: "fixture.lambda-url.us-east-1.on.aws" },
    requestContext: {
      accountId: "fixture",
      apiId: "fixture",
      domainName: "fixture.lambda-url.us-east-1.on.aws",
      domainPrefix: "fixture",
      http: {
        method,
        path: rawPath,
        protocol: "HTTP/1.1",
        sourceIp: "127.0.0.1",
        userAgent: "vitest",
      },
      requestId: "fixture",
      routeKey: "$default",
      stage: "$default",
      time: "30/Jul/2026:00:00:00 +0000",
      timeEpoch: 1_785_369_600_000,
    },
    body,
    isBase64Encoded,
  };
}

function responseBody(response: Awaited<ReturnType<typeof handleLambdaEvent>>) {
  if (typeof response === "string") {
    return response;
  }
  return response.body ?? "";
}

function structured(response: Awaited<ReturnType<typeof handleLambdaEvent>>) {
  if (typeof response === "string") {
    throw new Error("Expected a structured Lambda response.");
  }
  return response;
}
