import ContactForm from "@/components/ContactForm";

export const metadata = { title: "Contact — 2-bit Engineering" };

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-2xl px-5 py-16">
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
