"use client";

/**
 * InvitationArts-style HTML invitation editor (Phase 3A Step 3).
 *
 * Left panel  — schema-driven sections with progress navigation.
 * Right panel — the original template served by the preview route,
 *               inside a phone or desktop frame.
 *
 * Preview update architecture:
 *   form change → debounced (700 ms) localStorage write under
 *   `invitation-arts-html-preview:<id>` → iframe reload with `#pageN` /
 *   `#open` hash so invite.js fast-opens on the page the user was on
 *   (intro animation never replays; the injected override script merges
 *   the draft over the template defaults). No user data is ever
 *   interpolated into executable JavaScript.
 */

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  Eye,
  ExternalLink,
  Loader2,
  Maximize2,
  Minimize2,
  Monitor,
  Pencil,
  RefreshCw,
  RotateCcw,
  Smartphone,
} from "lucide-react";
import type { HtmlTemplateEntry } from "@/data/html-templates";
import type { HtmlField, HtmlTemplateSchema } from "@/data/html-schemas/haveli";
import { applySchemaTargets } from "@/lib/dom-bridge";
import { getJsonPath, setJsonPath } from "@/lib/json-path";
import type { JsonObject, JsonValue } from "@/lib/json-path";
import {
  addItem,
  buildSchemaDefaults,
  localStorageDraftStorage,
  mergeDraft,
  parseStoredDraft,
  removeItem,
  sectionNavLabels,
  sectionProgress,
} from "@/lib/html-draft";
import { cn } from "@/lib/utils";
import { buttonClasses } from "@/components/ui/Button";
import { SchemaForm } from "@/components/html-editor/SchemaForm";

type SaveStatus = "idle" | "unsaved" | "saving" | "saved" | "error";
type MobileTab = "edit" | "preview";
type PreviewDevice = "phone" | "desktop";

const SAVE_DEBOUNCE_MS = 700;

/** Real phone viewport the template must render at, in CSS pixels. */
const PHONE_FRAME_W = 390;
const PHONE_FRAME_H = 844;
/** Phone bezel border per side — must match the bezel `border-[5px]` class. */
const BEZEL_PX = 5;

/** Layout effect that is a no-op during SSR prerender. */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const STATUS_LABEL: Record<SaveStatus, string> = {
  idle: "Original defaults",
  unsaved: "Unsaved changes",
  saving: "Saving…",
  saved: "Saved",
  error: "Save failed",
};

const STATUS_PILL: Record<SaveStatus, string> = {
  idle: "border-ink/15 text-mist",
  unsaved: "border-gold/50 text-gold-deep",
  saving: "border-ink/20 text-stone",
  saved: "border-sage/60 text-[#4f6b48]",
  error: "border-[#9b3f33]/40 text-[#9b3f33]",
};

const STATUS_DOT: Record<SaveStatus, string> = {
  idle: "bg-mist",
  unsaved: "bg-gold animate-pulse",
  saving: "bg-mist animate-pulse",
  saved: "bg-sage",
  error: "bg-[#9b3f33]",
};

/**
 * Page index (0-based) of the invitation deck's current scroll position,
 * or `null` when the deck has no layout yet (hidden iframe, no pages) —
 * invite.js jumps pages with exactly this `deck.scrollTop = page.offsetTop`
 * mapping, so mirroring it keeps the editor on the user's page.
 */
function readPageIndex(win: Window): number | null {
  try {
    const deck = win.document.getElementById("deck");
    if (!deck || deck.children.length === 0) return null;
    if ((deck.children[0] as HTMLElement).offsetHeight === 0) return null; // display:none
    const top = deck.scrollTop;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < deck.children.length; i++) {
      const dist = Math.abs((deck.children[i] as HTMLElement).offsetTop - top);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    return best;
  } catch {
    return null;
  }
}

type NavItem = {
  index: number;
  id: string;
  label: string;
  progress: { filled: number; total: number; ratio: number };
};

/**
 * Resolves a data path from the preview (`events[0].schedule[1].label`)
 * back to the schema field that describes it. Repeat indices are
 * stripped: the schema describes one row.
 */
