"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import { Badge } from "@/components/badge";
import { CodeBlock } from "@/components/code-block";
import { Panel } from "@/components/panel";
import type { CaseAnalysis } from "@/lib/domain";
import {
  downloadAllPackages,
  downloadCaseCode,
  downloadCaseFeature,
  downloadCaseNotes,
  downloadCasePackage,
  downloadXrayCucumberPackage,
  downloadXrayExport
} from "@/lib/upload-export";
import { titleCase } from "@/lib/utils";

const STORAGE_KEY = "upload-analyses";

function toneForClassification(classification: string) {
  if (classification === "fully_automatable") return "success";
  if (classification === "manual_only") return "danger";
  if (classification === "requires_test_design_improvement") return "warning";
  return "info";
}

export function UploadResultsWorkspace() {
  const [analyses] = useState<CaseAnalysis[]>(() => {
    if (typeof window === "undefined") {
      return [];
    }

    const raw = window.sessionStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return [];
    }

    try {
      return JSON.parse(raw) as CaseAnalysis[];
    } catch {
      window.sessionStorage.removeItem(STORAGE_KEY);
      return [];
    }
  });
  const [selectedId, setSelectedId] = useState(() => analyses[0]?.source.id ?? "");

  const selected = useMemo(
    () => analyses.find((item) => item.source.id === selectedId) ?? analyses[0] ?? null,
    [analyses, selectedId]
  );

  if (analyses.length === 0 || !selected) {
    return (
      <Panel className="px-7 py-8">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Keine Upload-Ergebnisse vorhanden</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
          Lade zuerst eine JSON-Datei hoch. Danach landest du hier bei Gherkin, Code und den nächsten Schritten.
        </p>
        <div className="mt-6">
          <Link
            href="/cases"
            className="inline-flex rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Zur Analyse
          </Link>
        </div>
      </Panel>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
      <Panel className="h-fit px-5 py-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Ergebnisse</p>
            <h1 className="mt-1 text-lg font-semibold text-slate-950">{analyses.length} Testfälle</h1>
          </div>
          <Link href="/cases" className="text-sm font-medium text-blue-700">
            Neue Analyse
          </Link>
        </div>

        <div className="mt-5 space-y-2">
          {analyses.map((item) => (
            <button
              key={item.source.id}
              type="button"
              onClick={() => setSelectedId(item.source.id)}
              className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                selected.source.id === item.source.id
                  ? "border-blue-200 bg-blue-50"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-950">{item.source.externalKey}</p>
                  <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-600">{item.source.title}</p>
                </div>
                <Badge tone={toneForClassification(item.assessment.classification)}>
                  {titleCase(item.assessment.classification)}
                </Badge>
              </div>
            </button>
          ))}
        </div>
      </Panel>

      <div className="space-y-5">
        <Panel className="px-6 py-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs uppercase tracking-[0.18em] text-blue-700">{selected.source.externalKey}</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{selected.source.title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{selected.assessment.explanation}</p>
            </div>
            <div className="flex flex-col items-end gap-3">
              <Badge tone={toneForClassification(selected.assessment.classification)}>
                {titleCase(selected.assessment.classification)}
              </Badge>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => void downloadCasePackage(selected)}
                  className="rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Diesen Fall exportieren
                </button>
                <button
                  type="button"
                  onClick={() => void downloadAllPackages(analyses)}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
                >
                  Alle Fälle exportieren
                </button>
                <button
                  type="button"
                  onClick={() => downloadXrayExport(analyses)}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
                >
                  Xray-Export (alle)
                </button>
                <button
                  type="button"
                  onClick={() => void downloadXrayCucumberPackage(analyses)}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
                >
                  Xray Cucumber Paket
                </button>
              </div>
            </div>
          </div>
        </Panel>

        <Panel title="1. Gherkin" subtitle="Fachliche Version zum Kopieren.">
          <div className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => downloadCaseFeature(selected)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
            >
              .feature herunterladen
            </button>
          </div>
          <CodeBlock code={selected.artifacts.gherkin} language="gherkin" />
        </Panel>

        <Panel title="2. Code" subtitle="Playwright-Skeleton zum Weiterbauen.">
          <div className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => downloadCaseCode(selected)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
            >
              .ts herunterladen
            </button>
            <button
              type="button"
              onClick={() => downloadCaseNotes(selected)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
            >
              Notizen herunterladen
            </button>
          </div>
          <CodeBlock code={selected.artifacts.playwright} language="typescript" />
        </Panel>

        <Panel title="3. Nächste Schritte" subtitle="Kurz und praktisch.">
          <div className="grid gap-3 md:grid-cols-3">
            {[
              "Gherkin prüfen und unklare Assertions fachlich schärfen.",
              "Code kopieren und echte Selektoren, Daten und Fixtures einsetzen.",
              "Warnungen und fehlende Informationen vor der Umsetzung klären."
            ].map((item, index) => (
              <div key={item} className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                <p className="text-sm font-semibold text-slate-950">Schritt {index + 1}</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">{item}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
