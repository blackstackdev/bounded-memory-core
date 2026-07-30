import { describe, expect, it } from "vitest";
import { extractEvidence } from "../src/pathfinder.js";

describe("Pathfinder", () => {
  it("prioritises supplied sentences related to the fictional goal", () => {
    const evidence = extractEvidence({
      question: "Plan a safe navigation evening",
      fictionalConstraints: "Indoor fallback required",
      sourceLabel: "Test guidance",
      sourceText:
        "Uniforms should be tidy. Navigation activities should match participant experience. Leaders should assess weather before the activity. Prepare an indoor alternative when conditions may change.",
    });

    expect(evidence).toHaveLength(3);
    expect(evidence.map((item) => item.content).join(" ")).toContain("Navigation");
    expect(evidence.map((item) => item.content).join(" ")).toContain("indoor");
    expect(evidence.every((item) => item.sourceHash.length === 64)).toBe(true);
  });
});
