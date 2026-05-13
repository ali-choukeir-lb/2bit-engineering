"use client";

import { useState, useTransition } from "react";

export default function BroadcastForm({ count }: { count: number }) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function send() {
    if (!subject.trim() || !body.trim()) return;
    setStatus(null);

    startTransition(async () => {
      const res = await fetch("/api/subscribers/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject: subject.trim(), body: body.trim() }),
      });

      const data = await res.json() as { ok?: boolean; sent?: number; error?: string };

      if (!res.ok) {
        setStatus({ type: "error", message: data.error ?? "Something went wrong." });
        return;
      }

      setStatus({ type: "success", message: `Sent to ${data.sent} subscriber${data.sent === 1 ? "" : "s"}.` });
      setSubject("");
      setBody("");
    });
  }

  return (
    <div className="glass-surface rounded-xl p-5">
      <h2 className="mb-4 text-lg font-semibold text-on-secondary">Send broadcast</h2>
      <p className="mb-4 text-sm text-on-secondary/60">
        This email goes to all {count} subscriber{count === 1 ? "" : "s"} at once.
      </p>

      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm text-on-secondary">
          Subject
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. New case study just dropped"
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-on-secondary">
          Message
          <textarea
            rows={8}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your message here…"
            className={inputClass}
          />
        </label>

        {status && (
          <p
            className={`rounded-md px-3 py-2 text-sm ${
              status.type === "success"
                ? "border border-green-400/40 bg-green-500/10 text-green-200"
                : "border border-red-400/40 bg-red-500/10 text-red-100"
            }`}
          >
            {status.message}
          </p>
        )}

        <button
          type="button"
          onClick={send}
          disabled={pending || !subject.trim() || !body.trim() || count === 0}
          className="btn-glass self-start disabled:opacity-50"
        >
          {pending ? "Sending…" : `Send to ${count} subscriber${count === 1 ? "" : "s"}`}
        </button>
      </div>
    </div>
  );
}

const inputClass =
  "rounded-md border border-[var(--glass-border)] bg-white/5 px-3 py-2 text-on-secondary focus:outline-none focus:ring-2 focus:ring-[var(--glow-blue)] w-full";
