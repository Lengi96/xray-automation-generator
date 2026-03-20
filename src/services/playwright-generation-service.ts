import type { AutomationAssessment, NormalizedTestCase } from "@/lib/domain";

function renderTodoList(assessment: AutomationAssessment) {
  const todos = [
    ...assessment.blockers.map((item) => `// TODO: blocker - ${item}`),
    ...assessment.missingInformation.map((item) => `// TODO: missing detail - ${item}`),
    ...assessment.flakinessRisks.map((item) => `// TODO: flakiness risk - ${item}`)
  ];

  return todos.length > 0 ? todos.join("\n") : "// TODO: replace placeholders with application-specific selectors and data.";
}

export function generatePlaywrightSkeleton(normalized: NormalizedTestCase, assessment: AutomationAssessment) {
  const setupComments = normalized.preconditions.length
    ? normalized.preconditions.map((item) => `    // - ${item}`).join("\n")
    : "    // - No explicit preconditions were provided in the source case.";

  const actionComments = normalized.steps
    .map(
      (step) =>
        `    // Step ${step.index}: ${step.action}${step.warnings.length ? `\n    // Warning: ${step.warnings.join(" | ")}` : ""}`
    )
    .join("\n");

  const assertionComments = normalized.steps
    .map((step) =>
      step.expectedResult
        ? `    // Expected ${step.index}: ${step.expectedResult}`
        : `    // Expected ${step.index}: TODO define a machine-checkable assertion before implementation.`
    )
    .join("\n");

  const reusableHints = assessment.reusableAbstractions.length
    ? assessment.reusableAbstractions.map((item) => `  // Reuse candidate: ${item}`).join("\n")
    : "  // Reuse candidate: identify page objects or helpers after selectors are confirmed.";

  return `import { test, expect } from "@playwright/test";

test.describe("${normalized.metadata.component ?? "Generated"} | ${normalized.externalKey}", () => {
${reusableHints}

  test("${normalized.title}", async ({ page }) => {
${renderTodoList(assessment)}

    await test.step("Arrange", async () => {
${setupComments}
      // TODO: navigate to the correct environment URL.
      // TODO: provide seeded data and authenticated fixtures where required.
    });

    await test.step("Act", async () => {
${actionComments}
      // TODO: translate each action into real page interactions.
    });

    await test.step("Assert", async () => {
${assertionComments}
      // TODO: replace notes with stable expect() assertions once selectors and states are confirmed.
      expect(true).toBe(true);
    });
  });
});
`;
}
