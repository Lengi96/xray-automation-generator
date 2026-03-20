import { createStableId } from "@/lib/utils";
import type { ImportedTestCase } from "@/lib/domain";

import type { XrayImportProvider } from "./types";
import { JiraClient } from "./jira-client";
import { XrayClient } from "./xray-client";

export class LiveImportProvider implements XrayImportProvider {
  private readonly jiraClient: JiraClient;
  private readonly xrayClient: XrayClient;
  private readonly profile;

  constructor(config: {
    baseUrl: string;
    email: string;
    apiToken: string;
    projectKey: string;
    stepsFieldId?: string;
    preconditionsFieldId?: string;
  }) {
    this.jiraClient = new JiraClient(config);
    this.xrayClient = new XrayClient({
      stepsFieldId: config.stepsFieldId,
      preconditionsFieldId: config.preconditionsFieldId
    });
    this.profile = {
      provider: "jira-xray" as const,
      mode: "live" as const,
      name: "Jira + Xray Live Import",
      jiraBaseUrl: config.baseUrl,
      jiraProjectKey: config.projectKey,
      credentialsHint: "Server-side Jira email and API token are configured.",
      summary: "Imports Jira test issues and maps Xray step fields through configurable field IDs."
    };
  }

  async getProfile() {
    return this.profile;
  }

  async listTestCases(): Promise<ImportedTestCase[]> {
    const issues = await this.jiraClient.searchTests();
    return issues.map((issue) => this.mapIssue(issue));
  }

  async getTestCaseById(caseId: string): Promise<ImportedTestCase | null> {
    const cases = await this.listTestCases();
    return cases.find((item) => item.id === caseId || item.externalKey === caseId) ?? null;
  }

  private mapIssue(issue: { id: string; key: string; fields: Record<string, unknown> }): ImportedTestCase {
    const labels = Array.isArray(issue.fields.labels)
      ? issue.fields.labels.filter((value): value is string => typeof value === "string")
      : [];

    const linkedIssueKeys = Array.isArray(issue.fields.issuelinks)
      ? issue.fields.issuelinks
          .map((value) => {
            if (!value || typeof value !== "object") {
              return null;
            }

            const record = value as Record<string, unknown>;
            const inward = record.inwardIssue as Record<string, unknown> | undefined;
            const outward = record.outwardIssue as Record<string, unknown> | undefined;
            return String(inward?.key ?? outward?.key ?? "").trim() || null;
          })
          .filter((value): value is string => Boolean(value))
      : [];

    const component =
      Array.isArray(issue.fields.components) && issue.fields.components[0] && typeof issue.fields.components[0] === "object"
        ? String(((issue.fields.components[0] as Record<string, unknown>).name ?? "") || "")
        : undefined;

    const priority =
      typeof issue.fields.priority === "object" && issue.fields.priority !== null
        ? String((issue.fields.priority as Record<string, unknown>).name ?? "")
        : undefined;

    return {
      id: createStableId(issue.key),
      externalKey: issue.key,
      summary: String(issue.fields.summary ?? issue.key),
      title: String(issue.fields.summary ?? issue.key),
      preconditions: this.xrayClient.extractPreconditions(issue.fields),
      labels,
      priority,
      component,
      linkedIssueKeys,
      sourceMode: "live",
      manualStatus: "manual",
      importedAt: new Date().toISOString(),
      rawPayload: issue,
      steps: this.xrayClient.extractSteps(issue.fields)
    };
  }
}
