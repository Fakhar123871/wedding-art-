"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, Lock } from "lucide-react";
import type { HtmlTemplateEntry } from "@/data/html-templates";
import type { JsonObject, JsonValue } from "@/lib/json-path";
import { cn } from "@/lib/utils";
import { SettingsForm } from "./SettingsForm";
import { CARD_STYLES, cardStyleOf } from "./card-styles";

/** Small CSS-drawn preview of each card style. */
function StyleMini({ id }: { id: string }) {
  if (id === "gilt") {
    return (
      <span className="block h-12 w-7 border-2 border-[#D9A441]/70 p-[3px]">
        <span className="block h-full w-full border border-[#D9A441]/40" />
      </span>
    );
  }
  if (id === "modern") {
    return (
      <span className="relative block h-12 w-7">
        <span className="absolute inset-y-0 left-1 w-px bg-[#D9A441]/60" />
        <span className="absolute left-2.5 top-3 h-px w-3.5 bg-[#D9A441]/40" />
        <span className="absolute left-2.5 top-5 h-px w-2.5 bg-[#D9A441]/25" />
      </span>
    );
  }
  if (id === "ticket") {
    return (
      <span className="relative block h-12 w-7 border border-[#D9A441]/60">
        <span className="absolute inset-x-0 bottom-3 border-t border-dashed border-[#D9A441]/70" />
        <span className="absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full border border-[#D9A441]/50" />
      </span>
    );
  }
  if (id === "viewfinder") {
    return (
      <span className="relative block h-12 w-7">
        <span className="absolute left-0 top-0 h-2 w-2 border-l border-t border-[#D9A441]" />
        <span className="absolute right-0 top-0 h-2 w-2 border-r border-t border-[#D9A441]" />
        <span className="absolute bottom-0 left-0 h-2 w-2 border-b border-l border-[#D9A441]" />
        <span className="absolute bottom-0 right-0 h-2 w-2 border-b border-r border-[#D9A441]" />
        <span className="absolute left-1 top-1 h-1 w-1 rounded-full bg-[#e0604c]" />
      </span>
    );
  }
  return <span className="block h-12 w-7 rounded-t-full border border-b-0 border-[#D9A441]/60" />;
}

export function StylePanel({
  template,
  draft,
  onField,
  onAdd,
  onRemove,
}: {
  template: HtmlTemplateEntry;
  draft: JsonObject;
  onField: (path: string, value: JsonValue) => void;
  onAdd: (path: string, item: JsonObject) => void;
  onRemove: (path: string, index: number) => void;
}) {
  const styles = CARD_STYLES[template.id] ?? [];
  const current = cardStyleOf(draft);
  const styleSections = template.schema.sections.filter(
    (section) => section.kind === "fields" && section.group === "Style",
  );
  const artSections = template.schema.sections.filter(
    (section) => section.kind === "fields" && section.group === "Section art",
  );

  return (
    <div>
      <h2 className="font-serif text-xl text-ivory">Design</h2>
      <p className="mt-1.5 text-[0.7rem] font-light leading-relaxed text-ivory/45">
        Change how the invitation looks. Your words stay exactly as they are.
      </p>

      <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
        <div className="relative aspect-[16/9]">
          <Image src={template.cover} alt={`${template.title} cover`} fill sizes="300px" className="object-cover" />
        </div>
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-[0.72rem] text-ivory/85">{template.title}</p>
            <p className="text-[0.5rem] uppercase tracking-[0.12em] text-ivory/35">{template.category}</p>
          </div>
          <button
            type="button"
            disabled
            title="Switching designs would need to migrate your words to another template"
            className="flex shrink-0 cursor-not-allowed items-center gap-1 rounded-full border border-white/10 px-2.5 py-1 text-[0.52rem] uppercase tracking-[0.1em] text-ivory/30"
          >
            <Lock className="h-2.5 w-2.5" /> Change
          </button>
        </div>
      </div>
      <p className="mt-1.5 text-[0.55rem] leading-relaxed text-ivory/30">
        Design switching is disabled until a template migration flow exists.
      </p>

      {styles.length > 0 && (
        <>
          <p className="mt-5 text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">Card style</p>
          <p className="mt-1 text-[0.62rem] leading-relaxed text-ivory/40">
            How each page is framed. This design comes with its own style.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {styles.map((style) => {
              const active = current === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => onField("style.card", style.id)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-xl border p-2.5 text-left transition",
                    active
                      ? "border-[#D9A441]/60 bg-[#D9A441]/10"
                      : "border-white/10 bg-white/[0.02] hover:bg-white/[0.05]",
                  )}
                >
                  <span className="flex h-16 items-center justify-center rounded-md border border-white/10 bg-[#181512]">
                    <StyleMini id={style.id} />
                  </span>
                  <span className="mt-2 flex items-center justify-between text-[0.55rem] text-ivory/75">
                    {style.label}
                    {active && <Check className="h-3 w-3 text-[#D9A441]" />}
                  </span>
                  <span className="mt-0.5 block text-[0.5rem] leading-snug text-ivory/35">{style.description}</span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {styleSections.length > 0 && (
        <>
          <p className="mt-5 text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">Accents &amp; type</p>
          <div className="mt-2.5">
            <SettingsForm schema={{ sections: styleSections }} draft={draft} onField={onField} onAdd={onAdd} onRemove={onRemove} />
          </div>
        </>
      )}

      {artSections.length > 0 && (
        <>
          <p className="mt-5 text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">Section artwork</p>
          <p className="mt-1 text-[0.62rem] leading-relaxed text-ivory/40">
            One emblem for each invitation page. Only designs that provide them show this.
          </p>
          <div className="mt-2.5">
            <SettingsForm schema={{ sections: artSections }} draft={draft} onField={onField} onAdd={onAdd} onRemove={onRemove} />
          </div>
        </>
      )}

      <Link
        href="/#designs"
        className="mt-5 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 text-[0.6rem] text-ivory/50 transition hover:border-white/25 hover:text-ivory/80"
      >
        Browse all invitation designs
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
