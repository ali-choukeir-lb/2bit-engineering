import VerifyForm from "@/components/VerifyForm";

export const metadata = { title: "Verify email — 2-Bit Engineering" };

type Props = { searchParams: Promise<{ email?: string }> };

export default async function VerifyPage({ searchParams }: Props) {
  const { email } = await searchParams;

  return (
    <section className="mx-auto max-w-xl px-5 py-20">
      <div className="glass-card rounded-2xl p-8 md:p-10">
        <span className="eyebrow">Email verification</span>
        <h1 className="h-display text-3xl font-bold md:text-4xl">
          Enter your code.
        </h1>
        <p className="mt-3 text-on-secondary/85">
          We just sent a 6-digit code to your inbox. Enter it below to finish
          creating your account.
        </p>
        <div className="mt-8">
          <VerifyForm initialEmail={email ?? ""} />
        </div>
      </div>
    </section>
  );
}
