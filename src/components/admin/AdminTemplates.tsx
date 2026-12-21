"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  Crown,
  Eye,
  EyeOff,
  Film,
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import type { Template } from "@/types";
import { categories } from "@/data/categories";
import { getTemplate, templates } from "@/data/templates";
import { cn, formatCurrency, slugify, uid } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { AdminPageHeader, AdminStatCard, AdminEmpty } from "@/components/admin/AdminUI";
import { TemplateArt } from "@/components/invitation/TemplateCard";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";

type Row = Template & { published: boolean; thumbnail?: string; videoName?: string; videoUrl?: string };

type FormState = {
  id?: string;
  title: string;
  style: string;
  category: string;
  description: string;
  price: string;
  compareAt: string;
  bride: string;
  groom: string;
  published: boolean;
  featured: boolean;
  premium: boolean;
  thumbnail?: string;
  videoName?: string;
  videoUrl?: string;
};

const emptyForm: FormState = {
  title: "",
  style: "Luxury Gold",
  category: "Wedding",
  description: "",
  price: "45",
  compareAt: "",
  bride: "Amelia",
  groom: "Theodore",
  published: true,
  featured: false,
  premium: false,
  thumbnail: undefined,
  videoName: undefined,
  videoUrl: undefined,
};

export function AdminTemplates() {
  const { toast } = useStore();
  const [rows, setRows] = useState<Row[]>(() =>
    templates.map((template, index) => ({
      ...template,
      published: index !== 23,
    })),
  );
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Row | null>(null);
  const thumbRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(
    () =>
      rows.filter((row) => {
        const matchesQuery =
          !query.trim() ||
          row.title.toLowerCase().includes(query.toLowerCase()) ||
          row.style.toLowerCase().includes(query.toLowerCase());
        const matchesCategory = category === "all" || row.category === category;
        const matchesStatus =
          status === "all" || (status === "published" ? row.published : !row.published);
        return matchesQuery && matchesCategory && matchesStatus;
      }),
    [rows, query, category, status],
  );

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (row: Row) => {
    setEditing(row);
    setForm({
      id: row.id,
      title: row.title,
      style: row.style,
      category: row.category,
      description: row.description,
      price: String(row.price),
      compareAt: row.compareAt ? String(row.compareAt) : "",
      bride: row.content.bride,
      groom: row.content.groom,
      published: row.published,
      featured: row.featured,
      premium: row.premium,
      thumbnail: row.thumbnail,
      videoName: row.videoName,
      videoUrl: row.videoUrl,
    });
    setErrors({});
    setModalOpen(true);
  };

  const uploadThumb = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Please choose an image", "JPG, PNG or WebP work best.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((current) => ({ ...current, thumbnail: String(reader.result) }));
      toast("Thumbnail added", "The new cover will appear in the design catalogue.", "info");
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const uploadVideo = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      toast("Please choose a video", "MP4 or WebM work best.", "error");
      return;
    }
    setForm((current) => ({
      ...current,
      videoName: file.name,
      videoUrl: URL.createObjectURL(file),
    }));
    toast("Video attached", "Video uploads are simulated in this demo.", "info");
    event.target.value = "";
  };

  const save = () => {
    const next: Record<string, string> = {};
    if (!form.title.trim()) next.title = "A design name is required.";
    if (!form.description.trim()) next.description = "Add a short description.";
    if (!form.price || Number(form.price) <= 0) next.price = "Set a valid price.";
    if (!form.bride.trim() || !form.groom.trim()) next.names = "Add both names for the preview.";
    setErrors(next);
    if (Object.keys(next).length) {
      toast("A few fields need attention", "Please check the highlighted fields.", "error");
      return;
    }

    if (editing) {
      setRows((current) =>
        current.map((row) =>
          row.id === editing.id
            ? {
                ...row,
                title: form.title.trim(),
                style: form.style,
                category: form.category,
                description: form.description.trim(),
                price: Number(form.price),
                compareAt: form.compareAt ? Number(form.compareAt) : undefined,
                featured: form.featured,
                premium: form.premium,
                published: form.published,
                thumbnail: form.thumbnail,
                videoName: form.videoName,
                videoUrl: form.videoUrl,
                content: { ...row.content, bride: form.bride, groom: form.groom },
              }
            : row,
        ),
      );
      toast("Template updated", `${form.title} has been saved.`);
    } else {
      const base = getTemplate("aurelia")!;
      const newRow: Row = {
        ...base,
        id: `${slugify(form.title)}-${uid("t").slice(-4)}`,
        title: form.title.trim(),
        subtitle: "A new studio design",
        style: form.style,
        category: form.category,
        description: form.description.trim(),
        price: Number(form.price),
        compareAt: form.compareAt ? Number(form.compareAt) : undefined,
        featured: form.featured,
        premium: form.premium,
        published: form.published,
        rating: 5,
        reviewCount: 0,
        sales: 0,
        isNew: true,
        createdAt: "2026-12-07",
        thumbnail: form.thumbnail,
        videoName: form.videoName,
        videoUrl: form.videoUrl,
        content: {
          ...base.content,
          bride: form.bride,
          groom: form.groom,
          eventTitle: form.category === "Wedding" ? "The Wedding Celebration" : form.category,
        },
      };
      setRows((current) => [newRow, ...current]);
      toast("Template added", `${newRow.title} is now in the catalogue.`);
    }
    setModalOpen(false);
  };

  const togglePublished = (row: Row) => {
    setRows((current) =>
      current.map((item) => (item.id === row.id ? { ...item, published: !item.published } : item)),
    );
    toast(row.published ? "Template unpublished" : "Template published", row.title, "info");
  };

  const toggleFeatured = (row: Row) => {
    setRows((current) =>
      current.map((item) => (item.id === row.id ? { ...item, featured: !item.featured } : item)),
    );
    toast(row.featured ? "Removed from featured" : "Added to featured", row.title, "info");
  };

  const featuredCount = rows.filter((row) => row.featured).length;
  const publishedCount = rows.filter((row) => row.published).length;
  const average = rows.length ? Math.round(rows.reduce((sum, row) => sum + row.price, 0) / rows.length) : 0;
  const previewTemplate: Template = {
    id: "preview",
    title: form.title || "Your new design",
    subtitle: "",
    category: form.category,
    style: form.style,
    description: form.description,
    price: Number(form.price) || 0,
    featured: form.featured,
    premium: form.premium,
    rating: 5,
    reviewCount: 0,
    sales: 0,
    createdAt: "2026-12-07",
    audio: "",
    theme: getTemplate("aurelia")!.theme,
    content: {
      ...getTemplate("aurelia")!.content,
      bride: form.bride || "Bride",
      groom: form.groom || "Groom",
      eventTitle: form.category,
    },
  };

  return (
    <div className="mx-auto max-w-[1440px]">
      <AdminPageHeader
        eyebrow="Design catalogue"
        title="Templates"
        description="Add, edit and publish the invitation designs that make up the gallery. Uploads are simulated locally in this demo."
        actions={
          <>
            <Link href="/gallery" className={buttonClasses({ variant: "outline", size: "md" })}>
              <Eye className="h-3.5 w-3.5" /> View storefront
            </Link>
            <Button variant="primary" size="md" onClick={openNew} icon={<Plus className="h-3.5 w-3.5" />}>
              Add template
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <AdminStatCard label="Total templates" value={rows.length} note="Across all occasions" icon={<ImagePlus className="h-4 w-4" />} />
        <AdminStatCard label="Published" value={publishedCount} note={`${rows.length - publishedCount} in draft`} icon={<Eye className="h-4 w-4" />} />
        <AdminStatCard label="Featured" value={featuredCount} note="Shown on the homepage" icon={<Star className="h-4 w-4" />} />
        <AdminStatCard label="Average price" value={formatCurrency(average)} note="One-time purchase" icon={<Crown className="h-4 w-4" />} />
      </div>

      <div className="mt-4 border border-ink/10 bg-ivory">
        <div className="flex flex-col gap-3 border-b border-ink/10 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search templates…"
              className="h-9 w-full border border-ink/12 bg-white/50 pl-9 pr-3 text-[0.68rem] font-light text-ink placeholder:text-mist focus:border-gold focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="h-9 border border-ink/12 bg-white/50 px-3 text-[0.62rem] uppercase tracking-[0.1em] text-stone focus:border-gold focus:outline-none"
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>
              {categories.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="h-9 border border-ink/12 bg-white/50 px-3 text-[0.62rem] uppercase tracking-[0.1em] text-stone focus:border-gold focus:outline-none"
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Unpublished</option>
            </select>
          </div>
        </div>

        {filtered.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-ink/10 text-[0.48rem] uppercase tracking-[0.14em] text-mist">
                  <th className="px-4 py-3 font-normal">Design</th>
                  <th className="px-3 py-3 font-normal">Category</th>
                  <th className="px-3 py-3 font-normal">Price</th>
                  <th className="px-3 py-3 font-normal">Sales</th>
                  <th className="px-3 py-3 font-normal">Status</th>
                  <th className="px-3 py-3 font-normal">Featured</th>
                  <th className="px-4 py-3 text-right font-normal">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id} className="border-b border-ink/8 last:border-0 hover:bg-cream/20">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 shrink-0 overflow-hidden border border-ink/10">
                          {row.thumbnail ? (
                            <div className="aspect-[3/4] w-full bg-cover bg-center" style={{ backgroundImage: `url(${row.thumbnail})` }} />
                          ) : (
                            <TemplateArt template={row} />
                          )}
                        </div>
                        <div>
                          <p className="font-serif text-[0.9rem] leading-tight text-ink">{row.title}</p>
                          <p className="text-[0.55rem] font-light text-mist">{row.style}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span className="text-[0.65rem] font-light text-stone">{row.category}</span>
                    </td>
                    <td className="px-3 py-3 text-[0.7rem] text-ink">{formatCurrency(row.price)}</td>
                    <td className="px-3 py-3 text-[0.65rem] font-light text-stone">{row.sales.toLocaleString()}</td>
                    <td className="px-3 py-3">
                      <button
                        onClick={() => togglePublished(row)}
                        className={cn(
                          "flex items-center gap-1.5 border px-2 py-1 text-[0.52rem] uppercase tracking-[0.1em] transition",
                          row.published
                            ? "border-[#7f9279]/40 bg-[#7f9279]/10 text-[#455f48]"
                            : "border-ink/15 bg-cream/40 text-mist",
                        )}
                      >
                        {row.published ? <Eye className="h-2.5 w-2.5" /> : <EyeOff className="h-2.5 w-2.5" />}
                        {row.published ? "Published" : "Draft"}
                      </button>
                    </td>
                    <td className="px-3 py-3">
                      <button
                        onClick={() => toggleFeatured(row)}
                        aria-label={row.featured ? "Remove featured" : "Make featured"}
                        className={cn(
                          "flex h-7 w-7 items-center justify-center border transition",
                          row.featured ? "border-gold bg-gold text-white" : "border-ink/15 text-mist hover:border-gold hover:text-gold",
                        )}
                      >
                        <Star className={cn("h-3 w-3", row.featured && "fill-current")} />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => openEdit(row)}
                          aria-label={`Edit ${row.title}`}
                          className="flex h-7 w-7 items-center justify-center border border-ink/12 text-stone transition hover:border-gold hover:text-gold-deep"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(row)}
                          aria-label={`Delete ${row.title}`}
                          className="flex h-7 w-7 items-center justify-center border border-ink/12 text-stone transition hover:border-[#9b3f33]/50 hover:text-[#9b3f33]"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-5">
            <AdminEmpty
              title="No templates match."
              description="Try a different search or clear the filters."
              action={
                <button
                  onClick={() => {
                    setQuery("");
                    setCategory("all");
                    setStatus("all");
                  }}
                  className={buttonClasses({ variant: "outline", size: "md" })}
                >
                  Clear filters
                </button>
              }
            />
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        eyebrow={editing ? "Edit design" : "New design"}
        title={editing ? `Edit ${editing.title}` : "Add a template"}
        description="Set the design details, pricing and catalogue visibility. Uploads are simulated on this device."
        size="xl"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={save} icon={<Plus className="h-3.5 w-3.5" />}>
              {editing ? "Save changes" : "Add template"}
            </Button>
          </div>
        }
      >
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_260px]">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Design name" htmlFor="template-title" error={errors.title}>
                <input
                  id="template-title"
                  value={form.title}
                  onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                  placeholder="E.g. The Ivory Arch"
                  className="input-lux h-10"
                />
              </Field>
              <Field label="Signature style" htmlFor="template-style">
                <input
                  id="template-style"
                  value={form.style}
                  onChange={(event) => setForm((current) => ({ ...current, style: event.target.value }))}
                  className="input-lux h-10"
                />
              </Field>
              <Field label="Category" htmlFor="template-category">
                <select
                  id="template-category"
                  value={form.category}
                  onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
                  className="input-lux h-10"
                >
                  {categories.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Price (USD)" htmlFor="template-price" error={errors.price}>
                <input
                  id="template-price"
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
                  className="input-lux h-10"
                />
              </Field>
              <Field label="Compare-at price" htmlFor="template-compare" optional>
                <input
                  id="template-compare"
                  type="number"
                  min="0"
                  value={form.compareAt}
                  onChange={(event) => setForm((current) => ({ ...current, compareAt: event.target.value }))}
                  className="input-lux h-10"
                />
              </Field>
              <Field label="Collection flag">
                <div className="flex h-10 items-center gap-4 text-[0.68rem] font-light text-stone">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.premium}
                      onChange={(event) => setForm((current) => ({ ...current, premium: event.target.checked }))}
                      className="h-3.5 w-3.5 appearance-none border border-ink/25 bg-white checked:border-gold checked:bg-gold"
                    />
                    Premium
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(event) => setForm((current) => ({ ...current, featured: event.target.checked }))}
                      className="h-3.5 w-3.5 appearance-none border border-ink/25 bg-white checked:border-gold checked:bg-gold"
                    />
                    Featured
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.published}
                      onChange={(event) => setForm((current) => ({ ...current, published: event.target.checked }))}
                      className="h-3.5 w-3.5 appearance-none border border-ink/25 bg-white checked:border-gold checked:bg-gold"
                    />
                    Published
                  </label>
                </div>
              </Field>
            </div>

            <Field label="Description" htmlFor="template-description" error={errors.description}>
              <textarea
                id="template-description"
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                rows={3}
                placeholder="A short, evocative description for the gallery…"
                className="input-lux resize-y"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Bride / first name" htmlFor="template-bride" error={errors.names}>
                <input
                  id="template-bride"
                  value={form.bride}
                  onChange={(event) => setForm((current) => ({ ...current, bride: event.target.value }))}
                  className="input-lux h-10"
                />
              </Field>
              <Field label="Groom / second name" htmlFor="template-groom">
                <input
                  id="template-groom"
                  value={form.groom}
                  onChange={(event) => setForm((current) => ({ ...current, groom: event.target.value }))}
                  className="input-lux h-10"
                />
              </Field>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input ref={thumbRef} type="file" accept="image/*" onChange={uploadThumb} className="hidden" />
              <input ref={videoRef} type="file" accept="video/*" onChange={uploadVideo} className="hidden" />
              <button
                onClick={() => thumbRef.current?.click()}
                className="flex items-center gap-3 border border-dashed border-ink/20 p-3 text-left transition hover:border-gold"
              >
                <span className="flex h-9 w-9 items-center justify-center border border-gold/30 text-gold-deep">
                  <Upload className="h-3.5 w-3.5" />
                </span>
                <span>
                  <span className="block text-[0.65rem] text-ink">{form.thumbnail ? "Replace thumbnail" : "Upload thumbnail"}</span>
                  <span className="block text-[0.55rem] font-light text-mist">{form.thumbnail ? "Image attached" : "SVG, JPG or PNG"}</span>
                </span>
              </button>
              <button
                onClick={() => videoRef.current?.click()}
                className="flex items-center gap-3 border border-dashed border-ink/20 p-3 text-left transition hover:border-gold"
              >
                <span className="flex h-9 w-9 items-center justify-center border border-gold/30 text-gold-deep">
                  <Film className="h-3.5 w-3.5" />
                </span>
                <span>
                  <span className="block text-[0.65rem] text-ink">{form.videoName ? "Replace video" : "Upload video"}</span>
                  <span className="max-w-[150px] truncate text-[0.55rem] font-light text-mist">{form.videoName ?? "MP4 or WebM"}</span>
                </span>
              </button>
            </div>
          </div>

          <div>
            <p className="mb-2 text-[0.55rem] uppercase tracking-[0.16em] text-stone">Live cover preview</p>
            <div className="overflow-hidden border border-ink/12 bg-white/40 p-2">
              {form.thumbnail ? (
                <div className="aspect-[3/4] w-full bg-cover bg-center" style={{ backgroundImage: `url(${form.thumbnail})` }} />
              ) : (
                <TemplateArt template={previewTemplate} />
              )}
            </div>
            <div className="mt-2 flex items-center justify-between text-[0.6rem] text-stone">
              <span className="font-serif text-base text-ink">{form.title || "Untitled design"}</span>
              <span>{formatCurrency(Number(form.price) || 0)}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {form.premium && <Badge variant="gold">Premium</Badge>}
              {form.featured && <Badge variant="ink">Featured</Badge>}
              <Badge variant={form.published ? "success" : "muted"}>{form.published ? "Published" : "Draft"}</Badge>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        eyebrow="Delete template"
        title={`Remove ${deleteTarget?.title ?? "this design"}?`}
        description="This removes the design from the catalogue in this demo. It cannot be undone."
        size="sm"
        footer={
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteTarget(null)}>
              Keep design
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={() => {
                if (!deleteTarget) return;
                setRows((current) => current.filter((row) => row.id !== deleteTarget.id));
                toast("Template removed", `${deleteTarget.title} has been deleted.`, "info");
                setDeleteTarget(null);
              }}
            >
              Delete template
            </Button>
          </div>
        }
      >
        <div className="p-6 text-center">
          <p className="text-sm font-light text-stone">Any drafts referencing this design remain untouched.</p>
        </div>
      </Modal>
    </div>
  );
}
