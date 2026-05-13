import { prisma } from "@/lib/prisma";
import BroadcastForm from "@/components/admin/BroadcastForm";

export const metadata = { title: "Subscribers — Admin" };

export default async function AdminSubscribersPage() {
  const subscribers = await prisma.subscriber.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-10">
      <div>
        <h1 className="mb-1 text-2xl font-bold text-on-secondary">Subscribers</h1>
        <p className="text-sm text-on-secondary/60">{subscribers.length} total</p>
      </div>

      {/* Broadcast form */}
      <BroadcastForm count={subscribers.length} />

      {/* Subscriber list */}
      {subscribers.length === 0 ? (
        <p className="text-on-secondary/60">No subscribers yet.</p>
      ) : (
        <div className="glass-surface rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--glass-border)] text-left text-xs uppercase tracking-wider text-on-secondary/50">
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Subscribed</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((s, i) => (
                <tr
                  key={s.id}
                  className={`border-b border-[var(--glass-border)] last:border-0 ${i % 2 === 0 ? "" : "bg-white/[0.02]"}`}
                >
                  <td className="px-4 py-3 text-on-secondary">{s.email}</td>
                  <td className="px-4 py-3 text-on-secondary/60">
                    {new Date(s.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
