import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export const metadata = { title: "Sign in — 2-bit Engineering" };

export default function LoginPage() {
  return (
    <section className="mx-auto max-w-md px-5 py-16">
      <div className="glass-surface rounded-xl p-8">
        <h1 className="mb-6 text-2xl font-bold text-on-secondary">Sign in</h1>
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </div>
    </section>
  );
}
