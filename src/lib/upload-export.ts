import JSZip from "jszip";

import type { CaseAnalysis } from "@/lib/domain";
import { slugify } from "@/lib/utils";

function downloadBlob(filename: string, blob: Blob) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

function downloadText(filename: string, content: string, contentType = "text/plain;charset=utf-8") {
  downloadBlob(filename, new Blob([content], { type: contentType }));
}

function safeBaseName(analysis: CaseAnalysis) {
  return slugify(`${analysis.source.externalKey}-${analysis.source.title}`) || analysis.source.externalKey.toLowerCase();
}

function createCaseManifest(analysis: CaseAnalysis) {
  return {
    sourceKey: analysis.source.externalKey,
    title: analysis.source.title,
    classification: analysis.assessment.classification,
    confidence: analysis.assessment.confidence,
    files: {
      feature: `${safeBaseName(analysis)}.feature`,
      playwright: `${safeBaseName(analysis)}.spec.ts`,
      notes: `${safeBaseName(analysis)}-notes.md`,
      summary: `${safeBaseName(analysis)}.json`
    }
  };
}

function createXrayCucumberRecord(analysis: CaseAnalysis) {
  const base = safeBaseName(analysis);

  return {
    testKey: analysis.source.externalKey,
    summary: analysis.source.title,
    issueLinks: analysis.source.linkedIssueKeys,
    labels: analysis.source.labels,
    component: analysis.source.component,
    priority: analysis.source.priority,
    classification: analysis.assessment.classification,
    confidence: analysis.assessment.confidence,
    featureFile: `features/${base}.feature`,
    notesFile: `notes/${base}-notes.md`,
    tags: analysis.normalized.tags
  };
}

function createXrayCucumberReadme(analyses: CaseAnalysis[]) {
  return [
    "# Xray Cucumber Import Package",
    "",
    "This package is intended as a consultant-grade handoff for Xray/Jira teams.",
    "",
    "Contents:",
    "- `features/`: generated `.feature` files for each uploaded test case",
    "- `notes/`: assessment and implementation notes per case",
    "- `xray-cucumber-import.json`: mapping and traceability file",
    "- `manifest.json`: compact export manifest",
    "",
    "Recommended Xray workflow:",
    "1. Review the generated Gherkin before import.",
    "2. Import the `.feature` files into Xray as Cucumber tests.",
    "3. Use `xray-cucumber-import.json` to preserve links back to the original test keys, labels, priorities, and notes.",
    "4. Keep the `.spec.ts` files outside Xray and hand them to the automation team.",
    "",
    "Important:",
    "- Generated feature files are intentionally conservative.",
    "- Non-fully-automatable cases still need manual review before import.",
    `- Package contains ${analyses.length} test case(s).`
  ].join("\n");
}

export function downloadCaseFeature(analysis: CaseAnalysis) {
  downloadText(`${safeBaseName(analysis)}.feature`, analysis.artifacts.gherkin, "text/x-gherkin;charset=utf-8");
}

export function downloadCaseCode(analysis: CaseAnalysis) {
  downloadText(`${safeBaseName(analysis)}.spec.ts`, analysis.artifacts.playwright, "text/plain;charset=utf-8");
}

export function downloadCaseNotes(analysis: CaseAnalysis) {
  downloadText(`${safeBaseName(analysis)}-notes.md`, analysis.artifacts.notesMarkdown, "text/markdown;charset=utf-8");
}

export function downloadXrayExport(analyses: CaseAnalysis[]) {
  const payload = analyses.map((analysis) => ({
    externalKey: analysis.source.externalKey,
    title: analysis.source.title,
    summary: analysis.source.summary,
    component: analysis.source.component,
    priority: analysis.source.priority,
    labels: analysis.source.labels,
    linkedIssueKeys: analysis.source.linkedIssueKeys,
    automationAssessment: {
      classification: analysis.assessment.classification,
      confidence: analysis.assessment.confidence,
      explanation: analysis.assessment.explanation,
      blockers: analysis.assessment.blockers,
      missingInformation: analysis.assessment.missingInformation,
      flakinessRisks: analysis.assessment.flakinessRisks,
      recommendations: analysis.assessment.recommendations
    },
    gherkin: analysis.artifacts.gherkin,
    notes: analysis.artifacts.notesMarkdown,
    tags: analysis.normalized.tags,
    sourceMode: analysis.source.sourceMode
  }));

  downloadText("xray-export.json", JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
}

export async function downloadXrayCucumberPackage(analyses: CaseAnalysis[]) {
  const zip = new JSZip();
  const manifest = analyses.map(createCaseManifest);
  const xrayImport = analyses.map(createXrayCucumberRecord);

  for (const analysis of analyses) {
    const base = safeBaseName(analysis);
    zip.file(`features/${base}.feature`, analysis.artifacts.gherkin);
    zip.file(`notes/${base}-notes.md`, analysis.artifacts.notesMarkdown);
  }

  zip.file("manifest.json", JSON.stringify(manifest, null, 2));
  zip.file("xray-cucumber-import.json", JSON.stringify(xrayImport, null, 2));
  zip.file("README.md", createXrayCucumberReadme(analyses));

  const blob = await zip.generateAsync({ type: "blob" });
  downloadBlob("xray-cucumber-import.zip", blob);
}

export async function downloadCasePackage(analysis: CaseAnalysis) {
  const zip = new JSZip();
  const base = safeBaseName(analysis);

  zip.file(`${base}.feature`, analysis.artifacts.gherkin);
  zip.file(`${base}.spec.ts`, analysis.artifacts.playwright);
  zip.file(`${base}-notes.md`, analysis.artifacts.notesMarkdown);
  zip.file(`${base}.json`, analysis.artifacts.summaryJson);
  zip.file("manifest.json", JSON.stringify(createCaseManifest(analysis), null, 2));

  const blob = await zip.generateAsync({ type: "blob" });
  downloadBlob(`${base}.zip`, blob);
}

export async function downloadAllPackages(analyses: CaseAnalysis[]) {
  const zip = new JSZip();
  const manifest = analyses.map(createCaseManifest);

  for (const analysis of analyses) {
    const base = safeBaseName(analysis);
    const folder = zip.folder(base);

    folder?.file(`${base}.feature`, analysis.artifacts.gherkin);
    folder?.file(`${base}.spec.ts`, analysis.artifacts.playwright);
    folder?.file(`${base}-notes.md`, analysis.artifacts.notesMarkdown);
    folder?.file(`${base}.json`, analysis.artifacts.summaryJson);
  }

  zip.file("manifest.json", JSON.stringify(manifest, null, 2));
  zip.file(
    "xray-export.json",
    JSON.stringify(
      analyses.map((analysis) => ({
        externalKey: analysis.source.externalKey,
        title: analysis.source.title,
        gherkin: analysis.artifacts.gherkin,
        notes: analysis.artifacts.notesMarkdown,
        classification: analysis.assessment.classification,
        confidence: analysis.assessment.confidence
      })),
      null,
      2
    )
  );

  const blob = await zip.generateAsync({ type: "blob" });
  downloadBlob("xray-automation-export.zip", blob);
}
