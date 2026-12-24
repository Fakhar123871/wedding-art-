"use client";

import { Link2, ListTree, Music, Palette } from "lucide-react";
import { cn } from "@/lib/utils";
import { EDITOR_TABS } from "./types";
import type { EditorTab } from "./types";

const ICONS: Record<EditorTab, typeof ListTree> = {
  contents: ListTree,
  design: Palette,
  music: Music,
  link: Link2,
};

/** 64px vertical rail, desktop only. */
export function EditorRail({ tab, onChange }: { tab: EditorTab; onChange: (tab: EditorTab) => void }) {
  return (
    <nav
      aria-label="Editor sections"
      className="hidden w-16 shrink-0 flex-col items-center gap-1.5 border-r border-white/10 bg-[#121110] py-3 lg:flex"
    >
      {EDITOR_TABS.map(({ id, label }) => {
        const Icon = ICONS[id];
        const active = tab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group relative flex h-14 w-14 flex-col items-center justify-center gap-1 rounded-xl text-[0.48rem] uppercase tracking-[0.08em] transition",
              active ? "bg-[#8E1B3A] text-white" : "text-ivory/45 hover:bg-white/[0.06] hover:text-ivory/80",
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.5} />
            {label}
            <span className="pointer-events-none absolute left-[calc(100%+8px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-md border border-white/10 bg-[#1d1a17] px-2 py-1 text-[0.55rem] normal-case tracking-normal text-ivory/80 opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-visible:opacity-100">
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

/** Bottom tab bar, mobile only. */
export function MobileTabBar({ tab, onChange }: { tab: EditorTab; onChange: (tab: EditorTab) => void }) {
  return (
    <nav
      aria-label="Editor sections"
      className="flex shrink-0 border-t border-white/10 bg-[#121110] pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {EDITOR_TABS.map(({ id, label }) => {
        const Icon = ICONS[id];
        const active = tab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[0.5rem] uppercase tracking-[0.08em] transition",
              active ? "text-[#D9A441]" : "text-ivory/40",
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.5} />
            {label}
          </button>
        );
      })}
    </nav>
  );
}
