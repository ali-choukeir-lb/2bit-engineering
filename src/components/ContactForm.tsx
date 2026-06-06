"use client";

import { useState, useTransition } from "react";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });

      if (res.ok) {
        setSuccess(true);
        setName("");
        setEmail("");
        setMessage("");
        return;
      }

      if (res.status === 400) {
        setError("Check your details. Message must be at least 10 characters.");
        return;
      }
      setError("Something went wrong. Please try again.");
    });
  }

  if (success) {
    return (
      <>
        <style>{`
          @keyframes signal-ring {
            0%   { transform: scale(1); opacity: 0.6; }
            100% { transform: scale(3); opacity: 0; }
          }
          .signal-ring {
            position: absolute; inset: 0;
            border-radius: 9999px;
            border: 1px solid rgba(14,143,207,0.55);
            animation: signal-ring 1.6s ease-out forwards;
          }
          @keyframes card-in {
            from { opacity: 0; transform: translateY(10px) scale(0.98); }
            to   { opacity: 1; transform: translateY(0) scale(1); }
          }
        `}</style>

        <div
          className="flex flex-col items-center gap-5 rounded-2xl border border-[var(--glass-border)] bg-[rgba(14,143,207,0.07)] px-6 py-10 text-center"
          style={{ boxShadow: "0 0 40px rgba(14,143,207,0.1), inset 0 0 0 1px rgba(159,231,255,0.08)", animation: "card-in 0.4s ease-out forwards" }}
        >
          {/* Icon with pulse rings */}
          <div className="relative flex size-16 items-center justify-center">
            <span className="signal-ring" style={{ animationDelay: "0ms" }} />
            <span className="signal-ring" style={{ animationDelay: "350ms" }} />
            <span className="signal-ring" style={{ animationDelay: "700ms" }} />
            <div
              className="relative flex size-16 items-center justify-center rounded-full"
              style={{ background: "rgba(14,143,207,0.15)", border: "1px solid rgba(14,143,207,0.4)", boxShadow: "0 0 24px rgba(14,143,207,0.35)" }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#60c8f5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </div>

          {/* Text */}
          <div>
            <p className="text-lg font-bold text-on-secondary">Message received.</p>
            <p className="mt-1 text-sm text-on-secondary/70">
              We&apos;ll be in touch within 24 hours. A confirmation has been sent to your email — if you don&apos;t see it, check your spam folder.
            </p>
          </div>

          {/* Divider */}
          <div className="w-full border-t border-[var(--glass-border)]/50" />

          <button
            type="button"
            onClick={() => setSuccess(false)}
            className="text-sm text-on-secondary/50 transition hover:text-on-secondary"
          >
            Send another message
          </button>
        </div>
      </>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm text-on-secondary">
        Name
        <input
          type="text"
          required
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-md border border-[var(--glass-border)] bg-white/5 px-3 py-2 text-on-secondary focus:outline-none focus:ring-2 focus:ring-[var(--glow-blue)]"
        />
      </label>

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
        Message
        <textarea
          required
          minLength={10}
          maxLength={5000}
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="rounded-md border border-[var(--glass-border)] bg-white/5 px-3 py-2 text-on-secondary focus:outline-none focus:ring-2 focus:ring-[var(--glow-blue)]"
        />
      </label>

      {error && (
        <p className="rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-100">
          {error}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-glass disabled:opacity-60">
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
