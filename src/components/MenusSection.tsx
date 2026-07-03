import Link from "next/link";

const menus = [
  {
    name: "Classic",
    price: "$150",
    renewal: "$80 / year",
    tagline:
      "A clean, professional digital menu ready to share the same day.",
    features: [
      "Mobile-optimised layout",
      "QR code for table or door scanning",
      "Unlimited sections & items",
      "Arabic & English language support",
      "Online updates — no reprint fees",
      "Hosted & maintained by us",
    ],
    featured: false,
    addon: false,
  },
  {
    name: "Signature",
    price: "$300",
    renewal: "$100 / year",
    tagline:
      "A bespoke design built around your brand — every detail is yours.",
    features: [
      "Everything in Classic",
      "Custom visual identity per client",
      "Branded typography & colour palette",
      "Tailored layout & section structure",
      "Priority updates & revisions",
    ],
    featured: true,
    addon: false,
  },
  {
    name: "Update Pack",
    price: "$30",
    renewal: "per batch",
    tagline:
      "Need a seasonal refresh outside your plan? One pack covers one full round of changes.",
    features: [
      "Up to 20 item changes per pack",
      "Prices, descriptions & photos",
      "Add or remove sections",
      "Delivered within 48 hours",
      "Works with Classic & Signature",
    ],
    featured: false,
    addon: true,
  },
];

export default function MenusSection() {
  return (
    <section id="menus" data-reveal className="relative px-5 py-24 md:py-28">
      <div className="mx-auto max-w-6xl">
        <header className="mb-12 max-w-2xl">
          <span className="eyebrow">Digital menus</span>
          <h2 className="h-display text-4xl font-bold md:text-5xl">
            Our Menus
          </h2>
          <p className="mt-4 text-lg text-on-secondary/85">
            We build digital menus for restaurants and businesses — scannable,
            always up to date, and never in need of a reprint.
          </p>
        </header>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {menus.map((m) => (
            <article
              key={m.name}
              className={`card-trace glass-card flex flex-col gap-5 rounded-2xl p-7 ${
                m.featured ? "ring-1 ring-primary/60" : ""
              }`}
              style={
                m.featured
                  ? {
                      background:
                        "linear-gradient(160deg, rgba(0, 35, 90, 0.95) 0%, rgba(0, 15, 45, 0.98) 100%)",
                      boxShadow:
                        "0 0 0 1px rgba(0,90,220,0.45), 0 0 40px rgba(0,90,220,0.35), 0 0 80px rgba(0,90,220,0.15), 0 20px 48px rgba(0,0,0,0.55)",
                    }
                  : undefined
              }
            >
              <header className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-on-secondary">
                    {m.name}
                  </h3>
                  {m.featured && (
                    <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-primary">
                      Popular
                    </span>
                  )}
                  {m.addon && (
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-primary/70">
                      Add-on
                    </span>
                  )}
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="h-display text-4xl font-bold">{m.price}</span>
                  <span className="text-sm text-on-secondary/70">
                    {m.addon ? m.renewal : "one-time"}
                  </span>
                </div>
                {!m.addon && (
                  <p className="text-sm text-on-secondary/60">
                    then {m.renewal} to keep it hosted &amp; updated
                  </p>
                )}
                <p className="mt-1 text-on-secondary/85">{m.tagline}</p>
              </header>

              <ul className="flex flex-col gap-2 text-sm text-on-secondary/90">
                {m.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span
                      aria-hidden
                      className="mt-1.5 inline-block size-1.5 shrink-0 rounded-full bg-[var(--glow-blue)]"
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="#contact"
                className={m.featured ? "btn-glass mt-auto" : "btn-ghost mt-auto"}
              >
                {m.addon ? "Order Pack" : `Order ${m.name}`}
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
