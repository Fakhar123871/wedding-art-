"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { faqs } from "@/data/faqs";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

/** A short, curated set pulled from the shared FAQ content. */
const wanted = [
  "Do I need an account to preview a design?",
  "How do I choose the right design?",
  "What can I customise in the editor?",
  "Will my invitation look good on a phone?",
  "When do I pay?",
  "What do I receive after purchase?",
  "Can I download before paying?",
  "Are the fonts and music licensed?",
  "What is your refund policy?",
  "How can I contact the studio?",
];

const allItems = faqs.flatMap((group) => group.items);
const items = wanted
  .map((question) => allItems.find((item) => item.q === question))
  .filter((item): item is { q: string; a: string } => Boolean(item));

export function HomeFaq() {
  const [open, setOpen] = useState<string | null>(items[0]?.q ?? null);

  return (
    <section id="faq" className="scroll-mt-24 border-t border-ink/10 bg-paper/60">
      <div className="container-lux py-16 sm:py-20 lg:py-24">
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow text-gold">Questions</p>
              <h2 className="display-title mt-3 text-[2.2rem] leading-[1.05] text-ink sm:text-[2.8rem] lg:text-[3.2rem]">
                A few things you might
                <br />
                <span className="italic text-gold-deep">be wondering.</span>
              </h2>
            </div>
            <Link
              href="/faqs"
              className="link-underline shrink-0 text-[0.62rem] uppercase tracking-[0.2em] text-gold-deep"
            >
              Every question, answered <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="mx-auto mt-10 max-w-3xl divide-y divide-ink/10 border-y border-ink/10">
          {items.map((item) => {
            const isOpen = open === item.q;
            return (
              <div key={item.q}>
                <button
                  onClick={() => setOpen(isOpen ? null : item.q)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-5 py-4 text-left"
                >
                  <span className="font-serif text-[1.05rem] leading-snug text-ink sm:text-[1.15rem]">
                    {item.q}
                  </span>
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition",
                      isOpen ? "border-gold bg-gold text-white" : "border-ink/20 text-stone",
                    )}
                  >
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
                      <p className="max-w-2xl pb-5 pr-8 text-[0.82rem] font-light leading-[1.85] text-stone">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
