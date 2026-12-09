"use client";

import { useRef } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDownToLine,
  ArrowUpToLine,
  Bold,
  Copy,
  Image as ImageIcon,
  Italic,
  Lock,
  RotateCcw,
  Trash2,
  Type,
  Upload,
} from "lucide-react";
import type { CanvasElement, CanvasState, Texture } from "@/types";
import { cn, fontOptions, fontStacks } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { textureChoices } from "@/data/editor";

type RightPanelProps = {
  canvas: CanvasState;
  selected: CanvasElement | null;
  purchased: boolean;
  onUpdate: (id: string, patch: Partial<CanvasElement>, historyKey?: string | false) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onSetColor: (key: "background" | "ink" | "accent", value: string) => void;
  onSetTexture: (texture: Texture) => void;
  onPurchase: () => void;
  onBringToFront: (id: string) => void;
  onSendToBack: (id: string) => void;
};

const swatches = ["#1d2c25", "#ffffff", "#b18142", "#7f9279", "#8e5b52", "#5c2026", "#314a44", "#c9b99f"];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-ink/10 py-4">
      <p className="mb-2.5 text-[0.53rem] uppercase tracking-[0.18em] text-stone">{title}</p>
      {children}
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between text-[0.58rem] font-light text-mist">
        {label}
        <span className="tabular-nums text-stone">
          {Math.round(value * 10) / 10}
          {suffix}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full"
      />
    </label>
  );
}

