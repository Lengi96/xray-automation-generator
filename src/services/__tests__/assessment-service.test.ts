import { describe, it, expect } from "vitest";
import { assessAutomationSuitability } from "../assessment-service";
import type { NormalizedTestCase } from "@/lib/domain";

// ─── Fixtures ────────────────────────────────────────────────────────────────

function makeStep(overrides: Partial<{
  id: string;
  index: number;
  action: string;
  expectedResult: string;
  originalAction: string;
  originalExpectedResult: string;
  warnings: string[];
  automatable: boolean;
  reusableSetupCandidate: boolean;
}> = {}) {
  return {
    id: "step-1",
    index: 1,
    action: "Click the submit button",
    expectedResult: "The form is submitted successfully",
    originalAction: "Click the submit button",
    originalExpectedResult: "The form is submitted successfully",
    warnings: [],
    automatable: true,
    reusableSetupCandidate: false,
    ...overrides
  };
}

function makeCase(overrides: Partial<NormalizedTestCase> = {}): NormalizedTestCase {
  return {
    id: "test-1",
    externalKey: "TC-001",
    title: "Submit a form",
    featureTitle: "Form submission",
    preconditions: [],
    steps: [makeStep()],
    tags: [],
    splitRecommendation: false,
    languageWarnings: [],
    metadata: { linkedIssueKeys: [] },
    ...overrides
  };
}

// ─── Classification tests ─────────────────────────────────────────────────────

describe("assessAutomationSuitability — classification", () => {
  it("returns fully_automatable for a clean case with explicit expected results", () => {
    const result = assessAutomationSuitability(makeCase());
    expect(result.classification).toBe("fully_automatable");
    expect(result.confidence).toBeGreaterThanOrEqual(80);
    expect(result.blockers).toHaveLength(0);
  });

  it("returns manual_only when a step involves visual validation", () => {
    const result = assessAutomationSuitability(makeCase({
      steps: [makeStep({ action: "Verify the logo is correctly displayed", expectedResult: "Logo appears in the header" })]
    }));
    expect(result.classification).toBe("manual_only");
    expect(result.blockers.some((b) => b.toLowerCase().includes("visual"))).toBe(true);
    expect(result.signals.some((s) => s.type === "visual")).toBe(true);
  });

  it("returns manual_only when layout is mentioned", () => {
    const result = assessAutomationSuitability(makeCase({
      steps: [makeStep({ action: "Check that the layout is responsive", expectedResult: "Layout adapts to mobile" })]
    }));
    expect(result.classification).toBe("manual_only");
  });

  it("returns requires_test_design_improvement when a step has no expected result", () => {
    const result = assessAutomationSuitability(makeCase({
      steps: [makeStep({ expectedResult: undefined })]
    }));
    expect(result.classification).toBe("requires_test_design_improvement");
    expect(result.blockers.some((b) => b.includes("expected result"))).toBe(true);
    expect(result.signals.some((s) => s.type === "missing_expected")).toBe(true);
  });

  it("returns partially_automatable when external dependency is present", () => {
    const result = assessAutomationSuitability(makeCase({
      steps: [
        makeStep({ action: "Enter email address and click Send", expectedResult: "Email is received" }),
        makeStep({ id: "step-2", index: 2, action: "Verify OTP", expectedResult: "OTP is valid", warnings: [] })
      ]
    }));
    expect(result.classification).toBe("partially_automatable");
  });
});

// ─── Confidence score tests ───────────────────────────────────────────────────

