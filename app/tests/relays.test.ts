import { describe, expect, it } from "vitest";
import { extractEvidence } from "../src/pathfinder.js";
import {
  buildDutyCheckRelay,
  buildProgrammeRelay,
  type DutyCheck,
  type ProgrammePlan,
} from "../src/relays.js";

describe("structured relays", () => {
  it("builds an auditable two-hour proposal and a non-authoritative duty check", () => {
    const brief = {
      question: "Plan a safe fictional navigation evening.",
      fictionalConstraints: "Indoor fallback required.",
      sourceLabel: "Test guidance",
      sourceText:
        "Leaders should assess weather. Navigation should match participant experience.",
    };
    const evidence = extractEvidence(brief);
    const programme = buildProgrammeRelay(brief, evidence, []);
    const duty = buildDutyCheckRelay(brief, evidence, [], programme);
    const plan = JSON.parse(programme.content) as ProgrammePlan;
    const check = JSON.parse(duty.content) as DutyCheck;

    expect(programme).toMatchObject({
      role: "programme_builder",
      eventKind: "programme_plan",
    });
    expect(
      plan.phases.reduce((total, phase) => total + phase.durationMinutes, 0),
    ).toBe(120);
    expect(plan.evidenceReferences).toHaveLength(evidence.length);
    expect(duty).toMatchObject({
      role: "duty_checker",
      eventKind: "duty_check",
    });
    expect(check.outcome).toBe("requires_adult_review");
    expect(check.checks).toContainEqual(
      expect.objectContaining({ name: "Fallback", result: "supported" }),
    );
    expect(check.checks).toContainEqual(
      expect.objectContaining({
        name: "Prior approved memory",
        result: "needs_review",
      }),
    );
  });
});
