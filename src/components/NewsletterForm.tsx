"use client";

import { useState, useTransition } from "react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("idle");

    startTransition(async () => {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      if (res.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
      }
    });
  }

  if (status === "success") {
    return (
      <p className="mt-8 rounded-xl border border-green-400/30 bg-green-500/10 px-5 py-4 text-green-200">
        You&apos;re subscribed — we&apos;ll be in touch when there&apos;s something worth sharing.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="mt-8 flex flex-col gap-3 sm:flex-row">
      <label className="sr-only" htmlFor="newsletter-email">Email</label>
      <input
        id="newsletter-email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        className="field-input flex-1"
        disabled={pending}
      />
      <button type="submit" className="btn-glass" disabled={pending}>
        {pending ? "Subscribing…" : "Subscribe"}
      </button>
      {status === "error" && (
        <p className="w-full text-sm text-red-300">Something went wrong — try again.</p>
      )}
    </form>
  );
}
