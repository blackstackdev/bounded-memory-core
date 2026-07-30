import { createServer } from "node:http";
import { InputError } from "./domain.js";
import {
  errorResponse,
  handleWebRequest,
  type WebResponse,
} from "./web-app.js";

const port = Number(process.env.PORT ?? 4173);

export const server = createServer(async (request, response) => {
  try {
    const host = request.headers.host ?? "127.0.0.1";
    const webResponse = await handleWebRequest({
      method: request.method ?? "GET",
      url: new URL(request.url ?? "/", `http://${host}`).toString(),
      body:
        request.method === "GET" || request.method === "HEAD"
          ? undefined
          : await readBody(request),
    });
    sendResponse(response, webResponse);
  } catch (error) {
    sendResponse(response, errorResponse(error));
  }
});

server.listen(port, "127.0.0.1", () => {
  const persistence =
    process.env.PERSISTENCE_DRIVER === "cockroach" ? "CockroachDB" : "temporary memory";
  const address = server.address();
  const activePort = typeof address === "object" && address ? address.port : port;
  console.log(
    `Bounded Memory Core: http://127.0.0.1:${activePort} (${persistence})`,
  );
});

async function readBody(request: NodeJS.ReadableStream): Promise<string> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    const buffer = Buffer.from(chunk);
    size += buffer.length;
    if (size > 32_000) {
      throw new InputError("The request is too large.");
    }
    chunks.push(buffer);
  }
  return Buffer.concat(chunks).toString("utf8");
}

function sendResponse(
  response: import("node:http").ServerResponse,
  webResponse: WebResponse,
) {
  response.writeHead(webResponse.statusCode, webResponse.headers);
  response.end(webResponse.body);
}
