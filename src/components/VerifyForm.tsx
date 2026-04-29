"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type Status =
  | { kind: "idle" }
  | { kind: "error"; message: string }
  | { kind: "resent" }
  | { kind: "resend-failed" };

type Props = { initialEmail: string };

export default function VerifyForm({ initialEmail }: Props) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [pending, startSubmit] = useTransition();
  const [resending, startResend] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus({ kind: "idle" });
    startSubmit(async () => {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      if (res.ok) {
        router.push("/login?verified=1");
        return;
      }
      let message = "Could not verify the code. Please try again.";
      try {
        const data = (await res.json()) as { error?: string };
        if (data.error) message = data.error;
      } catch {
        /* keep default */
      }
      setStatus({ kind: "error", message });
    });
  }

  function onResend() {
    if (!email) {
      setStatus({ kind: "error", message: "Enter your email first." });
      return;
    }
    startResend(async () => {
      try {
        const res = await fetch("/api/verify/resend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        setStatus(res.ok ? { kind: "resent" } : { kind: "resend-failed" });
      } catch {
        setStatus({ kind: "resend-failed" });
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm text-on-secondary">
        Email
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-md border border-[var(--glass-border)] bg-white/5 px-3 py-2 text-on-secondary focus:outline-none focus:ring-2 focus:ring-[var(--glow-blue)]"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-on-secondary">
        6-digit code
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          pattern="\d{6}"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          className="rounded-md border border-[var(--glass-border)] bg-white/5 px-3 py-2 text-center text-2xl font-bold tracking-[0.5em] text-on-secondary focus:outline-none focus:ring-2 focus:ring-[var(--glow-blue)]"
        />
      </label>

      {status.kind === "error" && (
        <p className="rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-100">
          {status.message}
        </p>
      )}
      {status.kind === "resent" && (
        <p className="rounded-md border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
          If an account exists for that email, a new code is on its way.
        </p>
      )}
      {status.kind === "resend-failed" && (
        <p className="rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-100">
          Could not resend right now. Please try again in a minute.
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-glass disabled:opacity-60">
        {pending ? "Verifying…" : "Verify email"}
      </button>

      <div className="flex items-center justify-between text-sm text-on-secondary/80">
        <button
          type="button"
          onClick={onResend}
          disabled={resending}
          className="underline hover:text-[#bfefff] disabled:opacity-60"
        >
          {resending ? "Resending…" : "Resend code"}
        </button>
        <span>Code expires in 24h</span>
      </div>
    </form>
  );
}
