"use client";

/**
 * Link tab (existing editor). Real, frontend-only link/publish workflow:
 * - custom slug (saved locally per template) with live URL preview
 * - copy/WhatsApp share uses the custom URL
 * - approval request export (JSON) for admin/code-managed publishing
 * - status reflects local request + code-managed published registry
 * No backend/auth/payment. Draft edits remain local; only registry-approved
 * slugs resolve publicly.
 */

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Check,
  Copy,
  Download,
  Globe,
  Link2,
  MessageCircle,
  Pencil,
  Save,
  Send,
} from "lucide-react";
import type { HtmlTemplateEntry } from "@/data/html-templates";
import { publishedInvitations } from "@/data/published-invitations";
import { normalizeSlug, validateSlug, slugToUrl, RESERVED_SLUGS } from "@/lib/publish-slug";
import { getJsonPath } from "@/lib/json-path";
import type { JsonObject } from "@/lib/json-path";

type LocalPublishState = {
  slug: string;
  status: "draft" | "pending" | "unpublished";
  requestedAt?: string;
};

type Status = "draft" | "pending" | "approved" | "unpublished";

const STORAGE_PREFIX = "invitation-arts-publish:";

function readLocal(templateId: string): LocalPublishState {
  if (typeof window === "undefined") return { slug: "", status: "draft" };
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + templateId);
    if (!raw) return { slug: "", status: "draft" };
    const parsed = JSON.parse(raw) as Partial<LocalPublishState>;
    const status = parsed.status === "pending" || parsed.status === "unpublished" ? parsed.status : "draft";
    return { slug: typeof parsed.slug === "string" ? parsed.slug : "", status, requestedAt: typeof parsed.requestedAt === "string" ? parsed.requestedAt : undefined };
  } catch {
    return { slug: "", status: "draft" };
  }
}

function writeLocal(templateId: string, value: LocalPublishState) {
  window.localStorage.setItem(STORAGE_PREFIX + templateId, JSON.stringify(value));
}

