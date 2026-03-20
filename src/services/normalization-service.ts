import type { ImportedTestCase, NormalizedTestCase } from "@/lib/domain";
import { normalizedTestCaseSchema } from "@/lib/domain";
import { slugify } from "@/lib/utils";

const ambiguousWords = ["properly", "correctly", "successfully", "as expected", "appropriate", "relevant"];
const manualSignals = ["visual", "layout", "font", "logo", "branding", "pdf", "color", "alignment", "captcha"];

function cleanText(value: string | undefined) {
  return value?.replace(/\s+/g, " ").trim() || "";
}

function extractImplicitExpectedResult(action: string, expectedResult: string) {
  if (expectedResult) {
    return { action, expectedResult };
  }

  const match = action.match(/^(.*?)(?:\s+and\s+)?(?:verify|check|ensure|validate)\s+(?:that\s+)?(.+)$/i);

  if (!match) {
    return { action, expectedResult: "" };
  }

  return {
    action: cleanText(match[1]) || action,
    expectedResult: cleanText(match[2])
  };
}

function buildStepWarnings(action: string, expectedResult: string) {
  const warnings: string[] = [];
  const normalizedAction = action.toLowerCase();
  const normalizedExpected = expectedResult.toLowerCase();

  if (!expectedResult) {
    warnings.push("Missing explicit expected result.");
  }

  if (ambiguousWords.some((word) => normalizedAction.includes(word) || normalizedExpected.includes(word))) {
    warnings.push("Contains ambiguous phrasing that needs objective acceptance criteria.");
  }

  if ((action.match(/\band\b/gi)?.length ?? 0) >= 2) {
    warnings.push("Contains multiple actions and may need to be split for stable automation.");
  }

  if (manualSignals.some((word) => normalizedAction.includes(word) || normalizedExpected.includes(word))) {
    warnings.push("Includes likely manual or visual validation.");
  }

  return warnings;
}

function isReusableSetupCandidate(action: string, index: number) {
  const normalized = action.toLowerCase();
  return index <= 2 && ["login", "sign in", "navigate", "open", "authenticate"].some((word) => normalized.includes(word));
}

function isStepAutomatable(action: string, expectedResult: string) {
  const text = `${action} ${expectedResult}`.toLowerCase();
  return !manualSignals.some((word) => text.includes(word));
}

export function normalizeImportedTestCase(input: ImportedTestCase): NormalizedTestCase {
  const steps = input.steps.map((step, index) => {
    const cleanedAction = cleanText(step.action);
    const cleanedExpected = cleanText(step.expectedResult);
    const extracted = extractImplicitExpectedResult(cleanedAction, cleanedExpected);
    const warnings = buildStepWarnings(extracted.action, extracted.expectedResult);

    return {
      id: step.id,
      index: step.index,
      action: extracted.action,
      expectedResult: extracted.expectedResult || undefined,
      originalAction: step.raw.action,
      originalExpectedResult: step.raw.expectedResult,
      warnings,
      automatable: isStepAutomatable(extracted.action, extracted.expectedResult),
      reusableSetupCandidate: isReusableSetupCandidate(extracted.action, index + 1)
    };
  });

  const tags = [
    `@xray_${input.externalKey.replace(/[^A-Za-z0-9]/g, "_")}`,
    input.priority ? `@priority_${slugify(input.priority)}` : null,
    input.component ? `@component_${slugify(input.component)}` : null,
    ...input.labels.map((label) => `@label_${slugify(label)}`)
  ].filter((value): value is string => Boolean(value));

  const fullText = [input.title, input.summary, ...input.steps.flatMap((step) => [step.action, step.expectedResult ?? ""])].join(" ");
  const languageWarnings =
    /[äöüß]/i.test(fullText) && /[a-z]{4,}/i.test(fullText)
      ? ["Mixed-language content detected. Review terminology before generating shared automation assets."]
      : [];

  return normalizedTestCaseSchema.parse({
    id: input.id,
    externalKey: input.externalKey,
    title: input.title,
    featureTitle: input.component ? `${input.component}: ${input.title}` : input.title,
    preconditions: input.preconditions.map(cleanText).filter(Boolean),
    steps,
    tags,
    splitRecommendation: steps.some((step) => step.warnings.some((warning) => warning.includes("multiple actions"))),
    languageWarnings,
    metadata: {
      component: input.component,
      priority: input.priority,
      linkedIssueKeys: input.linkedIssueKeys
    }
  });
}
