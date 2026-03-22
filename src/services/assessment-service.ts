import type { AssessmentSignal, AutomationAssessment, NormalizedTestCase } from "@/lib/domain";
import { assessmentSchema } from "@/lib/domain";

// Heuristic signal word lists
const VISUAL_SIGNALS = ["visual", "logo", "layout", "branding", "pdf", "font", "alignment"];
const EXTERNAL_SIGNALS = ["email", "third-party", "external", "sso", "otp", "captcha", "payment provider"];
const ASYNC_SIGNALS = ["wait", "eventually", "redirect", "refresh", "delivery", "recalculation", "async"];

// Confidence deduction amounts — named so they can be adjusted and tested explicitly
const DEDUCTION_MISSING_EXPECTED = 16;
const DEDUCTION_AMBIGUOUS = 10;
const DEDUCTION_VISUAL = 18;
const DEDUCTION_EXTERNAL = 12;
const CONFIDENCE_START = 85;
const CONFIDENCE_MIN = 18;
const CONFIDENCE_MAX = 96;

export function assessAutomationSuitability(normalized: NormalizedTestCase): AutomationAssessment {
  const blockers = new Set<string>();
  const missingInformation = new Set<string>();
  const flakinessRisks = new Set<string>();
  const recommendations = new Set<string>();
  const reusableAbstractions = new Set<string>();
  const notes = new Set<string>();
  const signals: AssessmentSignal[] = [];

  let confidence = CONFIDENCE_START;
  let manualEvidence = 0;
  let ambiguousEvidence = 0;
  let partialEvidence = 0;

  for (const precondition of normalized.preconditions) {
    const lower = precondition.toLowerCase();

    if (EXTERNAL_SIGNALS.some((signal) => lower.includes(signal))) {
      partialEvidence += 1;
      flakinessRisks.add("Environment setup depends on external or asynchronous systems.");
      signals.push({
        type: "external",
        deduction: 0,
        description: `Precondition references an external system: "${precondition}"`
      });
    }

    if (lower.includes("seeded")) {
      reusableAbstractions.add("Seeded test data fixture");
    }
  }

  for (const step of normalized.steps) {
    const text = `${step.action} ${step.expectedResult ?? ""}`.toLowerCase();
    const stepIndex = step.index;

    if (!step.expectedResult) {
      confidence -= DEDUCTION_MISSING_EXPECTED;
      ambiguousEvidence += 1;
      blockers.add("At least one step has no explicit expected result.");
      missingInformation.add("Define concrete assertions for every test step.");
      signals.push({
        type: "missing_expected",
        stepIndex,
        deduction: DEDUCTION_MISSING_EXPECTED,
        description: `Step ${stepIndex} has no explicit expected result.`
      });
    }

    if (step.warnings.some((warning) => warning.includes("ambiguous phrasing"))) {
      confidence -= DEDUCTION_AMBIGUOUS;
      ambiguousEvidence += 1;
      missingInformation.add("Replace vague terms such as 'properly' or 'successfully' with observable system outcomes.");
      signals.push({
        type: "ambiguous",
        stepIndex,
        deduction: DEDUCTION_AMBIGUOUS,
        description: `Step ${stepIndex} contains ambiguous phrasing.`
      });
    }

    if (VISUAL_SIGNALS.some((signal) => text.includes(signal))) {
      confidence -= DEDUCTION_VISUAL;
      manualEvidence += 1;
      blockers.add("Visual or subjective validation is present and should not be presented as fully automatable.");
      signals.push({
        type: "visual",
        stepIndex,
        deduction: DEDUCTION_VISUAL,
        description: `Step ${stepIndex} involves visual or subjective validation.`
      });
    }

    if (EXTERNAL_SIGNALS.some((signal) => text.includes(signal))) {
      confidence -= DEDUCTION_EXTERNAL;
      partialEvidence += 1;
      missingInformation.add("Document a strategy for external dependencies such as email capture or third-party callbacks.");
      signals.push({
        type: "external",
        stepIndex,
        deduction: DEDUCTION_EXTERNAL,
        description: `Step ${stepIndex} references an external dependency.`
      });
    }

    if (ASYNC_SIGNALS.some((signal) => text.includes(signal))) {
      flakinessRisks.add("Use stable synchronization points instead of fixed waits.");
      signals.push({
        type: "async",
        stepIndex,
        deduction: 0,
        description: `Step ${stepIndex} implies asynchronous or timing-dependent behavior.`
      });
    }

    if (step.reusableSetupCandidate) {
      reusableAbstractions.add("Shared navigation or authentication helper");
    }

    if (step.warnings.some((warning) => warning.includes("multiple actions"))) {
      recommendations.add("Split multi-purpose manual steps into narrower automation scenarios.");
      signals.push({
        type: "multiple_actions",
        stepIndex,
        deduction: 0,
        description: `Step ${stepIndex} contains multiple actions and may need to be split.`
      });
    }
  }

  if (normalized.splitRecommendation) {
    recommendations.add("Refactor the source Xray case so each scenario represents one core behaviour.");
    signals.push({
      type: "split_recommendation",
      deduction: 0,
      description: "The case covers multiple behaviours and should be split into separate scenarios."
    });
  }

  let classification: AutomationAssessment["classification"] = "fully_automatable";
  let explanation =
    "The case is structurally suitable for automation, but the generated code still requires real selectors, test data, and environment details.";

  if (manualEvidence > 0) {
    classification = "manual_only";
    explanation =
      "The source case contains subjective or visual checks that are not safely automatable without a separate objective comparison strategy.";
  } else if (ambiguousEvidence > 0 && partialEvidence === 0) {
    classification = "requires_test_design_improvement";
    explanation =
      "The business intent appears automatable, but the manual test needs more precise expected results before stable automation can be implemented.";
  } else if (partialEvidence > 0 || ambiguousEvidence > 0) {
    classification = "partially_automatable";
    explanation =
      "The main flow is automatable, but environment dependencies or missing acceptance criteria prevent a clean end-to-end automation claim.";
  }

  confidence = Math.max(CONFIDENCE_MIN, Math.min(CONFIDENCE_MAX, confidence));

  if (classification !== "fully_automatable") {
    notes.add("Generated Playwright output should be treated as a starting skeleton, not a runnable test.");
  }

  return assessmentSchema.parse({
    classification,
    confidence,
    explanation,
    blockers: Array.from(blockers),
    missingInformation: Array.from(missingInformation),
    flakinessRisks: Array.from(flakinessRisks),
    recommendations: Array.from(recommendations),
    reusableAbstractions: Array.from(reusableAbstractions),
    notes: Array.from(notes),
    signals
  });
}
