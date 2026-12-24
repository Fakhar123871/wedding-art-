"use client";

import type { RefObject } from "react";
import { Maximize2, Minimize2, Monitor, Scan, Smartphone } from "lucide-react";
import type { HtmlTemplateEntry } from "@/data/html-templates";
import { cn } from "@/lib/utils";
import { PreviewStage } from "./PreviewStage";
import type { PreviewDevice } from "./types";

export function EditorWorkspace({
  template,
  device,
  onDeviceChange,
  outlines,
  onOutlinesChange,
  fullscreen,
  onFullscreenChange,
  pageLabel,
  frameRef,
  onLoaded,
}: {
  template: HtmlTemplateEntry;
  device: PreviewDevice;
  onDeviceChange: (device: PreviewDevice) => void;
  outlines: boolean;
  onOutlinesChange: (value: boolean) => void;
  fullscreen: boolean;
  onFullscreenChange: (value: boolean) => void;
  pageLabel: string | null;
  frameRef: RefObject<HTMLIFrameElement | null>;
  onLoaded: () => void;
}) {
  const control = "flex h-7 items-center justify-center gap-1.5 rounded-md px-2 text-[0.52rem] uppercase tracking-[0.1em] transition";
  return (
    <section className={cn("flex min-h-0 min-w-0 flex-1 flex-col bg-[#141210]", fullscreen && "fixed inset-0 z-[100]")}>
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#121110] px-3">
        <p className="flex items-center gap-2 text-[0.52rem] uppercase tracking-[0.16em] text-ivory/40">
          <span className="h-1.5 w-1.5 rounded-full bg-[#7f9279]" />
          Live preview
        </p>
        <div className="flex items-center gap-1">
          <div className="flex rounded-lg border border-white/12 p-0.5" role="group" aria-label="Preview size">
            <button
              type="button"
              onClick={() => onDeviceChange("phone")}
              aria-pressed={device === "phone"}
              className={cn(control, device === "phone" ? "bg-white/10 text-ivory" : "text-ivory/45 hover:text-ivory/80")}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Mobile</span>
            </button>
            <button
              type="button"
              onClick={() => onDeviceChange("desktop")}
              aria-pressed={device === "desktop"}
              className={cn(control, device === "desktop" ? "bg-white/10 text-ivory" : "text-ivory/45 hover:text-ivory/80")}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Desktop</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => onOutlinesChange(!outlines)}
            aria-pressed={outlines}
            aria-label={outlines ? "Hide outlines" : "Show outlines"}
            title={outlines ? "Hide outlines" : "Show outlines"}
            className={cn(control, "w-8 border border-white/12", outlines ? "bg-white/10 text-ivory" : "text-ivory/45 hover:text-ivory/80")}
          >
            <Scan className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onFullscreenChange(!fullscreen)}
            aria-label={fullscreen ? "Exit full screen" : "Full screen"}
            title={fullscreen ? "Exit full screen" : "Full screen"}
            className={cn(control, "w-8 border border-white/12 text-ivory/60 hover:text-ivory")}
          >
            {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 overflow-hidden p-3 sm:p-5">
        <PreviewStage
          template={template}
          device={device}
          outlines={outlines}
          pageLabel={pageLabel}
          frameRef={frameRef}
          onLoaded={onLoaded}
        />
      </div>
    </section>
  );
}
