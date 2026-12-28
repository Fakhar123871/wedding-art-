"use client";

import { useState } from "react";
import { ArrowLeft, ChevronRight, RotateCcw } from "lucide-react";
import type { HtmlTemplateEntry } from "@/data/html-templates";
import { getJsonPath } from "@/lib/json-path";
import type { JsonObject, JsonValue } from "@/lib/json-path";
import type { MigrationView } from "@/lib/html-draft";
import { cn } from "@/lib/utils";
import { SettingsForm } from "./SettingsForm";
import { sectionsForKind, togglePathFor, unmappedSections } from "./page-settings";
import type { InvitationPage } from "./types";

/** Contents: the real invitation pages, their toggles, their settings, and
 *  any schema section that no page shows. */
export function ContentPanel({
  template,
  pages,
  page,
  onSelect,
  draft,
  onField,
  onAdd,
  onRemove,
  onReset,
  migration,
  onImportClassic,
}: {
  template: HtmlTemplateEntry;
  pages: InvitationPage[];
  page: number;
  onSelect: (index: number) => void;
  draft: JsonObject;
  onField: (path: string, value: JsonValue) => void;
  onAdd: (path: string, item: JsonObject) => void;
  onRemove: (path: string, index: number) => void;
  onReset: () => void;
  migration: MigrationView;
  onImportClassic: () => void;
}) {
  const [openPage, setOpenPage] = useState<number | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  if (openPage !== null) {
    const item = pages[openPage];
    const sections = item ? sectionsForKind(template.schema, item.kind) : [];
    return (
      <div>
        <button
          type="button"
          onClick={() => setOpenPage(null)}
          className="flex items-center gap-1.5 text-[0.55rem] uppercase tracking-[0.14em] text-ivory/45 transition hover:text-ivory"
        >
          <ArrowLeft className="h-3 w-3" /> Back
        </button>
        <h2 className="mt-2 font-serif text-xl text-ivory">{item ? item.label : "Page"}</h2>
        <p className="mt-0.5 text-[0.52rem] uppercase tracking-[0.12em] text-ivory/30">
          Page {openPage + 1} of {pages.length}
        </p>
        {sections.length ? (
          <div className="mt-4">
            <SettingsForm schema={{ sections }} draft={draft} onField={onField} onAdd={onAdd} onRemove={onRemove} />
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-dashed border-white/12 p-4 text-[0.62rem] leading-relaxed text-ivory/35">
            This page has no editable fields in the current schema.
          </p>
        )}
      </div>
    );
  }

  const extraSections = unmappedSections(template.schema, pages);

  return (
    <div>
      {migration.kind === "available" && (
        <div data-migration="available" className="mb-4 rounded-xl border border-[#D9A441]/45 bg-[#D9A441]/10 p-3">
          <p className="text-[0.65rem] font-medium text-ivory/85">Classic editor draft found</p>
          <p className="mt-1 text-[0.6rem] leading-relaxed text-ivory/55">
            Bring your earlier edits into this editor. Your classic draft stays exactly as it is.
          </p>
          <button
            type="button"
            data-migration-import=""
            onClick={onImportClassic}
            className="mt-2.5 h-7 rounded-md bg-[#D9A441] px-3 text-[0.55rem] uppercase tracking-[0.1em] text-[#1d1915] transition hover:bg-[#c8a86a]"
          >
            Import classic draft
          </button>
        </div>
      )}
      {migration.kind === "kept" && (
        <div data-migration="kept" className="mb-4 rounded-xl border border-white/12 bg-white/[0.03] p-3">
          <p className="text-[0.6rem] leading-relaxed text-ivory/55">
            This editor already has its own draft, so nothing was imported. Your classic draft was left untouched.
          </p>
        </div>
      )}
      {migration.kind === "migrated" && (
        <div data-migration="migrated" className="mb-4 rounded-xl border border-[#7f9279]/50 bg-[#7f9279]/10 p-3">
          <p className="text-[0.6rem] leading-relaxed text-ivory/65">
            Classic draft imported — this editor now has those edits. Your classic draft is unchanged.
          </p>
        </div>
      )}
      {migration.kind === "error" && (
        <div data-migration="error" className="mb-4 rounded-xl border border-[#c05a4c]/45 bg-[#c05a4c]/10 p-3">
          <p className="text-[0.6rem] leading-relaxed text-ivory/65">
            <span className="text-[#e0917f]">Import failed.</span> {migration.message} Nothing was changed.
          </p>
          <button
            type="button"
            data-migration-import=""
            onClick={onImportClassic}
            className="mt-2.5 h-7 rounded-md border border-white/20 px-3 text-[0.55rem] uppercase tracking-[0.1em] text-ivory/70 transition hover:text-ivory"
          >
            Try again
          </button>
        </div>
      )}

      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-serif text-xl text-ivory">Contents</h2>
        <span className="text-[0.52rem] uppercase tracking-[0.14em] text-ivory/35">{pages.length} pages</span>
      </div>
      <p className="mt-1.5 text-[0.7rem] font-light leading-relaxed text-ivory/45">
        Every page of your invitation, in the order guests see them. Open one to edit it.
      </p>

      <ol className="mt-4 space-y-2">
        {pages.map((item) => {
          const togglePath = togglePathFor(item.kind);
          const toggleOn = togglePath ? getJsonPath(draft, togglePath) === true : false;
          return (
            <li key={item.index}>
              <div
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-2.5 py-2 transition",
                  page === item.index ? "border-[#D9A441]/50 bg-[#D9A441]/10" : "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]",
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelect(item.index);
                    setOpenPage(item.index);
                  }}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[0.52rem]",
                      page === item.index ? "bg-[#8E1B3A] text-white" : "bg-white/10 text-ivory/60",
                    )}
                  >
                    {item.index + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[0.72rem] text-ivory/80">{item.label}</span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-ivory/30" />
                </button>
                {togglePath ? (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={toggleOn}
                    aria-label={togglePath === "rsvp.enabled" ? (toggleOn ? "Disable RSVP" : "Enable RSVP") : togglePath === "wishes.enabled" ? (toggleOn ? "Disable wishes" : "Enable wishes") : `${toggleOn ? "Disable" : "Enable"} ${item.label}`}
                    onClick={() => onField(togglePath, !toggleOn)}
                    className={cn(
                      "relative h-[18px] w-8 shrink-0 rounded-full border transition-colors",
                      toggleOn ? "border-[#D9A441] bg-[#D9A441]" : "border-white/25 bg-white/10",
                    )}
                  >
                    <span
                      className={cn(
                        "absolute top-[2px] h-3 w-3 rounded-full bg-white transition-all",
                        toggleOn ? "left-[calc(100%-14px)]" : "left-[2px]",
                      )}
                    />
                  </button>
                ) : (
                  <span
                    aria-hidden
                    title="This page has no enable switch in the current schema"
                    className="relative h-[18px] w-8 shrink-0 cursor-not-allowed rounded-full bg-white/10 opacity-50"
                  >
                    <span className="absolute left-[2px] top-[2px] h-3 w-3 rounded-full bg-white/60" />
                  </span>
                )}
              </div>
            </li>
          );
        })}
        {pages.length === 0 && <li className="text-[0.6rem] text-ivory/30">Pages appear once the preview loads.</li>}
      </ol>

      {extraSections.length > 0 && (
        <div data-unmapped={extraSections.map((section) => section.group).join(",")} className="mt-7">
          <p className="text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">More settings</p>
          <p className="mt-1 text-[0.62rem] leading-relaxed text-ivory/40">
            Fields that are not part of a single invitation page.
          </p>
          <div className="mt-3">
            <SettingsForm schema={{ sections: extraSections }} draft={draft} onField={onField} onAdd={onAdd} onRemove={onRemove} />
          </div>
        </div>
      )}

      <div className="mt-7 border-t border-white/10 pt-4">
        <p className="text-[0.52rem] uppercase tracking-[0.16em] text-ivory/35">This invitation</p>
        {confirmingReset ? (
          <div className="mt-2 rounded-xl border border-[#c05a4c]/40 bg-[#c05a4c]/10 p-3">
            <p className="text-[0.62rem] leading-relaxed text-ivory/75">
              Reset every change in this editor back to the original design?
            </p>
            <div className="mt-2.5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="h-7 rounded-md px-2.5 text-[0.55rem] uppercase tracking-[0.1em] text-ivory/50 transition hover:text-ivory"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmingReset(false);
                  onReset();
                }}
                className="h-7 rounded-md bg-[#c05a4c] px-3 text-[0.55rem] uppercase tracking-[0.1em] text-white transition hover:bg-[#a94a3d]"
              >
                Reset
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="mt-2 flex w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5 text-[0.62rem] text-ivory/60 transition hover:border-[#c05a4c]/50 hover:text-ivory"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset to original
          </button>
        )}
      </div>
    </div>
  );
}
