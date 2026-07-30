import { createHash } from "node:crypto";
import {
  BedrockRuntimeClient,
  InvokeModelCommand,
} from "@aws-sdk/client-bedrock-runtime";
import { EMBEDDING_DIMENSIONS } from "./domain.js";

export interface EmbeddingProvider {
  readonly model: string;
  readonly dimensions: number;
  embed(text: string): Promise<number[]>;
}

export class DeterministicEmbeddingProvider implements EmbeddingProvider {
  readonly model = "prototype-hash-embed-v1";
  readonly dimensions = EMBEDDING_DIMENSIONS;

  async embed(text: string): Promise<number[]> {
    const values = new Array<number>(this.dimensions).fill(0);
    const tokens = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
    for (const token of tokens) {
      const digest = createHash("sha256").update(token).digest();
      const index = digest.readUInt16BE(0) % this.dimensions;
      const sign = digest[2]! % 2 === 0 ? 1 : -1;
      values[index] = (values[index] ?? 0) + sign;
    }
    return normalize(values);
  }
}

export class TitanV2EmbeddingProvider implements EmbeddingProvider {
  readonly model = "amazon.titan-embed-text-v2:0";
  readonly dimensions = EMBEDDING_DIMENSIONS;
  private readonly client: BedrockRuntimeClient;

  constructor(region = process.env.AWS_REGION ?? "us-east-1") {
    this.client = new BedrockRuntimeClient({ region });
  }

  async embed(text: string): Promise<number[]> {
    const response = await this.client.send(
      new InvokeModelCommand({
        modelId: this.model,
        contentType: "application/json",
        accept: "application/json",
        body: JSON.stringify({
          inputText: text,
          dimensions: this.dimensions,
          normalize: true,
        }),
      }),
    );
    const payload = JSON.parse(
      new TextDecoder().decode(response.body),
    ) as { embedding?: unknown };
    if (
      !Array.isArray(payload.embedding) ||
      payload.embedding.length !== this.dimensions ||
      !payload.embedding.every((value) => typeof value === "number")
    ) {
      throw new Error("Titan returned an invalid embedding.");
    }
    return payload.embedding as number[];
  }
}

export function createEmbeddingProviderFromEnvironment(): EmbeddingProvider {
  return process.env.EMBEDDING_DRIVER === "bedrock"
    ? new TitanV2EmbeddingProvider()
    : new DeterministicEmbeddingProvider();
}

function normalize(values: number[]): number[] {
  const magnitude = Math.sqrt(
    values.reduce((total, value) => total + value * value, 0),
  );
  if (magnitude === 0) {
    return values;
  }
  return values.map((value) => value / magnitude);
}
