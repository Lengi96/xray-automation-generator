import { env } from "@/lib/env";

import { LiveImportProvider } from "./live-import-provider";
import { MockXrayClient } from "./mock-xray-client";
import type { XrayImportProvider } from "./types";

export function createImportProvider(): XrayImportProvider {
  if (
    env.INTEGRATION_MODE === "live" &&
    env.JIRA_BASE_URL &&
    env.JIRA_EMAIL &&
    env.JIRA_API_TOKEN &&
    env.JIRA_PROJECT_KEY
  ) {
    return new LiveImportProvider({
      baseUrl: env.JIRA_BASE_URL,
      email: env.JIRA_EMAIL,
      apiToken: env.JIRA_API_TOKEN,
      projectKey: env.JIRA_PROJECT_KEY,
      stepsFieldId: env.XRAY_STEPS_FIELD_ID,
      preconditionsFieldId: env.XRAY_PRECONDITIONS_FIELD_ID
    });
  }

  return new MockXrayClient();
}
