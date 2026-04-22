"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

export type PortfolioRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  imageUrl: string | null;
  tech: string[];
  url: string | null;
  order: number;
  published: boolean;
};

type FormState = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  imageUrl: string;
  tech: string;
  url: string;
  order: string;
  published: boolean;
};

const EMPTY: FormState = {
  slug: "",
  title: "",
  summary: "",
  description: "",
  imageUrl: "",
  tech: "",
  url: "",
  order: "0",
  published: true,
};

function rowToForm(p: PortfolioRow): FormState {
  return {
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    description: p.description,
    imageUrl: p.imageUrl ?? "",
    tech: p.tech.join(", "),
    url: p.url ?? "",
    order: String(p.order),
    published: p.published,
  };
}

function formToPayload(f: FormState) {
  return {
    slug: f.slug.trim(),
    title: f.title.trim(),
    summary: f.summary.trim(),
    description: f.description.trim(),
    imageUrl: f.imageUrl.trim() || null,
    tech: f.tech
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
    url: f.url.trim() || null,
    order: Number(f.order) || 0,
    published: f.published,
  };
}

export default function PortfolioEditor({ initialItems }: { initialItems: PortfolioRow[] }) {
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

  function startEdit(item: PortfolioRow) {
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
    const url = isNew ? "/api/portfolio" : `/api/portfolio/${editingId}`;
    const method = isNew ? "POST" : "PATCH";

    startTransition(async () => {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        if (res.status === 409) setError("A portfolio entry with this slug already exists.");
        else if (res.status === 400) setError("Check the fields and try again.");
        else setError("Something went wrong.");
        return;
      }

      const data = await res.json();
      const saved: PortfolioRow = data.item;
      setItems((prev) =>
        isNew ? [...prev, saved] : prev.map((p) => (p.id === saved.id ? saved : p)),
      );
      setEditingId(null);
      router.refresh();
    });
  }

  function remove(id: string) {
    if (!confirm("Delete this portfolio entry?")) return;
    startTransition(async () => {
      const res = await fetch(`/api/portfolio/${id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((p) => p.id !== id));
        router.refresh();
      }
    });
  }

  const editing = editingId !== null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-on-secondary/70">{items.length} entries</p>
        {!editing && (
          <button type="button" onClick={startNew} className="btn-glass">
            New entry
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
        {items.map((p) => (
          <div
            key={p.id}
            className="glass-surface flex flex-wrap items-center justify-between gap-3 rounded-xl p-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="truncate font-semibold text-on-secondary">{p.title}</h3>
                {!p.published && (
                  <span className="rounded-full border border-white/20 bg-white/5 px-2 py-0.5 text-xs text-on-secondary/70">
                    draft
                  </span>
                )}
              </div>
              <p className="text-xs text-on-secondary/60">
                /portfolio/{p.slug} · order {p.order}
              </p>
              {p.tech.length > 0 && (
                <p className="mt-1 text-xs text-on-secondary/50">{p.tech.join(" · ")}</p>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => startEdit(p)}
                disabled={pending}
                className="rounded-md border border-[var(--glass-border)] px-3 py-1 text-sm hover:bg-white/5 disabled:opacity-50"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => remove(p.id)}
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
        {isNew ? "New portfolio entry" : "Edit portfolio entry"}
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Slug" hint="lowercase, dashes">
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
        <Field label="Image URL" hint="optional" full>
          <input
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Project URL" hint="optional">
          <input
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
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
        <Field label="Tech" hint="comma-separated, e.g. Next.js, Postgres" full>
          <input
            value={form.tech}
            onChange={(e) => setForm({ ...form, tech: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Summary" hint="short, used on cards" full>
          <textarea
            rows={2}
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Description" hint="full case study text" full>
          <textarea
            rows={6}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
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
