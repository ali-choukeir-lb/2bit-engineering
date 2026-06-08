import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About | 2-Bit Engineering",
  description:
    "Two full-stack engineers from Beirut who turned a university partnership into a real studio. We build production-ready web solutions for startups and growing businesses.",
};

const founders = [
  {
    name: "Ali Shoukeir",
    role: "Co-founder",
    bio: "Full-stack from the ground up — frontend, backend, database design, and deployment. Ali gets involved at every layer of the project, from the first database schema to the final server config.",
  },
  {
    name: "Mohamad Hraibi",
    role: "Co-founder",
    bio: "Full-stack with hands-on experience across the entire delivery chain — UI, APIs, infrastructure, and everything in between. Mohamad makes sure nothing falls through the cracks between layers.",
  },
];


const stack = [
  { label: "Framework", items: ["Next.js 15", "React 19", "TypeScript"] },
  { label: "Styling", items: ["Tailwind CSS", "CSS Modules"] },
  { label: "Backend", items: ["Node.js", "REST APIs", "GraphQL"] },
  { label: "Database", items: ["PostgreSQL", "Prisma ORM", "Redis"] },
  { label: "Auth", items: ["Auth.js", "JWT", "OAuth 2.0"] },
  { label: "Infrastructure", items: ["Linux VPS", "Nginx", "PM2", "Docker"] },
];

const differentiators = [
  {
    label: "vs. an agency",
    point: "You talk directly to the engineers writing your code — not an account manager relaying requirements. Fewer people in the chain means faster decisions and less that gets lost in translation.",
  },
  {
    label: "vs. a solo freelancer",
    point: "Two full-stack engineers on every project. One person getting sick, burning out, or disappearing doesn't stop your build. You get coverage across the whole stack, not a specialist who hands off.",
  },
  {
    label: "vs. no-code tools",
    point: "You own what we build. No platform lock-in, no monthly seat fees, no ceiling on what you can do next. Custom code scales with your business in ways templates never will.",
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
            We&apos;re Ali and Mohamad — co-founders of 2-Bit Engineering, based in Beirut.
            We build marketing sites, dashboards, and custom web apps for startups and businesses
            that want production-ready software, not a template with their logo on it.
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
              <article key={f.name} className="card-trace glass-card rounded-2xl p-8 flex flex-col gap-3">
                <h3 className="text-2xl font-bold text-on-secondary">{f.name}</h3>
                <p className="text-sm font-semibold text-primary uppercase tracking-wider">{f.role}</p>
                <p className="text-on-secondary/80 leading-relaxed">{f.bio}</p>
              </article>
            ))}
          </div>
          <p className="mt-8 text-on-secondary/70 text-lg max-w-2xl">
            Both of us work across the full stack — frontend, backend, database, and deployment.
            On every project you get two engineers who each understand the whole picture, not
            specialists who only see their slice of it.
          </p>
        </div>
      </section>

      {/* OUR STORY */}
      <section className="relative px-5 py-16 md:py-24">
        <div className="mx-auto max-w-3xl">
          <span className="eyebrow">Origin</span>
          <h2 className="h-display mt-2 text-4xl font-bold md:text-5xl mb-8">How we started.</h2>
          <div className="flex flex-col gap-5 text-on-secondary/80 leading-relaxed text-lg">
            <p>
              Ali and Mohamad have been partners since university — building projects together
              from the very beginning. Where most student teams split into &ldquo;the designer&rdquo;
              and &ldquo;the backend guy&rdquo;, the two of us worked across everything: design,
              frontend, backend, databases, deployment. We wanted to understand the whole system,
              not just our corner of it.
            </p>
            <p>
              Project after project, the collaboration clicked. We built fast, we thought through
              problems the same way, and we held each other to the same standard: if it wouldn&apos;t
              hold up in production, it wasn&apos;t done.
            </p>
            <p>
              That partnership became 2-Bit Engineering. The name is a nod to the foundation of
              everything we build — and a reminder that good software starts from the lowest level
              and works its way up. We&apos;re not a big agency. We&apos;re two engineers who build
              exactly what you need, and do it right.
            </p>
          </div>
        </div>
      </section>

      {/* THE STACK */}
      <section className="relative px-5 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <span className="eyebrow">Technology</span>
          <h2 className="h-display mt-2 text-4xl font-bold md:text-5xl mb-4">The stack.</h2>
          <p className="text-on-secondary/70 text-lg mb-10 max-w-2xl">
            We pick tools that are proven, maintainable, and that you can hand to any future
            engineer without a two-week briefing.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stack.map((s) => (
              <div
                key={s.label}
                className="card-trace glass-card rounded-2xl p-6 flex flex-col gap-3"
                style={{ border: "1px solid rgba(0,90,220,0.20)" }}
              >
                <p className="text-xs font-bold uppercase tracking-widest text-on-secondary/50">{s.label}</p>
                <ul className="flex flex-col gap-1.5">
                  {s.items.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-on-secondary/85 font-medium">
                      <span
                        className="size-1.5 rounded-full shrink-0"
                        style={{ background: "var(--primary-color)", boxShadow: "0 0 6px rgba(0,90,220,0.7)" }}
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="relative px-5 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <span className="eyebrow">Why us</span>
          <h2 className="h-display mt-2 text-4xl font-bold md:text-5xl mb-10">Why 2-Bit.</h2>
          <div className="flex flex-col gap-5">
            {differentiators.map((d) => (
              <article
                key={d.label}
                className="card-trace glass-card rounded-2xl p-7 flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-8"
              >
                <span
                  className="shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold uppercase tracking-wider whitespace-nowrap self-start"
                  style={{
                    background: "rgba(0,90,220,0.15)",
                    border: "1px solid rgba(0,90,220,0.30)",
                    color: "#90b8ff",
                  }}
                >
                  {d.label}
                </span>
                <p className="text-on-secondary/80 leading-relaxed">{d.point}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
