import { formatDistanceToNow } from "date-fns";

import type { CaseAnalysis, ImportedTestCase } from "@/lib/domain";
import { caseAnalysisSchema } from "@/lib/domain";
import { assessAutomationSuitability } from "@/services/assessment-service";
import { generateNotesMarkdown, generateSummaryJson } from "@/services/export-service";
import { generateGherkin } from "@/services/gherkin-generation-service";
import { getActiveIntegrationProfile, getImportedTestCase, listImportedTestCases } from "@/services/import-service";
import { normalizeImportedTestCase } from "@/services/normalization-service";
import { generatePlaywrightSkeleton } from "@/services/playwright-generation-service";

export function buildCaseAnalysis(source: ImportedTestCase): CaseAnalysis {
  const normalized = normalizeImportedTestCase(source);
  const assessment = assessAutomationSuitability(normalized);
  const gherkin = generateGherkin(normalized, assessment);
  const playwright = generatePlaywrightSkeleton(normalized, assessment);

  // Build a partial draft (unvalidated) solely to produce notes that reference the full analysis shape.
  const draft: CaseAnalysis = {
    source,
    normalized,
    assessment,
    artifacts: { gherkin, playwright, notesMarkdown: "", summaryJson: "" }
  };
  const notesMarkdown = generateNotesMarkdown(draft);
  const summaryJson = generateSummaryJson({ ...draft, artifacts: { ...draft.artifacts, notesMarkdown } });

  return caseAnalysisSchema.parse({
    source,
    normalized,
    assessment,
    artifacts: { gherkin, playwright, notesMarkdown, summaryJson }
  });
}

export async function listCaseAnalyses() {
  const cases = await listImportedTestCases();
  return cases.map((item) => buildCaseAnalysis(item));
}

export async function getCaseAnalysis(caseId: string) {
  const source = await getImportedTestCase(caseId);
  return source ? buildCaseAnalysis(source) : null;
}

export async function getDashboardData() {
  const profile = await getActiveIntegrationProfile();
  const analyses = await listCaseAnalyses();

  return {
    profile,
    metrics: {
      total: analyses.length,
      fullyAutomatable: analyses.filter((item) => item.assessment.classification === "fully_automatable").length,
      needsRefinement: analyses.filter((item) => item.assessment.classification === "requires_test_design_improvement").length,
      manualOnly: analyses.filter((item) => item.assessment.classification === "manual_only").length
    },
    listItems: analyses.map((item) => ({
      id: item.source.id,
      externalKey: item.source.externalKey,
      title: item.source.title,
      component: item.source.component ?? "Unassigned",
      priority: item.source.priority ?? "Unspecified",
      linkedIssueKeys: item.source.linkedIssueKeys,
      classification: item.assessment.classification,
      confidence: item.assessment.confidence,
      importedAtLabel: formatDistanceToNow(new Date(item.source.importedAt), { addSuffix: true }),
      blockers: item.assessment.blockers.length,
      warnings: item.assessment.missingInformation.length + item.assessment.flakinessRisks.length
    }))
  };
}

export async function getHistoryItems() {
  const analyses = await listCaseAnalyses();

  return analyses.map((item, index) => ({
    id: `${item.source.id}-run`,
    runLabel: `MVP generation #${index + 1}`,
    createdAt: new Date(item.source.importedAt).toISOString(),
    externalKey: item.source.externalKey,
    title: item.source.title,
    classification: item.assessment.classification,
    confidence: item.assessment.confidence
  }));
}

export async function getExportArtifact(caseId: string, artifact: string) {
  const analysis = await getCaseAnalysis(caseId);

  if (!analysis) {
    return null;
  }

  switch (artifact) {
    case "feature":
      return {
        filename: `${analysis.source.externalKey}.feature`,
        contentType: "text/x-gherkin",
        content: analysis.artifacts.gherkin
      };
    case "playwright":
      return {
        filename: `${analysis.source.externalKey}.spec.ts`,
        contentType: "text/plain",
        content: analysis.artifacts.playwright
      };
    case "notes":
      return {
        filename: `${analysis.source.externalKey}-notes.md`,
        contentType: "text/markdown",
        content: analysis.artifacts.notesMarkdown
      };
    case "json":
      return {
        filename: `${analysis.source.externalKey}.json`,
        contentType: "application/json",
        content: analysis.artifacts.summaryJson
      };
    default:
      return null;
  }
}
