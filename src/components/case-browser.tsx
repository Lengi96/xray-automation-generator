"use client";

import Link from "next/link";
import { useState } from "react";

import { Badge } from "@/components/badge";
import { Panel } from "@/components/panel";
import type { AutomationClassification } from "@/lib/domain";
import { titleCase } from "@/lib/utils";

type CaseListItem = {
  id: string;
  externalKey: string;
  title: string;
  component: string;
  priority: string;
  linkedIssueKeys: string[];
  classification: AutomationClassification;
  confidence: number;
  importedAtLabel: string;
  blockers: number;
  warnings: number;
};

function toneForClassification(classification: AutomationClassification) {
  switch (classification) {
    case "fully_automatable":
      return "success";
    case "manual_only":
      return "danger";
    case "requires_test_design_improvement":
      return "warning";
    default:
      return "info";
  }
}

export function CaseBrowser({ cases }: { cases: CaseListItem[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<AutomationClassification | "all">("all");

  const filtered = cases.filter((item) => {
    const matchesQuery =
      !query ||
      item.externalKey.toLowerCase().includes(query.toLowerCase()) ||
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.component.toLowerCase().includes(query.toLowerCase());

    const matchesFilter = filter === "all" || item.classification === filter;
    return matchesQuery && matchesFilter;
  });

  return (
    <Panel title="Imported Test Cases" subtitle="Search, filter, review.">
      <div className="mb-5 grid gap-3 md:grid-cols-[1.6fr_1fr]">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search AUTH-101, checkout, login..."
          className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:bg-white"
        />
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value as AutomationClassification | "all")}
          className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none focus:border-blue-400 focus:bg-white"
        >
          <option value="all">All readiness classes</option>
          <option value="fully_automatable">Fully automatable</option>
          <option value="partially_automatable">Partially automatable</option>
          <option value="manual_only">Manual only</option>
          <option value="requires_test_design_improvement">Needs test design improvement</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-[26px] border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Test Case</th>
              <th className="px-4 py-3 font-medium">Readiness</th>
              <th className="px-4 py-3 font-medium">Confidence</th>
              <th className="px-4 py-3 font-medium">Traceability</th>
              <th className="px-4 py-3 font-medium">Imported</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {filtered.map((item) => (
              <tr key={item.id} className="align-top text-slate-700">
                <td className="px-4 py-4">
                  <Link href={`/cases/${item.id}`} className="text-base font-semibold text-slate-950 hover:text-blue-700">
                    {item.externalKey} - {item.title}
                  </Link>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge tone="default">{item.component}</Badge>
                    <Badge tone="default">{item.priority}</Badge>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <Badge tone={toneForClassification(item.classification)}>{titleCase(item.classification)}</Badge>
                  <p className="mt-2 text-xs text-slate-500">{item.blockers + item.warnings} open points</p>
                </td>
                <td className="px-4 py-4 font-medium text-slate-950">{item.confidence}%</td>
                <td className="px-4 py-4">{item.linkedIssueKeys.join(", ") || "No linked requirement"}</td>
                <td className="px-4 py-4 text-slate-500">{item.importedAtLabel}</td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No test cases match the current search or filter.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
