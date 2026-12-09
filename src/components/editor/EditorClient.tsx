"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  Download,
  Eye,
  Lock,
  PanelLeft,
  PanelRight,
  Redo2,
  Save,
  Sparkles,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { CanvasElement, CanvasState, Template, Texture } from "@/types";
import { buildDefaultCanvas, clamp, downloadInvitation, elementsByRole, formatCurrency, uid } from "@/lib/utils";
import { useStore } from "@/lib/store";
import type { DesignPreset, PalettePreset, TextPreset } from "@/data/editor";
import { InvitationCanvas } from "@/components/invitation/InvitationCanvas";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EditorLeftPanel, type EditorTool } from "@/components/editor/EditorLeftPanel";
import { EditorRightPanel } from "@/components/editor/EditorRightPanel";
import { EditorPreviewModal } from "@/components/editor/EditorPreviewModal";

type Snapshot = { past: CanvasState[]; future: CanvasState[] };

export function EditorClient({ template }: { template: Template }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const draftParam = searchParams.get("draft");
  const { getDraft, hydrated, saveDraft, isPurchased, toast } = useStore();

  const [canvas, setCanvas] = useState<CanvasState>(() => {
    const draft = draftParam ? getDraft(draftParam) : undefined;
    const source = draft?.canvas ?? buildDefaultCanvas(template);
    return { ...source, variant: source.variant ?? template.theme.variant };
  });
  const canvasRef = useRef(canvas);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tool, setTool] = useState<EditorTool>("text");
  const [musicId, setMusicId] = useState(() => {
    const draft = draftParam ? getDraft(draftParam) : undefined;
    return draft?.musicId ?? "golden-hour";
  });
  const [draftId, setDraftId] = useState<string | undefined>(() => (draftParam ? getDraft(draftParam)?.id : undefined));
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [mobilePanel, setMobilePanel] = useState<"tools" | "properties" | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [lockedOpen, setLockedOpen] = useState(false);
  const [historyAvailable, setHistoryAvailable] = useState({ undo: false, redo: false });

  const history = useRef<Snapshot>({ past: [], future: [] });
  const lastHistory = useRef<{ key: string; time: number }>({ key: "", time: 0 });
  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    rect: DOMRect;
    moved: boolean;
  } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRefEl = useRef<HTMLDivElement>(null);
  const draftApplied = useRef(false);

  const purchased = isPurchased(template.id);
  const selected = canvas.elements.find((element) => element.id === selectedId) ?? null;

  useEffect(() => {
    canvasRef.current = canvas;
  }, [canvas]);

  useEffect(() => {
    if (!hydrated || draftApplied.current) return;
    draftApplied.current = true;
    if (!draftParam) return;
    const draft = getDraft(draftParam);
    if (!draft) return;
    const next = { ...draft.canvas, variant: draft.canvas.variant ?? template.theme.variant };
    canvasRef.current = next;
    setCanvas(next);
    setMusicId(draft.musicId);
    setDraftId(draft.id);
    setDirty(false);
    setSaved(true);
    history.current = { past: [], future: [] };
    setHistoryAvailable({ undo: false, redo: false });
  }, [hydrated, draftParam, getDraft, template.theme.variant]);

  const pushSnapshot = useCallback(() => {
    history.current.past.push(canvasRef.current);
    if (history.current.past.length > 60) history.current.past.shift();
    history.current.future = [];
    lastHistory.current = { key: "", time: 0 };
    setHistoryAvailable({ undo: true, redo: false });
  }, []);

  const commit = useCallback(
    (updater: CanvasState | ((previous: CanvasState) => CanvasState), historyKey?: string | false) => {
      const previous = canvasRef.current;
      const next = typeof updater === "function" ? updater(previous) : updater;
      if (next === previous) return;
      if (historyKey !== false) {
        const now = Date.now();
        const coalesce =
          typeof historyKey === "string" &&
          historyKey === lastHistory.current.key &&
          now - lastHistory.current.time < 700;
        if (!coalesce) {
          history.current.past.push(previous);
          if (history.current.past.length > 60) history.current.past.shift();
          history.current.future = [];
          setHistoryAvailable({ undo: true, redo: false });
        }
        lastHistory.current = {
          key: typeof historyKey === "string" ? historyKey : "",
          time: now,
        };
      }
      canvasRef.current = next;
      setCanvas(next);
      setDirty(true);
      setSaved(false);
    },
    [],
  );

  const undo = useCallback(() => {
    const previous = history.current.past.pop();
    if (!previous) return;
    history.current.future.push(canvasRef.current);
    canvasRef.current = previous;
    setCanvas(previous);
    setDirty(true);
    setSaved(false);
    setHistoryAvailable({
      undo: history.current.past.length > 0,
      redo: history.current.future.length > 0,
    });
  }, []);

  const redo = useCallback(() => {
    const next = history.current.future.pop();
    if (!next) return;
    history.current.past.push(canvasRef.current);
    canvasRef.current = next;
    setCanvas(next);
    setDirty(true);
    setSaved(false);
    setHistoryAvailable({
      undo: history.current.past.length > 0,
      redo: history.current.future.length > 0,
    });
  }, []);

  const updateElement = useCallback(
    (id: string, patch: Partial<CanvasElement>, historyKey?: string | false) => {
      commit(
        (previous) => ({
          ...previous,
          elements: previous.elements.map((element) =>
            element.id === id ? { ...element, ...patch } : element,
          ),
        }),
        historyKey,
      );
    },
    [commit],
  );

  const addElement = useCallback(
    (partial: Omit<Partial<CanvasElement>, "id"> & { type: CanvasElement["type"] }) => {
      const previous = canvasRef.current;
      const maxZ = Math.max(0, ...previous.elements.map((element) => element.z));
      const element: CanvasElement = {
        id: uid("el"),
        x: 50,
        y: 50,
        width: 60,
        rotation: 0,
        opacity: 1,
        z: maxZ + 1,
        fontSize: 2.5,
        fontFamily: "jost",
        fontWeight: 400,
        fontStyle: "normal",
        letterSpacing: 0,
        lineHeight: 1.4,
        color: previous.ink,
        textAlign: "center",
        ...partial,
      };
      commit((current) => ({ ...current, elements: [...current.elements, element] }));
      setSelectedId(element.id);
      toast(`${element.type === "text" ? "Text" : "Element"} added`, "Drag it into place on the canvas.", "info");
      return element.id;
    },
    [commit, toast],
  );

  const deleteElement = useCallback(
    (id: string) => {
      commit((previous) => ({
        ...previous,
        elements: previous.elements.filter((element) => element.id !== id),
      }));
      if (selectedId === id) setSelectedId(null);
      toast("Element removed", "You can undo with ⌘/Ctrl + Z.", "info");
    },
    [commit, selectedId, toast],
  );

  const duplicateElement = useCallback(
    (id: string) => {
      const previous = canvasRef.current;
      const element = previous.elements.find((item) => item.id === id);
      if (!element) return;
      const maxZ = Math.max(0, ...previous.elements.map((item) => item.z));
      const copy: CanvasElement = {
        ...element,
        id: uid("el"),
        role: undefined,
        x: clamp(element.x + 3, 2, 98),
        y: clamp(element.y + 3, 2, 98),
        z: maxZ + 1,
      };
      commit((current) => ({ ...current, elements: [...current.elements, copy] }));
      setSelectedId(copy.id);
      toast("Element duplicated", "A copy has been placed on the canvas.");
    },
    [commit, toast],
  );

  const toggleHidden = useCallback(
    (id: string) => {
      const element = canvasRef.current.elements.find((item) => item.id === id);
      if (!element) return;
      updateElement(id, { hidden: !element.hidden });
    },
    [updateElement],
  );

  const moveLayer = useCallback(
    (id: string, direction: 1 | -1) => {
      commit((previous) => {
        const sorted = [...previous.elements].sort((a, b) => a.z - b.z);
        const index = sorted.findIndex((element) => element.id === id);
        const target = sorted[index + direction];
        if (!target || index < 0) return previous;
        const current = sorted[index];
        return {
          ...previous,
          elements: previous.elements.map((element) => {
            if (element.id === current.id) return { ...element, z: target.z };
            if (element.id === target.id) return { ...element, z: current.z };
            return element;
          }),
        };
      });
    },
    [commit],
  );

  const bringToFront = useCallback(
    (id: string) => {
      const maxZ = Math.max(0, ...canvasRef.current.elements.map((element) => element.z));
      updateElement(id, { z: maxZ + 1 });
    },
    [updateElement],
  );

  const sendToBack = useCallback(
    (id: string) => {
      const minZ = Math.min(0, ...canvasRef.current.elements.map((element) => element.z));
      updateElement(id, { z: minZ - 1 });
    },
    [updateElement],
  );

  const applyPalette = useCallback(
    (palette: PalettePreset) => {
      commit((previous) => {
        const elements = previous.elements.map((element) => {
          let color = element.color;
          if (element.color === previous.ink) color = palette.ink;
          else if (element.color === previous.muted) color = palette.muted;
          else if (element.color === previous.accent) color = palette.accent;
          return { ...element, color };
        });
        return {
          ...previous,
          background: palette.background,
          ink: palette.ink,
          accent: palette.accent,
          muted: palette.muted,
          texture: palette.texture,
          elements,
        };
      });
      toast("Palette applied", "Your canvas now wears a new signature palette.");
    },
    [commit, toast],
  );

  const applyPreset = useCallback(
    (preset: DesignPreset) => {
      commit((previous) => {
        const headingRoles = ["bride", "groom", "venue", "eventTitle"];
        const elements = previous.elements.map((element) => {
          let color = element.color;
          if (element.color === previous.ink) color = preset.ink;
          else if (element.color === previous.muted) color = preset.muted;
          else if (element.color === previous.accent) color = preset.accent;
          const heading = headingRoles.includes(element.role ?? "") || element.fontSize >= 4;
          return {
            ...element,
            color,
            fontFamily: heading ? preset.headingFont : preset.bodyFont,
          };
        });
        return {
          ...previous,
          background: preset.background,
          ink: preset.ink,
          accent: preset.accent,
          muted: preset.muted,
          texture: preset.texture,
          variant: preset.variant,
          elements,
        };
      });
      toast("Style applied", "Palette, typography and ornament have been updated.");
    },
    [commit, toast],
  );

  const setColor = useCallback(
    (key: "background" | "ink" | "accent", value: string) => {
      commit(
        (previous) => {
          const elements =
            key === "background"
              ? previous.elements
              : previous.elements.map((element) => ({
                  ...element,
                  color: element.color === previous[key] ? value : element.color,
                }));
          return { ...previous, [key]: value, elements };
        },
        `color-${key}`,
      );
    },
    [commit],
  );

  const setTexture = useCallback(
    (texture: Texture) => {
      commit((previous) => ({ ...previous, texture }));
    },
    [commit],
  );

  const updateField = useCallback(
    (role: string, value: string) => {
      const element = canvasRef.current.elements.find((item) => item.role === role);
      if (!element) return;
      updateElement(element.id, { content: value }, `field-${role}`);
    },
    [updateElement],
  );

  const handleAddText = useCallback(
    (preset: TextPreset) => {
      addElement({
        type: "text",
        content: preset.content,
        fontFamily: preset.font,
        fontSize: preset.size,
        width: 72,
        y: 46,
      });
    },
    [addElement],
  );

  const handleAddImage = useCallback(
    (src: string) => {
      addElement({
        type: "image",
        src,
        width: 30,
        y: 34,
        rotation: 0,
        opacity: 1,
      });
    },
    [addElement],
  );

  const handleAddOrnament = useCallback(
    (glyph: string) => {
      addElement({
        type: "ornament",
        content: glyph,
        fontFamily: "cormorant",
        fontSize: 4.5,
        width: 24,
        color: canvasRef.current.accent,
      });
    },
    [addElement],
  );

  const handleAddIcon = useCallback(
    (icon: string) => {
      addElement({
        type: "icon",
        icon,
        fontSize: 4,
        width: 12,
        color: canvasRef.current.accent,
      });
    },
    [addElement],
  );

  const handleAddShape = useCallback(
    (shape: "line" | "rectangle" | "circle" | "arch") => {
      addElement({
        type: "shape",
        shape,
        width: shape === "line" ? 40 : shape === "circle" ? 26 : 52,
        height: shape === "line" ? 1 : shape === "arch" ? 56 : 34,
        color: canvasRef.current.accent,
      });
    },
    [addElement],
  );

  const handleElementPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>, id: string) => {
      event.stopPropagation();
      event.preventDefault();
      setSelectedId(id);
      if (!canvasRefEl.current) return;
      const element = canvasRef.current.elements.find((item) => item.id === id);
      if (!element) return;
      dragRef.current = {
        id,
        startX: event.clientX,
        startY: event.clientY,
        originX: element.x,
        originY: element.y,
        rect: canvasRefEl.current.getBoundingClientRect(),
        moved: false,
      };
    },
    [],
  );

  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const distance = Math.abs(event.clientX - drag.startX) + Math.abs(event.clientY - drag.startY);
      if (!drag.moved) {
        if (distance < 2) return;
        pushSnapshot();
        drag.moved = true;
      }
      let x = clamp(drag.originX + ((event.clientX - drag.startX) / drag.rect.width) * 100, 2, 98);
      let y = clamp(drag.originY + ((event.clientY - drag.startY) / drag.rect.height) * 100, 2, 98);
      if (Math.abs(x - 50) < 0.8) x = 50;
      if (Math.abs(y - 50) < 0.8) y = 50;
      commit(
        (previous) => ({
          ...previous,
          elements: previous.elements.map((element) =>
            element.id === drag.id ? { ...element, x, y } : element,
          ),
        }),
        false,
      );
    };
    const onPointerUp = () => {
      dragRef.current = null;
    };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [commit, pushSnapshot]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable)
      ) {
        return;
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
        return;
      }
      if (event.key === "Escape") {
        setSelectedId(null);
        setMobilePanel(null);
        return;
      }
      if (!selectedId) return;
      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        deleteElement(selectedId);
        return;
      }
      const nudgeMap: Record<string, [number, number]> = {
        ArrowUp: [0, -0.5],
        ArrowDown: [0, 0.5],
        ArrowLeft: [-0.5, 0],
        ArrowRight: [0.5, 0],
      };
      const nudge = nudgeMap[event.key];
      if (nudge) {
        event.preventDefault();
        const element = canvasRef.current.elements.find((item) => item.id === selectedId);
        if (!element) return;
        updateElement(
          selectedId,
          {
            x: clamp(element.x + nudge[0], 2, 98),
            y: clamp(element.y + nudge[1], 2, 98),
          },
          `nudge-${selectedId}`,
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId, undo, redo, deleteElement, updateElement]);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const buildDraftName = useCallback((state: CanvasState) => {
    const roles = elementsByRole(state);
    const primary = roles.bride?.content?.trim();
    const secondary = roles.groom?.content?.trim();
    const couple = [primary, secondary].filter(Boolean).join(" & ");
    return couple ? `${couple} — ${template.title}` : `${template.title} — Custom`;
  }, [template.title]);

  const handleSave = useCallback(() => {
    const name = buildDraftName(canvasRef.current);
    const savedDraft = saveDraft({
      id: draftId,
      templateId: template.id,
      name,
      canvas: canvasRef.current,
      musicId,
    });
    setDraftId(savedDraft.id);
    setDirty(false);
    setSaved(true);
    toast("Draft saved", "Find it any time in My Invitations.");
  }, [buildDraftName, draftId, saveDraft, template.id, musicId, toast]);

  const handlePurchase = useCallback(() => {
    const name = buildDraftName(canvasRef.current);
    const savedDraft = saveDraft({
      id: draftId,
      templateId: template.id,
      name,
      canvas: canvasRef.current,
      musicId,
    });
    setDraftId(savedDraft.id);
    setDirty(false);
    router.push(`/checkout?template=${template.id}&draft=${savedDraft.id}`);
  }, [buildDraftName, draftId, saveDraft, template.id, musicId, router]);

  const handleDownload = useCallback(() => {
    if (!purchased) {
      setLockedOpen(true);
      return;
    }
    downloadInvitation(template);
    toast("Download started", "Your unlocked invitation is being prepared.");
  }, [purchased, template, toast]);

  const changeZoom = (next: number) => setZoom(clamp(Math.round(next * 10) / 10, 0.5, 1.6));

  const toggleLeft = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setMobilePanel("tools");
    } else {
      setLeftOpen((open) => !open);
    }
  };

  const toggleRight = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      setMobilePanel("properties");
    } else {
      setRightOpen((open) => !open);
    }
  };

  const selectedLabel = selected
    ? selected.type === "text"
      ? `${selected.role ?? "text"} element`
      : `${selected.type} element`
    : "No element selected";

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#0d1813] text-ink">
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
          <div className="hidden min-w-0 lg:block">
            <p className="truncate font-serif text-[0.95rem] leading-tight text-ink sm:text-base">
              {template.title}
            </p>
            <p className="flex items-center gap-1.5 text-[0.48rem] uppercase tracking-[0.14em] text-mist">
              <span>{template.category}</span>
              <span className={dirty ? "text-gold-deep" : saved ? "text-[#5f7a58]" : "text-mist"}>
                · {dirty ? "Unsaved" : saved ? "Saved" : "New draft"}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <div className="hidden border border-ink/12 sm:flex">
            <button
              onClick={undo}
              disabled={!historyAvailable.undo}
              aria-label="Undo"
              className="flex h-8 w-8 items-center justify-center text-stone transition hover:bg-cream disabled:opacity-30"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={redo}
              disabled={!historyAvailable.redo}
              aria-label="Redo"
              className="flex h-8 w-8 items-center justify-center border-l border-ink/10 text-stone transition hover:bg-cream disabled:opacity-30"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="hidden border border-ink/12 lg:flex">
            <button
              onClick={toggleLeft}
              aria-label="Toggle tools panel"
              aria-pressed={leftOpen}
              className={`flex h-8 w-8 items-center justify-center transition ${leftOpen ? "bg-cream text-ink" : "text-stone hover:bg-cream"}`}
            >
              <PanelLeft className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={toggleRight}
              aria-label="Toggle properties panel"
              aria-pressed={rightOpen}
              className={`flex h-8 w-8 items-center justify-center border-l border-ink/10 transition ${rightOpen ? "bg-cream text-ink" : "text-stone hover:bg-cream"}`}
            >
              <PanelRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            onClick={handleSave}
            aria-label="Save draft"
            className={buttonClasses({ variant: "outline", size: "sm", className: "h-8 px-2.5 sm:px-3.5" })}
          >
            <Save className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Save draft</span>
          </button>
          <button
            onClick={() => setPreviewOpen(true)}
            aria-label="Preview invitation"
            className={buttonClasses({ variant: "ghost", size: "sm", className: "h-8 px-2 sm:px-3" })}
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Preview</span>
          </button>

          <span className="hidden h-6 w-px bg-ink/10 sm:block" />
          <span className="hidden font-serif text-lg text-ink xl:block">{formatCurrency(template.price)}</span>

          {purchased ? (
            <Button variant="gold" size="sm" onClick={handleDownload} icon={<Download className="h-3.5 w-3.5" />} className="h-8">
              <span className="hidden xl:inline">Download</span>
              <span className="xl:hidden">Save</span>
            </Button>
          ) : (
            <Button
              variant="gold"
              size="sm"
              onClick={handlePurchase}
              icon={<Lock className="h-3.5 w-3.5" />}
              className="h-8"
            >
              <span className="hidden xl:inline">Purchase & unlock</span>
              <span className="xl:hidden">Unlock</span>
            </Button>
          )}
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {leftOpen && (
          <aside className="hidden w-[306px] shrink-0 border-r border-ink/10 bg-ivory lg:flex">
            <EditorLeftPanel
              tool={tool}
              onToolChange={setTool}
              canvas={canvas}
              template={template}
              selectedId={selectedId}
              musicId={musicId}
              purchased={purchased}
              onSelect={setSelectedId}
              onUpdateField={updateField}
              onAddText={handleAddText}
              onAddImage={handleAddImage}
              onAddOrnament={handleAddOrnament}
              onAddIcon={handleAddIcon}
              onAddShape={handleAddShape}
              onApplyPalette={applyPalette}
              onApplyPreset={applyPreset}
              onSetColor={setColor}
              onSetTexture={setTexture}
              onToggleHidden={toggleHidden}
              onDelete={deleteElement}
              onDuplicate={duplicateElement}
              onMoveLayer={moveLayer}
              onMusicChange={(id) => {
                setMusicId(id);
                setDirty(true);
                setSaved(false);
              }}
              onPurchase={handlePurchase}
            />
          </aside>
        )}

        <section className="relative flex min-w-0 flex-1 flex-col">
          <div className="flex h-9 shrink-0 items-center justify-between border-b border-white/10 bg-[#14231c] px-3 sm:px-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3 w-3 text-gold" />
              <span className="text-[0.5rem] uppercase tracking-[0.16em] text-ivory/35">
                {template.title} / Front cover
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden text-[0.5rem] uppercase tracking-[0.14em] text-ivory/25 md:block">
                {selectedLabel}
              </span>
              <span className="flex items-center gap-1 text-[0.5rem] uppercase tracking-[0.14em] text-ivory/25">
                <span className="h-1.5 w-1.5 rounded-full bg-gold/70" /> Autosaved locally
              </span>
            </div>
          </div>

          <div
            ref={stageRef}
            className="stage-grid relative flex flex-1 items-start justify-center overflow-auto bg-[#0d1813] p-4 pb-24 sm:p-6 sm:pb-24 xl:pb-6"
            onPointerDown={(event) => {
              if (!(event.target as HTMLElement).closest("[data-element-id]")) setSelectedId(null);
            }}
          >
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.04] blur-[70px]" />
            <div
              className="relative z-10"
              style={{
                width: `${Math.min(96, 84 * zoom)}%`,
                maxWidth:
                  zoom <= 1
                    ? `min(${480 * zoom}px, calc((100dvh - 190px) * 0.75))`
                    : `${480 * zoom}px`,
              }}
            >
              <div className="mb-2 flex items-center justify-between px-0.5">
                <span className="text-[0.48rem] uppercase tracking-[0.18em] text-ivory/25">Canvas · 3:4</span>
                <span className="flex items-center gap-1.5 text-[0.48rem] uppercase tracking-[0.14em] text-ivory/25">
                  <span className="h-1 w-1 rounded-full bg-gold" /> Live edit
                </span>
              </div>
              <div
                ref={canvasRefEl}
                className="relative aspect-[3/4] w-full border border-gold/25 bg-[#0a120d] p-1.5 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.9)]"
              >
                <div className="relative h-full w-full overflow-hidden">
                  <InvitationCanvas
                    canvas={canvas}
                    variant={canvas.variant}
                    editable
                    selectedId={selectedId}
                    onElementPointerDown={handleElementPointerDown}
                    watermark={!purchased ? "Preview · purchase to remove" : undefined}
                  />
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between px-0.5">
                <span className="text-[0.48rem] uppercase tracking-[0.14em] text-ivory/20">
                  Drag to move · Arrow keys to nudge
                </span>
                <span className="text-[0.48rem] uppercase tracking-[0.14em] text-ivory/20">
                  {Math.round(zoom * 100)}%
                </span>
              </div>
            </div>

            <div className="absolute bottom-[76px] left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 border border-white/15 bg-[#15251d]/90 p-1 shadow-xl backdrop-blur xl:bottom-5">
              <button
                onClick={() => changeZoom(zoom - 0.1)}
                aria-label="Zoom out"
                disabled={zoom <= 0.5}
                className="flex h-8 w-8 items-center justify-center text-ivory/50 transition hover:bg-white/10 hover:text-ivory disabled:opacity-30"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="w-11 text-center text-[0.55rem] tabular-nums text-ivory/60">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => changeZoom(zoom + 0.1)}
                aria-label="Zoom in"
                disabled={zoom >= 1.6}
                className="flex h-8 w-8 items-center justify-center text-ivory/50 transition hover:bg-white/10 hover:text-ivory disabled:opacity-30"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <span className="mx-1 h-5 w-px bg-white/15" />
              <button
                onClick={() => setZoom(1)}
                className="h-8 px-2.5 text-[0.5rem] uppercase tracking-[0.14em] text-ivory/50 transition hover:bg-white/10 hover:text-ivory"
              >
                Fit
              </button>
            </div>

            <div className="pointer-events-none absolute bottom-[76px] right-4 z-20 hidden items-center gap-2 text-[0.48rem] uppercase tracking-[0.14em] text-ivory/25 xl:bottom-5 xl:flex">
              <span className="flex h-6 w-6 items-center justify-center border border-white/10">
                <Lock className="h-2.5 w-2.5" />
              </span>
              {purchased ? "Downloads unlocked" : "Preview watermark active"}
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 z-20 flex h-14 items-center justify-around border-t border-ink/10 bg-ivory px-2 xl:hidden">
            <button
              onClick={() => setMobilePanel("tools")}
              className="flex flex-col items-center gap-1 px-4 py-2 text-[0.48rem] uppercase tracking-[0.08em] text-stone"
            >
              <PanelLeft className="h-4 w-4 text-gold-deep" /> Tools
            </button>
            <button
              onClick={() => setMobilePanel("properties")}
              className="flex flex-col items-center gap-1 px-4 py-2 text-[0.48rem] uppercase tracking-[0.08em] text-stone"
            >
              <PanelRight className="h-4 w-4 text-gold-deep" /> Properties
            </button>
            <button
              onClick={() => setPreviewOpen(true)}
              className="flex flex-col items-center gap-1 px-4 py-2 text-[0.48rem] uppercase tracking-[0.08em] text-stone"
            >
              <Eye className="h-4 w-4 text-gold-deep" /> Preview
            </button>
            <button
              onClick={handleSave}
              className="flex flex-col items-center gap-1 px-4 py-2 text-[0.48rem] uppercase tracking-[0.08em] text-stone"
            >
              <Save className="h-4 w-4 text-gold-deep" /> Save
            </button>
          </div>
        </section>

        {rightOpen && (
          <aside className="hidden w-[306px] shrink-0 border-l border-ink/10 bg-ivory xl:block">
            <EditorRightPanel
              canvas={canvas}
              selected={selected}
              purchased={purchased}
              onUpdate={updateElement}
              onDelete={deleteElement}
              onDuplicate={duplicateElement}
              onSetColor={setColor}
              onSetTexture={setTexture}
              onPurchase={handlePurchase}
              onBringToFront={bringToFront}
              onSendToBack={sendToBack}
            />
          </aside>
        )}
      </div>

      <AnimatePresence>
        {mobilePanel && (
          <div className="fixed inset-0 z-[100] xl:hidden">
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#0a130e]/55 backdrop-blur-[2px]"
              onClick={() => setMobilePanel(null)}
              aria-label="Close panel"
            />
            <motion.div
              initial={{ x: mobilePanel === "tools" ? -40 : 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: mobilePanel === "tools" ? -40 : 40, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className={`absolute top-0 flex h-full w-[min(340px,90vw)] flex-col bg-ivory shadow-2xl ${
                mobilePanel === "tools" ? "left-0" : "right-0"
              }`}
            >
              <div className="flex h-12 shrink-0 items-center justify-between border-b border-ink/10 px-4">
                <p className="font-serif text-lg">{mobilePanel === "tools" ? "Studio tools" : "Properties"}</p>
                <button
                  onClick={() => setMobilePanel(null)}
                  aria-label="Close panel"
                  className="flex h-8 w-8 items-center justify-center border border-ink/15 text-stone"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="min-h-0 flex-1">
                {mobilePanel === "tools" ? (
                  <EditorLeftPanel
                    tool={tool}
                    onToolChange={setTool}
                    canvas={canvas}
                    template={template}
                    selectedId={selectedId}
                    musicId={musicId}
                    purchased={purchased}
                    onSelect={(id) => {
                      setSelectedId(id);
                      setMobilePanel("properties");
                    }}
                    onUpdateField={updateField}
                    onAddText={handleAddText}
                    onAddImage={handleAddImage}
                    onAddOrnament={handleAddOrnament}
                    onAddIcon={handleAddIcon}
                    onAddShape={handleAddShape}
                    onApplyPalette={applyPalette}
                    onApplyPreset={applyPreset}
                    onSetColor={setColor}
                    onSetTexture={setTexture}
                    onToggleHidden={toggleHidden}
                    onDelete={deleteElement}
                    onDuplicate={duplicateElement}
                    onMoveLayer={moveLayer}
                    onMusicChange={(id) => {
                      setMusicId(id);
                      setDirty(true);
                      setSaved(false);
                    }}
                    onPurchase={handlePurchase}
                  />
                ) : (
                  <EditorRightPanel
                    canvas={canvas}
                    selected={selected}
                    purchased={purchased}
                    onUpdate={updateElement}
                    onDelete={deleteElement}
                    onDuplicate={duplicateElement}
                    onSetColor={setColor}
                    onSetTexture={setTexture}
                    onPurchase={handlePurchase}
                    onBringToFront={bringToFront}
                    onSendToBack={sendToBack}
                  />
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <EditorPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        canvas={canvas}
        template={template}
        purchased={purchased}
        musicId={musicId}
        onPurchase={handlePurchase}
        onDownload={handleDownload}
      />

      <Modal
        open={lockedOpen}
        onClose={() => setLockedOpen(false)}
        size="sm"
        dark
        footer={
          <div className="flex flex-col gap-2">
            <Button variant="light" size="md" className="w-full" onClick={handlePurchase}>
              Purchase for {formatCurrency(template.price)}
            </Button>
            <button
              onClick={() => setLockedOpen(false)}
              className="text-[0.6rem] uppercase tracking-[0.16em] text-ivory/40 transition hover:text-ivory"
            >
              Continue editing
            </button>
          </div>
        }
      >
        <div className="px-6 py-8 text-center sm:px-8">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/30 bg-gold/5">
            <Lock className="h-6 w-6 text-gold-light" strokeWidth={1.2} />
          </span>
          <p className="eyebrow mt-6 text-gold-light">Downloads are locked</p>
          <h2 className="mt-3 font-serif text-2xl text-ivory">
            Purchase this invitation to unlock downloads.
          </h2>
          <p className="mx-auto mt-3 max-w-xs text-[0.8rem] font-light leading-relaxed text-ivory/45">
            Your customisation is saved. Unlock the watermark-free invitation, high-resolution
            download and personal sharing link for {formatCurrency(template.price)}.
          </p>
        </div>
      </Modal>
    </div>
  );
}
