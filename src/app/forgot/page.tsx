import { Suspense } from "react";
import ForgotPasswordForm from "@/components/ForgotPasswordForm";

export const metadata = { title: "Forgot password — 2-Bit Engineering" };

export default function ForgotPasswordPage() {
  return (
    <section className="mx-auto max-w-xl px-5 py-20">
      <div className="glass-card rounded-2xl p-8 md:p-10">
        <span className="eyebrow">Password reset</span>
        <h1 className="h-display text-3xl font-bold md:text-4xl">Forgot your password?</h1>
        <p className="mt-3 text-on-secondary/85">
          Enter your email and we&apos;ll send a 6-digit reset code to your inbox.
        </p>
        <div className="mt-8">
          <Suspense fallback={null}>
            <ForgotPasswordForm />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
