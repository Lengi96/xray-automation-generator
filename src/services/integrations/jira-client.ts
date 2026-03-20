type JiraSearchIssue = {
  id: string;
  key: string;
  fields: Record<string, unknown>;
};

type JiraSearchResponse = {
  issues: JiraSearchIssue[];
};

export class JiraClient {
  constructor(
    private readonly config: {
      baseUrl: string;
      email: string;
      apiToken: string;
      projectKey: string;
    }
  ) {}

  async searchTests(): Promise<JiraSearchIssue[]> {
    const query = encodeURIComponent(`project = ${this.config.projectKey} AND issuetype = Test ORDER BY updated DESC`);
    const response = await fetch(`${this.config.baseUrl}/rest/api/3/search?jql=${query}&maxResults=50`, {
      headers: {
        Authorization: `Basic ${Buffer.from(`${this.config.email}:${this.config.apiToken}`).toString("base64")}`,
        Accept: "application/json"
      },
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error(`Jira search failed with status ${response.status}.`);
    }

    const payload = (await response.json()) as JiraSearchResponse;
    return payload.issues;
  }
}
