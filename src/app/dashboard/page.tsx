import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const STATUS_STYLES: Record<"NEW" | "READ" | "ARCHIVED", string> = {
  NEW: "border-emerald-400/40 bg-emerald-500/10 text-emerald-100",
  READ: "border-sky-400/40 bg-sky-500/10 text-sky-100",
  ARCHIVED: "border-white/20 bg-white/5 text-on-secondary/70",
};

export default async function DashboardPage() {
  const session = await auth();
  const user = session!.user;

  await prisma.lead.updateMany({
    where: { userId: null, email: user.email! },
    data: { userId: user.id },
  });

  const leads = await prisma.lead.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, message: true, status: true, createdAt: true },
  });

  return (
    <section className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="mb-2 text-3xl font-bold text-on-secondary">
        Welcome{user.name ? `, ${user.name}` : ""}.
      </h1>
      <p className="mb-8 text-on-secondary/80">
        Signed in as <span className="font-semibold">{user.email}</span> ·{" "}
        <span className="uppercase tracking-wide">{user.role}</span>
      </p>

      <div className="glass-surface rounded-xl p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-on-secondary">Your inquiries</h2>
          <Link
            href="/contact"
            className="rounded-md border border-[var(--glass-border)] px-3 py-1.5 text-sm text-on-secondary hover:bg-white/5"
          >
            New inquiry
          </Link>
        </div>

        {leads.length === 0 ? (
          <p className="text-on-secondary/70">
            You haven&apos;t sent any messages yet.{" "}
            <Link href="/contact" className="underline hover:text-on-secondary">
              Get in touch
            </Link>{" "}
            and your conversations will appear here.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--glass-border)]/40">
            {leads.map((lead) => (
              <li key={lead.id} className="py-4 first:pt-0 last:pb-0">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span
                    className={`inline-block rounded-full border px-2 py-0.5 text-xs ${STATUS_STYLES[lead.status]}`}
                  >
                    {lead.status}
                  </span>
                  <time className="text-xs text-on-secondary/60">
                    {new Date(lead.createdAt).toLocaleString()}
                  </time>
                </div>
                <p className="whitespace-pre-wrap text-sm text-on-secondary/90">
                  {lead.message}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
