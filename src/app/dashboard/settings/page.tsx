import Link from "next/link";
import { requireUser } from "@/lib/authz";
import ChangePasswordForm from "@/components/admin/ChangePasswordForm";

export const metadata = { title: "Settings — 2-Bit Engineering" };

export default async function DashboardSettingsPage() {
  await requireUser();

  return (
    <section className="mx-auto max-w-xl px-5 py-12">
      <div className="mb-6 flex items-center gap-3">
        <Link
          href="/dashboard"
          className="text-sm text-on-secondary/50 hover:text-on-secondary transition-colors"
        >
          ← Dashboard
        </Link>
      </div>

      <h1 className="mb-6 text-2xl font-bold text-on-secondary">Settings</h1>

      <div className="glass-surface rounded-xl p-6">
        <h2 className="mb-4 text-base font-semibold text-on-secondary">Change password</h2>
        <ChangePasswordForm />
      </div>
    </section>
  );
}
