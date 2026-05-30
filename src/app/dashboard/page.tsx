import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import InquiryList from "@/components/dashboard/InquiryList";

function InitialsAvatar({ name, email }: { name?: string | null; email?: string | null }) {
  const initials = name
    ? name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
    : (email?.[0] ?? "?").toUpperCase();
  return (
    <div
      className="flex items-center justify-center rounded-full text-lg font-bold text-white shrink-0"
      style={{
        width: 56,
        height: 56,
        background: "linear-gradient(135deg, #0e8fcf 0%, #6366f1 100%)",
        boxShadow: "0 0 0 3px rgba(99,102,241,0.25)",
      }}
    >
      {initials}
    </div>
  );
}

export default async function DashboardPage() {
  const session = await auth();
  const user = session!.user;

  const [dbUser] = await Promise.all([
    prisma.user.findUnique({
      where: { id: user.id },
      select: { createdAt: true },
    }),
    prisma.lead.updateMany({
      where: { userId: null, email: user.email! },
      data: { userId: user.id },
    }),
  ]);

  const leads = await prisma.lead.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, message: true, status: true, createdAt: true, repliedAt: true },
  });

  const memberSince = dbUser?.createdAt
    ? new Date(dbUser.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : null;

  const serializedLeads = leads.map((l) => ({
    ...l,
    createdAt: l.createdAt.toISOString(),
    repliedAt: l.repliedAt?.toISOString() ?? null,
  }));

  return (
    <section className="mx-auto max-w-3xl px-5 py-12">
      {/* Profile card */}
      <div className="glass-surface mb-6 rounded-xl p-5 flex items-center gap-5">
        <InitialsAvatar name={user.name} email={user.email} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold text-on-secondary truncate">
            {user.name ?? "No name set"}
          </p>
          <p className="text-sm text-on-secondary/60 truncate">{user.email}</p>
          {memberSince && (
            <p className="mt-0.5 text-xs text-on-secondary/40">Member since {memberSince}</p>
          )}
        </div>
        <Link
          href="/dashboard/settings"
          className="shrink-0 rounded-md border border-[var(--glass-border)] px-3 py-1.5 text-xs text-on-secondary/70 hover:bg-white/5 transition"
        >
          Settings
        </Link>
      </div>

      {/* Quick actions */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            href: "/#contact",
            icon: (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            ),
            label: "Start a project",
            desc: "Send us a new inquiry",
          },
          {
            href: "/services",
            icon: (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <rect x="3" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
                <rect x="11" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
                <rect x="3" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
                <rect x="11" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            ),
            label: "Our services",
            desc: "See what we offer",
          },
          {
            href: "/portfolio",
            icon: (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M3 7h14M3 7V5a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v2M3 7v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            ),
            label: "Portfolio",
            desc: "Browse our past work",
          },
        ].map((action) => (
          <a
            key={action.href}
            href={action.href}
            className="glass-surface flex items-center gap-3 rounded-xl p-4 transition hover:bg-white/5"
          >
            <div
              className="flex size-9 shrink-0 items-center justify-center rounded-lg text-on-secondary/70"
              style={{ background: "rgba(14,143,207,0.12)", border: "1px solid rgba(14,143,207,0.2)" }}
            >
              {action.icon}
            </div>
            <div>
              <p className="text-sm font-semibold text-on-secondary">{action.label}</p>
              <p className="text-xs text-on-secondary/50">{action.desc}</p>
            </div>
          </a>
        ))}
      </div>

      <div className="glass-surface rounded-xl p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-on-secondary">Your inquiries</h2>
          <Link
            href="/contact"
            className="rounded-md border border-[var(--glass-border)] px-3 py-1.5 text-sm text-on-secondary hover:bg-white/5"
          >
            New inquiry
          </Link>
        </div>
        <InquiryList initialLeads={serializedLeads} />
      </div>
    </section>
  );
}
