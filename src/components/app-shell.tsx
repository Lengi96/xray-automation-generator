import Link from "next/link";

import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Übersicht" },
  { href: "/cases", label: "Analyse" }
];

export function AppShell({
  currentPath,
  children
}: {
  currentPath: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,_#f8fafc_0%,_#f4f7fb_100%)] text-slate-950">
      <div className="mx-auto min-h-screen w-full max-w-[1760px] px-5 py-5 lg:px-8 xl:px-10">
        <header className="mb-8 border-b border-slate-200/80 pb-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div className="max-w-3xl">
              <p className="text-[11px] uppercase tracking-[0.22em] text-slate-400">Xray → Automation</p>
              <h1 className="mt-2 text-xl font-semibold tracking-tight text-slate-950">Testfall rein. Gherkin und Code raus.</h1>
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
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-950"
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
