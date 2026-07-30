import { pathToFileURL } from "node:url";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const appDirectory = dirname(dirname(fileURLToPath(import.meta.url)));
const outputDirectory = join(appDirectory, "dist");
process.env.LAMBDA_TASK_ROOT = outputDirectory;
process.env.AWS_LAMBDA_FUNCTION_NAME = "bounded-memory-core-package-smoke";
delete process.env.PERSISTENCE_DRIVER;
delete process.env.EMBEDDING_DRIVER;

const { handler } = await import(
  `${pathToFileURL(join(outputDirectory, "index.mjs")).href}?smoke=${Date.now()}`
);
const context = {
  callbackWaitsForEmptyEventLoop: true,
};

const health = await handler(eventFor("GET", "/api/health"), context);
assertStructured(health, 200);
const healthBody = JSON.parse(health.body);
if (
  healthBody.ok !== true ||
  healthBody.persistence !== "memory" ||
  healthBody.runtime !== "aws-lambda"
) {
  throw new Error("Packaged Lambda health response is invalid.");
}

const page = await handler(eventFor("GET", "/"), context);
assertStructured(page, 200);
if (!page.body.includes("Plan with evidence.")) {
  throw new Error("Packaged Lambda did not serve the application page.");
}

console.log("Packaged Lambda smoke: PASS");

function eventFor(method, rawPath) {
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
        userAgent: "package-smoke",
      },
      requestId: "fixture",
      routeKey: "$default",
      stage: "$default",
      time: "30/Jul/2026:00:00:00 +0000",
      timeEpoch: 1_785_369_600_000,
    },
    isBase64Encoded: false,
  };
}

function assertStructured(response, expectedStatus) {
  if (
    !response ||
    typeof response === "string" ||
    response.statusCode !== expectedStatus ||
    typeof response.body !== "string"
  ) {
    throw new Error(`Expected a structured ${expectedStatus} Lambda response.`);
  }
}
