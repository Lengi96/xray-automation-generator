import Link from "next/link";

import { Badge } from "@/components/badge";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/integrations", label: "Integration Setup" },
  { href: "/history", label: "History" }
];

export function AppShell({
  currentPath,
  modeLabel,
  children
}: {
  currentPath: string;
  modeLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.08),_transparent_28%),linear-gradient(180deg,_#f8fafc_0%,_#f5f7fb_100%)] text-slate-950">
      <div className="mx-auto min-h-screen w-full max-w-[1680px] px-5 py-6 lg:px-8 xl:px-10">
        <header className="mb-6 rounded-[30px] border border-slate-200 bg-white px-5 py-4 shadow-[0_16px_50px_-40px_rgba(15,23,42,0.28)]">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">QA Consulting Showcase</p>
              <div className="mt-3 flex flex-col gap-2 xl:flex-row xl:items-center xl:gap-4">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Xray Test Case to Automation Generator</h1>
                <Badge tone={modeLabel === "Live" ? "warning" : "info"}>{modeLabel} Mode</Badge>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                Traceable transformation from manual Xray tests to reviewable BDD assets and realistic Playwright foundations.
              </p>
            </div>

            <nav className="flex flex-wrap gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-4 py-2.5 text-sm font-medium transition",
                    currentPath === item.href
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <div className="space-y-6">{children}</div>
      </div>
    </div>
  );
}
