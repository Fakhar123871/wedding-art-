"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import {
  signatureCategories,
  signatureTemplates,
  type SignatureTemplate,
} from "@/data/signature";
import { cn } from "@/lib/utils";
import { SignatureCard } from "@/components/signature/SignatureCard";
import { buttonClasses } from "@/components/ui/Button";

export function SignatureGallery({ initialCategory = "All" }: { initialCategory?: string }) {
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return signatureTemplates.filter((template) => {
      const matchesCategory = category === "All" || template.category === category;
      const matchesQuery =
        !search ||
        template.title.toLowerCase().includes(search) ||
        template.style.toLowerCase().includes(search) ||
        template.description.toLowerCase().includes(search) ||
        `${template.couple.bride} ${template.couple.groom}`.toLowerCase().includes(search);
      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

  const countFor = (item: string) =>
    item === "All"
      ? signatureTemplates.length
      : signatureTemplates.filter((template) => template.category === item).length;

  const pillClass = (active: boolean) =>
    cn(
      "inline-flex h-9 items-center rounded-full border px-4 text-[0.7rem] font-light transition-colors duration-300",
      active
        ? "border-[#7a1c2a] bg-[#7a1c2a] text-white"
        : "border-ink/15 bg-white/65 text-stone hover:border-ink/30 hover:bg-white hover:text-ink",
    );

  return (
    <section id="collection" className="scroll-mt-24 bg-ivory">
      <div className="mx-auto w-full max-w-[1164px] px-5 py-8 sm:px-6 sm:py-10"> 
        <div className="flex flex-wrap items-center gap-2">
          {["All", ...signatureCategories].map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={pillClass(category === item)}
            >
              {item === "All" ? "All designs" : item === "Wedding" ? "Weddings" : item === "Engagement" ? "Engagements" : item}
              <span className={cn("ml-1.5 text-[0.6rem]", category === item ? "text-white/55" : "text-mist")}>
                ({countFor(item)})
              </span>
            </button>
          ))}
        </div>

        <div className="relative mt-5">
          <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, function or mood"
            aria-label="Search live invitations"
            className="h-12 w-full rounded-full border border-ink/15 bg-white/70 pl-12 pr-5 text-[0.9rem] font-light text-ink placeholder:text-mist focus:border-gold focus:bg-white focus:outline-none focus:ring-4 focus:ring-gold/10"
          />
        </div>

        {filtered.length ? (
          <div className="mt-9 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-10">
            {filtered.map((template: SignatureTemplate, index) => (
              <SignatureCard key={template.id} template={template} priority={index < 3} />
            ))}
          </div>
        ) : (
          <div className="mt-9 flex flex-col items-center border border-dashed border-ink/15 px-6 py-16 text-center">
            <Sparkles className="h-6 w-6 text-gold" />
            <h2 className="mt-4 font-serif text-2xl">No designs match.</h2>
            <p className="mt-2 max-w-sm text-sm font-light text-stone">
              Try another word, or browse every invitation in the collection.
            </p>
            <button
              onClick={() => {
                setCategory("All");
                setQuery("");
              }}
              className={buttonClasses({ variant: "outline", size: "md", className: "mt-5 rounded-full" })}
            >
              Show all designs
            </button>
          </div>
        )}

        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-[1.4rem] border border-gold/25 bg-gold/[0.05] px-6 py-6 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-serif text-[1.35rem] leading-tight text-ink">Every design can be made yours.</p>
            <p className="mt-1 text-[0.75rem] font-light leading-relaxed text-stone">
              Names, functions, dates, directions and RSVP can be personalised by the studio.
            </p>
          </div>
          <Link
            href="/contact"
            className={buttonClasses({ variant: "primary", size: "md", className: "shrink-0 rounded-full" })}
          >
            Enquire about this collection <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 flex flex-col items-center justify-between gap-4 rounded-[1.4rem] border border-ink/10 bg-cream/40 px-6 py-6 text-center sm:flex-row sm:text-left">
          <div>
            <p className="script-accent text-2xl text-gold-deep">Prefer to build it yourself?</p>
            <p className="mt-1 text-[0.75rem] font-light text-stone">
              The Atelier collection has 21 designs with a full text, colour, image and music editor.
            </p>
          </div>
          <Link href="/gallery" className={buttonClasses({ variant: "outline", size: "md", className: "shrink-0 rounded-full" })}>
            Explore Atelier designs <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
