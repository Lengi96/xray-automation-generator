import { describe, it, expect } from "vitest";
import { generatePlaywrightSkeleton } from "../playwright-generation-service";
import type { AutomationAssessment, NormalizedTestCase } from "@/lib/domain";

// ─── Fixtures ─────────────────────────────────────────────────────────────────

function makeNormalized(overrides: Partial<NormalizedTestCase> = {}): NormalizedTestCase {
  return {
    id: "tc-1",
    externalKey: "TC-001",
    title: "Submit a form",
    featureTitle: "Form submission",
    preconditions: ["User is logged in"],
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
    tags: [],
    splitRecommendation: false,
    languageWarnings: [],
    metadata: { component: "Forms", linkedIssueKeys: [] },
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

describe("generatePlaywrightSkeleton — structure", () => {
  it("imports @playwright/test", () => {
    const result = generatePlaywrightSkeleton(makeNormalized(), makeAssessment());
    expect(result).toContain('from "@playwright/test"');
  });

  it("includes test.describe with component and externalKey", () => {
    const result = generatePlaywrightSkeleton(makeNormalized(), makeAssessment());
    expect(result).toContain('test.describe("Forms | TC-001"');
  });

  it("uses 'Generated' when no component is set", () => {
    const result = generatePlaywrightSkeleton(makeNormalized({ metadata: { linkedIssueKeys: [] } }), makeAssessment());
    expect(result).toContain('test.describe("Generated | TC-001"');
  });

  it("includes test() with the case title", () => {
    const result = generatePlaywrightSkeleton(makeNormalized(), makeAssessment());
    expect(result).toContain('test("Submit a form"');
  });

  it("includes Arrange, Act, Assert steps", () => {
    const result = generatePlaywrightSkeleton(makeNormalized(), makeAssessment());
    expect(result).toContain('"Arrange"');
    expect(result).toContain('"Act"');
    expect(result).toContain('"Assert"');
  });

  it("includes preconditions in Arrange step", () => {
    const result = generatePlaywrightSkeleton(makeNormalized(), makeAssessment());
    expect(result).toContain("// - User is logged in");
  });

  it("includes fallback comment when no preconditions", () => {
    const result = generatePlaywrightSkeleton(makeNormalized({ preconditions: [] }), makeAssessment());
    expect(result).toContain("No explicit preconditions");
  });

  it("includes step action comment in Act section", () => {
    const result = generatePlaywrightSkeleton(makeNormalized(), makeAssessment());
    expect(result).toContain("// Step 1: Click the submit button");
  });

  it("includes expected result comment in Assert section", () => {
    const result = generatePlaywrightSkeleton(makeNormalized(), makeAssessment());
    expect(result).toContain("// Expected 1: Form is submitted");
  });

  it("includes TODO for missing expected result in Assert section", () => {
    const normalized = makeNormalized({
      steps: [{ id: "s1", index: 1, action: "Click button", expectedResult: undefined, originalAction: "Click button", warnings: [], automatable: true, reusableSetupCandidate: false }]
    });
    const result = generatePlaywrightSkeleton(normalized, makeAssessment());
    expect(result).toContain("TODO define a machine-checkable assertion");
  });

  it("includes warning comments for flagged steps", () => {
    const normalized = makeNormalized({
      steps: [{ id: "s1", index: 1, action: "Check logo", expectedResult: "Logo visible", originalAction: "Check logo", originalExpectedResult: "Logo visible", warnings: ["Includes likely manual or visual validation."], automatable: false, reusableSetupCandidate: false }]
    });
    const result = generatePlaywrightSkeleton(normalized, makeAssessment());
    expect(result).toContain("// Warning:");
  });
});

// ─── Blocker TODO comments ─────────────────────────────────────────────────────

describe("generatePlaywrightSkeleton — blocker todos", () => {
  it("includes blocker TODOs from assessment", () => {
    const result = generatePlaywrightSkeleton(makeNormalized(), makeAssessment({
      blockers: ["At least one step has no explicit expected result."]
    }));
    expect(result).toContain("// TODO: blocker - At least one step has no explicit expected result.");
  });

  it("includes missing detail TODOs from assessment", () => {
    const result = generatePlaywrightSkeleton(makeNormalized(), makeAssessment({
      missingInformation: ["Define concrete assertions."]
    }));
    expect(result).toContain("// TODO: missing detail - Define concrete assertions.");
  });

  it("uses generic TODO when no blockers or missing info", () => {
    const result = generatePlaywrightSkeleton(makeNormalized(), makeAssessment());
    expect(result).toContain("// TODO: replace placeholders with application-specific selectors");
  });
});

// ─── Reusable abstractions ────────────────────────────────────────────────────

describe("generatePlaywrightSkeleton — reusable abstractions", () => {
  it("includes reuse candidate comments when abstractions are present", () => {
    const result = generatePlaywrightSkeleton(makeNormalized(), makeAssessment({
      reusableAbstractions: ["Shared navigation helper"]
    }));
    expect(result).toContain("// Reuse candidate: Shared navigation helper");
  });

  it("uses generic fallback when no reuse candidates identified", () => {
    const result = generatePlaywrightSkeleton(makeNormalized(), makeAssessment());
    expect(result).toContain("// Reuse candidate: identify page objects");
  });
});
