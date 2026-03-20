import Link from "next/link";
import { notFound } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/badge";
import { CodeBlock } from "@/components/code-block";
import { Panel } from "@/components/panel";
import { env } from "@/lib/env";
import { titleCase } from "@/lib/utils";
import { getCaseAnalysis } from "@/services/pipeline-service";

function toneForClassification(classification: string) {
  if (classification === "fully_automatable") return "success";
  if (classification === "manual_only") return "danger";
  if (classification === "requires_test_design_improvement") return "warning";
  return "info";
}

function renderList(items: string[], fallback: string) {
  if (items.length === 0) {
    return <p className="text-sm text-slate-500">{fallback}</p>;
  }

  return (
    <ul className="space-y-2 text-sm text-slate-700">
      {items.map((item) => (
        <li key={item} className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3">
          {item}
        </li>
      ))}
    </ul>
  );
}

function StepHeader({
  index,
  title,
  summary
}: {
  index: number;
  title: string;
  summary: string;
}) {
  return (
    <div className="mb-5 flex items-start gap-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
        {index}
      </span>
      <div>
        <h2 className="text-xl font-semibold text-slate-950">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-slate-500">{summary}</p>
      </div>
    </div>
  );
}

export default async function CaseDetailPage({
  params
}: {
  params: Promise<{ caseId: string }>;
}) {
  const { caseId } = await params;
  const analysis = await getCaseAnalysis(caseId);

  if (!analysis) {
    notFound();
  }

  const modeLabel = env.INTEGRATION_MODE === "live" ? "Live" : "Mock";

  return (
    <AppShell currentPath="" modeLabel={modeLabel}>
      <div className="space-y-6">
        <Panel className="px-7 py-7 lg:px-8">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-blue-700">{analysis.source.externalKey}</p>
              <h1 className="mt-3 max-w-4xl text-4xl font-semibold tracking-tight text-slate-950">{analysis.source.title}</h1>
              <p className="mt-4 max-w-4xl text-base leading-7 text-slate-600">{analysis.source.summary}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {analysis.normalized.tags.map((tag) => (
                  <Badge key={tag} tone="default">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="min-w-[320px] space-y-4 rounded-[28px] border border-slate-200 bg-slate-50 p-6 xl:sticky xl:top-6">
              <Badge tone={toneForClassification(analysis.assessment.classification)}>
                {titleCase(analysis.assessment.classification)}
              </Badge>
              <p className="text-4xl font-semibold text-slate-950">{analysis.assessment.confidence}%</p>
              <p className="text-sm leading-6 text-slate-600">{analysis.assessment.explanation}</p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/api/exports/cases/${analysis.source.id}/feature`}
                  className="rounded-2xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Download .feature
                </Link>
                <Link
                  href={`/api/exports/cases/${analysis.source.id}/playwright`}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
                >
                  Download .ts
                </Link>
              </div>
            </div>
          </div>
        </Panel>

        <Panel>
          <StepHeader index={1} title="Source" summary="Original preconditions and manual steps before any transformation." />
          <div className="grid gap-6 xl:grid-cols-[0.42fr_0.58fr]">
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-400">Preconditions</p>
              {renderList(analysis.source.preconditions, "No explicit preconditions provided.")}
            </div>
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-400">Manual Steps</p>
              <div className="space-y-3">
                {analysis.source.steps.map((step) => (
                  <div key={step.id} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <p className="text-sm font-semibold text-slate-950">Step {step.index}</p>
                      <span className="text-xs text-slate-400">Source</span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-700">{step.action}</p>
                    <p className="mt-2 text-sm text-slate-500">
                      Expected: {step.expectedResult || "Not provided in source case."}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Panel>

        <Panel>
          <StepHeader index={2} title="Assessment" summary="Automation suitability, blockers, missing information, and likely flakiness." />
          <div className="grid gap-4 xl:grid-cols-4">
            <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Classification</p>
              <div className="mt-3">
                <Badge tone={toneForClassification(analysis.assessment.classification)}>
                  {titleCase(analysis.assessment.classification)}
                </Badge>
              </div>
            </div>
            <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Confidence</p>
              <p className="mt-3 text-3xl font-semibold text-slate-950">{analysis.assessment.confidence}%</p>
            </div>
            <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5 xl:col-span-2">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Summary</p>
              <p className="mt-3 text-sm leading-6 text-slate-600">{analysis.assessment.explanation}</p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-400">Blockers</p>
              {renderList(analysis.assessment.blockers, "No hard blockers recorded.")}
            </div>
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-400">Missing Information</p>
              {renderList(analysis.assessment.missingInformation, "No missing information flagged.")}
            </div>
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-400">Flakiness Risks</p>
              {renderList(analysis.assessment.flakinessRisks, "No major flakiness risk recorded.")}
            </div>
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-400">Reusable Abstractions</p>
              {renderList(analysis.assessment.reusableAbstractions, "No reuse candidate identified yet.")}
            </div>
          </div>
        </Panel>

        <Panel>
          <StepHeader index={3} title="Outputs" summary="Generated assets for review, export, and implementation handoff." />
          <div className="space-y-6">
            <div>
              <div className="mb-3 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-slate-950">Gherkin</h3>
                  <p className="text-sm text-slate-500">Business-readable feature output.</p>
                </div>
                <Link
                  href={`/api/exports/cases/${analysis.source.id}/feature`}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
                >
                  Export
                </Link>
              </div>
              <CodeBlock code={analysis.artifacts.gherkin} language="gherkin" />
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-slate-950">Playwright Skeleton</h3>
                  <p className="text-sm text-slate-500">TypeScript skeleton only.</p>
                </div>
                <Link
                  href={`/api/exports/cases/${analysis.source.id}/playwright`}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
                >
                  Export
                </Link>
              </div>
              <CodeBlock code={analysis.artifacts.playwright} language="typescript" />
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-slate-950">Notes and Warnings</h3>
                  <p className="text-sm text-slate-500">Implementation guidance and open questions.</p>
                </div>
                <div className="flex gap-3">
                  <Link
                    href={`/api/exports/cases/${analysis.source.id}/notes`}
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
                  >
                    Notes
                  </Link>
                  <Link
                    href={`/api/exports/cases/${analysis.source.id}/json`}
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
                  >
                    JSON
                  </Link>
                </div>
              </div>
              <CodeBlock code={analysis.artifacts.notesMarkdown} language="markdown" />
            </div>
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}
