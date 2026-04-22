"use client";

import { Fragment, useState, useTransition } from "react";

type LeadStatus = "NEW" | "READ" | "ARCHIVED";

export type LeadRow = {
  id: string;
  name: string;
  email: string;
  message: string;
  status: LeadStatus;
  createdAt: string;
};

const STATUS_STYLES: Record<LeadStatus, string> = {
  NEW: "border-emerald-400/40 bg-emerald-500/10 text-emerald-100",
  READ: "border-sky-400/40 bg-sky-500/10 text-sky-100",
  ARCHIVED: "border-white/20 bg-white/5 text-on-secondary/70",
};

export default function LeadsTable({ initialLeads }: { initialLeads: LeadRow[] }) {
  const [leads, setLeads] = useState(initialLeads);
  const [openId, setOpenId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function updateStatus(id: string, status: LeadStatus) {
    setBusyId(id);
    startTransition(async () => {
      const res = await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      }
      setBusyId(null);
    });
  }

  function deleteLead(id: string) {
    if (!confirm("Delete this lead permanently?")) return;
    setBusyId(id);
    startTransition(async () => {
      const res = await fetch(`/api/leads/${id}`, { method: "DELETE" });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== id));
      }
      setBusyId(null);
    });
  }

  if (leads.length === 0) {
    return (
      <div className="glass-surface rounded-xl p-8 text-center text-on-secondary/70">
        No leads yet. Submitted contact-form messages will show up here.
      </div>
    );
  }

  return (
    <div className="glass-surface overflow-hidden rounded-xl">
      <table className="w-full text-left text-sm text-on-secondary">
        <thead className="border-b border-[var(--glass-border)] text-xs uppercase tracking-wide text-on-secondary/60">
          <tr>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">From</th>
            <th className="px-4 py-3 hidden md:table-cell">Received</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => {
            const isOpen = openId === lead.id;
            const busy = busyId === lead.id;
            return (
              <Fragment key={lead.id}>
                <tr
                  className="cursor-pointer border-b border-[var(--glass-border)]/40 transition hover:bg-white/5"
                  onClick={() => setOpenId(isOpen ? null : lead.id)}
                >
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 text-xs ${STATUS_STYLES[lead.status]}`}
                    >
                      {lead.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{lead.name}</div>
                    <div className="text-xs text-on-secondary/60">{lead.email}</div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-on-secondary/70">
                    {new Date(lead.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div
                      className="inline-flex gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {lead.status !== "READ" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => updateStatus(lead.id, "READ")}
                          className="rounded-md border border-[var(--glass-border)] px-2 py-1 text-xs hover:bg-white/5 disabled:opacity-50"
                        >
                          Mark read
                        </button>
                      )}
                      {lead.status !== "ARCHIVED" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => updateStatus(lead.id, "ARCHIVED")}
                          className="rounded-md border border-[var(--glass-border)] px-2 py-1 text-xs hover:bg-white/5 disabled:opacity-50"
                        >
                          Archive
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => deleteLead(lead.id)}
                        className="rounded-md border border-red-400/40 px-2 py-1 text-xs text-red-200 hover:bg-red-500/10 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
                {isOpen && (
                  <tr className="border-b border-[var(--glass-border)]/40 bg-black/10">
                    <td colSpan={4} className="px-4 py-4">
                      <p className="whitespace-pre-wrap text-on-secondary/90">{lead.message}</p>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
