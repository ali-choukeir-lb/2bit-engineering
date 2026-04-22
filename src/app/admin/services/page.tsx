import { prisma } from "@/lib/prisma";
import ServiceEditor, { type ServiceRow } from "@/components/admin/ServiceEditor";

export default async function AdminServicesPage() {
  const services = await prisma.service.findMany({
    orderBy: [{ order: "asc" }, { updatedAt: "desc" }],
  });

  const initialItems: ServiceRow[] = services.map((s) => ({
    id: s.id,
    slug: s.slug,
    title: s.title,
    description: s.description,
    features: s.features,
    priceTier: s.priceTier,
    order: s.order,
    published: s.published,
  }));

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-on-secondary">Services</h1>
      <ServiceEditor initialItems={initialItems} />
    </div>
  );
}