export function EditorRightPanel({
  canvas,
  selected,
  purchased,
  onUpdate,
  onDelete,
  onDuplicate,
  onSetColor,
  onSetTexture,
  onPurchase,
  onBringToFront,
  onSendToBack,
}: RightPanelProps) {
  const { toast } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const replaceImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selected) return;
    if (!file.type.startsWith("image/")) {
      toast("Please choose an image", "JPG, PNG or SVG work best.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onUpdate(selected.id, { src: String(reader.result) }, undefined);
      toast("Image replaced");
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  if (!selected) {
    return (
      <div className="lux-scroll h-full overflow-y-auto p-5">
        <div className="border-b border-ink/10 pb-3">
          <h2 className="font-serif text-[1.15rem] text-ink">Canvas</h2>
          <p className="mt-1 text-[0.66rem] font-light leading-relaxed text-mist">
            Nothing selected. Click any element on the invitation to edit its detail.
          </p>
        </div>

        <Section title="Background colour">
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={canvas.background.startsWith("#") ? canvas.background.slice(0, 7) : "#f4eddd"}
              onChange={(event) => onSetColor("background", event.target.value)}
              className="h-9 w-12 cursor-pointer border border-ink/15 bg-transparent p-0"
              aria-label="Background colour"
            />
            <input
              value={canvas.background}
              onChange={(event) => onSetColor("background", event.target.value)}
              className="h-9 flex-1 border border-ink/15 bg-white/60 px-2.5 text-[0.65rem] text-stone focus:border-gold focus:outline-none"
              aria-label="Background CSS"
            />
          </div>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {[
              "#fbf7ee",
              "#f3e8d6",
              "#f5ece8",
              "#eef0e5",
              "#223a32",
              "#0d1813",
              "#4b2228",
              "#e9e2ee",
            ].map((color) => (
              <button
                key={color}
                onClick={() => onSetColor("background", color)}
                className="h-7 border border-ink/15"
                style={{ background: color }}
                aria-label={`Use ${color}`}
              />
            ))}
          </div>
        </Section>

        <Section title="Canvas texture">
          <div className="grid grid-cols-2 gap-1.5">
            {textureChoices.map((texture) => (
              <button
                key={texture.id}
                onClick={() => onSetTexture(texture.id)}
                className={cn(
                  "border px-2 py-2 text-[0.6rem] font-light transition",
                  canvas.texture === texture.id
                    ? "border-gold bg-gold/10 text-gold-deep"
                    : "border-ink/12 text-stone hover:border-gold",
                )}
              >
                {texture.label}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Artboard">
          <div className="flex items-center justify-between border border-ink/10 bg-white/40 px-3 py-2.5">
            <span className="text-[0.65rem] font-light text-stone">Portrait · 3:4</span>
            <span className="text-[0.55rem] uppercase tracking-[0.12em] text-mist">1080 × 1440</span>
          </div>
          <p className="mt-2 text-[0.58rem] font-light leading-relaxed text-mist">
            Your invitation scales beautifully to every screen. High-resolution export unlocks after
            purchase.
          </p>
        </Section>

        <div className="py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center border border-gold/25 text-gold">
              <Type className="h-3.5 w-3.5" />
            </span>
            <p className="text-[0.62rem] font-light leading-relaxed text-stone">
              Select text to change its font, colour, size and position.
            </p>
          </div>
        </div>

        {!purchased && (
          <button
            onClick={onPurchase}
            className="mt-2 flex w-full items-center justify-between gap-2 border border-gold/30 bg-gold/[0.06] px-3 py-2.5 text-left transition hover:bg-gold/10"
          >
            <span className="flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.12em] text-gold-deep">
              <Lock className="h-3 w-3" /> Download locked
            </span>
            <span className="text-[0.58rem] text-gold-deep">Unlock</span>
          </button>
        )}
      </div>
    );
  }

  const isText = selected.type === "text";
  const isShape = selected.type === "shape";
  const isImage = selected.type === "image";
  const typeLabel =
    selected.type === "text"
      ? `${selected.role ?? "custom"} text`
      : selected.type === "shape"
        ? `${selected.shape} shape`
        : selected.type;

  return (
    <div className="lux-scroll h-full overflow-y-auto">
      <div className="border-b border-ink/10 p-5 pb-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[0.53rem] uppercase tracking-[0.18em] text-gold">Selected</p>
            <h2 className="mt-1 font-serif text-[1.15rem] capitalize leading-tight text-ink">{typeLabel}</h2>
            <p className="mt-0.5 truncate text-[0.6rem] font-light text-mist">
              {selected.content?.slice(0, 34) || "No text content"}
            </p>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => onDuplicate(selected.id)}
              aria-label="Duplicate element"
              className="flex h-7 w-7 items-center justify-center border border-ink/12 text-mist transition hover:border-ink/30 hover:text-ink"
            >
              <Copy className="h-3 w-3" />
            </button>
            <button
              onClick={() => onDelete(selected.id)}
              aria-label="Delete element"
              className="flex h-7 w-7 items-center justify-center border border-ink/12 text-mist transition hover:border-[#9b3f33]/40 hover:text-[#9b3f33]"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

      <div className="px-5">
        {isText && (
          <Section title="Content">
            <textarea
              value={selected.content ?? ""}
              onChange={(event) => onUpdate(selected.id, { content: event.target.value }, `content-${selected.id}`)}
              rows={3}
              className="w-full resize-y border border-ink/15 bg-white/60 px-2.5 py-2 text-[0.74rem] font-light leading-relaxed text-ink focus:border-gold focus:outline-none"
            />
          </Section>
        )}

        {(isText || selected.type === "ornament") && (
          <>
            <Section title="Typography">
              <label className="block">
                <span className="mb-1 block text-[0.58rem] font-light text-mist">Font family</span>
                <select
                  value={selected.fontFamily}
                  onChange={(event) =>
                    onUpdate(selected.id, { fontFamily: event.target.value as CanvasElement["fontFamily"] }, undefined)
                  }
                  className="h-8 w-full border border-ink/15 bg-white/60 px-2 text-[0.7rem] text-ink focus:border-gold focus:outline-none"
                  style={{ fontFamily: fontStacks[selected.fontFamily] }}
                >
                  {fontOptions.map((font) => (
                    <option key={font.id} value={font.id}>
                      {font.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="mt-2.5">
                <SliderRow
                  label="Font size"
                  value={selected.fontSize}
                  min={1}
                  max={14}
                  step={0.1}
                  suffix=" cqw"
                  onChange={(value) => onUpdate(selected.id, { fontSize: value }, `size-${selected.id}`)}
                />
              </div>
              <div className="mt-2 flex gap-2">
                <select
                  value={selected.fontWeight}
                  onChange={(event) => onUpdate(selected.id, { fontWeight: Number(event.target.value) }, undefined)}
                  className="h-8 flex-1 border border-ink/15 bg-white/60 px-2 text-[0.65rem] text-stone focus:border-gold focus:outline-none"
                  aria-label="Font weight"
                >
                  <option value={300}>Light</option>
                  <option value={400}>Regular</option>
                  <option value={500}>Medium</option>
                  <option value={600}>Semibold</option>
                </select>
                <button
                  onClick={() =>
                    onUpdate(selected.id, { fontStyle: selected.fontStyle === "italic" ? "normal" : "italic" }, undefined)
                  }
                  aria-label="Toggle italic"
                  className={cn(
                    "flex h-8 w-8 items-center justify-center border transition",
                    selected.fontStyle === "italic"
                      ? "border-gold bg-gold/10 text-gold-deep"
                      : "border-ink/15 text-stone hover:border-ink/30",
                  )}
                >
                  <Italic className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() =>
                    onUpdate(
                      selected.id,
                      { fontWeight: selected.fontWeight >= 500 ? 400 : 600 },
                      undefined,
                    )
                  }
                  aria-label="Toggle bold"
                  className={cn(
                    "flex h-8 w-8 items-center justify-center border transition",
                    selected.fontWeight >= 500
                      ? "border-gold bg-gold/10 text-gold-deep"
                      : "border-ink/15 text-stone hover:border-ink/30",
                  )}
                >
                  <Bold className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-2 flex gap-1.5">
                {[
                  { value: "left" as const, icon: AlignLeft },
                  { value: "center" as const, icon: AlignCenter },
                  { value: "right" as const, icon: AlignRight },
                ].map((align) => (
                  <button
                    key={align.value}
                    onClick={() => onUpdate(selected.id, { textAlign: align.value }, undefined)}
                    aria-label={`Align ${align.value}`}
                    className={cn(
                      "flex h-8 flex-1 items-center justify-center border transition",
                      selected.textAlign === align.value
                        ? "border-gold bg-gold/10 text-gold-deep"
                        : "border-ink/15 text-stone hover:border-ink/30",
                    )}
                  >
                    <align.icon className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="color"
                  value={selected.color.startsWith("#") ? selected.color.slice(0, 7) : "#1d2c25"}
                  onChange={(event) => onUpdate(selected.id, { color: event.target.value }, `color-${selected.id}`)}
                  className="h-8 w-9 cursor-pointer border border-ink/15 bg-transparent p-0"
                  aria-label="Text colour"
                />
                <div className="flex flex-1 gap-1.5">
                  {swatches.map((swatch) => (
                    <button
                      key={swatch}
                      onClick={() => onUpdate(selected.id, { color: swatch }, undefined)}
                      className={cn(
                        "h-5 w-5 rounded-full border",
                        selected.color === swatch ? "ring-1 ring-gold ring-offset-1" : "border-ink/15",
                      )}
                      style={{ background: swatch }}
                      aria-label={`Text colour ${swatch}`}
                    />
                  ))}
                </div>
              </div>
              <div className="mt-3">
                <SliderRow
                  label="Letter spacing"
                  value={selected.letterSpacing}
                  min={-0.05}
                  max={0.5}
                  step={0.01}
                  suffix="em"
                  onChange={(value) => onUpdate(selected.id, { letterSpacing: value }, `spacing-${selected.id}`)}
                />
              </div>
              <div className="mt-2">
                <SliderRow
                  label="Line height"
                  value={selected.lineHeight}
                  min={0.8}
                  max={2.4}
                  step={0.05}
                  onChange={(value) => onUpdate(selected.id, { lineHeight: value }, `leading-${selected.id}`)}
                />
              </div>
            </Section>
          </>
        )}

        {isImage && (
          <Section title="Image">
            <input ref={fileRef} type="file" accept="image/*" onChange={replaceImage} className="hidden" />
            <button
              onClick={() => fileRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 border border-dashed border-ink/25 py-3 text-[0.62rem] uppercase tracking-[0.14em] text-stone transition hover:border-gold hover:text-gold-deep"
            >
              <Upload className="h-3.5 w-3.5" /> Replace image
            </button>
            <div className="mt-2 flex items-center gap-2 border border-ink/10 bg-white/40 p-2">
              <ImageIcon className="h-3.5 w-3.5 text-gold" />
              <span className="text-[0.6rem] font-light text-mist">Uploaded artwork</span>
            </div>
          </Section>
        )}

        {isShape && (
          <Section title="Shape style">
            <div className="flex items-center gap-2">
              <span className="text-[0.6rem] font-light text-mist">Outline</span>
              <input
                type="color"
                value={selected.color.startsWith("#") ? selected.color.slice(0, 7) : "#b18142"}
                onChange={(event) => onUpdate(selected.id, { color: event.target.value }, `shape-color-${selected.id}`)}
                className="h-7 w-9 cursor-pointer border border-ink/15 bg-transparent p-0"
                aria-label="Shape colour"
              />
            </div>
          </Section>
        )}

        <Section title="Position & size">
          <div className="grid grid-cols-2 gap-2">
            <label>
              <span className="mb-1 block text-[0.55rem] font-light text-mist">X position</span>
              <input
                type="number"
                value={Math.round(selected.x)}
                min={0}
                max={100}
                onChange={(event) =>
                  onUpdate(selected.id, { x: Number(event.target.value) }, `x-${selected.id}`)
                }
                className="h-8 w-full border border-ink/15 bg-white/60 px-2 text-[0.68rem] tabular-nums text-ink focus:border-gold focus:outline-none"
              />
            </label>
            <label>
              <span className="mb-1 block text-[0.55rem] font-light text-mist">Y position</span>
              <input
                type="number"
                value={Math.round(selected.y)}
                min={0}
                max={100}
                onChange={(event) =>
                  onUpdate(selected.id, { y: Number(event.target.value) }, `y-${selected.id}`)
                }
                className="h-8 w-full border border-ink/15 bg-white/60 px-2 text-[0.68rem] tabular-nums text-ink focus:border-gold focus:outline-none"
              />
            </label>
          </div>
          <div className="mt-2.5">
            <SliderRow
              label="Width"
              value={selected.width}
              min={8}
              max={100}
              step={1}
              suffix="%"
              onChange={(value) => onUpdate(selected.id, { width: value }, `width-${selected.id}`)}
            />
          </div>
          <div className="mt-2 flex gap-1.5">
            <button
              onClick={() =>
                onUpdate(
                  selected.id,
                  { x: 50, y: selected.y, textAlign: "center" },
                  undefined,
                )
              }
              className="flex h-7 flex-1 items-center justify-center gap-1.5 border border-ink/12 text-[0.52rem] uppercase tracking-[0.1em] text-stone hover:border-gold hover:text-gold-deep"
            >
              <AlignCenter className="h-3 w-3" /> Centre H
            </button>
            <button
              onClick={() => onUpdate(selected.id, { x: 50, y: 50 }, undefined)}
              className="flex h-7 flex-1 items-center justify-center gap-1.5 border border-ink/12 text-[0.52rem] uppercase tracking-[0.1em] text-stone hover:border-gold hover:text-gold-deep"
            >
              <RotateCcw className="h-3 w-3" /> Centre
            </button>
          </div>
          <div className="mt-3">
            <SliderRow
              label="Rotation"
              value={selected.rotation}
              min={-180}
              max={180}
              step={1}
              suffix="°"
              onChange={(value) => onUpdate(selected.id, { rotation: value }, `rotation-${selected.id}`)}
            />
          </div>
          <div className="mt-2">
            <SliderRow
              label="Opacity"
              value={selected.opacity}
              min={0.05}
              max={1}
              step={0.05}
              onChange={(value) => onUpdate(selected.id, { opacity: value }, `opacity-${selected.id}`)}
            />
          </div>
        </Section>

        <Section title="Layer order">
          <div className="flex gap-1.5">
            <button
              onClick={() => onBringToFront(selected.id)}
              className="flex h-8 flex-1 items-center justify-center gap-1.5 border border-ink/12 text-[0.56rem] uppercase tracking-[0.1em] text-stone hover:border-gold hover:text-gold-deep"
            >
              <ArrowUpToLine className="h-3 w-3" /> Front
            </button>
            <button
              onClick={() => onSendToBack(selected.id)}
              className="flex h-8 flex-1 items-center justify-center gap-1.5 border border-ink/12 text-[0.56rem] uppercase tracking-[0.1em] text-stone hover:border-gold hover:text-gold-deep"
            >
              <ArrowDownToLine className="h-3 w-3" /> Back
            </button>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center border border-ink/12 text-mist">
              <Lock className="h-3 w-3" />
            </span>
            <p className="text-[0.56rem] font-light text-mist">Drag on canvas to reposition.</p>
          </div>
        </Section>

        {!purchased && (
          <div className="py-4">
            <button
              onClick={onPurchase}
              className="flex w-full items-center justify-between gap-2 border border-gold/30 bg-gold/[0.06] px-3 py-3 text-left transition hover:bg-gold/10"
            >
              <span>
                <span className="block text-[0.58rem] uppercase tracking-[0.14em] text-gold-deep">
                  Downloads locked
                </span>
                <span className="mt-0.5 block text-[0.56rem] font-light text-stone">
                  Unlock the final files
                </span>
              </span>
              <span className="text-[0.55rem] uppercase tracking-[0.12em] text-gold-deep">Unlock</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
