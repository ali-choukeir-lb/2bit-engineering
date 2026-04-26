import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Hero from "@/components/Hero";
import NewsStrip from "@/components/NewsStrip";
import ServiceCard from "@/components/ServiceCard";
import PortfolioCard from "@/components/PortfolioCard";
import ContactForm from "@/components/ContactForm";
import Faq from "@/components/sections/Faq";

const features = [
  {
    title: "Production-ready code",
    body: "Type-safe end-to-end, tested where it matters, deployed under PM2 + Nginx with TLS — not a prototype dressed up as a product.",
  },
  {
    title: "Modern stack, no lock-in",
    body: "Next.js, TypeScript, Postgres, Prisma. Open source, portable, and fully owned by you when we hand it over.",
  },
  {
    title: "Direct communication",
    body: "You talk to the people writing the code. No account managers, no relayed requirements, no telephone game.",
  },
  {
    title: "Designed for scale",
    body: "Auth, role-based admin, validated APIs, indexed schema. The site grows with the business instead of being rebuilt every two years.",
  },
  {
    title: "Glass-clear visual identity",
    body: "We treat the brand as a system — typography, palette, and motion that translate from marketing site to internal admin without friction.",
  },
  {
    title: "Honest scope",
    body: "We push back when a feature would slow you down. The shortest path to revenue is usually the boring one.",
  },
];

const tiers = [
  {
    name: "Starter",
    price: "$1.2k",
    cadence: "one-off",
    blurb: "Single landing or marketing page on our stack. Ideal for validating a concept fast.",
    features: [
      "1 page, mobile-first",
      "Contact form → your inbox",
      "Deploy to your VPS or ours",
      "Source code handed over",
    ],
  },
  {
    name: "Growth",
    price: "$3.5k",
    cadence: "from",
    featured: true,
    blurb: "Full marketing site with services, portfolio, lead capture, and an admin to update content yourself.",
    features: [
      "Up to 6 sections + case studies",
      "Auth + admin dashboard",
      "Lead pipeline (NEW / READ / ARCHIVED)",
      "Postgres + Prisma + migrations",
      "PM2 + Nginx + Let's Encrypt setup",
    ],
  },
  {
    name: "Custom",
    price: "Talk",
    cadence: "to us",
    blurb: "Apps with custom flows, integrations, billing, dashboards, or anything you can't buy off-the-shelf.",
    features: [
      "Discovery + scoping call",
      "Design system + component library",
      "Third-party integrations",
      "Ongoing support agreement",
    ],
  },
];

const faqItems = [
  {
    q: "How long does a typical project take?",
    a: "A landing page lands in 1–2 weeks. A full marketing site with admin and lead capture is usually 4–6 weeks. Custom apps depend on scope — we always agree on milestones up front.",
  },
  {
    q: "Do I own the code when we're done?",
    a: "Yes. The repo, the database schema, the deployment scripts — all handed over. Nothing is locked behind our infrastructure.",
  },
  {
    q: "Can you work with our existing brand?",
    a: "Yes. If you have a brand guide we'll port it into a Tailwind theme. If you don't, we'll build a small design system as part of the engagement.",
  },
  {
    q: "Do you host the site after launch?",
    a: "Optional. We can deploy to a VPS we manage, or hand off everything for your own ops team to host. The stack is the same either way.",
  },
  {
    q: "What if we need changes after launch?",
    a: "Two paths: (1) the admin dashboard covers content edits — services, portfolio, leads — without touching code; (2) for code changes, we offer hourly retainers or scoped follow-up engagements.",
  },
  {
    q: "Why this stack and not WordPress / Wix / Webflow?",
    a: "Hosted page builders are great until you need real auth, your own data model, or a custom workflow. Our stack is the cheapest path to all three without throwing the marketing site away.",
  },
];

const testimonials = [
  {
    quote:
      "They delivered a full marketing site, admin, and lead pipeline in five weeks — and we own every line of it. That's rare.",
    name: "Operations lead",
    role: "B2B services, Beirut",
  },
  {
    quote:
      "The conversation was always about whether the feature actually moved the needle, not how long it would take to build. Saved us a quarter of scope.",
    name: "Founder",
    role: "Early-stage SaaS",
  },
  {
    quote:
      "Clean code, real tests, and a deploy story we could hand to our own ops team on day one. Felt like an internal team, not a contractor.",
    name: "CTO",
    role: "Logistics platform",
  },
];

