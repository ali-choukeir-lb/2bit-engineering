import { prisma } from "@/lib/prisma";
import PortfolioCard from "@/components/PortfolioCard";

export const metadata = { title: "Portfolio — 2-bit Engineering" };

export default async function PortfolioPage() {
  const items = await prisma.portfolio.findMany({
    where: { published: true },
    orderBy: [{ order: "asc" }, { updatedAt: "desc" }],
  });

  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <header className="mb-10 max-w-2xl">
        <h1 className="mb-3 text-4xl font-bold text-on-secondary">Portfolio</h1>
        <p className="text-on-secondary/80">
          A selection of work we have shipped for clients and partners.
        </p>
      </header>

      {items.length === 0 ? (
        <p className="text-on-secondary/70">No projects published yet.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <PortfolioCard key={p.id} item={p} />
          ))}
        </div>
      )}
    </section>
  );
}
