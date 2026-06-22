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
  repliedAt: string | null;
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
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replySending, setReplySending] = useState<string | null>(null);
  const [replySent, setReplySent] = useState<Record<string, boolean>>({});
  const [replyErrors, setReplyErrors] = useState<Record<string, string>>({});
  const [, startTransition] = useTransition();
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function sendReply(lead: LeadRow) {
    const message = replyDrafts[lead.id]?.trim();
    if (!message) return;
    setReplySending(lead.id);
    setReplyErrors((prev) => ({ ...prev, [lead.id]: "" }));
    startTransition(async () => {
      const res = await fetch(`/api/leads/${lead.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (res.ok) {
        setReplySent((prev) => ({ ...prev, [lead.id]: true }));
        setReplyDrafts((prev) => ({ ...prev, [lead.id]: "" }));
        if (lead.status === "NEW") {
          setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, status: "READ" } : l)));
        }
      } else {
        const data = await res.json().catch(() => ({}));
        setReplyErrors((prev) => ({ ...prev, [lead.id]: data.error ?? "Failed to send." }));
      }
      setReplySending(null);
    });
  }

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

  function markReplied(lead: LeadRow) {
    setBusyId(lead.id);
    startTransition(async () => {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markReplied: true }),
      });
      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) =>
            l.id === lead.id
              ? { ...l, repliedAt: new Date().toISOString(), status: l.status === "NEW" ? "READ" : l.status }
              : l,
          ),
        );
      }
      setBusyId(null);
    });
  }

  function deleteLead(id: string) {
    setPendingDeleteId(id);
  }

  function confirmDelete() {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    setBusyId(id);
    startTransition(async () => {
      const res = await fetch(`/api/leads/${id}`, { method: "DELETE" });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== id));
        setPendingDeleteId(null);
        setDeleteError(null);
      } else {
        setDeleteError("Failed to delete. Please try again.");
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

  const expandedDetail = (lead: LeadRow) => (
    <div className="space-y-4 px-4 py-4 bg-black/10 border-t border-[var(--glass-border)]/40">
      <p className="whitespace-pre-wrap text-sm text-on-secondary/90">{lead.message}</p>
      <div className="border-t border-[var(--glass-border)]/40 pt-4 space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-on-secondary/50">
          Reply to {lead.email}
        </p>
        {replySent[lead.id] ? (
          <div className="flex items-center gap-2 text-sm text-emerald-300">
            <span>&#10003;</span>
            <span>Reply sent to {lead.name}.</span>
            <button
              type="button"
              className="ml-2 text-xs text-on-secondary/50 hover:text-on-secondary underline"
              onClick={() => setReplySent((prev) => ({ ...prev, [lead.id]: false }))}
            >
              Send another
            </button>
          </div>
        ) : (
          <>
            <textarea
              rows={4}
              placeholder="Type your reply…"
              value={replyDrafts[lead.id] ?? ""}
              onChange={(e) =>
                setReplyDrafts((prev) => ({ ...prev, [lead.id]: e.target.value }))
              }
              className="w-full rounded-lg border border-[var(--glass-border)] bg-white/5 px-3 py-2 text-sm text-on-secondary placeholder:text-on-secondary/40 focus:outline-none focus:ring-1 focus:ring-blue-500/50 resize-none"
            />
            {replyErrors[lead.id] && (
              <p className="text-xs text-red-300">{replyErrors[lead.id]}</p>
            )}
            <button
              type="button"
              disabled={replySending === lead.id || !replyDrafts[lead.id]?.trim()}
              onClick={() => sendReply(lead)}
              className="btn-glass px-4 py-1.5 text-sm disabled:opacity-50"
            >
              {replySending === lead.id ? "Sending…" : "Send reply"}
            </button>
          </>
        )}
      </div>
    </div>
  );

  const actionButtons = (lead: LeadRow) => {
    const busy = busyId === lead.id;
    return (
      <div className="flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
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
        {!lead.repliedAt && (
          <button
            type="button"
            disabled={busy}
            onClick={() => markReplied(lead)}
            title="Use this after replying from Gmail"
            className="rounded-md border border-sky-400/30 px-2 py-1 text-xs text-sky-200 hover:bg-sky-500/10 disabled:opacity-50"
          >
            Mark replied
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
    );
  };

  return (
    <>
      {pendingDeleteId && (
        <DeleteModal
          label="lead"
          busy={busyId === pendingDeleteId}
          error={deleteError}
          onConfirm={confirmDelete}
          onCancel={() => { setPendingDeleteId(null); setDeleteError(null); }}
        />
      )}
      {/* Mobile card list */}
      <div className="flex flex-col gap-3 md:hidden">
        {leads.map((lead) => {
          const isOpen = openId === lead.id;
          return (
            <div key={lead.id} className="glass-surface rounded-xl overflow-hidden">
              <button
                type="button"
                className="w-full text-left px-4 py-4 flex items-start gap-3 hover:bg-white/5 transition"
                onClick={() => setOpenId(isOpen ? null : lead.id)}
              >
                <span
                  className={`mt-0.5 shrink-0 inline-block rounded-full border px-2 py-0.5 text-xs ${STATUS_STYLES[lead.status]}`}
                >
                  {lead.status}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-sm text-on-secondary truncate">{lead.name}</div>
                  <div className="text-xs text-on-secondary/60 truncate">{lead.email}</div>
                  <div className="text-xs text-on-secondary/40 mt-0.5">
                    {new Date(lead.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <svg
                  className="mt-1 shrink-0 text-on-secondary/40 transition-transform"
                  style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                  width="16" height="16" viewBox="0 0 16 16" fill="none"
                >
                  <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {isOpen && (
                <>
                  {expandedDetail(lead)}
                  <div className="px-4 pb-4">{actionButtons(lead)}</div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop table */}
      <div className="glass-surface overflow-hidden rounded-xl hidden md:block">
        <table className="w-full text-left text-sm text-on-secondary">
          <thead className="border-b border-[var(--glass-border)] text-xs uppercase tracking-wide text-on-secondary/60">
            <tr>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">From</th>
              <th className="px-4 py-3">Received</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => {
              const isOpen = openId === lead.id;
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
                    <td className="px-4 py-3 text-on-secondary/70">
                      {new Date(lead.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2" onClick={(e) => e.stopPropagation()}>
                        {actionButtons(lead)}
                      </div>
                    </td>
                  </tr>
                  {isOpen && (
                    <tr className="border-b border-[var(--glass-border)]/40">
                      <td colSpan={4} className="p-0">
                        {expandedDetail(lead)}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

function DeleteModal({ label, busy, error, onConfirm, onCancel }: {
  label: string; busy: boolean; error?: string | null; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <>
      <div aria-hidden onClick={!busy ? onCancel : undefined} style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }} />
      <div role="dialog" aria-modal="true" style={{ position: "fixed", zIndex: 51, top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "min(90vw,360px)", background: "linear-gradient(160deg,rgba(14,38,62,0.98) 0%,rgba(8,20,36,1) 100%)", border: "1px solid var(--glass-border)", borderRadius: "18px", backdropFilter: "blur(20px)", boxShadow: "0 24px 60px rgba(0,0,0,0.6)", padding: "28px 24px 24px" }}>
        <div className="mb-1 flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-full bg-red-500/15 border border-red-400/30">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 5v4M8 11h.01M2 8a6 6 0 1 0 12 0A6 6 0 0 0 2 8Z" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <h3 className="text-base font-semibold text-on-secondary">Delete {label}?</h3>
        </div>
        <p className="mb-6 mt-2 text-sm text-on-secondary/60">This action cannot be undone.</p>
        {error && <p className="mb-4 rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        <div className="flex gap-2">
          <button type="button" onClick={onCancel} disabled={busy} className="flex-1 rounded-xl border border-[var(--glass-border)] px-4 py-2 text-sm text-on-secondary/70 hover:bg-white/5 transition disabled:opacity-50">Cancel</button>
          <button type="button" onClick={onConfirm} disabled={busy} className="flex-1 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-2 text-sm text-red-300 hover:bg-red-500/20 transition disabled:opacity-50">{busy ? "Deleting…" : "Delete"}</button>
        </div>
      </div>
    </>
  );
}
