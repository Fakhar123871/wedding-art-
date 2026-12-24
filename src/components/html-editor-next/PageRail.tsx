"use client";

import { cn } from "@/lib/utils";
import type { InvitationPage } from "./types";

/** Vertical page thumbnails, desktop (xl) only. */
export function PageRail({
  pages,
  page,
  onSelect,
}: {
  pages: InvitationPage[];
  page: number;
  onSelect: (index: number) => void;
}) {
  return (
    <aside
      aria-label="Invitation pages"
      className="hidden w-[140px] shrink-0 overflow-y-auto border-l border-white/10 bg-[#100f0e] p-3 xl:block"
    >
      <p className="mb-3 text-[0.48rem] uppercase tracking-[0.18em] text-ivory/30">Pages</p>
      <ol className="space-y-2.5">
        {pages.map((item) => {
          const active = item.index === page;
          return (
            <li key={item.index}>
              <button
                type="button"
                onClick={() => onSelect(item.index)}
                aria-current={active ? "page" : undefined}
                aria-label={`Page ${item.index + 1}: ${item.label}`}
                className="group block w-full text-left"
              >
                <span
                  className={cn(
                    "relative flex aspect-[9/16] w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-lg border bg-[#181512] transition",
                    active
                      ? "border-[#D9A441] ring-1 ring-[#D9A441]/60"
                      : "border-white/10 group-hover:border-white/25",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full text-[0.55rem] font-medium",
                      active ? "bg-[#8E1B3A] text-white" : "bg-white/10 text-ivory/60",
                    )}
                  >
                    {item.index + 1}
                  </span>
                  <span className="absolute inset-x-4 bottom-3 h-7 rounded-t-full border border-b-0 border-[#D9A441]/25" aria-hidden />
                </span>
                <span className={cn("mt-1 block truncate text-[0.52rem]", active ? "text-[#D9A441]" : "text-ivory/40")}>
                  {item.label}
                </span>
              </button>
            </li>
          );
        })}
        {pages.length === 0 && <li className="text-[0.55rem] text-ivory/30">Loading pages…</li>}
      </ol>
    </aside>
  );
}
