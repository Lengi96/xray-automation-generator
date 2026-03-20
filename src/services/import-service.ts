import type { ImportedTestCase } from "@/lib/domain";

import { createImportProvider } from "@/services/integrations/integration-factory";

export async function getActiveIntegrationProfile() {
  return createImportProvider().getProfile();
}

export async function listImportedTestCases(): Promise<ImportedTestCase[]> {
  const items = await createImportProvider().listTestCases();
  return items.sort((a, b) => a.externalKey.localeCompare(b.externalKey));
}

export async function getImportedTestCase(caseId: string) {
  return createImportProvider().getTestCaseById(caseId);
}
