"use client";

import { useState, useTransition } from "react";

type Settings = {
  "contact.email": string;
  "contact.phone": string;
  "contact.location": string;
  "social.linkedin": string;
  "social.instagram": string;
};

type Status = { kind: "idle" } | { kind: "saved" } | { kind: "error"; message: string };

const inputClass =
  "w-full rounded-md border border-[var(--glass-border)] bg-white/5 px-3 py-2 text-on-secondary focus:outline-none focus:ring-2 focus:ring-[var(--glow-blue)]";

export default function SiteSettingsEditor({ initial }: { initial: Settings }) {
  const [form, setForm] = useState<Settings>({
    "contact.email": initial["contact.email"] ?? "",
    "contact.phone": initial["contact.phone"] ?? "",
    "contact.location": initial["contact.location"] ?? "",
    "social.linkedin": initial["social.linkedin"] ?? "",
    "social.instagram": initial["social.instagram"] ?? "",
  });
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [pending, startTransition] = useTransition();

  function set(key: keyof Settings, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (status.kind !== "idle") setStatus({ kind: "idle" });
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus({ kind: "idle" });
    startTransition(async () => {
      try {
        const res = await fetch("/api/admin/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        if (res.ok) {
          setStatus({ kind: "saved" });
          return;
        }
        let message = "Could not save. Please try again.";
        try {
          const data = (await res.json()) as { error?: string };
          if (data.error) message = data.error;
        } catch { /* keep default */ }
        setStatus({ kind: "error", message });
      } catch {
        setStatus({ kind: "error", message: "Could not reach the server." });
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8">
      {/* Contact info */}
      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-on-secondary/60">
          Contact info (footer)
        </h2>
        <label className="flex flex-col gap-1 text-sm text-on-secondary">
          Email
          <input
            type="email"
            required
            value={form["contact.email"]}
            onChange={(e) => set("contact.email", e.target.value)}
            className={inputClass}
            placeholder="you@example.com"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-on-secondary">
          Phone
          <input
            type="text"
            value={form["contact.phone"]}
            onChange={(e) => set("contact.phone", e.target.value)}
            className={inputClass}
            placeholder="+1 555 000 0000"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-on-secondary">
          Location
          <input
            type="text"
            value={form["contact.location"]}
            onChange={(e) => set("contact.location", e.target.value)}
            className={inputClass}
            placeholder="City, Country"
          />
        </label>
      </section>

      {/* Social links */}
      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-on-secondary/60">
          Social links (footer icons — leave blank to hide)
        </h2>
        <label className="flex flex-col gap-1 text-sm text-on-secondary">
          LinkedIn
          <input
            type="url"
            value={form["social.linkedin"]}
            onChange={(e) => set("social.linkedin", e.target.value)}
            className={inputClass}
            placeholder="https://linkedin.com/company/yourco"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-on-secondary">
          Instagram
          <input
            type="url"
            value={form["social.instagram"]}
            onChange={(e) => set("social.instagram", e.target.value)}
            className={inputClass}
            placeholder="https://instagram.com/yourhandle"
          />
        </label>
      </section>

      {status.kind === "saved" && (
        <p className="rounded-md border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
          Settings saved.
        </p>
      )}
      {status.kind === "error" && (
        <p className="rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-100">
          {status.message}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-glass self-start disabled:opacity-60">
        {pending ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}
