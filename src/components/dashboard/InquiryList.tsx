"use client";

import { useState, useTransition } from "react";

type LeadStatus = "NEW" | "READ" | "ARCHIVED";

type Lead = {
  id: string;
  message: string;
  status: LeadStatus;
  createdAt: string;
  repliedAt: string | null;
};

const STEPS = ["Submitted", "Read", "Replied"] as const;

function statusStep(status: LeadStatus, repliedAt: string | null): number {
  if (repliedAt) return 2;
  if (status === "NEW") return 0;
  return 1;
}

function StatusTracker({ status, repliedAt }: { status: LeadStatus; repliedAt: string | null }) {
  const active = statusStep(status, repliedAt);
  return (
    <div className="flex items-center mt-3 mb-1">
      {STEPS.map((label, i) => {
        const done = i <= active;
        const isLast = i === STEPS.length - 1;
        return (
          <div key={label} className="flex items-center" style={{ flex: isLast ? "0 0 auto" : 1 }}>
            <div className="flex flex-col items-center gap-1">
              <div
                className="flex items-center justify-center rounded-full transition-all"
                style={{
                  width: 22,
                  height: 22,
                  background: done ? "var(--primary-color)" : "rgba(255,255,255,0.06)",
                  border: done ? "none" : "1px solid rgba(255,255,255,0.15)",
                  boxShadow: done && i === active ? "0 0 8px var(--primary-color)" : "none",
                }}
              >
                {done && (
                  <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                    <path d="M2 5.5l2.5 2.5 4.5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              <span
                className="text-xs whitespace-nowrap"
                style={{ color: done ? "var(--on-secondary)" : "rgba(255,255,255,0.3)" }}
              >
                {label}
              </span>
            </div>
            {!isLast && (
              <div
                className="h-px flex-1 mx-2 mb-4"
                style={{ background: i < active ? "var(--primary-color)" : "rgba(255,255,255,0.1)" }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function DeleteModal({ onConfirm, onCancel, busy }: { onConfirm: () => void; onCancel: () => void; busy: boolean }) {
  return (
    <>
      {/* backdrop */}
      <div
        aria-hidden
        onClick={onCancel}
        style={{
          position: "fixed", inset: 0, zIndex: 50,
          background: "rgba(0,0,0,0.5)",
          backdropFilter: "blur(4px)",
        }}
      />
      {/* dialog */}
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: "fixed", zIndex: 51,
          top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          width: "min(90vw, 360px)",
          background: "linear-gradient(160deg, rgba(14,38,62,0.98) 0%, rgba(8,20,36,1) 100%)",
          border: "1px solid var(--glass-border)",
          borderRadius: "18px",
          backdropFilter: "blur(20px)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
          padding: "28px 24px 24px",
        }}
      >
        <div className="mb-1 flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-full bg-red-500/15 border border-red-400/30">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 5v4M8 11h.01M2 8a6 6 0 1 0 12 0A6 6 0 0 0 2 8Z" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h3 className="text-base font-semibold text-on-secondary">Delete inquiry?</h3>
        </div>
        <p className="mb-6 mt-2 text-sm text-on-secondary/60">
          This will permanently remove your inquiry. This action cannot be undone.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="flex-1 rounded-xl border border-[var(--glass-border)] px-4 py-2 text-sm text-on-secondary/70 hover:bg-white/5 transition disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="flex-1 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-2 text-sm text-red-300 hover:bg-red-500/20 transition disabled:opacity-50"
          >
            {busy ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </>
  );
}

export default function InquiryList({ initialLeads }: { initialLeads: Lead[] }) {
  const [leads, setLeads] = useState(initialLeads);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [, startTransition] = useTransition();

  function toggleExpand(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function confirmDelete() {
    if (!pendingId) return;
    setBusy(true);
    startTransition(async () => {
      const res = await fetch(`/api/leads/${pendingId}`, { method: "DELETE" });
      if (res.ok) setLeads((prev) => prev.filter((l) => l.id !== pendingId));
      setPendingId(null);
      setBusy(false);
    });
  }

  if (leads.length === 0) {
    return (
      <p className="text-on-secondary/70">
        No inquiries yet.{" "}
        <a href="/contact" className="underline hover:text-on-secondary">
          Get in touch
        </a>{" "}
        and your conversations will appear here.
      </p>
    );
  }

  return (
    <>
      {pendingId && (
        <DeleteModal
          busy={busy}
          onConfirm={confirmDelete}
          onCancel={() => setPendingId(null)}
        />
      )}

      <ul className="divide-y divide-[var(--glass-border)]/40">
        {leads.map((lead) => (
          <li key={lead.id} className="py-5 first:pt-0 last:pb-0">
            <div className="flex items-center justify-between gap-3 mb-1">
              <time className="text-xs text-on-secondary/50">
                {new Date(lead.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </time>
              <button
                type="button"
                onClick={() => setPendingId(lead.id)}
                className="rounded border border-red-400/30 px-2 py-0.5 text-xs text-red-300/70 hover:border-red-400/60 hover:text-red-300 transition-colors"
              >
                Delete
              </button>
            </div>
            <p className={`text-sm text-on-secondary/90 ${expandedIds.has(lead.id) ? "" : "line-clamp-2"}`}>
              {lead.message}
            </p>
            {lead.message.length > 120 && (
              <button
                type="button"
                onClick={() => toggleExpand(lead.id)}
                className="mt-1 text-xs text-on-secondary/40 hover:text-on-secondary/70 transition-colors"
              >
                {expandedIds.has(lead.id) ? "Show less" : "Read more"}
              </button>
            )}
            <StatusTracker status={lead.status} repliedAt={lead.repliedAt} />
          </li>
        ))}
      </ul>
    </>
  );
}
