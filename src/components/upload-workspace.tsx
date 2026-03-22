"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Panel } from "@/components/panel";
import type { CaseAnalysis } from "@/lib/domain";

const STORAGE_KEY = "upload-analyses";

export function UploadWorkspace() {
  const router = useRouter();
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setLoading(true);
    setError("");
    setFileName(file.name);

    try {
      const text = await file.text();
      const payload = JSON.parse(text);

      const response = await fetch("/api/analyze-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cases: payload })
      });

      const result = (await response.json()) as { analyses?: CaseAnalysis[]; error?: string };

      if (!response.ok || !result.analyses) {
        throw new Error(result.error || "Upload analysis failed.");
      }

      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(result.analyses));
      router.push("/cases/results");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload analysis failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSampleDownload() {
    const response = await fetch("/api/sample-upload-data");
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "xray-upload-sample-30.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      <Panel className="px-7 py-7 lg:px-8">
        <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-blue-700">Upload</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950">JSON hochladen</h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
              Lade deine Testfälle hoch und prüfe direkt das Ergebnis.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700">
                Datei auswählen
                <input type="file" accept=".json,application/json" className="hidden" onChange={handleFileChange} />
              </label>
              <button
                type="button"
                onClick={handleSampleDownload}
                className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
              >
                Beispieldaten laden (30 Fälle)
              </button>
            </div>
            <div className="mt-4 text-sm text-slate-500">
              {loading ? "Analyse läuft…" : fileName ? `Geladen: ${fileName}` : "Noch keine Datei ausgewählt."}
            </div>
            {error ? <p className="mt-3 text-sm text-rose-600">{error}</p> : null}
          </div>

          <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-6">
            <p className="text-sm font-semibold text-slate-950">Format</p>
            <pre className="mt-3 overflow-x-auto text-sm leading-6 text-slate-600">
              <code>{`[
  {
    "externalKey": "AUTH-101",
    "title": "Successful login",
    "component": "Authentication",
    "priority": "High",
    "preconditions": ["Optional"],
    "steps": [
      { "action": "Open login page", "expectedResult": "Form is visible" }
    ]
  }
]`}</code>
            </pre>
          </div>
        </div>
      </Panel>
    </div>
  );
}
