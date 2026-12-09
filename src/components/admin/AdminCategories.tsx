"use client";

import { useMemo, useRef, useState } from "react";
import { Eye, EyeOff, FolderTree, ImagePlus, Pencil, Plus, Search, Trash2, Upload } from "lucide-react";
import type { Category } from "@/types";
import { categories as seedCategories } from "@/data/categories";
import { templates } from "@/data/templates";
import { cn, uid } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { AdminPageHeader, AdminStatCard, AdminEmpty } from "@/components/admin/AdminUI";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";

type CategoryRow = Category & { id: string; active: boolean; image?: string };

type FormState = {
  id?: string;
  name: string;
  tagline: string;
  description: string;
  background: string;
  ink: string;
  accent: string;
  symbol: string;
  active: boolean;
  image?: string;
};

const emptyForm: FormState = {
  name: "",
  tagline: "",
  description: "",
  background: "#F7F1E7",
  ink: "#383227",
  accent: "#b18142",
  symbol: "✦",
  active: true,
  image: undefined,
};

export function AdminCategories() {
  const { toast } = useStore();
  const [rows, setRows] = useState<CategoryRow[]>(() =>
    seedCategories.map((category, index) => ({ ...category, id: category.slug, active: index !== 10 })),
  );
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<CategoryRow | null>(null);
  const imageRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(
    () =>
      rows.filter((row) => {
        const matchesQuery =
          !query.trim() ||
          row.name.toLowerCase().includes(query.toLowerCase()) ||
          row.tagline.toLowerCase().includes(query.toLowerCase());
        const matchesFilter = filter === "all" || (filter === "active" ? row.active : !row.active);
        return matchesQuery && matchesFilter;
      }),
    [rows, query, filter],
  );

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (row: CategoryRow) => {
    setEditing(row);
    setForm({
      id: row.id ?? undefined,
      name: row.name,
      tagline: row.tagline,
      description: row.description,
      background: row.background.startsWith("#") ? row.background : "#F7F1E7",
      ink: row.ink,
      accent: row.accent,
      symbol: row.symbol,
      active: row.active,
      image: row.image,
    } as FormState);
    setError("");
    setModalOpen(true);
  };

  const uploadImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Please choose an image", "JPG, PNG or SVG work best.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm((current) => ({ ...current, image: String(reader.result) }));
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const save = () => {
    if (!form.name.trim()) {
      setError("Give this category a name.");
      return;
    }
    if (rows.some((row) => row.name.toLowerCase() === form.name.trim().toLowerCase() && row.id !== editing?.id)) {
      setError("A category with that name already exists.");
      return;
    }
    if (editing) {
      setRows((current) =>
        current.map((row) =>
          row.id === editing.id
            ? {
                ...row,
                name: form.name.trim(),
                slug: form.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                tagline: form.tagline.trim(),
                description: form.description.trim(),
                background: form.background,
                ink: form.ink,
                accent: form.accent,
                symbol: form.symbol,
                active: form.active,
                image: form.image,
              }
            : row,
        ),
      );
      toast("Category updated", `${form.name} has been saved.`);
    } else {
      const row: CategoryRow = {
        id: uid("cat"),
        name: form.name.trim(),
        slug: form.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        tagline: form.tagline.trim() || "A new celebration",
        description: form.description.trim(),
        background: form.background,
        ink: form.ink,
        accent: form.accent,
        symbol: form.symbol || "✦",
        active: form.active,
        image: form.image,
      };
      setRows((current) => [row, ...current]);
      toast("Category added", `${row.name} is now available in the catalogue.`);
    }
    setModalOpen(false);
  };

  const toggleActive = (row: CategoryRow) => {
    setRows((current) => current.map((item) => (item.name === row.name ? { ...item, active: !item.active } : item)));
    toast(row.active ? "Category hidden" : "Category activated", row.name, "info");
  };

  const countFor = (name: string) => templates.filter((template) => template.category === name).length;

  return (
    <div className="mx-auto max-w-[1440px]">
      <AdminPageHeader
        eyebrow="Catalogue structure"
        title="Categories"
        description="Organise the gallery by occasion. Categories power the storefront filters, homepage tiles and navigation."
        actions={
          <Button variant="primary" size="md" onClick={openNew} icon={<Plus className="h-3.5 w-3.5" />}>
            Add category
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <AdminStatCard label="Categories" value={rows.length} note="Occasion types" icon={<FolderTree className="h-4 w-4" />} />
        <AdminStatCard label="Active" value={rows.filter((row) => row.active).length} note="Visible on the storefront" icon={<Eye className="h-4 w-4" />} />
        <AdminStatCard label="Hidden" value={rows.filter((row) => !row.active).length} note="Draft categories" icon={<EyeOff className="h-4 w-4" />} />
        <AdminStatCard label="Designs assigned" value={templates.length} note="Across all categories" icon={<ImagePlus className="h-4 w-4" />} />
      </div>

      <div className="mt-4 flex flex-col gap-3 border border-ink/10 bg-ivory p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search categories…"
            className="h-9 w-full border border-ink/12 bg-white/50 pl-9 pr-3 text-[0.68rem] font-light text-ink placeholder:text-mist focus:border-gold focus:outline-none"
          />
        </div>
        <div className="flex border border-ink/12">
          {["all", "active", "hidden"].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={cn(
                "px-3.5 py-2 text-[0.55rem] uppercase tracking-[0.1em] transition",
                filter === item ? "bg-ink text-ivory" : "text-stone hover:bg-cream",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {filtered.length ? (
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((row) => (
            <article key={row.name} className="group overflow-hidden border border-ink/10 bg-ivory">
              <div
                className="relative flex aspect-[2/1] flex-col justify-between overflow-hidden p-5"
                style={{ background: row.background, color: row.ink }}
              >
                {row.image && (
                  <div
                    className="absolute inset-0 bg-cover bg-center opacity-40"
                    style={{ backgroundImage: `url(${row.image})` }}
                  />
                )}
                <span
                  className="pointer-events-none absolute -bottom-6 -right-2 font-serif text-[7rem] leading-none opacity-[0.12]"
                  style={{ color: row.accent }}
                >
                  {row.symbol}
                </span>
                <div className="relative flex items-center justify-between">
                  <span className="text-[0.5rem] uppercase tracking-[0.14em] opacity-60">
                    {countFor(row.name)} {countFor(row.name) === 1 ? "design" : "designs"}
                  </span>
                  <Badge variant={row.active ? "success" : "muted"}>{row.active ? "Active" : "Hidden"}</Badge>
                </div>
                <div className="relative">
                  <h3 className="font-serif text-[1.7rem] leading-none">{row.name}</h3>
                  <p className="mt-1 text-[0.6rem] font-light opacity-60">{row.tagline}</p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                <button
                  onClick={() => toggleActive(row)}
                  className="flex items-center gap-1.5 text-[0.55rem] uppercase tracking-[0.1em] text-stone transition hover:text-ink"
                >
                  {row.active ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  {row.active ? "Active" : "Hidden"}
                </button>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => openEdit(row)}
                    aria-label={`Edit ${row.name}`}
                    className="flex h-7 w-7 items-center justify-center border border-ink/12 text-stone transition hover:border-gold hover:text-gold-deep"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(row)}
                    aria-label={`Delete ${row.name}`}
                    className="flex h-7 w-7 items-center justify-center border border-ink/12 text-stone transition hover:border-[#9b3f33]/50 hover:text-[#9b3f33]"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-4">
          <AdminEmpty
            title="No categories match."
            description="Try a different search or filter."
            action={
              <button
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
                className={buttonClasses({ variant: "outline", size: "md" })}
              >
                Clear filters
              </button>
            }
          />
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        eyebrow={editing ? "Edit category" : "New category"}
        title={editing ? `Edit ${editing.name}` : "Add a category"}
        description="Categories shape how guests discover designs. Keep names and taglines short and evocative."
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={save}>
              {editing ? "Save changes" : "Add category"}
            </Button>
          </div>
        }
      >
        <div className="p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category name" htmlFor="category-name" error={error}>
              <input
                id="category-name"
                value={form.name}
                onChange={(event) => {
                  setForm((current) => ({ ...current, name: event.target.value }));
                  setError("");
                }}
                placeholder="E.g. Anniversary"
                className="input-lux h-10"
              />
            </Field>
            <Field label="Tagline" htmlFor="category-tagline">
              <input
                id="category-tagline"
                value={form.tagline}
                onChange={(event) => setForm((current) => ({ ...current, tagline: event.target.value }))}
                placeholder="A love worth celebrating"
                className="input-lux h-10"
              />
            </Field>
          </div>
          <div className="mt-4">
            <Field label="Description" htmlFor="category-description">
              <textarea
                id="category-description"
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                rows={3}
                className="input-lux resize-y"
              />
            </Field>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {[
              { key: "background" as const, label: "Background" },
              { key: "ink" as const, label: "Text" },
              { key: "accent" as const, label: "Accent" },
            ].map((field) => (
              <Field key={field.key} label={field.label}>
                <div className="flex h-10 items-center gap-2 border border-ink/15 bg-white/50 px-2">
                  <input
                    type="color"
                    value={form[field.key]}
                    onChange={(event) => setForm((current) => ({ ...current, [field.key]: event.target.value }))}
                    className="h-6 w-8 cursor-pointer border border-ink/10 bg-transparent p-0"
                    aria-label={`${field.label} colour`}
                  />
                  <span className="text-[0.6rem] uppercase tracking-[0.08em] text-mist">{form[field.key]}</span>
                </div>
              </Field>
            ))}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Symbol" htmlFor="category-symbol">
              <input
                id="category-symbol"
                value={form.symbol}
                onChange={(event) => setForm((current) => ({ ...current, symbol: event.target.value }))}
                maxLength={2}
                className="input-lux h-10 text-center font-serif text-lg"
              />
            </Field>
            <Field label="Category image" optional>
              <input ref={imageRef} type="file" accept="image/*" onChange={uploadImage} className="hidden" />
              <button
                onClick={() => imageRef.current?.click()}
                className="flex h-10 w-full items-center justify-center gap-2 border border-dashed border-ink/20 text-[0.6rem] uppercase tracking-[0.12em] text-stone transition hover:border-gold hover:text-gold-deep"
              >
                <Upload className="h-3 w-3" /> {form.image ? "Replace image" : "Upload image"}
              </button>
            </Field>
          </div>

          <div className="mt-4 flex items-center justify-between border border-ink/10 bg-cream/30 p-3">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center border border-gold/30 text-gold-deep">
                <FolderTree className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[0.68rem] text-ink">Active on storefront</p>
                <p className="text-[0.55rem] font-light text-mist">Inactive categories stay hidden from guests.</p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={form.active}
              onClick={() => setForm((current) => ({ ...current, active: !current.active }))}
              className={`relative h-5 w-9 rounded-full transition ${form.active ? "bg-gold" : "bg-ink/15"}`}
            >
              <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${form.active ? "left-[18px]" : "left-0.5"}`} />
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        eyebrow="Delete category"
        title={`Remove ${deleteTarget?.name ?? "this category"}?`}
        description="Existing templates remain in the catalogue but will no longer be filterable by this category."
        size="sm"
        footer={
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteTarget(null)}>
              Keep category
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={() => {
                if (!deleteTarget) return;
                setRows((current) => current.filter((row) => row.name !== deleteTarget.name));
                toast("Category removed", `${deleteTarget.name} has been deleted.`, "info");
                setDeleteTarget(null);
              }}
            >
              Delete category
            </Button>
          </div>
        }
      >
        <div className="p-6 text-center">
          <p className="text-sm font-light text-stone">This only affects the demo catalogue on this device.</p>
        </div>
      </Modal>
    </div>
  );
}
