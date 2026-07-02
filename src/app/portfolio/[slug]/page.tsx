import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = await prisma.portfolio.findUnique({ where: { slug } });
  if (!item || !item.published) return { title: "Not found — 2-bit Engineering" };
  return {
    title: `${item.title} — 2-bit Engineering`,
    description: item.summary,
    openGraph: {
      title: `${item.title} — 2-bit Engineering`,
      description: item.summary ?? undefined,
      ...(item.imageUrl ? { images: [{ url: item.imageUrl }] } : {}),
    },
  };
}

export default async function PortfolioDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await prisma.portfolio.findUnique({ where: { slug } });
  if (!item || !item.published) notFound();

  return (
    <div className="mx-auto max-w-5xl px-5 py-16">
      {/* Back link */}
      <Link href="/#portfolio" className="nav-link mb-10 inline-flex items-center gap-2 text-sm">
        <span aria-hidden>←</span> Portfolio
      </Link>

      {/* Hero */}
      <header className="mb-12">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="eyebrow">Case study</span>
            <h1 className="h-display mt-1 text-4xl font-bold md:text-5xl">{item.title}</h1>
          </div>
        </div>
        <p className="max-w-2xl text-lg text-on-secondary/85">{item.summary}</p>

        {item.tech.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {item.tech.map((t) => (
              <li
                key={t}
                className="rounded-full border border-[var(--glass-border)] px-3 py-1 text-sm text-on-secondary/85"
              >
                {t}
              </li>
            ))}
          </ul>
        )}
      </header>

      {/* Hero image */}
      {item.imageUrl && (
        <div className="mb-16 overflow-hidden rounded-2xl border border-[var(--glass-border)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.imageUrl}
            alt={`${item.title} — hero screenshot`}
            className="w-full object-cover"
          />
        </div>
      )}

      {/* Content grid */}
      <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-12">
          {/* Overview */}
          {item.description && (
            <section>
              <h2 className="h-display mb-4 text-2xl font-bold">Overview</h2>
              <div className="prose-custom whitespace-pre-wrap leading-relaxed text-on-secondary/90">
                {item.description}
              </div>
            </section>
          )}

          {/* Process */}
          {item.process && (
            <section>
              <h2 className="h-display mb-4 text-2xl font-bold">Process</h2>
              <div className="whitespace-pre-wrap leading-relaxed text-on-secondary/90">
                {item.process}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar quick-facts */}
        <aside className="space-y-6 lg:pt-1">
          <div className="glass-card rounded-2xl p-5">
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-on-secondary/60">
              Stack
            </h3>
            {item.tech.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {item.tech.map((t) => (
                  <li key={t} className="flex items-center gap-2 text-sm text-on-secondary/90">
                    <span
                      aria-hidden
                      className="inline-block size-1.5 rounded-full bg-[var(--glow-blue)]"
                    />
                    {t}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-on-secondary/60">—</p>
            )}
          </div>

          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-glass w-full justify-center"
            >
              Visit live site ↗
            </a>
          )}
        </aside>
      </div>

      {/* Gallery */}
      {item.gallery.length > 0 && (
        <section className="mt-16">
          <h2 className="h-display mb-6 text-2xl font-bold">Web Design</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {item.gallery.map((src, i) => (
              <div
                key={src}
                className="aspect-video overflow-hidden rounded-xl border border-[var(--glass-border)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${item.title} screenshot ${i + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Footer CTA */}
      <footer className="mt-16 border-t border-[var(--glass-border)] pt-10">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-bold text-on-secondary">Like what you see?</p>
            <p className="text-on-secondary/70">Let&apos;s talk about your project.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/#contact" className="btn-glass">
              Start a project
            </Link>
            <Link href="/#portfolio" className="btn-ghost">
              More work
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
