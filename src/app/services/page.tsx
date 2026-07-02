import { prisma } from "@/lib/prisma";
import ServiceCard from "@/components/ServiceCard";

export const metadata = {
  title: "Services — 2-Bit Engineering",
  description:
    "From marketing sites to custom web apps and cloud infrastructure — explore what 2-Bit Engineering builds and how we can help your project.",
};

export default async function ServicesPage() {
  const services = await prisma.service.findMany({
    where: { published: true },
    orderBy: [{ order: "asc" }, { updatedAt: "desc" }],
  });

  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <header className="mb-10 max-w-2xl">
        <h1 className="mb-3 text-4xl font-bold text-on-secondary">Services</h1>
        <p className="text-on-secondary/80">
          Web, backend, and design work tailored to what your business actually needs.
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
    </section>
  );
}
