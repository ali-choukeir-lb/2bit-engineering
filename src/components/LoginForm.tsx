"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, getSession } from "next-auth/react";
import Link from "next/link";

type Status =
  | { kind: "idle" }
  | { kind: "error"; message: string }
  | { kind: "unverified"; email: string }
  | { kind: "resent" }
  | { kind: "resend-failed" };

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const justRegistered = params.get("registered") === "1";
  const checkInbox = params.get("verify") === "1";
  const justVerified = params.get("verified") === "1";
  const justReset = params.get("reset") === "1";
  const callbackUrl = params.get("callbackUrl");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [pending, startTransition] = useTransition();
  const [resending, startResend] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus({ kind: "idle" });
    startTransition(async () => {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (!res || res.error) {
        try {
          const probe = await fetch("/api/auth/email-status", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
          });
          if (probe.ok) {
            const data = (await probe.json()) as { unverified: boolean };
            if (data.unverified) {
              setStatus({ kind: "unverified", email });
              return;
            }
          }
        } catch {
          /* ignore probe errors and fall through */
        }
        setStatus({ kind: "error", message: "Invalid email or password" });
        return;
      }
      let destination = (callbackUrl && callbackUrl.startsWith("/") && !callbackUrl.startsWith("//")) ? callbackUrl : null;
      if (!destination) {
        const session = await getSession();
        destination = session?.user?.role === "ADMIN" ? "/admin" : "/dashboard";
      }
      router.push(destination);
      router.refresh();
    });
  }

  function onResend() {
    if (status.kind !== "unverified") return;
    const target = status.email;
    startResend(async () => {
      try {
        const res = await fetch("/api/verify/resend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: target }),
        });
        setStatus(res.ok ? { kind: "resent" } : { kind: "resend-failed" });
      } catch {
        setStatus({ kind: "resend-failed" });
      }
    });
  }

  const inputClass =
    "w-full rounded-lg border border-[var(--glass-border)] bg-white/5 px-4 py-2.5 text-on-secondary placeholder:text-on-secondary/30 focus:outline-none focus:ring-2 focus:ring-[var(--glow-blue)] focus:border-blue-500/50 transition-colors";

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {justRegistered && (
        <p className="rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
          Account created. Sign in to continue.
        </p>
      )}
      {checkInbox && (
        <p className="rounded-lg border border-sky-400/40 bg-sky-500/10 px-3 py-2 text-sm text-sky-100">
          Account created. Check your inbox for a verification link before signing in.
        </p>
      )}
      {justVerified && (
        <p className="rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
          Email verified. You can sign in now.
        </p>
      )}
      {justReset && (
        <p className="rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
          Password updated. Sign in with your new password.
        </p>
      )}

      <label className="flex flex-col gap-1.5 text-sm font-medium text-on-secondary/80">
        Email
        <input
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </label>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="login-password" className="text-sm font-medium text-on-secondary/80">Password</label>
          <Link href="/forgot" className="text-xs text-blue-400/80 hover:text-blue-300 transition-colors">
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`${inputClass} pr-10`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-on-secondary/40 hover:text-on-secondary/80 transition-colors"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff /> : <Eye />}
          </button>
        </div>
      </div>

      {status.kind === "error" && (
        <p className="rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-100">
          {status.message}
        </p>
      )}

      {status.kind === "unverified" && (
        <div className="flex flex-col gap-2 rounded-md border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-100">
          <p>
            Your email isn&apos;t verified yet. Check your inbox for the code we
            sent to <span className="font-bold">{status.email}</span>.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link
              href={`/verify?email=${encodeURIComponent(status.email)}`}
              className="text-amber-100 underline hover:text-white"
            >
              Enter your code
            </Link>
            <button
              type="button"
              onClick={onResend}
              disabled={resending}
              className="text-amber-100 underline hover:text-white disabled:opacity-60"
            >
              {resending ? "Resending…" : "Resend code"}
            </button>
          </div>
        </div>
      )}

      {status.kind === "resent" && (
        <p className="rounded-md border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
          If an account exists for that email, a new verification link is on its way.
        </p>
      )}

      {status.kind === "resend-failed" && (
        <p className="rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-100">
          Could not resend right now. Please try again in a minute.
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-glass disabled:opacity-60">
        {pending ? "Signing in…" : "Sign in"}
      </button>

      <p className="text-center text-sm text-on-secondary/60">
        No account?{" "}
        <Link href="/signup" className="text-blue-400/80 transition-colors hover:text-blue-300">
          Create one
        </Link>
      </p>
    </form>
  );
}

function Eye() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOff() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  )
}
