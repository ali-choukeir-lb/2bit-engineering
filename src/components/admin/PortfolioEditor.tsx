"use client";

import { useState, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";

export type PortfolioRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  process: string | null;
  imageUrl: string | null;
  gallery: string[];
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
  process: string;
  imageUrl: string;
  gallery: string[];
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
  process: "",
  imageUrl: "",
  gallery: [],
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
    process: p.process ?? "",
    imageUrl: p.imageUrl ?? "",
    gallery: p.gallery,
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
    process: f.process.trim() || null,
    imageUrl: f.imageUrl.trim() || null,
    gallery: f.gallery,
    tech: f.tech
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
    url: f.url.trim() || null,
    order: Number(f.order) || 0,
    published: f.published,
  };
}

async function uploadFile(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error ?? "Upload failed");
  }
  const data = await res.json() as { url: string };
  return data.url;
}

export default function PortfolioEditor({ initialItems }: { initialItems: PortfolioRow[] }) {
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
    setPendingDeleteId(id);
  }

  function confirmDelete() {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    startDeleteTransition(async () => {
      const res = await fetch(`/api/portfolio/${id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((p) => p.id !== id));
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
          label="portfolio entry"
          busy={deletePending}
          error={deleteError}
          onConfirm={confirmDelete}
          onCancel={() => { setPendingDeleteId(null); setDeleteError(null); }}
        />
      )}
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
        <Field label="Description" hint="project overview" full>
          <textarea
            rows={5}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Process" hint="how it was built" full>
          <textarea
            rows={5}
            value={form.process}
            onChange={(e) => setForm({ ...form, process: e.target.value })}
            className={inputClass}
          />
        </Field>

        {/* Hero image upload */}
        <Field label="Hero Image" full>
          <ImageUploader
            value={form.imageUrl}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
          />
        </Field>

        {/* Gallery upload */}
        <Field label="Screenshots" hint="multiple photos for the gallery" full>
          <GalleryUploader
            value={form.gallery}
            onChange={(urls) => setForm({ ...form, gallery: urls })}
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

function ImageUploader({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadError(null);
    setUploading(true);
    try {
      const url = await uploadFile(files[0]);
      onChange(url);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-[var(--glass-border)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Hero" className="max-h-48 w-full object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-xs text-white hover:bg-red-600/80"
            title="Remove"
          >
            ✕
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex h-32 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--glass-border)] text-sm text-on-secondary/60 hover:border-[var(--glow-blue)] hover:text-on-secondary/90 disabled:opacity-50"
        >
          {uploading ? "Uploading…" : (
            <>
              <span className="text-2xl">📷</span>
              Click to choose a photo
            </>
          )}
        </button>
      )}

      {!value && value !== "" && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="text-xs text-on-secondary/50 hover:text-on-secondary/80"
        >
          Replace photo
        </button>
      )}

      {value && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="text-xs text-on-secondary/50 hover:text-on-secondary/80"
        >
          {uploading ? "Uploading…" : "Replace photo"}
        </button>
      )}

      {uploadError && <p className="text-xs text-red-300">{uploadError}</p>}
    </div>
  );
}

function GalleryUploader({
  value,
  onChange,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadError(null);
    setUploading(true);
    try {
      const uploads = await Promise.all(Array.from(files).map(uploadFile));
      onChange([...value, ...uploads]);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  function remove(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {value.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {value.map((src, i) => (
            <div key={src} className="group relative aspect-video overflow-hidden rounded-lg border border-[var(--glass-border)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`Screenshot ${i + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => remove(i)}
                className="absolute right-1 top-1 hidden rounded-full bg-black/60 p-0.5 text-xs text-white group-hover:flex hover:bg-red-600/80"
                title="Remove"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="flex h-24 w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--glass-border)] text-sm text-on-secondary/60 hover:border-[var(--glow-blue)] hover:text-on-secondary/90 disabled:opacity-50"
      >
        {uploading ? "Uploading…" : (
          <>
            <span className="text-xl">🖼️</span>
            {value.length === 0 ? "Add screenshots" : "Add more"}
          </>
        )}
      </button>

      {uploadError && <p className="text-xs text-red-300">{uploadError}</p>}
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
