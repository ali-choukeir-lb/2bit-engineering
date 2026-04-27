"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, getSession } from "next-auth/react";
import Link from "next/link";

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const justRegistered = params.get("registered") === "1";
  const callbackUrl = params.get("callbackUrl");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (!res || res.error) {
        setError("Invalid email or password");
        return;
      }
      let destination = callbackUrl;
      if (!destination) {
        const session = await getSession();
        destination = session?.user?.role === "ADMIN" ? "/admin" : "/dashboard";
      }
      router.push(destination);
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {justRegistered && (
        <p className="rounded-md border border-emerald-400/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
          Account created. Sign in to continue.
        </p>
      )}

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
        Password
        <input
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-md border border-[var(--glass-border)] bg-white/5 px-3 py-2 text-on-secondary focus:outline-none focus:ring-2 focus:ring-[var(--glow-blue)]"
        />
      </label>

      {error && (
        <p className="rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-100">
          {error}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-glass disabled:opacity-60">
        {pending ? "Signing in…" : "Sign in"}
      </button>

      <p className="text-sm text-on-secondary/80">
        No account?{" "}
        <Link href="/signup" className="underline hover:text-[#bfefff]">
          Create one
        </Link>
      </p>
    </form>
  );
}
