"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Search } from "lucide-react";
import { faqs } from "@/data/faqs";
import { cn } from "@/lib/utils";

export function FaqAccordion() {
  const [open, setOpen] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const categories = ["All", ...faqs.map((group) => group.category)];

  const filtered = useMemo(
    () =>
      faqs
        .filter((group) => category === "All" || group.category === category)
        .map((group) => ({
          ...group,
          items: group.items.filter((item) => {
            if (!query.trim()) return true;
            const search = query.toLowerCase();
            return item.q.toLowerCase().includes(search) || item.a.toLowerCase().includes(search);
          }),
        }))
        .filter((group) => group.items.length > 0),
    [category, query],
  );

  return (
    <div>
      <div className="mb-8 border border-ink/10 bg-ivory p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search the FAQs…"
            className="input-lux h-11 pl-10"
            aria-label="Search FAQs"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={cn(
                "border px-3 py-1.5 text-[0.56rem] uppercase tracking-[0.1em] transition",
                category === item ? "border-ink bg-ink text-ivory" : "border-ink/12 text-stone hover:border-ink/30",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {filtered.length ? (
        <div className="space-y-8">
          {filtered.map((group) => (
            <section key={group.category}>
              <div className="mb-3 flex items-center gap-3">
                <p className="eyebrow text-gold">{group.category}</p>
                <span className="h-px flex-1 bg-ink/10" />
              </div>
              <div className="divide-y divide-ink/10 border-y border-ink/10">
                {group.items.map((item) => {
                  const isOpen = open === item.q;
                  return (
                    <div key={item.q}>
                      <button
                        onClick={() => setOpen(isOpen ? null : item.q)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-5 py-4 text-left"
                      >
                        <span className="font-serif text-[1.05rem] leading-snug text-ink">{item.q}</span>
                        <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition", isOpen ? "border-gold bg-gold text-white" : "border-ink/20 text-stone")}>
                          <ChevronDown className={cn("h-3 w-3 transition-transform", isOpen && "rotate-180")} />
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <p className="max-w-2xl pb-5 pr-8 text-[0.82rem] font-light leading-[1.85] text-stone">{item.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="border border-dashed border-ink/15 px-6 py-14 text-center">
          <p className="font-serif text-2xl">No answers found.</p>
          <p className="mt-2 text-sm font-light text-stone">Try a shorter search or ask the studio directly.</p>
        </div>
      )}
    </div>
  );
}
