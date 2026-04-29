import Link from "next/link";
import { redirect } from "next/navigation";
import { getOptionalUser } from "@/lib/authz";

export const metadata = { title: "Marketplace — 2-bit Engineering" };

const highlights = [
  {
    title: "Curated tools",
    body: "Hand-picked dev tools, templates, and components — not a catalog of everything, just what we'd actually use.",
  },
  {
    title: "Built by us, vetted by us",
    body: "Every listing ships with the same engineering bar as our client work. No abandoned half-built scripts.",
  },
  {
    title: "Yours to keep",
    body: "Buy once, own forever. Source-available where it makes sense, with clear licensing on every item.",
  },
];

export default async function MarketplacePage() {
  const user = await getOptionalUser();

  if (user?.role === "ADMIN") {
    redirect("/admin/marketplace");
  }

  return (
    <section className="relative mx-auto max-w-5xl px-5 py-20 md:py-28">
      <div className="glass-card rounded-3xl p-8 md:p-14">
        <header className="max-w-2xl">
          <span className="eyebrow">Coming soon</span>
          <h1 className="h-display text-4xl font-bold md:text-6xl">
            A marketplace for tech tools.
          </h1>
          <p className="mt-5 text-lg text-on-secondary/85">
            We&apos;re building a small, curated marketplace for the tools,
            templates, and components we wish existed when we started. Production
            quality, honest pricing, no bloat.
          </p>
        </header>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {highlights.map((h) => (
            <article
              key={h.title}
              className="glass-card flex flex-col gap-3 rounded-2xl p-5"
            >
              <h2 className="text-base font-bold text-on-secondary">{h.title}</h2>
              <p className="text-sm text-on-secondary/85">{h.body}</p>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-[var(--glass-border)]/60 pt-8 md:flex-row md:items-center md:justify-between">
          {user ? (
            <>
              <div>
                <p className="font-bold text-on-secondary">
                  You&apos;re on the list
                  {user.name ? `, ${user.name}` : ""}.
                </p>
                <p className="text-sm text-on-secondary/75">
                  We&apos;ll email you the moment the marketplace opens — no other
                  noise.
                </p>
              </div>
              <Link href="/dashboard" className="btn-ghost self-start md:self-auto">
                Back to dashboard
              </Link>
            </>
          ) : (
            <>
              <div>
                <p className="font-bold text-on-secondary">Want early access?</p>
                <p className="text-sm text-on-secondary/75">
                  Create an account and we&apos;ll notify you the moment it opens.
                  Browsing is locked until launch.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/login?callbackUrl=/marketplace"
                  className="btn-glass"
                >
                  Sign in
                </Link>
                <Link href="/signup" className="btn-ghost">
                  Create account
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
