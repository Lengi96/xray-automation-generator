import { describe, it, expect } from "vitest";
import { generateGherkin } from "../gherkin-generation-service";
import type { AutomationAssessment, NormalizedTestCase } from "@/lib/domain";

// ─── Fixtures ─────────────────────────────────────────────────────────────────

function makeNormalized(overrides: Partial<NormalizedTestCase> = {}): NormalizedTestCase {
  return {
    id: "tc-1",
    externalKey: "TC-001",
    title: "Submit a form",
    featureTitle: "Form submission",
    preconditions: [],
    steps: [
      {
        id: "s1", index: 1,
        action: "Click the submit button",
        expectedResult: "Form is submitted",
        originalAction: "Click the submit button",
        originalExpectedResult: "Form is submitted",
        warnings: [],
        automatable: true,
        reusableSetupCandidate: false
      }
    ],
    tags: ["@xray_TC_001"],
    splitRecommendation: false,
    languageWarnings: [],
    metadata: { linkedIssueKeys: [] },
    ...overrides
  };
}

function makeAssessment(overrides: Partial<AutomationAssessment> = {}): AutomationAssessment {
  return {
    classification: "fully_automatable",
    confidence: 85,
    explanation: "Suitable for automation.",
    blockers: [],
    missingInformation: [],
    flakinessRisks: [],
    recommendations: [],
    reusableAbstractions: [],
    notes: [],
    signals: [],
    ...overrides
  };
}

// ─── Structure tests ──────────────────────────────────────────────────────────

describe("generateGherkin — structure", () => {
  it("includes Feature line", () => {
    const result = generateGherkin(makeNormalized(), makeAssessment());
    expect(result).toContain("Feature: Form submission");
  });

  it("includes source comment with externalKey", () => {
    const result = generateGherkin(makeNormalized(), makeAssessment());
    expect(result).toContain("# Source: TC-001");
  });

  it("includes Scenario line with title", () => {
    const result = generateGherkin(makeNormalized(), makeAssessment());
    expect(result).toContain("Scenario: Submit a form");
  });

  it("uses When for the first action step", () => {
    const result = generateGherkin(makeNormalized(), makeAssessment());
    expect(result).toContain("  When Click the submit button");
  });

  it("uses Then for the first assertion step", () => {
    const result = generateGherkin(makeNormalized(), makeAssessment());
    expect(result).toContain("  Then Form is submitted");
  });

  it("uses And for subsequent action steps", () => {
    const normalized = makeNormalized({
      steps: [
        { id: "s1", index: 1, action: "Open the page", expectedResult: "Page loads", originalAction: "Open the page", originalExpectedResult: "Page loads", warnings: [], automatable: true, reusableSetupCandidate: false },
        { id: "s2", index: 2, action: "Click submit", expectedResult: "Form submitted", originalAction: "Click submit", originalExpectedResult: "Form submitted", warnings: [], automatable: true, reusableSetupCandidate: false }
      ]
    });
    const result = generateGherkin(normalized, makeAssessment());
    expect(result).toContain("  When Open the page");
    expect(result).toContain("  And Click submit");
  });

  it("adds Background section when preconditions are present", () => {
    const result = generateGherkin(
      makeNormalized({ preconditions: ["the user is logged in"] }),
      makeAssessment()
    );
    expect(result).toContain("  Background:");
    expect(result).toContain("  Given the user is logged in");
  });

  it("does NOT add Background when no preconditions", () => {
    const result = generateGherkin(makeNormalized(), makeAssessment());
    expect(result).not.toContain("Background:");
  });

  it("includes tags when present", () => {
    const result = generateGherkin(makeNormalized({ tags: ["@xray_TC_001", "@priority_high"] }), makeAssessment());
    expect(result).toContain("@xray_TC_001 @priority_high");
  });
});

// ─── Missing expected result handling ─────────────────────────────────────────

describe("generateGherkin — missing expected results", () => {
  it("adds a TODO comment for steps without expected results", () => {
    const normalized = makeNormalized({
      steps: [{ id: "s1", index: 1, action: "Click button", expectedResult: undefined, originalAction: "Click button", warnings: [], automatable: true, reusableSetupCandidate: false }]
    });
    const result = generateGherkin(normalized, makeAssessment());
    expect(result).toContain("# TODO: add an explicit expected result");
  });
});

// ─── Warning comment for non-automatable cases ────────────────────────────────

describe("generateGherkin — assessment warnings", () => {
  it("adds a Warning comment for non-fully-automatable cases", () => {
    const result = generateGherkin(
      makeNormalized(),
      makeAssessment({ classification: "manual_only", explanation: "Visual checks present." })
    );
    expect(result).toContain("# Warning:");
    expect(result).toContain("# Visual checks present.");
  });

  it("does NOT add a Warning comment for fully_automatable cases", () => {
    const result = generateGherkin(makeNormalized(), makeAssessment());
    expect(result).not.toContain("# Warning:");
  });
});