describe("assessAutomationSuitability — confidence", () => {
  it("starts at 85 for a clean case", () => {
    const result = assessAutomationSuitability(makeCase());
    expect(result.confidence).toBe(85);
  });

  it("deducts 16 for each step missing an expected result", () => {
    const result = assessAutomationSuitability(makeCase({
      steps: [
        makeStep({ id: "s1", index: 1, expectedResult: undefined }),
        makeStep({ id: "s2", index: 2, expectedResult: undefined })
      ]
    }));
    expect(result.confidence).toBe(85 - 16 - 16);
  });

  it("deducts 18 for a visual signal", () => {
    const result = assessAutomationSuitability(makeCase({
      steps: [makeStep({ action: "Verify logo placement" })]
    }));
    expect(result.confidence).toBe(85 - 18);
  });

  it("deducts 12 for an external dependency signal", () => {
    const result = assessAutomationSuitability(makeCase({
      steps: [makeStep({ action: "Verify email was received", expectedResult: "Email appears in inbox" })]
    }));
    expect(result.confidence).toBe(85 - 12);
  });

  it("clamps confidence to minimum of 18", () => {
    const steps = Array.from({ length: 10 }, (_, i) =>
      makeStep({ id: `s${i}`, index: i + 1, expectedResult: undefined })
    );
    const result = assessAutomationSuitability(makeCase({ steps }));
    expect(result.confidence).toBeGreaterThanOrEqual(18);
  });

  it("clamps confidence to maximum of 96", () => {
    const result = assessAutomationSuitability(makeCase());
    expect(result.confidence).toBeLessThanOrEqual(96);
  });
});

// ─── Signal trace tests ───────────────────────────────────────────────────────

describe("assessAutomationSuitability — signals", () => {
  it("records no signals for a clean case", () => {
    const result = assessAutomationSuitability(makeCase());
    expect(result.signals).toHaveLength(0);
  });

  it("records a signal with the correct stepIndex", () => {
    const result = assessAutomationSuitability(makeCase({
      steps: [makeStep({ index: 3, expectedResult: undefined })]
    }));
    const signal = result.signals.find((s) => s.type === "missing_expected");
    expect(signal?.stepIndex).toBe(3);
    expect(signal?.deduction).toBe(16);
  });

  it("records async signal with deduction 0", () => {
    const result = assessAutomationSuitability(makeCase({
      steps: [makeStep({ action: "Wait for the redirect", expectedResult: "Page loads after redirect" })]
    }));
    const signal = result.signals.find((s) => s.type === "async");
    expect(signal?.deduction).toBe(0);
  });

  it("records split_recommendation signal when case has multiple behaviours", () => {
    const result = assessAutomationSuitability(makeCase({ splitRecommendation: true }));
    expect(result.signals.some((s) => s.type === "split_recommendation")).toBe(true);
  });
});

// ─── Blocker / missing info tests ─────────────────────────────────────────────

describe("assessAutomationSuitability — blockers and missing information", () => {
  it("adds reusable abstraction for seeded precondition", () => {
    const result = assessAutomationSuitability(makeCase({
      preconditions: ["Database is seeded with test users"]
    }));
    expect(result.reusableAbstractions.some((a) => a.includes("Seeded"))).toBe(true);
  });

  it("adds reusable abstraction for login step", () => {
    const result = assessAutomationSuitability(makeCase({
      steps: [makeStep({ index: 1, action: "Login to the application", expectedResult: "User is logged in", reusableSetupCandidate: true })]
    }));
    expect(result.reusableAbstractions.some((a) => a.includes("authentication"))).toBe(true);
  });

  it("adds external signal note for precondition with SSO", () => {
    const result = assessAutomationSuitability(makeCase({
      preconditions: ["User has SSO access configured"]
    }));
    expect(result.flakinessRisks.some((r) => r.includes("external"))).toBe(true);
  });

  it("adds recommendation for ambiguous step warning", () => {
    const result = assessAutomationSuitability(makeCase({
      steps: [makeStep({
        warnings: ["Contains ambiguous phrasing that needs objective acceptance criteria."]
      })]
    }));
    expect(result.missingInformation.some((m) => m.includes("vague terms"))).toBe(true);
  });

  it("adds note for non-fully-automatable cases", () => {
    const result = assessAutomationSuitability(makeCase({
      steps: [makeStep({ expectedResult: undefined })]
    }));
    expect(result.notes.some((n) => n.includes("skeleton"))).toBe(true);
  });

  it("does NOT add skeleton note for fully_automatable case", () => {
    const result = assessAutomationSuitability(makeCase());
    expect(result.notes.some((n) => n.includes("skeleton"))).toBe(false);
  });
});
