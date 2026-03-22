import { importedTestCaseSchema, type ImportedTestCase } from "@/lib/domain";
import { slugify } from "@/lib/utils";

type UploadStepInput = {
  action: string;
  expectedResult?: string;
};

type UploadCaseInput = {
  externalKey?: string;
  title: string;
  summary?: string;
  preconditions?: string[];
  labels?: string[];
  priority?: string;
  component?: string;
  linkedIssueKeys?: string[];
  steps: UploadStepInput[];
};

function createCaseId(base: string, index: number) {
  return `upload-${slugify(base) || `case-${index + 1}`}`;
}

export function parseUploadedCases(input: unknown): ImportedTestCase[] {
  if (!Array.isArray(input)) {
    throw new Error("Uploaded JSON must be an array of test cases.");
  }

  return input.map((item, index) => {
    const record = item as UploadCaseInput;

    if (!record || typeof record !== "object" || !record.title || !Array.isArray(record.steps)) {
      throw new Error(`Item ${index + 1} is not a valid test case object.`);
    }

    if (record.steps.length === 0) {
      throw new Error(`Item ${index + 1} has no steps — at least one step is required.`);
    }

    const externalKey = record.externalKey?.trim() || `UPLOAD-${index + 1}`;
    const title = record.title.trim();
    const summary = record.summary?.trim() || title;
    const id = createCaseId(externalKey, index);

    return importedTestCaseSchema.parse({
      id,
      externalKey,
      title,
      summary,
      preconditions: Array.isArray(record.preconditions) ? record.preconditions.filter(Boolean) : [],
      labels: Array.isArray(record.labels) ? record.labels.filter(Boolean) : [],
      priority: record.priority?.trim() || undefined,
      component: record.component?.trim() || undefined,
      linkedIssueKeys: Array.isArray(record.linkedIssueKeys) ? record.linkedIssueKeys.filter(Boolean) : [],
      sourceMode: "paste",
      manualStatus: "manual",
      importedAt: new Date().toISOString(),
      rawPayload: item,
      steps: record.steps.map((step, stepIndex) => ({
        id: `${id}-step-${stepIndex + 1}`,
        index: stepIndex + 1,
        action: step.action,
        expectedResult: step.expectedResult,
        raw: {
          action: step.action,
          expectedResult: step.expectedResult
        }
      }))
    });
  });
}
