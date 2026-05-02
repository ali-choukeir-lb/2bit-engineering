"use client";

import { useState, useTransition } from "react";

type Status = { kind: "idle" } | { kind: "saved" } | { kind: "error"; message: string };

export default function ChangePasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (next !== confirm) {
      setStatus({ kind: "error", message: "New passwords don't match." });
      return;
    }
    setStatus({ kind: "idle" });
    startTransition(async () => {
      try {
        const res = await fetch("/api/account/password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ currentPassword: current, newPassword: next }),
        });
        if (res.ok) {
          setCurrent("");
          setNext("");
          setConfirm("");
          setStatus({ kind: "saved" });
          return;
        }
        let message = "Could not update password. Please try again.";
        try {
          const data = (await res.json()) as { error?: string };
          if (data.error) message = data.error;
        } catch {
          /* keep default */
        }
        setStatus({ kind: "error", message });
      } catch {
        setStatus({ kind: "error", message: "Could not reach the server." });
      }
    });
  }

  const inputClass =
    "w-full rounded-md border border-[var(--glass-border)] bg-white/5 px-3 py-2 text-on-secondary focus:outline-none focus:ring-2 focus:ring-[var(--glow-blue)]";

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm text-on-secondary">
        Current password
        <input
          type="password"
          required
          autoComplete="current-password"
          value={current}
          onChange={(e) => { setCurrent(e.target.value); setStatus({ kind: "idle" }); }}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-on-secondary">
        New password
        <input
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={next}
          onChange={(e) => { setNext(e.target.value); setStatus({ kind: "idle" }); }}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-on-secondary">
        Confirm new password
        <input
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => { setConfirm(e.target.value); setStatus({ kind: "idle" }); }}
          className={inputClass}
        />
      </label>

      {status.kind === "saved" && (
        <p className="rounded-md border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
          Password updated.
        </p>
      )}
      {status.kind === "error" && (
        <p className="rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-100">
          {status.message}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-glass self-start disabled:opacity-60">
        {pending ? "Updating…" : "Update password"}
      </button>
    </form>
  );
}
