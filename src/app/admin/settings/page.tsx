import { prisma } from "@/lib/prisma";
import ChangePasswordForm from "@/components/admin/ChangePasswordForm";
import SiteSettingsEditor from "@/components/admin/SiteSettingsEditor";

export const metadata = { title: "Settings — Admin" };

const KEYS = [
  "contact.email",
  "contact.phone",
  "contact.location",
  "social.linkedin",
  "social.instagram",
] as const;

const DEFAULTS = {
  "contact.email": "",
  "contact.phone": "",
  "contact.location": "",
  "social.linkedin": "",
  "social.instagram": "",
};

export default async function AdminSettingsPage() {
  const rows = await prisma.siteSetting.findMany({ where: { id: { in: [...KEYS] } } });
  const current = { ...DEFAULTS, ...Object.fromEntries(rows.map((r) => [r.id, r.value])) };

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-bold text-on-secondary">Settings</h1>

      <div className="glass-surface max-w-lg rounded-xl p-6">
        <SiteSettingsEditor initial={current} />
      </div>

      <div className="glass-surface max-w-lg rounded-xl p-6">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-on-secondary/60">
          Change password
        </h2>
        <ChangePasswordForm />
      </div>
    </div>
  );
}
