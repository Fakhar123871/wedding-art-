"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import type { HtmlTemplateEntry } from "@/data/html-templates";
import {
  addItem,
  buildSchemaDefaults,
  detectMigration,
  localStorageDraftStorage,
  mergeDraft,
  migrateClassicDraft,
  nextDraftStorage,
  parseStoredDraft,
  removeItem,
} from "@/lib/html-draft";
import type { MigrationView } from "@/lib/html-draft";
import { applySchemaTargets } from "@/lib/dom-bridge";
import { setJsonPath, getJsonPath } from "@/lib/json-path";
import type { JsonObject, JsonValue } from "@/lib/json-path";
import { EditorHeader } from "./EditorHeader";
import { EditorRail, MobileTabBar } from "./EditorRail";
import { EditorWorkspace } from "./EditorWorkspace";
import { PageRail } from "./PageRail";
import { ContentPanel } from "./ContentPanel";
import { StylePanel } from "./StylePanel";
import { MusicPanel } from "./MusicPanel";
import { SharePanel } from "./SharePanel";
import { pageKind, findFieldMeta } from "./page-settings";
import { applyCardStyle, cardStyleOf } from "./card-styles";
import type { EditorTab, InvitationPage, PreviewDevice, SaveState } from "./types";

const SAVE_DEBOUNCE_MS = 700;

/**
 * New HTML editor shell. The draft pipeline reuses the existing storage
 * helpers (html-draft.ts) under the isolated key
 * `invitation-arts-html-next:<id>`, plus the preview route (`?draft=next`),
 * the DOM bridge and the classic-draft migration (Phase 10); only the
 * presentation is new.
 */
