import type { ImportedTestCase, IntegrationProfile } from "@/lib/domain";

export interface XrayImportProvider {
  getProfile(): Promise<IntegrationProfile>;
  listTestCases(): Promise<ImportedTestCase[]>;
  getTestCaseById(caseId: string): Promise<ImportedTestCase | null>;
}