function pickName(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function coupleNames(draft: JsonObject): string {
  // Common schema shapes: couple.groom/couple.bride, or groom/bride/name fields.
  const couple = (draft.couple && typeof draft.couple === "object" && !Array.isArray(draft.couple))
    ? (draft.couple as Record<string, unknown>)
    : null;
  const groom = pickName(couple?.groom) || pickName(couple?.groomName) || pickName(couple?.groomFirst) || pickName(getJsonPath(draft, "groom.name")) || pickName(getJsonPath(draft, "groom"));
  const bride = pickName(couple?.bride) || pickName(couple?.brideName) || pickName(couple?.brideFirst) || pickName(getJsonPath(draft, "bride.name")) || pickName(getJsonPath(draft, "bride"));
  if (groom && bride) return `${groom} & ${bride}`;
  return groom || bride || "";
}

function statusMeta(status: Status): { label: string; tone: string; dot: string; note: string } {
  switch (status) {
    case "approved":
      return { label: "Approved / Public", tone: "text-[#7f9279]", dot: "bg-[#7f9279]", note: "This slug is published in the code-managed registry. The public custom URL is live after deployment." };
    case "pending":
      return { label: "Pending Admin Approval", tone: "text-[#D9A441]", dot: "bg-[#D9A441]", note: "Approval requested locally. This link is not public until an admin adds it to the published registry and deploys." };
    case "unpublished":
      return { label: "Unpublished", tone: "text-ivory/55", dot: "bg-ivory/35", note: "This invitation is marked unpublished locally. Remove it from the published registry (and deploy) to take a public URL offline." };
    default:
      return { label: "Draft", tone: "text-ivory/60", dot: "bg-ivory/35", note: "Draft only. Your edits stay in this editor until you export an approval request and an admin publishes the slug." };
  }
}

export function SharePanel({ template, draft }: { template: HtmlTemplateEntry; draft: JsonObject }) {
  const [origin, setOrigin] = useState("");
  const [local, setLocal] = useState<LocalPublishState>({ slug: "", status: "draft" });
  const [slugInput, setSlugInput] = useState("");
  const [editingSlug, setEditingSlug] = useState(true);
  const [copied, setCopied] = useState<"idle" | "done" | "error">("idle");
  const [copiedReq, setCopiedReq] = useState<"idle" | "done" | "error">("idle");
  const [slugError, setSlugError] = useState<string>("");

  useEffect(() => {
    setOrigin(window.location.origin);
    const stored = readLocal(template.id);
    setLocal(stored);
    setSlugInput(stored.slug || normalizeSlug(template.id));
    setEditingSlug(!stored.slug);
  }, [template.id]);

  const publishedEntry = useMemo(() => {
    const needle = (local.slug || "").trim().toLowerCase();
    if (!needle) return undefined;
    return publishedInvitations.find((e) => e.slug.toLowerCase() === needle);
  }, [local.slug]);

  const status: Status = publishedEntry
    ? publishedEntry.status === "approved"
      ? "approved"
      : "pending"
    : local.status;
  const meta = statusMeta(status);

  const currentSlug = normalizeSlug(slugInput);
  const validation = validateSlug(slugInput);
  const duplicateInRegistry = useMemo(() => {
    if (!currentSlug) return false;
    return publishedInvitations.some((e) => e.slug.toLowerCase() === currentSlug && e.templateId !== template.id);
  }, [currentSlug, template.id]);

  const savedSlug = local.slug;
  const url = origin && savedSlug ? slugToUrl(origin, savedSlug) : origin ? `${origin}/your-custom-url` : "/your-custom-url";
  const shareUrl = origin && savedSlug ? slugToUrl(origin, savedSlug) : "";
  const canShare = Boolean(shareUrl) && status === "approved";
  const waText = `${template.title} invitation${coupleNames(draft) ? " - " + coupleNames(draft) : ""}\n${shareUrl || url}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(waText)}`;
  const domain = origin ? origin.replace(/^https?:\/\//, "") : "yourdomain.com";
  const names = coupleNames(draft) || template.title;

  const saveSlug = () => {
    const v = validateSlug(slugInput);
    if (!v.ok) { setSlugError(v.reason); return; }
    if (RESERVED_SLUGS.has(v.slug)) { setSlugError("This URL is reserved. Please choose another."); return; }
    const dup = publishedInvitations.some((e) => e.slug.toLowerCase() === v.slug && e.templateId !== template.id);
    if (dup) { setSlugError("This slug is already used by another published invitation."); return; }
    const next: LocalPublishState = { ...local, slug: v.slug, status: local.status === "pending" ? "pending" : "draft" };
    setLocal(next);
    writeLocal(template.id, next);
    setSlugInput(v.slug);
    setSlugError("");
    setEditingSlug(false);
  };

  const copy = async (text: string, setState: (v: "idle" | "done" | "error") => void) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        setState("done");
        window.setTimeout(() => setState("idle"), 1500);
        return;
      }
    } catch { /* fallback */ }
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      setState(ok ? "done" : "error");
      window.setTimeout(() => setState("idle"), 1500);
    } catch {
      setState("error");
      window.setTimeout(() => setState("idle"), 1500);
    }
  };

  const buildRequest = () => ({
    kind: "invitation-approval-request",
    slug: savedSlug || currentSlug,
    templateId: template.id,
    templateTitle: template.title,
    previewPath: template.previewPath,
    livePath: template.livePath,
    data: draft,
    config: {
      templateId: template.id,
      engine: template.engine,
      category: template.category,
      schema: template.engine,
    },
    requestedAt: new Date().toISOString(),
  });

  const requestApproval = () => {
    const v = validateSlug(slugInput || local.slug);
    if (!v.ok) { setSlugError(v.reason); setEditingSlug(true); return; }
    const dup = publishedInvitations.some((e) => e.slug.toLowerCase() === v.slug && e.templateId !== template.id);
    if (dup) { setSlugError("This slug is already used by another published invitation."); setEditingSlug(true); return; }
    const next: LocalPublishState = { slug: v.slug, status: "pending", requestedAt: new Date().toISOString() };
    setLocal(next);
    writeLocal(template.id, next);
    setSlugInput(v.slug);
    setEditingSlug(false);
    setSlugError("");
  };

  const downloadJson = () => {
    const payload = buildRequest();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `approval-request-${payload.slug || template.id}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
  };

  const statusBadge = (s: Status) => {
    const m = statusMeta(s);
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[0.52rem] uppercase tracking-[0.1em] ${m.tone}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />
        {m.label}
      </span>
    );
  };

  return (
    <div>
      <h2 className="font-serif text-xl text-ivory">Link</h2>
      <p className="mt-1.5 text-[0.7rem] font-light leading-relaxed text-ivory/45">
        Set your custom invitation URL, share it, and request admin approval for publishing.
      </p>

      <p className="mt-5 text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">Custom invitation URL</p>
      <div className="mt-2 rounded-xl border border-white/10 bg-white/[0.03] p-3">
        <label className="block text-[0.56rem] text-ivory/45" htmlFor="slug-input">URL slug</label>
        <div className="mt-1.5 flex items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center rounded-lg border border-white/10 bg-[#0d1411] px-2.5 py-2">
            <span className="shrink-0 text-[0.6rem] text-ivory/30">{domain}/</span>
            <input
              id="slug-input"
              value={slugInput}
              onChange={(e) => { setSlugInput(e.target.value); setSlugError(""); }}
              onFocus={() => setEditingSlug(true)}
              placeholder="ayesha-zeeshan"
              aria-label="Custom URL slug"
              className="min-w-0 flex-1 bg-transparent text-[0.66rem] text-ivory/80 outline-none placeholder:text-ivory/20"
            />
          </div>
          {!editingSlug && savedSlug ? (
            <button type="button" onClick={() => setEditingSlug(true)} className="flex h-9 shrink-0 items-center gap-1 rounded-lg border border-white/15 px-2.5 text-[0.52rem] uppercase tracking-[0.08em] text-ivory/70 hover:border-[#D9A441]/60 hover:text-ivory">
              <Pencil className="h-3 w-3" /> Edit
            </button>
          ) : (
            <button type="button" onClick={saveSlug} className="flex h-9 shrink-0 items-center gap-1 rounded-lg border border-[#D9A441]/40 bg-[#D9A441]/10 px-2.5 text-[0.52rem] uppercase tracking-[0.08em] text-[#D9A441] hover:bg-[#D9A441]/15">
              <Save className="h-3 w-3" /> Save
            </button>
          )}
        </div>
        <p className="mt-2 text-[0.58rem] text-ivory/35">Live preview: <span className="text-ivory/60">{origin ? slugToUrl(origin, currentSlug || "your-custom-url") : `https://yourdomain.com/${currentSlug || "your-custom-url"}`}</span></p>
        {slugError ? <p className="mt-1.5 text-[0.58rem] text-[#e07a6a]">{slugError}</p> : null}
        {!slugError && duplicateInRegistry ? <p className="mt-1.5 text-[0.58rem] text-[#e07a6a]">This slug is already used by another published invitation.</p> : null}
        {!slugError && !duplicateInRegistry && currentSlug && !validation.ok ? <p className="mt-1.5 text-[0.58rem] text-ivory/35">{validation.reason}</p> : null}
      </div>

      <p className="mt-5 text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">Share link</p>
      <div className="mt-2 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
        <Link2 className="h-3.5 w-3.5 shrink-0 text-[#D9A441]" />
        <input
          readOnly
          value={savedSlug ? url : "Save a custom slug to generate your link"}
          aria-label="Invitation link"
          onFocus={(event) => event.target.select()}
          className="min-w-0 flex-1 truncate bg-transparent text-[0.66rem] text-ivory/70 outline-none"
        />
        <button
          type="button"
          onClick={() => savedSlug && void copy(url, setCopied)}
          disabled={!savedSlug}
          aria-label="Copy invitation link"
          className="flex h-7 shrink-0 items-center gap-1 rounded-md border border-white/15 px-2 text-[0.52rem] uppercase tracking-[0.08em] text-ivory/70 transition hover:border-[#D9A441]/60 hover:text-ivory disabled:cursor-not-allowed disabled:opacity-40"
        >
          {copied === "done" ? <Check className="h-3 w-3 text-[#7f9279]" /> : <Copy className="h-3 w-3" />}
          {copied === "done" ? "Copied" : copied === "error" ? "Failed" : "Copy"}
        </button>
      </div>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => { if (!savedSlug) e.preventDefault(); }}
        aria-disabled={!savedSlug}
        className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[0.6rem] uppercase tracking-[0.1em] transition ${savedSlug ? "bg-[#25D366] text-[#08301a] hover:brightness-105" : "cursor-not-allowed bg-white/[0.06] text-ivory/35"}`}
      >
        <MessageCircle className="h-3.5 w-3.5" /> Share on WhatsApp
      </a>
      {!canShare && savedSlug ? (
        <p className="mt-2 text-[0.58rem] leading-relaxed text-ivory/35">WhatsApp sharing is available now, but this custom URL will only work publicly after admin approval and deployment.</p>
      ) : null}

      <p className="mt-5 text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">Link preview</p>
      <div className="mt-2 overflow-hidden rounded-xl border border-white/10 bg-[#0d1411]">
        <div className="flex gap-3 p-3">
          <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-md bg-white/[0.04]">
            <Image src={template.cover} alt="" fill sizes="48px" className="object-cover" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[0.7rem] text-ivory/85">{names}</p>
            <p className="mt-0.5 line-clamp-2 text-[0.6rem] text-ivory/45">
              {template.title} · {template.category} invitation
            </p>
            <p className="mt-1 truncate text-[0.5rem] uppercase tracking-[0.1em] text-ivory/30">{savedSlug ? url.replace(/^https?:\/\//, "") : `${domain}/your-custom-url`}</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-white/8 px-3 py-2">
          {statusBadge(status)}
          <span className="text-[0.5rem] uppercase tracking-[0.08em] text-ivory/25">{status === "approved" ? "Public" : "Not public"}</span>
        </div>
      </div>

      <p className="mt-5 text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">Publishing</p>
      <div className="mt-2 rounded-xl border border-[#D9A441]/30 bg-[#D9A441]/[0.06] px-3 py-3">
        <div className="flex items-start justify-between gap-3">
          <p className="flex items-center gap-1.5 text-[0.62rem] text-ivory/75">
            <Send className="h-3 w-3 text-[#D9A441]" /> Publishing status
          </p>
          {statusBadge(status)}
        </div>
        <p className="mt-2 text-[0.6rem] leading-relaxed text-ivory/45">{meta.note}</p>
        <p className="mt-2 text-[0.55rem] leading-relaxed text-ivory/30">
          No payment is charged here. Public publishing is code-managed by admin after review.
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={requestApproval}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#D9A441] px-3 py-2 text-[0.56rem] uppercase tracking-[0.08em] text-[#1a1408] transition hover:brightness-105"
          >
            <Globe className="h-3 w-3" /> {local.status === "pending" ? "Update request" : "Request approval"}
          </button>
          <button
            type="button"
            onClick={() => { const payload = JSON.stringify(buildRequest(), null, 2); void copy(payload, setCopiedReq); }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-[0.56rem] uppercase tracking-[0.08em] text-ivory/70 transition hover:border-[#D9A441]/50 hover:text-ivory"
          >
            {copiedReq === "done" ? <Check className="h-3 w-3 text-[#7f9279]" /> : <Copy className="h-3 w-3" />}
            {copiedReq === "done" ? "Copied" : "Copy request"}
          </button>
          <button
            type="button"
            onClick={downloadJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-[0.56rem] uppercase tracking-[0.08em] text-ivory/70 transition hover:border-[#D9A441]/50 hover:text-ivory"
          >
            <Download className="h-3 w-3" /> Download JSON
          </button>
        </div>

        {local.requestedAt ? (
          <p className="mt-2 text-[0.52rem] text-ivory/30">Last request: {new Date(local.requestedAt).toLocaleString()}</p>
        ) : null}
        <p className="mt-2 text-[0.55rem] leading-relaxed text-ivory/30">
          Admin publishes by adding the exported request to <code className="text-ivory/45">src/data/published-invitations.ts</code> and deploying.
        </p>
      </div>
    </div>
  );
}
