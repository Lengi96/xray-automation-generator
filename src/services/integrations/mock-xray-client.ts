import { demoImportedTestCases, demoIntegrationProfiles } from "@/lib/demo-data";
import type { ImportedTestCase } from "@/lib/domain";

import type { XrayImportProvider } from "./types";

export class MockXrayClient implements XrayImportProvider {
  async getProfile() {
    return demoIntegrationProfiles[0];
  }

  async listTestCases(): Promise<ImportedTestCase[]> {
    return demoImportedTestCases;
  }

  async getTestCaseById(caseId: string): Promise<ImportedTestCase | null> {
    return demoImportedTestCases.find((item) => item.id === caseId || item.externalKey === caseId) ?? null;
  }
}
