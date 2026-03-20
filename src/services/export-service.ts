import type { CaseAnalysis } from "@/lib/domain";

export function generateNotesMarkdown(analysis: CaseAnalysis) {
  const { source, assessment, normalized } = analysis;

  return [
    `# ${source.externalKey} - ${source.title}`,
    "",
    "## Automation Assessment",
    `- Classification: ${assessment.classification}`,
    `- Confidence: ${assessment.confidence}%`,
    `- Explanation: ${assessment.explanation}`,
    "",
    "## Missing Information",
    ...(assessment.missingInformation.length
      ? assessment.missingInformation.map((item) => `- ${item}`)
      : ["- None recorded."]),
    "",
    "## Flakiness Risks",
    ...(assessment.flakinessRisks.length ? assessment.flakinessRisks.map((item) => `- ${item}`) : ["- None recorded."]),
    "",
    "## Recommendations",
    ...(assessment.recommendations.length ? assessment.recommendations.map((item) => `- ${item}`) : ["- None recorded."]),
    "",
    "## Reusable Candidates",
    ...(assessment.reusableAbstractions.length
      ? assessment.reusableAbstractions.map((item) => `- ${item}`)
      : ["- None identified."]),
    "",
    "## Traceability",
    `- Source test case: ${source.externalKey}`,
    `- Linked requirements: ${normalized.metadata.linkedIssueKeys.join(", ") || "None"}`
  ].join("\n");
}

export function generateSummaryJson(analysis: CaseAnalysis) {
  return JSON.stringify(analysis, null, 2);
}