export function NextEditorClient({ template }: { template: HtmlTemplateEntry }) {
  const defaults = useMemo(() => buildSchemaDefaults(template.schema), [template.schema]);

  const [tab, setTab] = useState<EditorTab>("contents");
  const [device, setDevice] = useState<PreviewDevice>("phone");
  const [fullscreen, setFullscreen] = useState(false);
  const [outlines, setOutlines] = useState(true);
  const [pages, setPages] = useState<InvitationPage[]>([]);
  const [page, setPage] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  /** Field opened by clicking editable text in the preview. */
  const [editing, setEditing] = useState<{
    path: string;
    label: string;
    value: string;
    multiline: boolean;
  } | null>(null);
  const [draft, setDraft] = useState<JsonObject>(defaults);
  const [loaded, setLoaded] = useState(false);
  /** Classic-draft migration status shown in the Contents panel. */
  const [migration, setMigration] = useState<MigrationView>({ kind: "none" });

  const frameRef = useRef<HTMLIFrameElement>(null);
  const dirtyRef = useRef(false);
  const draftRef = useRef(draft);
  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  /* ---------------- draft load (isolated key, same format as the old editor) ---------------- */
  const refreshMigration = useCallback(() => {
    setMigration(
      detectMigration(
        localStorageDraftStorage.read(template.id),
        nextDraftStorage.read(template.id),
      ),
    );
  }, [template.id]);

  useEffect(() => {
    const stored = parseStoredDraft(nextDraftStorage.read(template.id));
    if (stored) {
      setDraft(mergeDraft(defaults, stored));
      setSaveState("saved");
    }
    refreshMigration();
    setLoaded(true);
  }, [template.id, defaults, refreshMigration]);

  /* ---------------- preview reload (existing mechanism) ---------------- */
  const reloadPreview = useCallback(() => {
    const frame = frameRef.current;
    const win = frame?.contentWindow;
    if (!frame || !win) return;
    const hash = page > 0 ? `#page${page + 1}` : "#open";
    try {
      if (win.location.hash !== hash) win.location.hash = hash;
      win.location.reload();
    } catch {
      frame.src = `${template.previewPath}${hash}`;
    }
  }, [page, template.previewPath]);

  /* ---------------- debounced save + reload ---------------- */
  useEffect(() => {
    if (!loaded || !dirtyRef.current) return;
    const timer = window.setTimeout(() => {
      try {
        nextDraftStorage.write(template.id, JSON.stringify(draft));
        setSaveState("saved");
      } catch {
        setSaveState("error");
      }
      reloadPreview();
    }, SAVE_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [draft, loaded, template.id, reloadPreview]);

  /* ---------------- DOM overlay projection ---------------- */
  useEffect(() => {
    const doc = frameRef.current?.contentDocument;
    if (!doc) return;
    applySchemaTargets(doc, template.schema, draft);
    applyCardStyle(doc, cardStyleOf(draft));
  }, [draft, template.schema]);

  /* ---------------- mutations ---------------- */
  const handleField = useCallback((path: string, value: JsonValue) => {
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

  const handleAdd = useCallback((path: string, item: JsonObject) => {
    dirtyRef.current = true;
    setDraft((prev) => {
      try {
        return addItem(prev, path, item);
      } catch (error) {
        console.error("HTML editor: add item failed", path, error);
        return prev;
      }
    });
  }, []);

  const handleRemove = useCallback((path: string, index: number) => {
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

  /* ---------------- read the real pages from the deck ---------------- */
  const handleLoaded = useCallback(() => {
    const doc = frameRef.current?.contentDocument;
    const deck = doc?.getElementById("deck");
    if (!doc || !deck) return;
    applySchemaTargets(doc, template.schema, draftRef.current);
    applyCardStyle(doc, cardStyleOf(draftRef.current));
    const label = (element: Element, index: number) => {
      const pick = (selector: string) => element.querySelector(selector)?.textContent?.trim();
      return pick(".fn") || pick(".k") || pick(".mon") || pick(".h") || pick(".greet") || `Page ${index + 1}`;
    };
    const next = Array.from(deck.children).map((element, index) => ({
      index,
      label: label(element, index),
      kind: pageKind(element),
    }));
    setPages(next);
    setPage((current) => (current < next.length ? current : 0));
  }, [template.schema]);

  const selectPage = useCallback((index: number) => {
    setPage(index);
    const deck = frameRef.current?.contentDocument?.getElementById("deck");
    const target = deck?.children[index] as HTMLElement | undefined;
    if (deck && target) deck.scrollTop = target.offsetTop;
  }, []);

  /** Clear only this template's new-editor draft; the old editor's key is never touched. */
  const resetDraft = useCallback(() => {
    nextDraftStorage.clear(template.id);
    refreshMigration(); // the classic draft may offer itself for import again
    dirtyRef.current = false;
    setDraft(defaults);
    setSaveState("idle");
    setEditing(null);
    reloadPreview();
  }, [defaults, refreshMigration, reloadPreview, template.id]);

  /**
   * Copies the classic editor's draft into this editor (Phase 10).
   * User-triggered, never automatic: it runs only while this editor has
   * no draft, it never writes the classic key, and every failure is
   * surfaced as a status instead of partial data.
   */
  const importClassic = useCallback(() => {
    const outcome = migrateClassicDraft({
      schema: template.schema,
      defaults,
      templateId: template.id,
      classic: localStorageDraftStorage,
      next: nextDraftStorage,
    });
    if (outcome.kind !== "migrated") {
      setMigration(outcome);
      return;
    }
    // The imported draft is already persisted — load it without marking
    // the editor dirty, so no automatic save can rewrite it.
    dirtyRef.current = false;
    setDraft(outcome.draft);
    setSaveState("saved");
    setMigration({ kind: "migrated" });
    reloadPreview();
  }, [defaults, reloadPreview, template.id, template.schema]);

  // Click-to-edit: the preview posts only elements marked with
  // data-ia-field; decorative text is never sent.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow) return;
      const payload = event.data as { type?: string; path?: unknown } | null;
      if (!payload || payload.type !== "ia:edit" || typeof payload.path !== "string") return;
      const meta = findFieldMeta(template.schema, payload.path);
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
  }, [template.schema]);

  // The preview iframe can finish loading before hydration attaches onLoad,
  // which would leave the page list empty. Retry briefly until the deck exists.
  useEffect(() => {
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      const deck = frameRef.current?.contentDocument?.getElementById("deck");
      if (deck && deck.children.length > 0) {
        handleLoaded();
        window.clearInterval(timer);
      } else if (tries > 25) {
        window.clearInterval(timer);
      }
    }, 400);
    return () => window.clearInterval(timer);
  }, [handleLoaded]);

  /* ---------------- fullscreen ---------------- */
  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullscreen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [fullscreen]);

  const activeLabel = pages[page]?.label ?? null;

  const panel =
    tab === "contents" ? (
      <ContentPanel
        template={template}
        pages={pages}
        page={page}
        onSelect={selectPage}
        draft={draft}
        onField={handleField}
        onAdd={handleAdd}
        onRemove={handleRemove}
        onReset={resetDraft}
        migration={migration}
        onImportClassic={importClassic}
      />
    ) : tab === "design" ? (
      <StylePanel
        template={template}
        draft={draft}
        onField={handleField}
        onAdd={handleAdd}
        onRemove={handleRemove}
      />
    ) : tab === "music" ? (
      <MusicPanel
        template={template}
        draft={draft}
        onField={handleField}
        onAdd={handleAdd}
        onRemove={handleRemove}
      />
    ) : (
      <SharePanel template={template} draft={draft} />
    );

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#141210] font-sans text-ivory">
      <EditorHeader template={template} saveState={saveState} />

      <div className="flex min-h-0 flex-1">
        <EditorRail tab={tab} onChange={setTab} />

        <aside data-editor-panel="" className="hidden w-[320px] shrink-0 overflow-y-auto border-r border-white/10 bg-[#171513] p-4 lg:block">
          {panel}
        </aside>

        <EditorWorkspace
          template={template}
          device={device}
          onDeviceChange={setDevice}
          outlines={outlines}
          onOutlinesChange={setOutlines}
          fullscreen={fullscreen}
          onFullscreenChange={setFullscreen}
          pageLabel={activeLabel}
          frameRef={frameRef}
          onLoaded={handleLoaded}
        />

        <PageRail pages={pages} page={page} onSelect={selectPage} />
      </div>

      <MobileTabBar
        tab={tab}
        onChange={(next) => {
          setTab(next);
          setSheetOpen(true);
        }}
      />

      {sheetOpen && (
        <div data-editor-sheet="" className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close panel" onClick={() => setSheetOpen(false)} className="absolute inset-0 bg-black/60" />
          <div className="absolute inset-x-0 bottom-0 max-h-[72vh] overflow-y-auto rounded-t-2xl border-t border-white/10 bg-[#171513] p-4 pb-24 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[0.52rem] uppercase tracking-[0.16em] text-ivory/40">{tab}</p>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="Close panel"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/12 text-ivory/60"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            {panel}
          </div>
        </div>
      )}

      {editing && (
        <div
          data-click-edit=""
          className="fixed inset-x-4 bottom-20 z-[110] mx-auto max-w-md rounded-xl border border-[#D9A441]/40 bg-[#1d1915] p-3.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] lg:bottom-6"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-[0.55rem] uppercase tracking-[0.16em] text-ivory/45">{editing.label}</p>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Close"
              className="text-ivory/40 transition hover:text-ivory"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          {editing.multiline ? (
            <textarea
              autoFocus
              rows={3}
              value={editing.value}
              onChange={(event) => setEditing({ ...editing, value: event.target.value })}
              onKeyDown={(event) => {
                if (event.key === "Escape") setEditing(null);
              }}
              className="mt-2 w-full resize-y rounded-lg border border-white/12 bg-[#141110] px-3 py-2 text-[0.72rem] text-ivory outline-none focus:border-[#D9A441]/60"
            />
          ) : (
            <input
              autoFocus
              value={editing.value}
              onChange={(event) => setEditing({ ...editing, value: event.target.value })}
              onKeyDown={(event) => {
                if (event.key === "Escape") setEditing(null);
                if (event.key === "Enter") {
                  handleField(editing.path, editing.value);
                  setEditing(null);
                }
              }}
              className="mt-2 w-full rounded-lg border border-white/12 bg-[#141110] px-3 py-2 text-[0.72rem] text-ivory outline-none focus:border-[#D9A441]/60"
            />
          )}
          <div className="mt-2.5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="h-7 rounded-md px-2.5 text-[0.55rem] uppercase tracking-[0.1em] text-ivory/50 transition hover:text-ivory"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                handleField(editing.path, editing.value);
                setEditing(null);
              }}
              className="h-7 rounded-md bg-[#8E1B3A] px-3 text-[0.55rem] uppercase tracking-[0.1em] text-white transition hover:bg-[#74152f]"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
