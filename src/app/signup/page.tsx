import SignupForm from "@/components/SignupForm";

export const metadata = { title: "Create account — 2-Bit Engineering" };

export default function SignupPage() {
  return (
    <section className="mx-auto max-w-md px-5 py-16">
      <div className="glass-surface rounded-xl p-8">
        <h1 className="mb-6 text-2xl font-bold text-on-secondary">Create account</h1>
        <SignupForm />
      </div>
    </section>
  );
}
