"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import {
  signatureTemplates,
  type SignatureTemplate,
} from "@/data/signature";
import { cn } from "@/lib/utils";
import { SignatureCard } from "@/components/signature/SignatureCard";
import { buttonClasses } from "@/components/ui/Button";

const filterOptions = ["All", "Weddings", "Engagements"] as const;
type SignatureFilter = (typeof filterOptions)[number];

/** Weddings means every category except Engagement. */
const matchesFilter = (template: SignatureTemplate, filter: SignatureFilter) =>
  filter === "All"
    ? true
    : filter === "Engagements"
      ? template.category === "Engagement"
      : template.category !== "Engagement";

export function SignatureGallery({ initialCategory = "All" }: { initialCategory?: string }) {
  const [filter, setFilter] = useState<SignatureFilter>(
    (filterOptions as readonly string[]).includes(initialCategory)
      ? (initialCategory as SignatureFilter)
      : "All",
  );

  const filtered = useMemo(
    () => signatureTemplates.filter((template) => matchesFilter(template, filter)),
    [filter],
  );

  return (
    <section id="collection" className="scroll-mt-24 bg-ivory">
      <div className="mx-auto w-full max-w-[1164px] px-5 py-10 sm:px-6 sm:py-12">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div className="max-w-[680px]">
            <h2 className="display-title text-[2.2rem] text-[#123a35] sm:text-[2.75rem] lg:text-[3.2rem]">
              Choose the invitation that feels like yours.
            </h2>
            <p className="mt-3 text-[0.88rem] font-light leading-relaxed text-stone">
              Hover over a design to watch it open.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            {filterOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setFilter(option)}
                aria-pressed={filter === option}
                className={cn(
                  "inline-flex h-10 items-center rounded-full border px-5 text-[0.78rem] font-light transition-colors duration-300",
                  filter === option
                    ? "border-[#123a35] bg-[#123a35] text-[#f8f3e8]"
                    : "border-ink/15 bg-white text-stone hover:border-[#123a35]/40 hover:text-[#123a35]",
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {filtered.length ? (
          <div className="mt-9 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((template: SignatureTemplate, index) => (
              <SignatureCard key={template.id} template={template} priority={index < 3} />
            ))}
          </div>
        ) : (
          <div className="mt-9 flex flex-col items-center border border-dashed border-ink/15 px-6 py-16 text-center">
            <Sparkles className="h-6 w-6 text-gold" />
            <h3 className="mt-4 font-serif text-2xl">No designs match.</h3>
            <p className="mt-2 max-w-sm text-sm font-light text-stone">
              Try another filter, or browse every invitation in the collection.
            </p>
            <button
              onClick={() => setFilter("All")}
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
