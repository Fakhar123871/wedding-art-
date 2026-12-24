"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { HtmlTemplateEntry } from "@/data/html-templates";
import { cn } from "@/lib/utils";
import type { PreviewDevice } from "./types";

const PHONE_FRAME_W = 390;
const PHONE_FRAME_H = 844;
const BEZEL_PX = 5;
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Live preview of the real template through the existing preview route.
 * Phone mode keeps a true 390x844 viewport and scales it to fit; desktop
 * mode fills the stage.
 */
export function PreviewStage({
  template,
  device,
  outlines,
  pageLabel,
  frameRef,
  onLoaded,
}: {
  template: HtmlTemplateEntry;
  device: PreviewDevice;
  outlines: boolean;
  pageLabel: string | null;
  frameRef: RefObject<HTMLIFrameElement | null>;
  onLoaded: () => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  const recomputeScale = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (width < 60 || height < 60) return;
    const next = Math.min((width - BEZEL_PX * 2) / PHONE_FRAME_W, (height - BEZEL_PX * 2) / PHONE_FRAME_H);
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

  return (
    <div ref={stageRef} className="relative flex h-full min-h-0 w-full min-w-0 items-center justify-center">
      <div
        className={cn(
          "relative overflow-hidden",
          device === "phone"
            ? "shrink-0 rounded-[2rem] border-[5px] border-[#2a241d] bg-[#2a241d] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]"
            : "h-full w-full max-w-[1100px] rounded-xl border border-white/12 bg-black shadow-2xl",
        )}
        style={
          device === "phone"
            ? {
                width: PHONE_FRAME_W * scale + BEZEL_PX * 2,
                height: PHONE_FRAME_H * scale + BEZEL_PX * 2,
                visibility: scale > 0 ? undefined : "hidden",
              }
            : undefined
        }
      >
        {/* Same-origin, intentionally unsandboxed: the preview reads the
            shared draft key, exactly like the existing editor. */}
        <iframe
          ref={frameRef}
          src={`${template.previewPath}?draft=next#open`}
          title={`${template.title} live preview`}
          allow="autoplay"
          onLoad={onLoaded}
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
              : { position: "absolute", inset: 0, width: "100%", height: "100%" }
          }
        />
        {outlines && (
          <div className="pointer-events-none absolute inset-2 z-20 rounded-[1.1rem] border border-dashed border-[#4aa3ff]">
            <span className="absolute right-2 top-3 flex items-center gap-1 rounded-full bg-[#2f7ff0] px-2 py-0.5 text-[0.48rem] font-medium text-white shadow">
              <span className="h-1 w-1 rounded-full bg-white" />
              {pageLabel ? `Editing · ${pageLabel}` : "Editing"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
