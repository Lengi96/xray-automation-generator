import { format } from "date-fns";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/badge";
import { Panel } from "@/components/panel";
import { env } from "@/lib/env";
import { titleCase } from "@/lib/utils";
import { getHistoryItems } from "@/services/pipeline-service";

function toneForClassification(classification: string) {
  if (classification === "fully_automatable") return "success";
  if (classification === "manual_only") return "danger";
  if (classification === "requires_test_design_improvement") return "warning";
  return "info";
}

export default async function HistoryPage() {
  const items = await getHistoryItems();
  const modeLabel = env.INTEGRATION_MODE === "live" ? "Live" : "Mock";

  return (
    <AppShell currentPath="/history" modeLabel={modeLabel}>
      <Panel title="Generation History" subtitle="Recent runs only.">
        <div className="overflow-hidden rounded-[26px] border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Run</th>
                <th className="px-4 py-3 font-medium">Case</th>
                <th className="px-4 py-3 font-medium">Result</th>
                <th className="px-4 py-3 font-medium">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {items.map((item) => (
                <tr key={item.id} className="align-top text-slate-700">
                  <td className="px-4 py-4">
                    <p className="font-medium text-slate-950">{item.runLabel}</p>
                    <p className="mt-1 text-xs text-slate-500">{format(new Date(item.createdAt), "dd MMM yyyy, HH:mm")}</p>
                  </td>
                  <td className="px-4 py-4">
                    <Link href={`/cases/${item.externalKey}`} className="font-medium text-slate-950 hover:text-blue-700">
                      {item.externalKey}
                    </Link>
                    <p className="mt-1 text-sm text-slate-500">{item.title}</p>
                  </td>
                  <td className="px-4 py-4">
                    <Badge tone={toneForClassification(item.classification)}>{titleCase(item.classification)}</Badge>
                  </td>
                  <td className="px-4 py-4 font-medium text-slate-950">{item.confidence}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </AppShell>
  );
}
