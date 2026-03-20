import type { AutomationAssessment, NormalizedTestCase } from "@/lib/domain";
import { assessmentSchema } from "@/lib/domain";

const visualSignals = ["visual", "logo", "layout", "branding", "pdf", "font", "alignment"];
const externalSignals = ["email", "third-party", "external", "sso", "otp", "captcha", "payment provider"];
const asyncSignals = ["wait", "eventually", "redirect", "refresh", "delivery", "recalculation", "async"];

export function assessAutomationSuitability(normalized: NormalizedTestCase): AutomationAssessment {
  const blockers = new Set<string>();
  const missingInformation = new Set<string>();
  const flakinessRisks = new Set<string>();
  const recommendations = new Set<string>();
  const reusableAbstractions = new Set<string>();
  const notes = new Set<string>();

  let confidence = 85;
  let manualEvidence = 0;
  let ambiguousEvidence = 0;
  let partialEvidence = 0;

  for (const precondition of normalized.preconditions) {
    const lower = precondition.toLowerCase();

    if (externalSignals.some((signal) => lower.includes(signal))) {
      partialEvidence += 1;
      flakinessRisks.add("Environment setup depends on external or asynchronous systems.");
    }

    if (lower.includes("seeded")) {
      reusableAbstractions.add("Seeded test data fixture");
    }
  }

  for (const step of normalized.steps) {
    const text = `${step.action} ${step.expectedResult ?? ""}`.toLowerCase();

    if (!step.expectedResult) {
      confidence -= 16;
      ambiguousEvidence += 1;
      blockers.add("At least one step has no explicit expected result.");
      missingInformation.add("Define concrete assertions for every test step.");
    }

    if (step.warnings.some((warning) => warning.includes("ambiguous phrasing"))) {
      confidence -= 10;
      ambiguousEvidence += 1;
      missingInformation.add("Replace vague terms such as 'properly' or 'successfully' with observable system outcomes.");
    }

    if (visualSignals.some((signal) => text.includes(signal))) {
      confidence -= 18;
      manualEvidence += 1;
      blockers.add("Visual or subjective validation is present and should not be presented as fully automatable.");
    }

    if (externalSignals.some((signal) => text.includes(signal))) {
      confidence -= 12;
      partialEvidence += 1;
      missingInformation.add("Document a strategy for external dependencies such as email capture or third-party callbacks.");
    }

    if (asyncSignals.some((signal) => text.includes(signal))) {
      flakinessRisks.add("Use stable synchronization points instead of fixed waits.");
    }

    if (step.reusableSetupCandidate) {
      reusableAbstractions.add("Shared navigation or authentication helper");
    }

    if (step.warnings.some((warning) => warning.includes("multiple actions"))) {
      recommendations.add("Split multi-purpose manual steps into narrower automation scenarios.");
    }
  }

  if (normalized.splitRecommendation) {
    recommendations.add("Refactor the source Xray case so each scenario represents one core behaviour.");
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

  confidence = Math.max(18, Math.min(96, confidence));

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
    notes: Array.from(notes)
  });
}
