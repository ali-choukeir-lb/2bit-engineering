"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export type TierRow = {
  id: string;
  slug: string;
  name: string;
  price: string;
  cadence: string;
  blurb: string;
  features: string[];
  featured: boolean;
  order: number;
  published: boolean;
};

type FormState = {
  slug: string;
  name: string;
  price: string;
  cadence: string;
  blurb: string;
  features: string;
  featured: boolean;
  order: string;
  published: boolean;
};

const EMPTY: FormState = {
  slug: "",
  name: "",
  price: "",
  cadence: "",
  blurb: "",
  features: "",
  featured: false,
  order: "0",
  published: true,
};

function rowToForm(t: TierRow): FormState {
  return {
    slug: t.slug,
    name: t.name,
    price: t.price,
    cadence: t.cadence,
    blurb: t.blurb,
    features: t.features.join("\n"),
    featured: t.featured,
    order: String(t.order),
    published: t.published,
  };
}

function formToPayload(f: FormState) {
  return {
    slug: f.slug.trim(),
    name: f.name.trim(),
    price: f.price.trim(),
    cadence: f.cadence.trim(),
    blurb: f.blurb.trim(),
    features: f.features
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean),
    featured: f.featured,
    order: Number(f.order) || 0,
    published: f.published,
  };
}

export default function TierEditor({ initialItems }: { initialItems: TierRow[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function startNew() {
    setEditingId("new");
    setForm(EMPTY);
    setError(null);
  }

  function startEdit(item: TierRow) {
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
    const url = isNew ? "/api/tiers" : `/api/tiers/${editingId}`;
    const method = isNew ? "POST" : "PATCH";

    startTransition(async () => {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        if (res.status === 409) setError("A tier with this slug already exists.");
        else if (res.status === 400) setError("Check the fields and try again.");
        else setError("Something went wrong.");
        return;
      }

      const data = await res.json();
      const saved: TierRow = data.tier;
      setItems((prev) =>
        isNew ? [...prev, saved] : prev.map((t) => (t.id === saved.id ? saved : t)),
      );
      setEditingId(null);
      router.refresh();
    });
  }

  function remove(id: string) {
    if (!confirm("Delete this tier?")) return;
    startTransition(async () => {
      const res = await fetch(`/api/tiers/${id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((t) => t.id !== id));
        router.refresh();
      }
    });
  }

  const editing = editingId !== null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-on-secondary/70">{items.length} tiers</p>
        {!editing && (
          <button type="button" onClick={startNew} className="btn-glass">
            New tier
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
        {items.map((t) => (
          <div
            key={t.id}
            className="glass-surface flex flex-wrap items-center justify-between gap-3 rounded-xl p-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="truncate font-semibold text-on-secondary">{t.name}</h3>
                {t.featured && (
                  <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-primary">
                    Featured
                  </span>
                )}
                {!t.published && (
                  <span className="rounded-full border border-white/20 bg-white/5 px-2 py-0.5 text-xs text-on-secondary/70">
                    draft
                  </span>
                )}
              </div>
              <p className="text-xs text-on-secondary/60">
                /{t.slug} · order {t.order} · {t.price} {t.cadence}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => startEdit(t)}
                disabled={pending}
                className="rounded-md border border-[var(--glass-border)] px-3 py-1 text-sm hover:bg-white/5 disabled:opacity-50"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => remove(t.id)}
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
        {isNew ? "New tier" : "Edit tier"}
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Slug" hint="lowercase, dashes, e.g. starter">
          <input
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Name">
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Price" hint="e.g. $1.2k or Talk">
          <input
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Cadence" hint="e.g. one-off, from, to us">
          <input
            value={form.cadence}
            onChange={(e) => setForm({ ...form, cadence: e.target.value })}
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
        <Field label="Blurb" full>
          <textarea
            rows={3}
            value={form.blurb}
            onChange={(e) => setForm({ ...form, blurb: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Features" hint="one per line" full>
          <textarea
            rows={5}
            value={form.features}
            onChange={(e) => setForm({ ...form, features: e.target.value })}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap gap-5">
        <label className="inline-flex items-center gap-2 text-sm text-on-secondary">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setForm({ ...form, featured: e.target.checked })}
          />
          Featured (highlighted as &ldquo;Most picked&rdquo;)
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-on-secondary">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => setForm({ ...form, published: e.target.checked })}
          />
          Published
        </label>
      </div>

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