function findFieldMeta(schema: HtmlTemplateSchema, dataPath: string): HtmlField | undefined {
  const normalized = dataPath.replace(/\[\d+\]/g, "");
  for (const section of schema.sections) {
    if (section.kind === "fields") {
      const field = section.fields.find((item) => item.path === normalized);
      if (field) return field;
      continue;
    }
    const base = section.path;
    if (normalized !== base && !normalized.startsWith(`${base}.`)) continue;
    const rest = normalized.slice(base.length + 1);
    const field = section.itemFields.find((item) => item.path === rest);
    if (field) return field;
    for (const nested of section.itemRepeats ?? []) {
      const nestedBase = `${base}.${nested.path}`;
      if (!normalized.startsWith(`${nestedBase}.`)) continue;
      const nestedField = nested.itemFields.find(
        (item) => item.path === normalized.slice(nestedBase.length + 1),
      );
      if (nestedField) return nestedField;
    }
  }
  return undefined;
}

export function HtmlEditorClient({ template }: { template: HtmlTemplateEntry }) {
  const { id: templateId, schema, previewPath, title, category } = template;

  const defaults = useMemo(() => buildSchemaDefaults(schema), [schema]);

  const [draft, setDraft] = useState<JsonObject>(defaults);
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [mobileTab, setMobileTab] = useState<MobileTab>("edit");
  const [device, setDevice] = useState<PreviewDevice>("phone");
  const [activeSection, setActiveSection] = useState(0);
  /** Fit scale of the 390x844 phone viewport inside the preview stage. */
  const [scale, setScale] = useState(0);
  /** Preview expanded over the whole window (same iframe, no reload). */
  const [previewFullscreen, setPreviewFullscreen] = useState(false);
  /** Schema field opened by clicking editable text in the preview. */
  const [editing, setEditing] = useState<{
    path: string;
    label: string;
    value: string;
    multiline: boolean;
  } | null>(null);

  const dirtyRef = useRef(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const previewSectionRef = useRef<HTMLElement>(null);
  /** The area the (scaled) phone frame must fit into exactly. */
  const stageRef = useRef<HTMLDivElement>(null);
  /** Mirrors the latest draft for the iframe load handler. */
  const draftRef = useRef(draft);
  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);
  /** Last deck page seen while the preview had layout (survives hiding). */
  const lastPageRef = useRef(0);
  /** Set when a reload was requested while the preview was off-screen. */
  const pendingReloadRef = useRef(false);

  /* ---------------- phone viewport scaling ---------------- */

  /**
   * The invitation must lay out at a real 390x844 phone viewport; the whole
   * viewport is then CSS-transform-scaled to fit the stage exactly. One
   * shared mechanism covers both places the phone preview appears (the
   * desktop editor's Mobile device preview and the small-screen Preview
   * tab) because they are the same stage element.
   */
  const recomputeScale = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    // No layout yet (preview hidden behind the Edit tab): keep the last
    // known scale — ResizeObserver fires again once it is shown.
    if (w < 60 || h < 60) return;
    const next = Math.min(
      (w - BEZEL_PX * 2) / PHONE_FRAME_W,
      (h - BEZEL_PX * 2) / PHONE_FRAME_H,
    );
    setScale((prev) => (Math.abs(prev - next) > 0.001 ? next : prev));
  }, []);

  useIsoLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    recomputeScale();
    const observer = new ResizeObserver(recomputeScale);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [recomputeScale]);

  // Full-screen preview: Escape returns to the editor and the page behind
  // must not scroll while the overlay is open.
  useEffect(() => {
    if (!previewFullscreen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreviewFullscreen(false);
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [previewFullscreen]);

  // Click-to-edit: the preview iframe posts only elements it marked with
  // data-ia-field; the editor resolves them to schema fields and opens the
  // popup. Decorative text is never sent.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow) return;
      const payload = event.data as { type?: string; path?: unknown } | null;
      if (!payload || payload.type !== "ia:edit" || typeof payload.path !== "string") return;
      const meta = findFieldMeta(schema, payload.path);
      if (!meta) return;
      const value = getJsonPath(draftRef.current, payload.path);
      setEditing({
        path: payload.path,
        label: meta.label,
        multiline: meta.type === "textarea",
        value: typeof value === "string" ? value : value === undefined || value === null ? "" : String(value),
      });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [schema]);

  /* ---------------- preview reload ---------------- */

  const reloadPreview = useCallback(() => {
    // On mobile the preview lives behind the Preview tab; a display:none
    // iframe has no layout, so neither our measurement nor invite.js's own
    // #pageN jump could work. Defer until the preview is on screen.
    const section = previewSectionRef.current;
    if (section && section.getClientRects().length === 0) {
      pendingReloadRef.current = true;
      return;
    }
    const frame = frameRef.current;
    if (!frame) return;
    const win = frame.contentWindow;
    if (!win) return;
    // Only act once the preview has actually navigated to our route
    // (about:blank during the very first load — the pending load will
    // pick up the freshly written draft anyway).
    let onRoute = false;
    try {
      onRoute = win.location.pathname === previewPath;
    } catch {
      onRoute = false;
    }
    if (!onRoute) return;

    // Where is the user inside the invitation? Live measurement when the
    // preview is on screen, otherwise the last page seen while it was.
    const page = readPageIndex(win) ?? lastPageRef.current;
    const hash = page > 0 ? `#page${page + 1}` : "#open";

    try {
      // Fragment-only changes do not reload by themselves: set the hash,
      // then reload so invite.js fast-opens on the same page.
      if (win.location.hash !== hash) win.location.hash = hash;
      win.location.reload();
    } catch {
      frame.src = previewPath + hash;
    }
  }, [previewPath]);

  /** Re-attach the deck scroll tracker after every iframe (re)load. */
  const handleFrameLoad = useCallback(() => {
    const win = frameRef.current?.contentWindow;
    if (!win) return;
    try {
      // Re-apply DOM-bound fields (colour, font, image, custom text) so a
      // reload never loses an overlay edit.
      applySchemaTargets(win.document, schema, draftRef.current);
      const deck = win.document.getElementById("deck");
      if (!deck) return;
      const sync = () => {
        const page = readPageIndex(win);
        if (page !== null) lastPageRef.current = page;
      };
      deck.addEventListener("scroll", sync, { passive: true });
      sync();
    } catch {
      /* cross-origin or mid-navigation — ignore */
    }
  }, [schema]);

  // Run a deferred reload as soon as the preview tab is shown.
  useEffect(() => {
    if (mobileTab !== "preview" || !pendingReloadRef.current) return;
    pendingReloadRef.current = false;
    reloadPreview();
  }, [mobileTab, reloadPreview]);

  /* ---------------- draft load ---------------- */

  useEffect(() => {
    const stored = parseStoredDraft(localStorageDraftStorage.read(templateId));
    if (stored) {
      setDraft(mergeDraft(defaults, stored));
      setStatus("saved"); // a valid local draft was restored
    }
    setLoaded(true);
    // defaults is memoised on schema — stable for this template
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateId]);

  /* ---------------- debounced save + preview reload ---------------- */

  useEffect(() => {
    if (!loaded || !dirtyRef.current) return;
    setStatus("unsaved");
    const timer = window.setTimeout(() => {
      setStatus("saving");
      try {
        localStorageDraftStorage.write(templateId, JSON.stringify(draft));
        setStatus("saved");
      } catch {
        setStatus("error");
      }
      reloadPreview();
    }, SAVE_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [draft, loaded, templateId, reloadPreview]);

  // Project the draft onto the live preview: every schema-declared target
  // (top-level, repeat and nested repeat fields) is re-applied on change.
  useEffect(() => {
    const doc = frameRef.current?.contentDocument;
    if (!doc) return;
    applySchemaTargets(doc, schema, draft);
  }, [draft, schema]);

  /* ---------------- mutations ---------------- */

  const handleFieldChange = useCallback((path: string, value: JsonValue) => {
    dirtyRef.current = true;
    setDraft((prev) => {
      try {
        return setJsonPath(prev, path, value);
      } catch (error) {
        console.error("HTML editor: field update failed", path, error);
        return prev;
      }
    });
  }, []);

  const handleAddItem = useCallback((path: string, newItem: JsonObject) => {
    dirtyRef.current = true;
    setDraft((prev) => {
      try {
        return addItem(prev, path, newItem);
      } catch (error) {
        console.error("HTML editor: add item failed", path, error);
        return prev;
      }
    });
  }, []);

  const handleRemoveItem = useCallback((path: string, index: number) => {
    dirtyRef.current = true;
    setDraft((prev) => {
      try {
        return removeItem(prev, path, index);
      } catch (error) {
        console.error("HTML editor: remove item failed", path, index, error);
        return prev;
      }
    });
  }, []);

  const handleReset = useCallback(() => {
    const ok = window.confirm(
      "Reset every field back to the original Haveli invitation? Your locally saved draft will be removed.",
    );
    if (!ok) return;
    localStorageDraftStorage.clear(templateId);
    dirtyRef.current = false;
    setDraft(defaults);
    setStatus("idle");
    reloadPreview();
  }, [templateId, defaults, reloadPreview]);

  /* ---------------- section navigation ---------------- */

  const navItems: NavItem[] = useMemo(() => {
    const labels = sectionNavLabels(schema);
    return schema.sections.map((section, index) => ({
      index,
      id: `html-sec-${index}`,
      label: labels[index],
      progress: sectionProgress(section, draft),
    }));
  }, [schema, draft]);

  const overall = useMemo(() => {
    if (navItems.length === 0) return { done: 0, ratio: 0 };
    const done = navItems.filter((item) => item.progress.ratio >= 1).length;
    const ratio = navItems.reduce((sum, item) => sum + item.progress.ratio, 0) / navItems.length;
    return { done, ratio };
  }, [navItems]);

  const scrollToSection = useCallback((index: number) => {
    const container = formRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(`#html-sec-${index}`);
    if (!target) return;
    const top =
      target.getBoundingClientRect().top -
      container.getBoundingClientRect().top +
      container.scrollTop -
      8;
    container.scrollTo({ top, behavior: "smooth" });
    setActiveSection(index);
  }, []);

  // Scroll spy — highlights the chip of the section in view.
  useEffect(() => {
    const container = formRef.current;
    if (!container) return;
    const count = schema.sections.length;
    let frame = 0;
    const onScroll = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const base = container.getBoundingClientRect().top;
        let active = 0;
        for (let i = 0; i < count; i++) {
          const el = container.querySelector<HTMLElement>(`#html-sec-${i}`);
          if (el && el.getBoundingClientRect().top - base <= 96) active = i;
        }
        setActiveSection(active);
      });
    };
    container.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      container.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [schema.sections]);

  /* ---------------- render ---------------- */

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-ivory text-ink">
      {/* ---------- header ---------- */}
      <header className="relative z-30 flex h-[60px] shrink-0 items-center justify-between gap-2 border-b border-ink/10 bg-ivory px-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="InvitationArts home">
            <span className="flex h-8 w-8 items-center justify-center border border-gold/60 font-serif text-sm text-gold-deep">
              IA
            </span>
            <span className="hidden font-serif text-lg text-ink sm:block">InvitationArts</span>
          </Link>
          <span className="hidden h-6 w-px bg-ink/10 sm:block" />
          <Link
            href="/gallery"
            className="hidden items-center gap-1 text-[0.55rem] uppercase tracking-[0.14em] text-mist transition hover:text-ink md:flex"
          >
            <ChevronLeft className="h-3 w-3" /> Gallery
          </Link>
          <span className="hidden h-6 w-px bg-ink/10 md:block" />
          <div className="min-w-0">
            <p className="truncate font-serif text-[0.95rem] leading-tight text-ink sm:text-base">
              {title}
            </p>
            <p className="flex items-center gap-1.5 truncate text-[0.48rem] uppercase tracking-[0.14em] text-mist">
              <span>{category}</span>
              <span aria-hidden="true">·</span>
              <span className={status === "idle" ? "text-mist" : STATUS_PILL[status].split(" ")[1]}>
                {STATUS_LABEL[status]}
              </span>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span
            role="status"
            title={STATUS_LABEL[status]}
            className={cn(
              "flex h-8 items-center gap-1.5 border px-2 font-sans text-[0.5rem] uppercase tracking-[0.12em] sm:px-2.5 sm:text-[0.55rem]",
              STATUS_PILL[status],
            )}
          >
            <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", STATUS_DOT[status])} aria-hidden="true" />
            <span className="hidden sm:inline">{STATUS_LABEL[status]}</span>
          </span>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset to original invitation"
            className={buttonClasses({ variant: "ghost", size: "sm", className: "h-8 px-2 sm:px-2.5" })}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </header>

      {/* ---------- panels ---------- */}
      <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[minmax(400px,460px)_1fr]">
        {/* left: form */}
        <aside
          className={cn(
            "min-h-0 flex-1 flex-col border-r border-ink/10 bg-paper/40",
            mobileTab === "edit" ? "flex" : "hidden",
            "lg:flex",
          )}
        >
          {/* progress strip */}
          <div className="shrink-0 border-b border-ink/10 px-4 py-3">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-serif text-[1.05rem] leading-none text-ink">Your invitation</p>
              <p className="shrink-0 font-sans text-[0.52rem] uppercase tracking-[0.16em] text-stone tabular-nums">
                {overall.done}/{navItems.length} sections
              </p>
            </div>
            <div className="mt-2.5 h-[3px] w-full overflow-hidden bg-ink/10">
              <div
                className="h-full bg-gold transition-[width] duration-500"
                style={{ width: `${Math.round(overall.ratio * 100)}%` }}
              />
            </div>
          </div>

          {/* section chips */}
          <nav aria-label="Invitation sections" className="shrink-0 border-b border-ink/10 px-3 py-2.5">
            <div className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {navItems.map((item) => {
                const active = activeSection === item.index;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.index)}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "shrink-0 border px-2.5 py-1.5 text-left transition-colors duration-200",
                      active
                        ? "border-ink bg-ink text-ivory"
                        : "border-ink/15 bg-white/70 text-stone hover:border-ink/40 hover:text-ink",
                    )}
                  >
                    <span className="block whitespace-nowrap font-sans text-[0.55rem] uppercase tracking-[0.13em]">
                      {item.label}
                    </span>
                    <span
                      className={cn(
                        "mt-1.5 block h-[2px] w-full",
                        active ? "bg-ivory/30" : "bg-ink/10",
                      )}
                    >
                      <span
                        className={cn(
                          "block h-full transition-[width] duration-500",
                          active ? "bg-ivory" : "bg-gold",
                        )}
                        style={{ width: `${Math.round(item.progress.ratio * 100)}%` }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* form */}
          <div
            ref={formRef}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-10 pt-5"
          >
            {loaded ? (
              <SchemaForm
                schema={schema}
                draft={draft}
                onFieldChange={handleFieldChange}
                onAddItem={handleAddItem}
                onRemoveItem={handleRemoveItem}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                <Loader2 className="h-5 w-5 animate-spin text-gold" aria-hidden="true" />
                <p className="font-serif text-sm italic text-stone">Opening your draft…</p>
              </div>
            )}
          </div>
        </aside>

        {/* right: live preview */}
        <section
          ref={previewSectionRef}
          className={cn(
            "min-h-0 flex-1 flex-col bg-cream/40",
            mobileTab === "preview" ? "flex" : "hidden",
            "lg:flex",
            previewFullscreen && "fixed inset-0 z-[100] flex bg-ivory",
          )}
        >
          <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-ink/10 bg-ivory px-3">
            <p className="flex items-center gap-2 font-sans text-[0.55rem] uppercase tracking-[0.16em] text-stone">
              <span className="h-1.5 w-1.5 rounded-full bg-sage" aria-hidden="true" />
              Live preview
            </p>
            <div className="flex items-center gap-1.5">
              <div className="flex border border-ink/15" role="group" aria-label="Preview size">
                <button
                  type="button"
                  onClick={() => setDevice("phone")}
                  aria-pressed={device === "phone"}
                  className={cn(
                    "flex h-8 items-center gap-1.5 px-2.5 font-sans text-[0.55rem] uppercase tracking-[0.12em] transition",
                    device === "phone" ? "bg-ink text-ivory" : "text-stone hover:bg-cream",
                  )}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Mobile</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDevice("desktop")}
                  aria-pressed={device === "desktop"}
                  className={cn(
                    "flex h-8 items-center gap-1.5 border-l border-ink/15 px-2.5 font-sans text-[0.55rem] uppercase tracking-[0.12em] transition",
                    device === "desktop" ? "bg-ink text-ivory" : "text-stone hover:bg-cream",
                  )}
                >
                  <Monitor className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Desktop</span>
                </button>
              </div>
              <button
                type="button"
                onClick={reloadPreview}
                aria-label="Refresh preview"
                className="flex h-8 w-8 items-center justify-center border border-ink/15 text-stone transition hover:bg-cream hover:text-ink"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
              <a
                href={previewPath}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open preview in a new tab"
                className="flex h-8 w-8 items-center justify-center border border-ink/15 text-stone transition hover:bg-cream hover:text-ink"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setPreviewFullscreen((value) => !value)}
                aria-label={previewFullscreen ? "Exit full-screen preview" : "Full-screen preview"}
                aria-pressed={previewFullscreen}
                className="flex h-8 w-8 items-center justify-center border border-ink/15 text-stone transition hover:bg-cream hover:text-ink"
              >
                {previewFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          <div className="grid min-h-0 flex-1 overflow-hidden p-3 sm:p-4">
            {/* Measured stage: the scaled phone frame fits it exactly. */}
            <div
              ref={stageRef}
              className="relative flex h-full min-h-0 w-full min-w-0 items-center justify-center"
            >
              <div
                className={cn(
                  "relative overflow-hidden",
                  device === "phone"
                    ? "shrink-0 rounded-[2rem] border-[5px] border-[#241f1a] bg-[#241f1a] shadow-[0_30px_60px_-30px_rgba(29,44,37,0.55)]"
                    : "h-full w-full max-w-[1100px] border border-ink/12 bg-white shadow-card",
                )}
                style={
                  device === "phone"
                    ? {
                        width: PHONE_FRAME_W * scale + BEZEL_PX * 2,
                        height: PHONE_FRAME_H * scale + BEZEL_PX * 2,
                        // Nothing paints until the first measurement lands.
                        visibility: scale > 0 ? undefined : "hidden",
                      }
                    : undefined
                }
              >
                {/* Same-origin, intentionally unsandboxed: the preview must
                    read the shared localStorage draft key. In phone mode the
                    iframe keeps a real 390x844 viewport and is scaled with a
                    CSS transform (origin top left), so the invitation lays
                    out exactly as on a physical phone no matter how narrow
                    the container is. Pointer, touch, scroll and audio all
                    keep working — the browser maps hits through the
                    transform; no overlay is involved. */}
                <iframe
                  ref={frameRef}
                  src={previewPath}
                  title="Live invitation preview"
                  allow="autoplay"
                  onLoad={handleFrameLoad}
                  className="block border-0 bg-white"
                  style={
                    device === "phone"
                      ? {
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: PHONE_FRAME_W,
                          height: PHONE_FRAME_H,
                          transform: `scale(${scale})`,
                          transformOrigin: "top left",
                        }
                      : {
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "100%",
                        }
                  }
                />
              </div>

              {editing && (
                <div className="absolute inset-x-3 bottom-3 z-30 mx-auto max-w-md rounded-xl border border-gold/40 bg-ivory p-3.5 shadow-[0_24px_60px_-25px_rgba(36,33,28,0.5)]">
                  <p className="font-sans text-[0.55rem] uppercase tracking-[0.16em] text-stone">
                    {editing.label}
                  </p>
                  {editing.multiline ? (
                    <textarea
                      autoFocus
                      rows={3}
                      value={editing.value}
                      onChange={(event) => setEditing({ ...editing, value: event.target.value })}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") setEditing(null);
                      }}
                      className="input-lux mt-2 w-full resize-y"
                    />
                  ) : (
                    <input
                      autoFocus
                      value={editing.value}
                      onChange={(event) => setEditing({ ...editing, value: event.target.value })}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") setEditing(null);
                        if (event.key === "Enter") {
                          handleFieldChange(editing.path, editing.value);
                          setEditing(null);
                        }
                      }}
                      className="input-lux mt-2 w-full"
                    />
                  )}
                  <div className="mt-2.5 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      className="h-8 px-3 text-[0.58rem] uppercase tracking-[0.14em] text-stone transition hover:text-ink"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleFieldChange(editing.path, editing.value);
                        setEditing(null);
                      }}
                      className={buttonClasses({
                        variant: "primary",
                        size: "sm",
                        className: "rounded-full bg-[#8E1B3A] hover:bg-[#74152f]",
                      })}
                    >
                      Save
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* ---------- mobile tabs ---------- */}
      <nav
        role="tablist"
        aria-label="Editor mode"
        className="flex shrink-0 border-t border-ink/10 bg-ivory lg:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "edit"}
          onClick={() => setMobileTab("edit")}
          className={cn(
            "flex flex-1 flex-col items-center gap-1 py-2.5 font-sans text-[0.55rem] uppercase tracking-[0.14em] transition-colors",
            mobileTab === "edit" ? "bg-ink text-ivory" : "text-stone hover:text-ink",
          )}
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          Edit
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === "preview"}
          onClick={() => setMobileTab("preview")}
          className={cn(
            "flex flex-1 flex-col items-center gap-1 border-l border-ink/10 py-2.5 font-sans text-[0.55rem] uppercase tracking-[0.14em] transition-colors",
            mobileTab === "preview" ? "bg-ink text-ivory" : "text-stone hover:text-ink",
          )}
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
          Preview
        </button>
      </nav>
    </div>
  );
}
