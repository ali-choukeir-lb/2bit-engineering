"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export type ServiceRow = {
  id: string;
  slug: string;
  title: string;
  description: string;
  features: string[];
  order: number;
  published: boolean;
};

type FormState = {
  slug: string;
  title: string;
  description: string;
  features: string;
  order: string;
  published: boolean;
};

const EMPTY: FormState = {
  slug: "",
  title: "",
  description: "",
  features: "",
  order: "0",
  published: true,
};

function rowToForm(s: ServiceRow): FormState {
  return {
    slug: s.slug,
    title: s.title,
    description: s.description,
    features: s.features.join("\n"),
    order: String(s.order),
    published: s.published,
  };
}

function formToPayload(f: FormState) {
  return {
    slug: f.slug.trim(),
    title: f.title.trim(),
    description: f.description.trim(),
    features: f.features
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean),
    order: Number(f.order) || 0,
    published: f.published,
  };
}

export default function ServiceEditor({ initialItems }: { initialItems: ServiceRow[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [deletePending, startDeleteTransition] = useTransition();
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function startNew() {
    setEditingId("new");
    setForm(EMPTY);
    setError(null);
  }

  function startEdit(item: ServiceRow) {
    setEditingId(item.id);
    setForm(rowToForm(item));
    setError(null);
  }

  function cancel() {
    setEditingId(null);
    setError(null);
  }

  function save() {
    setError(null);
    const payload = formToPayload(form);
    const isNew = editingId === "new";
    const url = isNew ? "/api/services" : `/api/services/${editingId}`;
    const method = isNew ? "POST" : "PATCH";

    startTransition(async () => {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        if (res.status === 409) setError("A service with this slug already exists.");
        else if (res.status === 400) setError("Slug must be lowercase letters, numbers and dashes only.");
        else setError("Something went wrong.");
        return;
      }

      const data = await res.json();
      const saved: ServiceRow = data.service;
      setItems((prev) =>
        isNew ? [...prev, saved] : prev.map((s) => (s.id === saved.id ? saved : s)),
      );
      setEditingId(null);
      router.refresh();
    });
  }

  function remove(id: string) {
    setPendingDeleteId(id);
  }

  function confirmDelete() {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    startDeleteTransition(async () => {
      const res = await fetch(`/api/services/${id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((s) => s.id !== id));
        router.refresh();
        setPendingDeleteId(null);
        setDeleteError(null);
      } else {
        setDeleteError("Failed to delete. Please try again.");
      }
    });
  }

  const editing = editingId !== null;

  return (
    <div className="space-y-6">
      {pendingDeleteId && (
        <DeleteModal
          label="service"
          busy={deletePending}
          error={deleteError}
          onConfirm={confirmDelete}
          onCancel={() => { setPendingDeleteId(null); setDeleteError(null); }}
        />
      )}
      <div className="flex items-center justify-between">
        <p className="text-sm text-on-secondary/70">{items.length} services</p>
        {!editing && (
          <button type="button" onClick={startNew} className="btn-glass">
            New service
          </button>
        )}
      </div>

      {editing && (
        <EditorForm
          form={form}
          setForm={setForm}
          onSave={save}
          onCancel={cancel}
          pending={pending}
          error={error}
          isNew={editingId === "new"}
        />
      )}

      <div className="space-y-3">
        {items.map((s) => (
          <div
            key={s.id}
            className="glass-surface flex flex-wrap items-center justify-between gap-3 rounded-xl p-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="truncate font-semibold text-on-secondary">{s.title}</h3>
                {!s.published && (
                  <span className="rounded-full border border-white/20 bg-white/5 px-2 py-0.5 text-xs text-on-secondary/70">
                    draft
                  </span>
                )}
              </div>
              <p className="text-xs text-on-secondary/60">
                /{s.slug} · order {s.order}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => startEdit(s)}
                disabled={pending}
                className="rounded-md border border-[var(--glass-border)] px-3 py-1 text-sm hover:bg-white/5 disabled:opacity-50"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => remove(s.id)}
                disabled={pending}
                className="rounded-md border border-red-400/40 px-3 py-1 text-sm text-red-200 hover:bg-red-500/10 disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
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

function EditorForm({
  form,
  setForm,
  onSave,
  onCancel,
  pending,
  error,
  isNew,
}: {
  form: FormState;
  setForm: (f: FormState) => void;
  onSave: () => void;
  onCancel: () => void;
  pending: boolean;
  error: string | null;
  isNew: boolean;
}) {
  return (
    <div className="glass-surface rounded-xl p-5">
      <h2 className="mb-4 text-lg font-semibold text-on-secondary">
        {isNew ? "New service" : "Edit service"}
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Slug" hint="lowercase, dashes, e.g. web-dev">
          <input
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Title">
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Order">
          <input
            type="number"
            value={form.order}
            onChange={(e) => setForm({ ...form, order: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Description" full>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Features" hint="one per line" full>
          <textarea
            rows={4}
            value={form.features}
            onChange={(e) => setForm({ ...form, features: e.target.value })}
            className={inputClass}
          />
        </Field>
      </div>

      <label className="mt-4 inline-flex items-center gap-2 text-sm text-on-secondary">
        <input
          type="checkbox"
          checked={form.published}
          onChange={(e) => setForm({ ...form, published: e.target.checked })}
        />
        Published
      </label>

      {error && (
        <p className="mt-3 rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-100">
          {error}
        </p>
      )}

      <div className="mt-5 flex gap-3">
        <button type="button" onClick={onSave} disabled={pending} className="btn-glass disabled:opacity-60">
          {pending ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          className="rounded-md border border-[var(--glass-border)] px-4 py-2 text-sm hover:bg-white/5 disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

const inputClass =
  "rounded-md border border-[var(--glass-border)] bg-white/5 px-3 py-2 text-on-secondary focus:outline-none focus:ring-2 focus:ring-[var(--glow-blue)] w-full";

function Field({
  label,
  hint,
  full,
  children,
}: {
  label: string;
  hint?: string;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={`flex flex-col gap-1 text-sm text-on-secondary ${full ? "md:col-span-2" : ""}`}>
      <span>
        {label}
        {hint && <span className="ml-1 text-on-secondary/50">({hint})</span>}
      </span>
      {children}
    </label>
  );
}