export default async function HomePage() {
  const [services, portfolio] = await Promise.all([
    prisma.service.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }, { updatedAt: "desc" }],
    }),
    prisma.portfolio.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }, { updatedAt: "desc" }],
      take: 6,
    }),
  ]);

  return (
    <>
      <Hero />

      {/* SERVICES ---------------------------------------------------------- */}
      <section id="services" className="relative px-5 py-24 md:py-28">
        <div className="mx-auto max-w-6xl">
          <header className="mb-12 max-w-2xl">
            <span className="eyebrow">What we do</span>
            <h2 className="h-display text-4xl font-bold md:text-5xl">Services</h2>
            <p className="mt-4 text-lg text-on-secondary/85">
              Web, backend, and design tailored to what your business actually
              needs — not a list of buzzwords.
            </p>
          </header>

          {services.length === 0 ? (
            <p className="text-on-secondary/70">No services published yet.</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s) => (
                <ServiceCard key={s.id} service={s} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ABOUT / WHY US ---------------------------------------------------- */}
      <section id="about" className="relative px-5 py-24 md:py-28">
        <div className="mx-auto max-w-6xl">
          <header className="mb-12 max-w-2xl">
            <span className="eyebrow">Why 2-bit</span>
            <h2 className="h-display text-4xl font-bold md:text-5xl">
              Engineering, not theatre.
            </h2>
            <p className="mt-4 text-lg text-on-secondary/85">
              We pick the shortest honest path to a working product. Then we
              ship it, document it, and hand you the keys.
            </p>
          </header>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <article
                key={f.title}
                className="glass-card flex flex-col gap-3 rounded-2xl p-6"
              >
                <h3 className="text-lg font-bold text-on-secondary">{f.title}</h3>
                <p className="text-on-secondary/85">{f.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PORTFOLIO --------------------------------------------------------- */}
      <section id="portfolio" className="relative px-5 py-24 md:py-28">
        <div className="mx-auto max-w-6xl">
          <header className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <span className="eyebrow">Selected work</span>
              <h2 className="h-display text-4xl font-bold md:text-5xl">
                Portfolio
              </h2>
              <p className="mt-4 text-lg text-on-secondary/85">
                A handful of recent projects. Each card opens a full case study
                with the problem, the stack, and the outcome.
              </p>
            </div>
            <Link href="/portfolio" className="btn-ghost self-start md:self-auto">
              See all projects
            </Link>
          </header>

          {portfolio.length === 0 ? (
            <p className="text-on-secondary/70">No projects published yet.</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {portfolio.map((p) => (
                <PortfolioCard key={p.id} item={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* PRICING ----------------------------------------------------------- */}
      <section id="pricing" className="relative px-5 py-24 md:py-28">
        <div className="mx-auto max-w-6xl">
          <header className="mb-12 max-w-2xl">
            <span className="eyebrow">Pricing</span>
            <h2 className="h-display text-4xl font-bold md:text-5xl">
              Simple, scoped pricing.
            </h2>
            <p className="mt-4 text-lg text-on-secondary/85">
              Every engagement starts with a fixed scope and a fixed price. No
              hourly drift, no surprise invoices.
            </p>
          </header>

          <div className="grid gap-6 lg:grid-cols-3">
            {tiers.map((t) => (
              <article
                key={t.name}
                className={`glass-card flex flex-col gap-5 rounded-2xl p-7 ${
                  t.featured
                    ? "ring-1 ring-primary/60 lg:scale-[1.02]"
                    : ""
                }`}
              >
                <header className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-bold text-on-secondary">
                      {t.name}
                    </h3>
                    {t.featured && (
                      <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-primary">
                        Most picked
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="h-display text-4xl font-bold">
                      {t.price}
                    </span>
                    <span className="text-sm text-on-secondary/70">
                      {t.cadence}
                    </span>
                  </div>
                  <p className="text-on-secondary/85">{t.blurb}</p>
                </header>

                <ul className="flex flex-col gap-2 text-sm text-on-secondary/90">
                  {t.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span
                        aria-hidden
                        className="mt-1.5 inline-block size-1.5 rounded-full bg-[var(--glow-blue)]"
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="#contact"
                  className={t.featured ? "btn-glass mt-auto" : "btn-ghost mt-auto"}
                >
                  Start a {t.name.toLowerCase()} project
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ --------------------------------------------------------------- */}
      <section id="faq" className="relative px-5 py-24 md:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_2fr]">
          <header className="max-w-md">
            <span className="eyebrow">FAQ</span>
            <h2 className="h-display text-4xl font-bold md:text-5xl">
              Questions, answered.
            </h2>
            <p className="mt-4 text-lg text-on-secondary/85">
              Don&apos;t see yours below? Drop a line in the contact form — we
              answer every inquiry personally.
            </p>
          </header>

          <Faq items={faqItems} />
        </div>
      </section>

      {/* TESTIMONIALS ------------------------------------------------------ */}
      <section id="testimonials" className="relative px-5 py-24 md:py-28">
        <div className="mx-auto max-w-6xl">
          <header className="mb-12 max-w-2xl">
            <span className="eyebrow">Kind words</span>
            <h2 className="h-display text-4xl font-bold md:text-5xl">
              What clients say.
            </h2>
          </header>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure
                key={t.name}
                className="glass-card flex h-full flex-col gap-5 rounded-2xl p-6"
              >
                <span
                  aria-hidden
                  className="font-display text-5xl leading-none text-primary/70"
                >
                  &ldquo;
                </span>
                <blockquote className="text-on-secondary/90">{t.quote}</blockquote>
                <figcaption className="mt-auto border-t border-[var(--glass-border)] pt-4 text-sm">
                  <div className="font-bold text-on-secondary">{t.name}</div>
                  <div className="text-on-secondary/70">{t.role}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* NEWS -------------------------------------------------------------- */}
      <section id="news" className="relative px-5 py-16 md:py-20">
        <div className="mx-auto max-w-6xl">
          <NewsStrip />
        </div>
      </section>

      {/* NEWSLETTER -------------------------------------------------------- */}
      <section id="newsletter" className="relative px-5 py-20">
        <div className="mx-auto max-w-3xl">
          <div className="glass-card rounded-2xl p-8 text-center md:p-12">
            <span className="eyebrow">Stay in the loop</span>
            <h2 className="h-display text-3xl font-bold md:text-4xl">
              One email. When we ship something worth showing.
            </h2>
            <p className="mt-3 text-on-secondary/85">
              No spam, no growth-hack drip. Just the occasional new case study
              or stack write-up.
            </p>
            <form
              className="mt-8 flex flex-col gap-3 sm:flex-row"
              action="#contact"
            >
              <label className="sr-only" htmlFor="newsletter-email">
                Email
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                placeholder="you@company.com"
                className="field-input flex-1"
              />
              <button type="submit" className="btn-glass">
                Subscribe
              </button>
            </form>
            <p className="mt-3 text-xs text-on-secondary/60">
              Or just{" "}
              <a href="#contact" className="underline hover:text-[#bfefff]">
                send us a message
              </a>{" "}
              — we read everything.
            </p>
          </div>
        </div>
      </section>

      {/* CONTACT ----------------------------------------------------------- */}
      <section id="contact" className="relative px-5 py-24 md:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1fr]">
          <header className="flex flex-col gap-4">
            <span className="eyebrow">Contact</span>
            <h2 className="h-display text-4xl font-bold md:text-5xl">
              Tell us about your project.
            </h2>
            <p className="text-lg text-on-secondary/85">
              The more concrete the brief, the faster we can scope a real
              proposal. Rough timelines, links to anything you like, and the
              one outcome that matters most are usually enough to start.
            </p>
            <ul className="mt-4 flex flex-col gap-3 text-on-secondary/85">
              <li>
                <span className="font-bold text-on-secondary">Response time</span>{" "}
                — within one business day.
              </li>
              <li>
                <span className="font-bold text-on-secondary">First call</span>{" "}
                — 30 minutes, no obligation, scoping only.
              </li>
              <li>
                <span className="font-bold text-on-secondary">Fit check</span>{" "}
                — if we&apos;re not the right team, we&apos;ll say so on that call.
              </li>
            </ul>
          </header>

          <div className="glass-card rounded-2xl p-6 md:p-8">
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
