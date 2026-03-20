import type { AutomationAssessment, NormalizedTestCase } from "@/lib/domain";

function toGiven(precondition: string) {
  const normalized = precondition.replace(/\.$/, "");
  return `  Given ${normalized.charAt(0).toLowerCase() + normalized.slice(1)}`;
}

function toActionStep(action: string, firstAction: boolean) {
  const prefix = firstAction ? "When" : "And";
  return `  ${prefix} ${action.replace(/\.$/, "")}`;
}

function toExpectedStep(expectedResult: string, firstAssertion: boolean) {
  const prefix = firstAssertion ? "Then" : "And";
  return `  ${prefix} ${expectedResult.replace(/\.$/, "")}`;
}

export function generateGherkin(normalized: NormalizedTestCase, assessment: AutomationAssessment) {
  const lines: string[] = [];

  if (normalized.tags.length > 0) {
    lines.push(normalized.tags.join(" "));
  }

  lines.push(`Feature: ${normalized.featureTitle}`);
  lines.push(`  # Source: ${normalized.externalKey}`);
  lines.push(`  # Automation suitability: ${assessment.classification.replaceAll("_", " ")}`);

  if (normalized.preconditions.length > 0) {
    lines.push("");
    lines.push("  Background:");
    for (const precondition of normalized.preconditions) {
      lines.push(toGiven(precondition));
    }
  }

  lines.push("");
  lines.push(`  Scenario: ${normalized.title}`);

  let actionCount = 0;
  let assertionCount = 0;

  for (const step of normalized.steps) {
    lines.push(toActionStep(step.action, actionCount === 0));
    actionCount += 1;

    if (step.expectedResult) {
      lines.push(toExpectedStep(step.expectedResult, assertionCount === 0));
      assertionCount += 1;
    } else {
      lines.push("  # TODO: add an explicit expected result for this step before implementation.");
    }
  }

  if (assessment.classification !== "fully_automatable") {
    lines.push("");
    lines.push("  # Warning:");
    lines.push(`  # ${assessment.explanation}`);
  }

  return lines.join("\n");
}
