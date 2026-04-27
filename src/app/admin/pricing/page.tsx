import { prisma } from "@/lib/prisma";
import TierEditor, { type TierRow } from "@/components/admin/TierEditor";

export default async function AdminPricingPage() {
  const tiers = await prisma.tier.findMany({
    orderBy: [{ order: "asc" }, { updatedAt: "desc" }],
  });

  const initialItems: TierRow[] = tiers.map((t) => ({
    id: t.id,
    slug: t.slug,
    name: t.name,
    price: t.price,
    cadence: t.cadence,
    blurb: t.blurb,
    features: t.features,
    featured: t.featured,
    order: t.order,
    published: t.published,
  }));

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-on-secondary">Pricing</h1>
      <TierEditor initialItems={initialItems} />
    </div>
  );
}
