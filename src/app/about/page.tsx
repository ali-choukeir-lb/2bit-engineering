import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description:
    "Two full-stack engineers from Beirut who turned a university project into a real studio. We build production-ready web solutions for startups and growing businesses.",
};

const founders = [
  {
    name: "Ali Shoukeir",
    role: "Co-founder",
    bio: "Full-stack from the ground up — frontend, backend, database design, and deployment. Ali gets involved at every layer of the project, from the first database schema to the final Nginx config.",
  },
  {
    name: "Mohamad Hraibi",
    role: "Co-founder",
    bio: "Full-stack with hands-on experience across the entire delivery chain — UI, APIs, infrastructure, and everything in between. Mohamad makes sure nothing falls through the cracks between layers.",
  },
];

const values = [
  {
    title: "Honest scope",
    body: "We push back when a feature would slow you down. The shortest path to what you need is almost always the right one.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M10 2a8 8 0 1 0 0 16A8 8 0 0 0 10 2Zm0 4v5m0 2.5v.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "You own everything",
    body: "The repo, the database, the server config — all handed over at the end. Nothing is locked behind our infrastructure.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="4" y="9" width="12" height="9" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <path d="M7 9V6a3 3 0 0 1 6 0v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Direct communication",
    body: "You talk to the people writing the code. No account managers, no relayed requirements, no telephone game.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M4 4h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6l-3 2V5a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Production, not prototypes",
    body: "Type-safe end-to-end, tested where it matters, deployed with TLS and a real process story. Not a demo dressed up as a product.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M10 2.5 12.5 8H18l-4.5 3.5 1.5 5.5L10 14l-5 3 1.5-5.5L2 8h5.5L10 2.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export default function AboutPage() {
  return (
    <>
      {/* HERO */}
      <section className="relative px-5 py-24 md:py-32">
        <div className="mx-auto max-w-3xl">
          <span className="eyebrow">About</span>
          <h1 className="h-display mt-2 text-5xl font-bold md:text-6xl">
            Two engineers.<br />One rule: ship it right.
          </h1>
          <p className="mt-6 text-xl text-on-secondary/80 leading-relaxed">
            We&apos;re Ali and Mohamad — co-founders of 2-bit Engineering, based in Beirut.
            What started as a university project became a real studio. We build marketing sites,
            dashboards, and custom web apps for startups and businesses that want production-ready
            software, not a template with their logo on it.
          </p>
        </div>
      </section>

      {/* FOUNDERS */}
      <section className="relative px-5 py-16">
        <div className="mx-auto max-w-6xl">
          <span className="eyebrow">The team</span>
          <h2 className="h-display mt-2 text-4xl font-bold md:text-5xl mb-10">Who we are.</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {founders.map((f) => (
              <article key={f.name} className="glass-card rounded-2xl p-8 flex flex-col gap-3">
                <div
                  className="flex size-12 items-center justify-center rounded-full text-lg font-bold text-white"
                  style={{
                    background: "linear-gradient(135deg, #0e8fcf 0%, #6366f1 100%)",
                    boxShadow: "0 0 0 3px rgba(99,102,241,0.25)",
                  }}
                >
                  {f.name[0]}
                </div>
                <h3 className="text-2xl font-bold text-on-secondary">{f.name}</h3>
                <p className="text-sm font-semibold text-primary uppercase tracking-wider">{f.role}</p>
                <p className="text-on-secondary/80 leading-relaxed">{f.bio}</p>
              </article>
            ))}
          </div>

          <p className="mt-8 text-on-secondary/70 text-lg max-w-2xl">
            Both of us work across the full stack — frontend, backend, database, and deployment.
            On every project, you get two engineers who each understand the whole picture, not
            specialists who only see their slice of it.
          </p>
        </div>
      </section>

      {/* VALUES */}
      <section className="relative px-5 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <span className="eyebrow">How we think</span>
          <h2 className="h-display mt-2 text-4xl font-bold md:text-5xl mb-10">What we stand for.</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {values.map((v) => (
              <article key={v.title} className="glass-card rounded-2xl p-6 flex flex-col gap-3">
                <div
                  className="flex size-10 items-center justify-center rounded-lg text-on-secondary/80"
                  style={{ background: "rgba(14,143,207,0.12)", border: "1px solid rgba(14,143,207,0.2)" }}
                >
                  {v.icon}
                </div>
                <h3 className="text-lg font-bold text-on-secondary">{v.title}</h3>
                <p className="text-on-secondary/80">{v.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden px-5 py-20 md:py-28">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(14,143,207,0.28), transparent 60%)" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 right-0 h-[300px] w-[300px] translate-x-1/3 translate-y-1/3 rounded-full opacity-40 blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(99,102,241,0.25), transparent 60%)" }}
        />
        <div className="relative z-10 mx-auto max-w-2xl text-center">
          <h2 className="h-display text-4xl font-bold md:text-5xl">
            Want to work together?
          </h2>
          <p className="mt-4 text-lg text-on-secondary/80">
            Tell us about your project — we&apos;ll respond within one business day.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/#contact" className="btn-glass">Start a project</Link>
            <Link href="/portfolio" className="btn-ghost">See our work</Link>
          </div>
        </div>
      </section>
    </>
  );
}
