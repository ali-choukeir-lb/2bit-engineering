import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = await prisma.portfolio.findUnique({ where: { slug } });
  if (!item || !item.published) return { title: "Not found — 2-bit Engineering" };
  return { title: `${item.title} — 2-bit Engineering`, description: item.summary };
}

export default async function PortfolioDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await prisma.portfolio.findUnique({ where: { slug } });
  if (!item || !item.published) notFound();

  return (
    <article className="mx-auto max-w-4xl px-5 py-16">
      <Link href="/portfolio" className="nav-link mb-6 inline-block">
        ← All projects
      </Link>

      <h1 className="mb-3 text-4xl font-bold text-on-secondary">{item.title}</h1>
      <p className="mb-8 text-lg text-on-secondary/85">{item.summary}</p>

      {item.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.imageUrl}
          alt={item.title}
          className="mb-10 w-full rounded-xl border border-[var(--glass-border)] object-cover"
        />
      )}

      {item.tech.length > 0 && (
        <ul className="mb-8 flex flex-wrap gap-2">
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

      <div className="whitespace-pre-wrap text-on-secondary/90 leading-relaxed">
        {item.description}
      </div>

      {item.url && (
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-glass mt-10 inline-flex"
        >
          Visit project ↗
        </a>
      )}
    </article>
  );
}
