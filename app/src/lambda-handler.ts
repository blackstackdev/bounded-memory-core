import type {
  LambdaFunctionURLEvent,
  LambdaFunctionURLHandler,
  LambdaFunctionURLResult,
} from "aws-lambda";
import { errorResponse, handleWebRequest } from "./web-app.js";

export const handler: LambdaFunctionURLHandler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;
  return handleLambdaEvent(event);
};

export async function handleLambdaEvent(
  event: LambdaFunctionURLEvent,
): Promise<LambdaFunctionURLResult> {
  try {
    const response = await handleWebRequest({
      method: event.requestContext.http.method,
      url: eventUrl(event),
      body: decodeBody(event),
    });
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}

function eventUrl(event: LambdaFunctionURLEvent): string {
  const host = event.headers.host ?? "lambda.invalid";
  const query = event.rawQueryString ? `?${event.rawQueryString}` : "";
  return `https://${host}${event.rawPath || "/"}${query}`;
}

function decodeBody(event: LambdaFunctionURLEvent): string | undefined {
  if (event.body === undefined) {
    return undefined;
  }
  return event.isBase64Encoded
    ? Buffer.from(event.body, "base64").toString("utf8")
    : event.body;
}
