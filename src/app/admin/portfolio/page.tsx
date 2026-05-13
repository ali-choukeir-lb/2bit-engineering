import { prisma } from "@/lib/prisma";
import PortfolioEditor, { type PortfolioRow } from "@/components/admin/PortfolioEditor";

export default async function AdminPortfolioPage() {
  const items = await prisma.portfolio.findMany({
    orderBy: [{ order: "asc" }, { updatedAt: "desc" }],
  });

  const initialItems: PortfolioRow[] = items.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    description: p.description,
    process: p.process,
    imageUrl: p.imageUrl,
    gallery: p.gallery,
    tech: p.tech,
    url: p.url,
    order: p.order,
    published: p.published,
  }));

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-on-secondary">Portfolio</h1>
      <PortfolioEditor initialItems={initialItems} />
    </div>
  );
}
