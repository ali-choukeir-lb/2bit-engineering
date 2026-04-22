import { requireUser } from "@/lib/authz";

export const metadata = { title: "Dashboard — 2-bit Engineering" };

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser();
  return <>{children}</>;
}
