import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import { auth } from "@/lib/auth";

export const metadata = {
  title: "Contact — 2-Bit Engineering",
  description:
    "Tell us about your project. We scope every engagement with a fixed price and timeline — reach out and we'll respond within one business day.",
};

export default async function ContactPage() {
  const session = await auth();

  return (
    <section className="mx-auto max-w-2xl px-5 py-16">
      {session?.user && (
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-on-secondary/60 hover:text-on-secondary transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to dashboard
        </Link>
      )}
      <div className="glass-surface rounded-xl p-8">
        <h1 className="mb-2 text-3xl font-bold text-on-secondary">Get in touch</h1>
        <p className="mb-8 text-on-secondary/80">
          Tell us about your project and we&apos;ll get back to you.
        </p>
        <ContactForm />
      </div>
    </section>
  );
}
