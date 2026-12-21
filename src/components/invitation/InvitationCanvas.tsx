"use client";

/* eslint-disable @next/next/no-img-element */
import { type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import {
  Calendar,
  Crown,
  Flower2,
  Gem,
  Heart,
  MapPin,
  Music2,
  Sparkles,
  Star,
  Sun,
} from "lucide-react";
import type { CanvasElement, CanvasState, TemplateVariant } from "@/types";
import { cn, fontStacks } from "@/lib/utils";

const iconMap = {
  heart: Heart,
  star: Star,
  crown: Crown,
  music: Music2,
  calendar: Calendar,
  pin: MapPin,
  sparkles: Sparkles,
  flower: Flower2,
  gem: Gem,
  sun: Sun,
} as const;

export const elementIconChoices = [
  { id: "heart", label: "Heart" },
  { id: "star", label: "Star" },
  { id: "crown", label: "Crown" },
  { id: "flower", label: "Flower" },
  { id: "sparkles", label: "Sparkles" },
  { id: "gem", label: "Gem" },
  { id: "music", label: "Music" },
  { id: "calendar", label: "Calendar" },
  { id: "pin", label: "Map pin" },
  { id: "sun", label: "Sun" },
];

const cornerGlyphs = ["❖", "❧", "✿", "❦"];

function BackgroundDecor({ variant, color, line }: { variant: TemplateVariant; color: string; line: string }) {
  const floral = "/art/floral-corner.svg";
  const branch = "/art/botanical-branch.svg";

  if (variant === "arch") {
    return (
      <>
        <div
          className="pointer-events-none absolute"
          style={{
            inset: "4.6% 7% 5.5%",
            border: `1px solid ${line}`,
            borderRadius: "48% 48% 0 0 / 17% 17% 0 0",
          }}
        />
        <div
          className="pointer-events-none absolute"
          style={{
            inset: "6.2% 8.6% 7%",
            border: `1px solid ${line}`,
            borderRadius: "48% 48% 0 0 / 17% 17% 0 0",
            opacity: 0.5,
          }}
        />
        <div
          className="pointer-events-none absolute left-1/2 top-[2.2%] -translate-x-1/2 font-serif text-[2.4cqw]"
          style={{ color }}
        >
          ✦
        </div>
        <div
          className="pointer-events-none absolute bottom-[3.6%] left-1/2 h-[1px] w-[12%] -translate-x-1/2"
          style={{ backgroundColor: line }}
        />
        <div
          className="pointer-events-none absolute -left-[8%] top-[18%] h-[26%] w-[34%] rotate-[8deg] opacity-[0.32]"
          style={{ backgroundImage: `url(${branch})`, backgroundSize: "contain", backgroundRepeat: "no-repeat" }}
        />
        <div
          className="pointer-events-none absolute -right-[7%] bottom-[14%] h-[24%] w-[31%] -rotate-[8deg] scale-x-[-1] opacity-[0.28]"
          style={{ backgroundImage: `url(${branch})`, backgroundSize: "contain", backgroundRepeat: "no-repeat" }}
        />
      </>
    );
  }

  if (variant === "garden") {
    return (
      <>
        <div className="pointer-events-none absolute" style={{ inset: "5%", border: `1px solid ${line}` }} />
        <div
          className="pointer-events-none absolute left-0 top-0 h-[32%] w-[42%] opacity-[0.7]"
          style={{ backgroundImage: `url(${floral})`, backgroundSize: "contain", backgroundRepeat: "no-repeat" }}
        />
        <div
          className="pointer-events-none absolute right-0 top-0 h-[32%] w-[42%] scale-x-[-1] opacity-[0.7]"
          style={{ backgroundImage: `url(${floral})`, backgroundSize: "contain", backgroundRepeat: "no-repeat" }}
        />
        <div
          className="pointer-events-none absolute bottom-0 left-0 h-[32%] w-[42%] scale-y-[-1] opacity-[0.65]"
          style={{ backgroundImage: `url(${floral})`, backgroundSize: "contain", backgroundRepeat: "no-repeat" }}
        />
        <div
          className="pointer-events-none absolute bottom-0 right-0 h-[32%] w-[42%] -scale-100 opacity-[0.65]"
          style={{ backgroundImage: `url(${floral})`, backgroundSize: "contain", backgroundRepeat: "no-repeat" }}
        />
        <div
          className="pointer-events-none absolute left-1/2 top-[3%] -translate-x-1/2 font-serif text-[3cqw] tracking-[0.4em]"
          style={{ color }}
        >
          ❦
        </div>
      </>
    );
  }

  if (variant === "mughal") {
    return (
      <>
        <div
          className="pointer-events-none absolute opacity-60"
          style={{
            inset: "5.2%",
            border: `1px solid ${line}`,
            borderRadius: "44% 44% 0 0 / 15% 15% 0 0",
          }}
        />
        <div
          className="pointer-events-none absolute opacity-40"
          style={{
            inset: "6.6%",
            border: `1px solid ${line}`,
            borderRadius: "44% 44% 0 0 / 15% 15% 0 0",
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 top-[2.4%] flex justify-center">
          <span
            className="flex h-[5.6cqw] w-[5.6cqw] items-center justify-center rounded-full border font-serif text-[2.2cqw]"
            style={{ borderColor: line, color }}
          >
            ✦
          </span>
        </div>
        {[
          { className: "left-[3%] top-[6%]", char: "❖" },
          { className: "right-[3%] top-[6%]", char: "❖" },
          { className: "bottom-[4%] left-[3%]", char: "❧" },
          { className: "bottom-[4%] right-[3%]", char: "❧" },
        ].map((corner) => (
          <span
            key={corner.className}
            className={cn("pointer-events-none absolute font-serif text-[3.4cqw] opacity-70", corner.className)}
            style={{ color }}
          >
            {corner.char}
          </span>
        ))}
        <div
          className="pointer-events-none absolute left-1/2 top-[9.6%] h-[1px] w-[16%] -translate-x-1/2"
          style={{ backgroundColor: line }}
        />
        <div
          className="pointer-events-none absolute bottom-[2.2%] left-1/2 h-[1px] w-[22%] -translate-x-1/2"
          style={{ backgroundColor: line }}
        />
      </>
    );
  }

  if (variant === "editorial") {
    return (
      <>
        <div className="pointer-events-none absolute bottom-[7%] left-[8%] top-[8%] w-[1px]" style={{ background: line }} />
        <div className="pointer-events-none absolute left-[8%] top-[8%] h-[1.6%] w-[9%]" style={{ background: color }} />
        <div className="pointer-events-none absolute bottom-[8%] right-[8%] h-[1px] w-[18%]" style={{ background: line }} />
        <div
          className="pointer-events-none absolute right-[8%] top-[16%] font-serif text-[10cqw] leading-none opacity-[0.12]"
          style={{ color }}
        >
          {cornerGlyphs[1]}
        </div>
        <div
          className="pointer-events-none absolute bottom-[10%] right-[9%] h-[20%] w-[24%] rotate-180 opacity-25"
          style={{ backgroundImage: `url(${branch})`, backgroundSize: "contain", backgroundRepeat: "no-repeat" }}
        />
      </>
    );
  }

  if (variant === "traditional") {
    return (
      <>
        <div className="pointer-events-none absolute" style={{ inset: "4.5%", border: `2px double ${line}` }} />
        <div className="pointer-events-none absolute opacity-60" style={{ inset: "6.4%", border: `1px solid ${line}` }} />
        {[
          "left-[4.5%] top-[4.5%] border-l border-t",
          "right-[4.5%] top-[4.5%] border-r border-t",
          "bottom-[4.5%] left-[4.5%] border-b border-l",
          "bottom-[4.5%] right-[4.5%] border-b border-r",
        ].map((className) => (
          <div
            key={className}
            className={cn("pointer-events-none absolute h-[7%] w-[10%]", className)}
            style={{ borderColor: color }}
          />
        ))}
        <div
          className="pointer-events-none absolute left-1/2 top-[2.7%] -translate-x-1/2 font-serif text-[4.2cqw]"
          style={{ color }}
        >
          ❁
        </div>
        <div
          className="pointer-events-none absolute bottom-[2.6%] left-1/2 -translate-x-1/2 font-serif text-[2cqw] tracking-[0.5em]"
          style={{ color }}
        >
          · · ·
        </div>
        <div
          className="pointer-events-none absolute -left-[6%] top-[30%] h-[38%] w-[26%] rotate-[6deg] opacity-25"
          style={{ backgroundImage: `url(${floral})`, backgroundSize: "contain", backgroundRepeat: "no-repeat" }}
        />
      </>
    );
  }

  if (variant === "noir") {
    return (
      <>
        <div className="pointer-events-none absolute" style={{ inset: "5%", border: `1px solid ${line}` }} />
        <div className="pointer-events-none absolute opacity-50" style={{ inset: "6.4%", border: `1px solid ${line}` }} />
        <div
          className="pointer-events-none absolute left-1/2 top-[6.2%] flex -translate-x-1/2 items-center gap-[2.2cqw]"
          style={{ color }}
        >
          <span className="h-[1px] w-[6cqw]" style={{ background: line }} />
          <span className="font-serif text-[2.4cqw]">✦</span>
          <span className="h-[1px] w-[6cqw]" style={{ background: line }} />
        </div>
        <div
          className="pointer-events-none absolute bottom-[6.2%] left-1/2 flex -translate-x-1/2 items-center gap-[2.2cqw] opacity-60"
          style={{ color }}
        >
          <span className="h-[1px] w-[6cqw]" style={{ background: line }} />
          <span className="font-serif text-[1.4cqw]">❦</span>
          <span className="h-[1px] w-[6cqw]" style={{ background: line }} />
        </div>
        <div className="inv-vignette" />
      </>
    );
  }

  if (variant === "watercolor") {
    return (
      <>
        <div
          className="pointer-events-none absolute -left-[14%] -top-[12%] h-[48%] w-[62%] opacity-80 blur-[1px]"
          style={{ backgroundImage: "url(/art/watercolor-bloom.svg)", backgroundSize: "contain", backgroundRepeat: "no-repeat" }}
        />
        <div
          className="pointer-events-none absolute -bottom-[16%] -right-[16%] h-[52%] w-[66%] rotate-180 opacity-70"
          style={{ backgroundImage: "url(/art/watercolor-bloom.svg)", backgroundSize: "contain", backgroundRepeat: "no-repeat" }}
        />
        <div className="pointer-events-none absolute opacity-50" style={{ inset: "6%", border: `1px solid ${line}` }} />
        <div
          className="pointer-events-none absolute left-1/2 top-[3.2%] -translate-x-1/2 font-serif text-[2cqw]"
          style={{ color }}
        >
          ❦
        </div>
      </>
    );
  }

  if (variant === "minimal") {
    return (
      <>
        <div className="pointer-events-none absolute" style={{ inset: "6%", border: `1px solid ${line}` }} />
        {[
          "left-[6%] top-[6%] border-l-2 border-t-2",
          "right-[6%] top-[6%] border-r-2 border-t-2",
          "bottom-[6%] left-[6%] border-b-2 border-l-2",
          "bottom-[6%] right-[6%] border-b-2 border-r-2",
        ].map((className) => (
          <div
            key={className}
            className={cn("pointer-events-none absolute h-[2.2%] w-[3.4%]", className)}
            style={{ borderColor: color }}
          />
        ))}
        <div
          className="pointer-events-none absolute bottom-[3.5%] left-1/2 -translate-x-1/2 text-[1.05cqw] uppercase tracking-[0.42em]"
          style={{ color }}
        >
          InvitationArts
        </div>
      </>
    );
  }

  if (variant === "pastel") {
    return (
      <>
        <div className="pointer-events-none absolute opacity-60" style={{ inset: "5.4%", border: `1px solid ${line}` }} />
        <div
          className="pointer-events-none absolute -right-[4%] -top-[4%] h-[30%] w-[38%] rotate-[18deg] opacity-60"
          style={{ backgroundImage: `url(${floral})`, backgroundSize: "contain", backgroundRepeat: "no-repeat" }}
        />
        <div
          className="pointer-events-none absolute -bottom-[3%] -left-[4%] h-[28%] w-[36%] -rotate-[10deg] scale-y-[-1] opacity-55"
          style={{ backgroundImage: `url(${floral})`, backgroundSize: "contain", backgroundRepeat: "no-repeat" }}
        />
        <div
          className="pointer-events-none absolute left-1/2 top-[3%] -translate-x-1/2 font-serif text-[2.4cqw] tracking-[0.35em]"
          style={{ color }}
        >
          · ✦ ·
        </div>
      </>
    );
  }

  return null;
}

export function CanvasElementView({
  element,
  editable = false,
  selected = false,
  onPointerDown,
}: {
  element: CanvasElement;
  editable?: boolean;
  selected?: boolean;
  onPointerDown?: (event: ReactPointerEvent<HTMLDivElement>, id: string) => void;
}) {
  if (element.hidden) return null;

  const style: CSSProperties = {
    left: `${element.x}%`,
    top: `${element.y}%`,
    width: `${element.width}%`,
    transform: `translate(-50%, -50%) rotate(${element.rotation}deg)`,
    opacity: element.opacity,
    zIndex: selected ? 60 : element.z,
  };

  const interaction = editable
    ? {
        onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => onPointerDown?.(event, element.id),
        "data-element-id": element.id,
        className: cn("inv-editable", selected && "editor-selected"),
      }
    : {};

  if (element.type === "text") {
    return (
      <div
        {...interaction}
        className={cn("inv-element", interaction.className)}
        style={{
          ...style,
          color: element.color,
          fontFamily: fontStacks[element.fontFamily],
          fontSize: `${element.fontSize}cqw`,
          fontWeight: element.fontWeight,
          fontStyle: element.fontStyle,
          letterSpacing: `${element.letterSpacing}em`,
          lineHeight: element.lineHeight,
          textAlign: element.textAlign,
        }}
      >
        {element.content}
      </div>
    );
  }

  if (element.type === "image") {
    return (
      <div {...interaction} className={cn("inv-element", interaction.className)} style={style}>
        {element.src ? (
          <img
            src={element.src}
            alt=""
            draggable={false}
            className="h-auto w-full select-none"
            style={{ pointerEvents: "none" }}
          />
        ) : null}
      </div>
    );
  }

  if (element.type === "icon") {
    const Icon = iconMap[(element.icon as keyof typeof iconMap) ?? "heart"] ?? Heart;
    return (
      <div
        {...interaction}
        className={cn("inv-element flex items-center justify-center", interaction.className)}
        style={style}
      >
        <Icon
          style={{
            width: `${element.fontSize * 2.4}cqw`,
            height: `${element.fontSize * 2.4}cqw`,
            color: element.color,
          }}
          strokeWidth={1.1}
        />
      </div>
    );
  }

  if (element.type === "ornament") {
    return (
      <div
        {...interaction}
        className={cn("inv-element select-none text-center", interaction.className)}
        style={{
          ...style,
          color: element.color,
          fontFamily: fontStacks.cormorant,
          fontSize: `${element.fontSize}cqw`,
          lineHeight: 1,
          letterSpacing: `${element.letterSpacing}em`,
        }}
      >
        {element.content ?? "❦"}
      </div>
    );
  }

  if (element.type === "shape") {
    if (element.shape === "line") {
      return (
        <div {...interaction} className={cn("inv-element", interaction.className)} style={style}>
          <div style={{ height: 1, width: "100%", background: element.color }} />
        </div>
      );
    }
    const size =
      element.shape === "circle"
        ? { aspectRatio: "1 / 1" }
        : element.shape === "rectangle" || element.shape === "arch"
          ? { height: `${element.height ?? 34}cqw` }
          : {};
    return (
      <div
        {...interaction}
        className={cn("inv-element", interaction.className)}
        style={{
          ...style,
          ...size,
          border: `1px solid ${element.color}`,
          borderRadius:
            element.shape === "circle" ? "50%" : element.shape === "arch" ? "50% 50% 0 0 / 30% 30% 0 0" : 0,
        }}
      />
    );
  }

  return null;
}

export function InvitationCanvas({
  canvas,
  variant,
  className,
  editable = false,
  selectedId,
  onElementPointerDown,
  watermark,
  frameChildren,
}: {
  canvas: { background: string; ink: string; accent: string; muted: string; texture: CanvasState["texture"]; elements: CanvasElement[] };
  variant: TemplateVariant;
  className?: string;
  editable?: boolean;
  selectedId?: string | null;
  onElementPointerDown?: (event: ReactPointerEvent<HTMLDivElement>, id: string) => void;
  watermark?: ReactNode;
  frameChildren?: ReactNode;
}) {
  return (
    <div
      className={cn("invitation-root select-none", className)}
      style={
        {
          "--inv-bg": canvas.background,
          "--inv-ink": canvas.ink,
          "--inv-accent": canvas.accent,
          "--inv-line": canvas.accent ? `${canvas.accent}66` : "rgba(0,0,0,.2)",
          background: canvas.background,
          color: canvas.ink,
        } as CSSProperties
      }
    >
      <BackgroundDecor variant={variant} color={canvas.accent} line={`${canvas.accent}66`} />
      <div className={`inv-texture inv-texture--${canvas.texture}`} />
      {frameChildren}
      {canvas.elements.map((element) => {
        if (element.hidden) return null;
        return (
          <CanvasElementView
            key={element.id}
            element={element}
            editable={editable}
            selected={selectedId === element.id}
            onPointerDown={onElementPointerDown}
          />
        );
      })}
      {watermark && (
        <div className="pointer-events-none absolute bottom-[3.4%] right-[3.4%] z-40 border border-current/20 bg-white/10 px-2 py-1 font-sans text-[1.05cqw] uppercase tracking-[0.2em] text-current/55 backdrop-blur-[2px]">
          {watermark}
        </div>
      )}
    </div>
  );
}
