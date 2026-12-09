"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Maximize2, Sparkles } from "lucide-react";
import {
  engagementCategories,
  engagementTemplates,
  type EngagementTemplate,
} from "@/data/engagementTemplates";
import { cn } from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";
import { buttonClasses } from "@/components/ui/Button";

export function EngagementGallery() {
  const [active, setActive] = useState<EngagementTemplate | null>(null);
  const [category, setCategory] = useState("All");

  const filtered =
    category === "All"
      ? engagementTemplates
      : engagementTemplates.filter((template) => template.category === category);

  const countFor = (item: string) =>
    item === "All"
      ? engagementTemplates.length
      : engagementTemplates.filter((template) => template.category === item).length;

  const coverFor = (item: string) =>
    engagementTemplates.find((template) => template.category === item)?.image;

  const chipClass = (selected: boolean) =>
    cn(
      "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border pl-1.5 pr-3.5 text-[0.56rem] uppercase tracking-[0.12em] transition-all duration-300",
      selected
        ? "border-ink bg-ink text-ivory shadow-[0_10px_24px_-14px_rgba(22,42,33,0.85)]"
        : "border-ink/15 bg-white/60 text-stone shadow-[0_6px_18px_-14px_rgba(22,42,33,0.5)] hover:border-gold/60 hover:text-ink",
    );

  return (
    <>
      <section className="container-lux pb-16 pt-10 sm:pb-20 sm:pt-12">
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button type="button" onClick={() => setCategory("All")} className={chipClass(category === "All")}>
            <span
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border",
                category === "All"
                  ? "border-white/30 bg-white/10 text-gold-light"
                  : "border-gold/40 bg-gold/10 text-gold-deep",
              )}
            >
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            All templates
            <span className={cn("text-[0.5rem]", category === "All" ? "text-gold-light/80" : "text-mist")}>
              {countFor("All")}
            </span>
          </button>
          {engagementCategories.map((item) => (
            <button key={item} type="button" onClick={() => setCategory(item)} className={chipClass(category === item)}>
              <span
                className={cn(
                  "relative h-7 w-7 shrink-0 overflow-hidden rounded-full border",
                  category === item ? "border-white/40" : "border-ink/10",
                )}
              >
                <Image src={coverFor(item) ?? ""} alt="" fill sizes="28px" className="object-cover" />
              </span>
              {item}
              <span className={cn("text-[0.5rem]", category === item ? "text-gold-light/80" : "text-mist")}>
                {countFor(item)}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {filtered.map((template, index) => (
            <button
              key={template.id}
              type="button"
              onClick={() => setActive(template)}
              aria-label={`View ${template.title} ${template.category} template`}
              className="group block text-left"
            >
              <span className="relative block aspect-[3/4] overflow-hidden rounded-[1.1rem] border border-ink/10 bg-paper shadow-[0_18px_45px_-30px_rgba(22,42,33,0.4)]">
                <Image
                  src={template.image}
                  alt={template.alt}
                  fill
                  priority={index < 3}
                  sizes="(max-width: 639px) 100vw, (max-width: 767px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <span className="pointer-events-none absolute inset-x-3 bottom-3 flex h-9 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-black/40 text-[0.5rem] uppercase tracking-[0.16em] text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                  <Maximize2 className="h-3 w-3" /> View template
                </span>
              </span>
              <span className="mt-3 flex items-start justify-between gap-2">
                <span>
                  <span className="block font-serif text-[1.15rem] leading-tight text-ink">{template.title}</span>
                  <span className="mt-0.5 block text-[0.66rem] font-light text-stone">{template.category}</span>
                </span>
                <span className="shrink-0 border border-gold/30 bg-gold/10 px-2 py-1 text-[0.44rem] uppercase tracking-[0.12em] text-gold-deep">
                  Image template
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        size="lg"
        eyebrow={active ? `${active.category} template` : "Image template"}
        title={active?.title}
        description="An image-based invitation card — personalise it with your names, dates and details."
      >
        {active && (
          <div className="p-4 sm:p-6">
            <div className="relative mx-auto aspect-[3/4] w-full max-w-[460px] overflow-hidden rounded-lg border border-ink/10 bg-paper">
              <Image
                src={active.image}
                alt={active.alt}
                fill
                sizes="(max-width: 768px) 90vw, 460px"
                className="object-cover"
              />
            </div>
            <div className="mx-auto mt-4 flex w-full max-w-[460px] flex-col items-center justify-between gap-3 sm:flex-row">
              <p className="text-[0.7rem] font-light text-stone">{active.category} · Image template</p>
              <Link
                href={`/contact?template=${active.id}`}
                className={buttonClasses({ variant: "primary", size: "md" })}
              >
                Personalise this template <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
