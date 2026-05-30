import { prisma } from "@/lib/prisma";
import LeadsTable, { type LeadRow } from "@/components/admin/LeadsTable";

export default async function AdminLeadsPage() {
  const leads = await prisma.lead.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  const initialLeads: LeadRow[] = leads.map((l) => ({
    id: l.id,
    name: l.name,
    email: l.email,
    message: l.message,
    status: l.status,
    createdAt: l.createdAt.toISOString(),
    repliedAt: l.repliedAt?.toISOString() ?? null,
  }));

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-on-secondary">Leads</h1>
      <LeadsTable initialLeads={initialLeads} />
    </div>
  );
}
