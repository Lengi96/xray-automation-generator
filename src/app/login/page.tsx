import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.18),_transparent_40%),linear-gradient(180deg,_#0f172a_0%,_#020617_100%)] px-6 text-slate-100">
      <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-slate-950/75 p-8 shadow-[0_24px_80px_-40px_rgba(15,23,42,0.9)]">
        <p className="text-xs uppercase tracking-[0.24em] text-sky-200">Internal Tool Access</p>
        <h1 className="mt-4 text-3xl font-semibold text-white">Xray Automation Generator</h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          Authentication is enforced only when both `INTERNAL_ACCESS_PASSWORD` and `AUTH_SECRET` are configured.
        </p>
        <div className="mt-8">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
