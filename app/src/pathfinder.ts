import { createHash } from "node:crypto";
import type { NewMemoryEvent, ProgrammeBriefInput } from "./domain.js";

const STOP_WORDS = new Set([
  "about",
  "after",
  "again",
  "could",
  "fictional",
  "from",
  "have",
  "into",
  "programme",
  "should",
  "that",
  "their",
  "there",
  "these",
  "this",
  "with",
  "would",
]);

export function extractEvidence(brief: ProgrammeBriefInput): NewMemoryEvent[] {
  const keywords = new Set(
    `${brief.question} ${brief.fictionalConstraints}`
      .toLowerCase()
      .match(/[a-z0-9]{4,}/g)
      ?.filter((word) => !STOP_WORDS.has(word)) ?? [],
  );

  const sentences = brief.sourceText
    .replace(/\r/g, " ")
    .split(/(?<=[.!?])\s+|\n+/)
    .map((sentence) => sentence.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .map((sentence, index) => ({
      sentence: sentence.slice(0, 400),
      index,
      score: scoreSentence(sentence, keywords),
    }));

  const ranked = [...sentences]
    .sort((left, right) => right.score - left.score || left.index - right.index)
    .slice(0, 3)
    .sort((left, right) => left.index - right.index);

  return ranked.map(({ sentence }) => ({
    role: "pathfinder",
    eventKind: "evidence",
    content: sentence,
    sourceLabel: brief.sourceLabel ?? "Supplied public text",
    sourceHash: createHash("sha256").update(sentence).digest("hex"),
  }));
}

function scoreSentence(sentence: string, keywords: Set<string>): number {
  const words = new Set(sentence.toLowerCase().match(/[a-z0-9]{4,}/g) ?? []);
  let score = 0;
  for (const keyword of keywords) {
    if (words.has(keyword)) {
      score += 1;
    }
  }
  return score;
}
