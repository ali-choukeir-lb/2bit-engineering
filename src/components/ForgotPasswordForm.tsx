"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

type Status = { kind: "idle" } | { kind: "sent"; email: string } | { kind: "error"; message: string };

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus({ kind: "idle" });
    startTransition(async () => {
      try {
        const res = await fetch("/api/password/forgot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        if (res.ok) {
          setStatus({ kind: "sent", email });
          return;
        }
        let message = "Something went wrong. Please try again.";
        try {
          const data = (await res.json()) as { error?: string };
          if (data.error) message = data.error;
        } catch {
          /* keep default */
        }
        setStatus({ kind: "error", message });
      } catch {
        setStatus({ kind: "error", message: "Could not reach the server. Please try again." });
      }
    });
  }

  if (status.kind === "sent") {
    return (
      <div className="flex flex-col gap-4">
        <p className="rounded-md border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
          If an account exists for <strong>{status.email}</strong>, a reset code is on its way.
          Check your inbox (and spam folder).
        </p>
        <Link
          href={`/reset?email=${encodeURIComponent(status.email)}`}
          className="btn-glass text-center"
        >
          Enter reset code
        </Link>
        <p className="text-center text-sm text-on-secondary/80">
          Back to{" "}
          <Link href="/login" className="underline hover:text-[#b0ccff]">
            Sign in
          </Link>
        </p>
      </div>
    );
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

      {status.kind === "error" && (
        <p className="rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-100">
          {status.message}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-glass disabled:opacity-60">
        {pending ? "Sending…" : "Send reset code"}
      </button>

      <p className="text-center text-sm text-on-secondary/80">
        Remembered it?{" "}
        <Link href="/login" className="underline hover:text-[#b0ccff]">
          Sign in
        </Link>
      </p>
    </form>
  );
}
