import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/badge";
import { Panel } from "@/components/panel";
import { authEnabled, databaseEnabled, env } from "@/lib/env";
import { getActiveIntegrationProfile } from "@/services/import-service";

const envRows = [
  { name: "INTEGRATION_MODE", purpose: "Provider switch" },
  { name: "JIRA_BASE_URL", purpose: "Jira base URL" },
  { name: "JIRA_EMAIL", purpose: "Service account" },
  { name: "JIRA_API_TOKEN", purpose: "REST authentication" },
  { name: "JIRA_PROJECT_KEY", purpose: "Project scope" },
  { name: "XRAY_STEPS_FIELD_ID", purpose: "Step field mapping" },
  { name: "XRAY_PRECONDITIONS_FIELD_ID", purpose: "Precondition mapping" },
  { name: "DATABASE_URL", purpose: "Prisma persistence" }
];

export default async function IntegrationsPage() {
  const profile = await getActiveIntegrationProfile();
  const modeLabel = env.INTEGRATION_MODE === "live" ? "Live" : "Mock";

  return (
    <AppShell currentPath="/integrations" modeLabel={modeLabel}>
      <div className="space-y-6">
        <Panel title="Integration Setup" subtitle="Three moving parts. No hidden setup.">
          <div className="grid gap-4 xl:grid-cols-3">
            <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">Step 1</p>
              <h3 className="mt-3 text-lg font-semibold text-slate-950">Choose provider</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{profile.name}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone="info">{profile.mode}</Badge>
                <Badge tone="default">{profile.jiraProjectKey ?? "demo"}</Badge>
              </div>
            </div>

            <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">Step 2</p>
              <h3 className="mt-3 text-lg font-semibold text-slate-950">Map source fields</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Live mode reads Jira metadata and optional Xray custom fields for steps and preconditions.
              </p>
            </div>

            <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">Step 3</p>
              <h3 className="mt-3 text-lg font-semibold text-slate-950">Store traceability</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone={databaseEnabled ? "success" : "warning"}>
                  {databaseEnabled ? "Database ready" : "Database not configured"}
                </Badge>
                <Badge tone={authEnabled ? "info" : "default"}>
                  {authEnabled ? "Auth on" : "Auth off"}
                </Badge>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Projects, imports, runs, assessments, and generated artifacts are modeled in Prisma.
              </p>
            </div>
          </div>
        </Panel>

        <Panel title="Provider Notes" subtitle="Use mock mode for demos. Switch to live mode only when Jira field mapping is known.">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-[24px] border border-slate-200 bg-white p-5">
              <h3 className="text-base font-semibold text-slate-950">Mock</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Deterministic fixtures for portfolio demos, screenshots, and local development.
              </p>
            </div>
            <div className="rounded-[24px] border border-slate-200 bg-white p-5">
              <h3 className="text-base font-semibold text-slate-950">Live</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Real Jira import with shallow assumptions and explicit field mapping.
              </p>
            </div>
          </div>
        </Panel>

        <Panel title="Environment Contract" subtitle="Server-side only.">
          <div className="overflow-hidden rounded-[26px] border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Variable</th>
                  <th className="px-4 py-3 font-medium">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                {envRows.map((item) => (
                  <tr key={item.name}>
                    <td className="px-4 py-3 font-mono text-xs text-blue-700">{item.name}</td>
                    <td className="px-4 py-3">{item.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}
