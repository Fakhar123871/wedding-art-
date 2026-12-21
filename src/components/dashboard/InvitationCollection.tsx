"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Check, Heart, Lock, Plus, Search, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { buildInvitationEntries } from "@/lib/collections";
import { DashboardInvitationCard } from "@/components/dashboard/DashboardInvitationCard";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type Filter = "all" | "drafts" | "purchased";

export function InvitationCollection({ initialFilter = "all" }: { initialFilter?: Filter }) {
  const { drafts, purchases } = useStore();
  const [filter, setFilter] = useState<Filter>(initialFilter);
  const [query, setQuery] = useState("");
  const entries = useMemo(() => buildInvitationEntries(drafts, purchases), [drafts, purchases]);
  const draftCount = entries.filter((entry) => entry.draft && !entry.purchase).length;
  const purchasedCount = entries.filter((entry) => entry.purchase).length;

  const filtered = entries
    .filter((entry) => {
      if (filter === "drafts") return Boolean(entry.draft) && !entry.purchase;
      if (filter === "purchased") return Boolean(entry.purchase);
      return true;
    })
    .filter((entry) => {
      if (!query.trim()) return true;
      const search = query.toLowerCase();
      return (
        entry.template.title.toLowerCase().includes(search) ||
        entry.template.category.toLowerCase().includes(search) ||
        entry.draft?.name.toLowerCase().includes(search)
      );
    });

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All invitations", count: entries.length },
    { id: "drafts", label: "Drafts", count: draftCount },
    { id: "purchased", label: "Purchased", count: purchasedCount },
  ];

  return (
    <div className="mx-auto max-w-[1220px]">
      <div className="flex flex-col gap-5 border-b border-ink/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-gold">Your collection</p>
          <h2 className="mt-1 font-serif text-[2rem] leading-tight text-ink sm:text-[2.4rem]">
            Every celebration, in one place.
          </h2>
          <p className="mt-2 max-w-lg text-[0.8rem] font-light leading-relaxed text-stone">
            Drafts remain free to edit and preview. Purchased invitations are unlocked for download
            and sharing, forever.
          </p>
        </div>
        <Link href="/gallery" className={buttonClasses({ variant: "primary", size: "md" })}>
          <Plus className="h-3.5 w-3.5" /> New invitation
        </Link>
      </div>

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex gap-1 overflow-x-auto border border-ink/10 bg-ivory p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={cn(
                "flex shrink-0 items-center gap-2 px-3.5 py-2 text-[0.6rem] uppercase tracking-[0.12em] transition",
                filter === tab.id ? "bg-ink text-ivory" : "text-stone hover:bg-cream/60 hover:text-ink",
              )}
            >
              {tab.label}
              <span className={cn("text-[0.5rem]", filter === tab.id ? "text-ivory/50" : "text-mist")}>{tab.count}</span>
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search your invitations…"
            className="h-9 w-full border border-ink/12 bg-ivory pl-9 pr-3 text-[0.7rem] font-light text-ink placeholder:text-mist focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      {filter === "drafts" && draftCount > 0 && (
        <div className="mt-5 flex items-start gap-3 border border-gold/30 bg-gold/[0.05] p-4">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" />
          <div>
            <p className="text-[0.72rem] text-gold-deep">Downloads are locked on drafts.</p>
            <p className="mt-0.5 text-[0.68rem] font-light leading-relaxed text-stone">
              Customise freely and preview everything. Purchase when you are ready to remove the
              watermark, download and share.
            </p>
          </div>
        </div>
      )}

      {filter === "purchased" && purchasedCount > 0 && (
        <div className="mt-5 flex items-start gap-3 border border-[#7f9279]/40 bg-[#7f9279]/10 p-4">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4e6556]" />
          <div>
            <p className="text-[0.72rem] text-[#455f48]">Your purchased invitations are unlocked.</p>
            <p className="mt-0.5 text-[0.68rem] font-light leading-relaxed text-stone">
              Download the final files, share your personal link, or return to edit whenever inspiration
              strikes.
            </p>
          </div>
        </div>
      )}

      {filtered.length ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((entry) => (
            <DashboardInvitationCard key={`${entry.template.id}-${entry.draft?.id ?? "purchase"}`} entry={entry} />
          ))}
        </div>
      ) : (
        <div className="mt-8 flex flex-col items-center border border-dashed border-ink/15 bg-ivory px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/30 text-gold">
            {filter === "purchased" ? <Sparkles className="h-5 w-5" /> : <Heart className="h-5 w-5" />}
          </span>
          <h2 className="mt-5 font-serif text-2xl">
            {query
              ? "No invitations match that search."
              : filter === "purchased"
                ? "Nothing unlocked yet."
                : filter === "drafts"
                  ? "No drafts in progress."
                  : "Your collection begins with a design."}
          </h2>
          <p className="mt-2 max-w-sm text-sm font-light leading-relaxed text-stone">
            {filter === "purchased"
              ? "Purchase a design you love and it will appear here, unlocked and ready to share."
              : "Explore the gallery, preview every detail and start a draft. Customising is always free."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            {query && (
              <button onClick={() => setQuery("")} className={buttonClasses({ variant: "outline", size: "md" })}>
                Clear search
              </button>
            )}
            <Link href="/gallery" className={buttonClasses({ variant: "primary", size: "md" })}>
              Browse designs <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
