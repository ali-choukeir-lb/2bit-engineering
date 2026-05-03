import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export const metadata = { title: "Sign in — 2-bit Engineering" };

export default function LoginPage() {
  return (
    <main className="relative flex min-h-[calc(100vh-72px)] items-center justify-center px-5 py-12">
      {/* background glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center overflow-hidden"
      >
        <div
          className="h-[520px] w-[520px] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(59,130,246,0.5), transparent 70%)" }}
        />
      </div>

      <div className="glass-card w-full max-w-md rounded-2xl border-t border-blue-500/30 p-8 md:p-10">
        {/* header */}
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <svg
            width="40"
            height="40"
            viewBox="0 0 38 38"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="mb-1"
          >
            <rect x="1" y="1" width="36" height="36" rx="3" stroke="rgba(59,130,246,0.6)" strokeWidth="1" />
            <rect x="7" y="7" width="10" height="10" rx="1" stroke="#60a5fa" strokeWidth="1.2" fill="rgba(59,130,246,0.15)" />
            <rect x="21" y="7" width="10" height="10" rx="1" stroke="rgba(96,165,250,0.35)" strokeWidth="1.2" />
            <rect x="7" y="21" width="10" height="10" rx="1" stroke="rgba(96,165,250,0.35)" strokeWidth="1.2" />
            <rect x="21" y="21" width="10" height="10" rx="1" stroke="#60a5fa" strokeWidth="1.2" fill="rgba(59,130,246,0.15)" />
            <line x1="17" y1="12" x2="21" y2="12" stroke="rgba(96,165,250,0.5)" strokeWidth="1" />
            <line x1="12" y1="17" x2="12" y2="21" stroke="rgba(96,165,250,0.5)" strokeWidth="1" />
            <line x1="17" y1="26" x2="21" y2="26" stroke="rgba(96,165,250,0.5)" strokeWidth="1" />
            <line x1="26" y1="17" x2="26" y2="21" stroke="rgba(96,165,250,0.5)" strokeWidth="1" />
          </svg>
          <span className="eyebrow">2-bit Engineering</span>
          <h1 className="h-display text-3xl font-bold text-on-secondary">Welcome back</h1>
          <p className="text-sm text-on-secondary/60">Sign in to your account to continue</p>
        </div>

        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
