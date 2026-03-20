import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { CaseBrowser } from "@/components/case-browser";
import { MetricCard } from "@/components/metric-card";
import { Panel } from "@/components/panel";
import { env } from "@/lib/env";
import { getDashboardData } from "@/services/pipeline-service";

export default async function Home() {
  const data = await getDashboardData();
  const modeLabel = env.INTEGRATION_MODE === "live" ? "Live" : "Mock";

  return (
    <AppShell currentPath="/" modeLabel={modeLabel}>
      <div className="space-y-6">
        <Panel className="overflow-hidden px-7 py-8 lg:px-10">
          <div className="grid gap-8 xl:grid-cols-[1.25fr_0.75fr]">
            <div>
              <p className="inline-flex rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-medium tracking-[0.14em] text-blue-700">
                QA transformation workflow
              </p>
              <h2 className="mt-6 max-w-4xl text-5xl font-semibold tracking-tight text-slate-950 xl:text-6xl">
                Manual Xray tests in. Reviewable automation assets out.
              </h2>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
                Import, assess, generate, export. The tool stays explicit about gaps, ambiguity, and manual-only checks.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/integrations"
                  className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Start with import
                </Link>
                <Link
                  href="/history"
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-white"
                >
                  View history
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500">
                <span>Mock or live import</span>
                <span>Assessment before code</span>
                <span>Export ready</span>
              </div>
            </div>

            <div className="rounded-[30px] border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm font-semibold text-slate-950">Flow</p>
              <ol className="mt-5 space-y-4">
                {[
                  "Import Xray cases or use demo data",
                  "Assess suitability and gaps",
                  "Export Gherkin and Playwright skeletons"
                ].map((item, index) => (
                  <li key={item} className="flex gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
                      {index + 1}
                    </span>
                    <span className="pt-1 text-sm leading-6 text-slate-700">{item}</span>
                  </li>
                ))}
              </ol>

              <dl className="mt-8 grid gap-3 rounded-3xl border border-slate-200 bg-white p-5 text-sm">
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                  <dt className="text-slate-500">Provider</dt>
                  <dd className="font-medium text-slate-950">{data.profile.name}</dd>
                </div>
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
                  <dt className="text-slate-500">Mode</dt>
                  <dd>{data.profile.mode}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-slate-500">Project Key</dt>
                  <dd className="font-medium text-slate-950">{data.profile.jiraProjectKey ?? "Demo fixtures"}</dd>
                </div>
              </dl>
            </div>
          </div>
        </Panel>

        <div className="grid gap-4 lg:grid-cols-4">
          <MetricCard label="Imported Cases" value={data.metrics.total} detail="Current working set." />
          <MetricCard label="Fully Automatable" value={data.metrics.fullyAutomatable} detail="Clear path to implementation." />
          <MetricCard label="Needs Refinement" value={data.metrics.needsRefinement} detail="Source test design needs work." />
          <MetricCard label="Manual Only" value={data.metrics.manualOnly} detail="Should stay manual for now." />
        </div>

        <CaseBrowser cases={data.listItems} />
      </div>
    </AppShell>
  );
}
