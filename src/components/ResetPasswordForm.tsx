"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Status =
  | { kind: "idle" }
  | { kind: "error"; message: string }
  | { kind: "resent" }
  | { kind: "resend-failed" };

type Props = { initialEmail: string };

const CODE_LENGTH = 6;

export default function ResetPasswordForm({ initialEmail }: Props) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [pending, startSubmit] = useTransition();
  const [resending, startResend] = useTransition();
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Auto-submit once all 6 digits and both password fields are filled.
  useEffect(() => {
    if (
      code.length === CODE_LENGTH &&
      password.length >= 8 &&
      password === confirm &&
      !pending &&
      status.kind !== "error"
    ) {
      void doSubmit(code);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  async function doSubmit(codeValue: string) {
    setStatus({ kind: "idle" });
    startSubmit(async () => {
      try {
        const res = await fetch("/api/password/reset", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, code: codeValue, password }),
        });
        if (res.ok) {
          router.push("/login?reset=1");
          return;
        }
        let message = "Could not reset the password. Please try again.";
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

  function handleDigitChange(index: number, raw: string) {
    const digit = raw.replace(/\D/g, "").slice(-1);
    if (!digit && raw !== "") return;

    const next = code.split("");
    while (next.length < CODE_LENGTH) next.push("");
    next[index] = digit;
    const joined = next.join("").slice(0, CODE_LENGTH);
    setCode(joined);

    if (digit && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
      inputRefs.current[index + 1]?.select();
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      if (!code[index] && index > 0) {
        e.preventDefault();
        const next = code.split("");
        next[index - 1] = "";
        setCode(next.join(""));
        inputRefs.current[index - 1]?.focus();
      }
      return;
    }
    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
      inputRefs.current[index - 1]?.select();
      return;
    }
    if (e.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
      inputRefs.current[index + 1]?.select();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, CODE_LENGTH);
    if (!pasted) return;
    setCode(pasted);
    const focusIndex = Math.min(pasted.length, CODE_LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();
    inputRefs.current[focusIndex]?.select();
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (code.length !== CODE_LENGTH) {
      setStatus({ kind: "error", message: "Enter all 6 digits." });
      return;
    }
    if (password.length < 8) {
      setStatus({ kind: "error", message: "Password must be at least 8 characters." });
      return;
    }
    if (password !== confirm) {
      setStatus({ kind: "error", message: "Passwords don't match." });
      return;
    }
    void doSubmit(code);
  }

  function onResend() {
    if (!email) {
      setStatus({ kind: "error", message: "Enter your email first." });
      return;
    }
    setCode("");
    inputRefs.current[0]?.focus();
    startResend(async () => {
      try {
        const res = await fetch("/api/password/forgot", {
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

      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm text-on-secondary">6-digit code</legend>
        <div className="flex justify-between gap-2 sm:gap-3">
          {Array.from({ length: CODE_LENGTH }).map((_, i) => (
            <input
              key={i}
              ref={(el) => {
                inputRefs.current[i] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="\d"
              maxLength={1}
              autoComplete={i === 0 ? "one-time-code" : "off"}
              aria-label={`Digit ${i + 1}`}
              value={code[i] ?? ""}
              onChange={(e) => handleDigitChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={handlePaste}
              onFocus={(e) => e.currentTarget.select()}
              className="size-12 flex-1 rounded-md border border-[var(--glass-border)] bg-white/5 text-center text-2xl font-bold text-on-secondary focus:outline-none focus:ring-2 focus:ring-[var(--glow-blue)] sm:size-14"
            />
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-1 text-sm text-on-secondary">
        New password
        <input
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-md border border-[var(--glass-border)] bg-white/5 px-3 py-2 text-on-secondary focus:outline-none focus:ring-2 focus:ring-[var(--glow-blue)]"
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
          onChange={(e) => setConfirm(e.target.value)}
          className="rounded-md border border-[var(--glass-border)] bg-white/5 px-3 py-2 text-on-secondary focus:outline-none focus:ring-2 focus:ring-[var(--glow-blue)]"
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
        {pending ? "Resetting…" : "Reset password"}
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
        <span>Code expires in 15 min</span>
      </div>

      <p className="text-center text-sm text-on-secondary/80">
        <Link href="/login" className="underline hover:text-[#bfefff]">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
