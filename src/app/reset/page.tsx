import { Suspense } from "react";
import ResetPasswordForm from "@/components/ResetPasswordForm";

export const metadata = { title: "Reset password — 2-Bit Engineering" };

type Props = { searchParams: Promise<{ email?: string }> };

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { email } = await searchParams;

  return (
    <section className="mx-auto max-w-xl px-5 py-20">
      <div className="glass-card rounded-2xl p-8 md:p-10">
        <span className="eyebrow">Password reset</span>
        <h1 className="h-display text-3xl font-bold md:text-4xl">Choose a new password.</h1>
        <p className="mt-3 text-on-secondary/85">
          Enter the 6-digit code from your inbox and pick a new password.
        </p>
        <div className="mt-8">
          <Suspense fallback={null}>
            <ResetPasswordForm initialEmail={email ?? ""} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
