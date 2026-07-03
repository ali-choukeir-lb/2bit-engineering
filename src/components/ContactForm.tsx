"use client";

import { useState, useTransition } from "react";

const PROJECT_TYPES = ["Landing page", "Web app", "Automation", "Menu", "Custom"];

const inputClass =
  "contact-input w-full rounded-xl px-4 py-2.5 text-sm text-on-secondary transition-all duration-200 focus:outline-none";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [projectType, setProjectType] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const meta = [
      projectType && `Project type: ${projectType}`,
      phone && `Phone: ${phone}`,
    ].filter(Boolean).join("\n");
    const fullMessage = meta ? `${meta}\n\n${message}` : message;
    startTransition(async () => {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message: fullMessage }),
      });

      if (res.ok) {
        setSuccess(true);
        setName("");
        setPhone("");
        setEmail("");
        setMessage("");
        setProjectType(null);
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
            0%   { transform: scale(1); opacity: 0.5; }
            100% { transform: scale(3.5); opacity: 0; }
          }
          .signal-ring {
            position: absolute; inset: 0;
            border-radius: 9999px;
            border: 1px solid rgba(0,90,220,0.55);
            animation: signal-ring 1.8s ease-out forwards;
          }
          @keyframes card-in {
            from { opacity: 0; transform: translateY(12px) scale(0.97); }
            to   { opacity: 1; transform: translateY(0) scale(1); }
          }
        `}</style>

        <div
          className="flex flex-col items-center gap-6 rounded-2xl px-8 py-12 text-center"
          style={{
            background: "rgba(0,90,220,0.06)",
            border: "1px solid rgba(0,90,220,0.25)",
            boxShadow: "0 0 48px rgba(0,90,220,0.12), inset 0 0 0 1px rgba(120,180,255,0.06)",
            animation: "card-in 0.45s ease-out forwards",
          }}
        >
          <div className="relative flex size-16 items-center justify-center">
            <span className="signal-ring" style={{ animationDelay: "0ms" }} />
            <span className="signal-ring" style={{ animationDelay: "400ms" }} />
            <span className="signal-ring" style={{ animationDelay: "800ms" }} />
            <div
              className="relative z-10 flex size-16 items-center justify-center rounded-full"
              style={{
                background: "rgba(0,90,220,0.15)",
                border: "1px solid rgba(0,90,220,0.45)",
                boxShadow: "0 0 32px rgba(0,90,220,0.45), 0 0 64px rgba(0,90,220,0.20)",
              }}
            >
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#60c8f5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="text-xl font-bold text-on-secondary">Message received.</p>
            <p className="mx-auto max-w-xs text-sm leading-relaxed text-on-secondary/65">
              We&apos;ll be in touch within 24 hours. Check your inbox — or spam folder — for a confirmation.
            </p>
          </div>

          {projectType && (
            <span
              className="rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                background: "rgba(0,90,220,0.12)",
                border: "1px solid rgba(0,90,220,0.30)",
                color: "#90b8ff",
              }}
            >
              {projectType}
            </span>
          )}

          <div className="w-full border-t" style={{ borderColor: "rgba(0,90,220,0.18)" }} />

          <button
            type="button"
            onClick={() => setSuccess(false)}
            className="text-sm transition-colors duration-200 hover:text-on-secondary"
            style={{ color: "rgba(180,210,255,0.40)" }}
          >
            Send another message
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{`
        .contact-input {
          background: rgba(0,90,220,0.06);
          border: 1px solid rgba(0,90,220,0.22);
        }
        .contact-input:focus {
          border-color: rgba(0,90,220,0.65);
          box-shadow: 0 0 0 3px rgba(0,90,220,0.10), 0 0 20px rgba(0,90,220,0.12);
        }
        .contact-input::placeholder {
          color: rgba(180,210,255,0.22);
        }
      `}</style>

      <form onSubmit={onSubmit} className="flex flex-col gap-5">

        {/* Project type */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#90b8ff" }}>
            Project type{" "}
            <span style={{ color: "rgba(180,210,255,0.35)", textTransform: "none", letterSpacing: 0 }}>
              (optional)
            </span>
          </span>
          <div className="flex flex-wrap gap-2">
            {PROJECT_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setProjectType(projectType === t ? null : t)}
                className="rounded-full px-3 py-1 text-xs font-semibold transition-all duration-200"
                style={{
                  background: projectType === t ? "rgba(0,90,220,0.22)" : "rgba(0,90,220,0.07)",
                  border: `1px solid ${projectType === t ? "rgba(0,90,220,0.70)" : "rgba(0,90,220,0.22)"}`,
                  color: projectType === t ? "#b0ccff" : "rgba(180,210,255,0.55)",
                  boxShadow: projectType === t ? "0 0 12px rgba(0,90,220,0.30)" : "none",
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#90b8ff" }}>Name</span>
            <input
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#90b8ff" }}>
              Phone{" "}
              <span style={{ color: "rgba(180,210,255,0.35)", textTransform: "none", letterSpacing: 0 }}>(optional)</span>
            </span>
            <input
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#90b8ff" }}>Email</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#90b8ff" }}>Message</span>
          <textarea
            required
            minLength={10}
            maxLength={5000}
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className={inputClass}
          />
        </label>

        {error && (
          <p
            className="rounded-xl px-4 py-3 text-sm"
            style={{
              background: "rgba(220,60,60,0.10)",
              border: "1px solid rgba(220,60,60,0.30)",
              color: "#fca5a5",
            }}
          >
            {error}
          </p>
        )}

        <button type="submit" disabled={pending} className="btn-glass disabled:opacity-60">
          {pending ? "Sending…" : "Send message"}
        </button>
      </form>
    </>
  );
}
