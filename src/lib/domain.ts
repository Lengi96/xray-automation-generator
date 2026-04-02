import { z } from "zod";

export const automationClassificationSchema = z.enum([
  "fully_automatable",
  "partially_automatable",
  "manual_only",
  "requires_test_design_improvement"
]);

export type AutomationClassification = z.infer<typeof automationClassificationSchema>;

export const importedStepSchema = z.object({
  id: z.string(),
  index: z.number().int().positive(),
  action: z.string().min(1),
  expectedResult: z.string().optional(),
  raw: z.object({
    action: z.string(),
    expectedResult: z.string().optional()
  })
});

export const importedTestCaseSchema = z.object({
  id: z.string(),
  externalKey: z.string(),
  summary: z.string(),
  title: z.string(),
  preconditions: z.array(z.string()),
  labels: z.array(z.string()),
  priority: z.string().optional(),
  component: z.string().optional(),
  linkedIssueKeys: z.array(z.string()),
  sourceMode: z.enum(["mock", "live", "paste"]),
  manualStatus: z.enum(["manual", "automated", "draft"]),
  importedAt: z.string(),
  rawPayload: z.unknown(),
  steps: z.array(importedStepSchema)
});

export type ImportedTestCase = z.infer<typeof importedTestCaseSchema>;

export const normalizedStepSchema = z.object({
  id: z.string(),
  index: z.number(),
  action: z.string(),
  expectedResult: z.string().optional(),
  originalAction: z.string(),
  originalExpectedResult: z.string().optional(),
  warnings: z.array(z.string()),
  automatable: z.boolean(),
  reusableSetupCandidate: z.boolean()
});

export const normalizedTestCaseSchema = z.object({
  id: z.string(),
  externalKey: z.string(),
  title: z.string(),
  featureTitle: z.string(),
  preconditions: z.array(z.string()),
  steps: z.array(normalizedStepSchema),
  tags: z.array(z.string()),
  splitRecommendation: z.boolean(),
  languageWarnings: z.array(z.string()),
  metadata: z.object({
    component: z.string().optional(),
    priority: z.string().optional(),
    linkedIssueKeys: z.array(z.string())
  })
});

export type NormalizedTestCase = z.infer<typeof normalizedTestCaseSchema>;

export const assessmentSignalSchema = z.object({
  type: z.enum(["visual", "external", "async", "missing_expected", "ambiguous", "multiple_actions", "split_recommendation"]),
  stepIndex: z.number().optional(),
  deduction: z.number(),
  description: z.string()
});

export type AssessmentSignal = z.infer<typeof assessmentSignalSchema>;

export const assessmentSchema = z.object({
  classification: automationClassificationSchema,
  confidence: z.number().min(0).max(100),
  explanation: z.string(),
  blockers: z.array(z.string()),
  missingInformation: z.array(z.string()),
  flakinessRisks: z.array(z.string()),
  recommendations: z.array(z.string()),
  reusableAbstractions: z.array(z.string()),
  notes: z.array(z.string()),
  signals: z.array(assessmentSignalSchema).default([])
});

export type AutomationAssessment = z.infer<typeof assessmentSchema>;

export const generatedArtifactsSchema = z.object({
  gherkin: z.string(),
  playwright: z.string(),
  notesMarkdown: z.string(),
  summaryJson: z.string()
});

export type GeneratedArtifacts = z.infer<typeof generatedArtifactsSchema>;

export const caseAnalysisSchema = z.object({
  source: importedTestCaseSchema,
  normalized: normalizedTestCaseSchema,
  assessment: assessmentSchema,
  artifacts: generatedArtifactsSchema
});

export type CaseAnalysis = z.infer<typeof caseAnalysisSchema>;

export type IntegrationProfile = {
  provider: "mock-xray" | "jira-xray";
  mode: "mock" | "live";
  name: string;
  jiraBaseUrl?: string;
  jiraProjectKey?: string;
  credentialsHint: string;
  summary: string;
};
