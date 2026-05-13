import Link from "next/link";
import { requireAdmin } from "@/lib/authz";

export const metadata = { title: "Admin — 2-bit Engineering" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-8 md:flex-row">
      <aside className="glass-surface h-fit rounded-xl p-5 md:w-56 md:shrink-0">
        <p className="mb-3 text-xs uppercase tracking-wide text-on-secondary/60">Admin</p>
        <nav className="flex flex-col gap-1">
          <Link href="/admin" className="nav-link rounded-md px-2 py-1.5">
            Overview
          </Link>
          <Link href="/admin/leads" className="nav-link rounded-md px-2 py-1.5">
            Leads
          </Link>
          <Link href="/admin/services" className="nav-link rounded-md px-2 py-1.5">
            Services
          </Link>
          <Link href="/admin/pricing" className="nav-link rounded-md px-2 py-1.5">
            Pricing
          </Link>
          <Link href="/admin/portfolio" className="nav-link rounded-md px-2 py-1.5">
            Portfolio
          </Link>
          <Link href="/admin/marketplace" className="nav-link rounded-md px-2 py-1.5">
            Marketplace
          </Link>
          <Link href="/admin/subscribers" className="nav-link rounded-md px-2 py-1.5">
            Subscribers
          </Link>
          <Link href="/admin/settings" className="nav-link rounded-md px-2 py-1.5">
            Settings
          </Link>
        </nav>
      </aside>
      <section className="min-w-0 flex-1">{children}</section>
    </div>
  );
}
