import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function AdminOverviewPage() {
  const [
    newLeads,
    totalLeads,
    services,
    publishedServices,
    tiers,
    publishedTiers,
    portfolio,
    publishedPortfolio,
  ] = await Promise.all([
    prisma.lead.count({ where: { status: "NEW" } }),
    prisma.lead.count(),
    prisma.service.count(),
    prisma.service.count({ where: { published: true } }),
    prisma.tier.count(),
    prisma.tier.count({ where: { published: true } }),
    prisma.portfolio.count(),
    prisma.portfolio.count({ where: { published: true } }),
  ]);

  const cards: Array<{
    href: string;
    label: string;
    value: number | string;
    hint: string;
    accent: string;
  }> = [
    {
      href: "/admin/leads",
      label: "New leads",
      value: newLeads,
      hint: `${totalLeads} total`,
      accent: "#38bdf8",
    },
    {
      href: "/admin/services",
      label: "Services",
      value: services,
      hint: `${publishedServices} published`,
      accent: "#818cf8",
    },
    {
      href: "/admin/pricing",
      label: "Pricing tiers",
      value: tiers,
      hint: `${publishedTiers} published`,
      accent: "#a78bfa",
    },
    {
      href: "/admin/portfolio",
      label: "Portfolio",
      value: portfolio,
      hint: `${publishedPortfolio} published`,
      accent: "#34d399",
    },
    {
      href: "/admin/marketplace",
      label: "Marketplace",
      value: "—",
      hint: "Not yet built",
      accent: "#fb923c",
    },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-on-secondary">Overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="glass-surface block rounded-xl overflow-hidden transition hover:bg-white/5"
          >
            <div style={{ height: "3px", background: c.accent, opacity: 0.8 }} />
            <div className="p-5">
              <p className="text-sm text-on-secondary/70">{c.label}</p>
              <p className="mt-2 text-3xl font-bold text-on-secondary">{c.value}</p>
              <p className="mt-1 text-xs text-on-secondary/60">{c.hint}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
