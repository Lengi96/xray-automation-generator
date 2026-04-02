import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { Panel } from "@/components/panel";

export default function Home() {
  return (
    <AppShell currentPath="/">
      <Panel className="px-8 py-10 lg:px-12 lg:py-14">
        <div className="max-w-4xl">
          <p className="inline-flex rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-medium tracking-[0.14em] text-blue-700">
            Xray → Automation
          </p>
          <h2 className="mt-6 text-5xl font-semibold tracking-tight text-slate-950 xl:text-6xl">
            Aus manuellen Testfällen werden klare Automatisierungs-Assets.
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            Das Tool importiert Xray-Testfälle, bewertet ihre Automatisierbarkeit und erzeugt Gherkin, Playwright-Skeletons sowie offene Punkte für die Umsetzung.
          </p>
          <div className="mt-10">
            <Link
              href="/cases"
              className="inline-flex rounded-2xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Testfälle analysieren →
            </Link>
          </div>
        </div>
      </Panel>
    </AppShell>
  );
}
