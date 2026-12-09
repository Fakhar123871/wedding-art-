"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, Crown, Eye, Pencil } from "lucide-react";
import type { Template } from "@/types";
import { buildDefaultCanvas, cn, formatCurrency } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { InvitationCanvas } from "@/components/invitation/InvitationCanvas";
import { Badge } from "@/components/ui/Badge";

export function TemplateArt({ template, className }: { template: Template; className?: string }) {
  const canvas = useMemo(() => buildDefaultCanvas(template), [template]);
  return (
    <div className={cn("relative aspect-[3/4] w-full overflow-hidden", className)}>
      <InvitationCanvas canvas={canvas} variant={template.theme.variant} className="h-full" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
    </div>
  );
}

export function TemplateCard({
  template,
  index = 0,
  layout = "grid",
}: {
  template: Template;
  index?: number;
  layout?: "grid" | "list";
}) {
  const { isPurchased } = useStore();
  const purchased = isPurchased(template.id);
  const engagement = template.category === "Engagement";
  const engagementCover =
    template.id === "blush-sonnet"
      ? "/images/occasions/engagement-serene.webp"
      : "/images/occasions/engagement-sage.webp";

  if (layout === "list") {
    return (
      <motion.article
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.5, delay: Math.min(index * 0.04, 0.2) }}
        className="group flex flex-col gap-4 border-b border-ink/10 pb-5 sm:flex-row sm:items-center"
      >
        <Link
          href={`/invitation/${template.id}`}
          className="relative w-full shrink-0 overflow-hidden rounded-xl border border-ink/10 bg-cream shadow-soft sm:w-[148px]"
          aria-label={`Preview ${template.title}`}
        >
          <div className="relative aspect-[3/4] transition-transform duration-700 group-hover:scale-[1.03]">
            {engagement ? (
              <Image
                src={engagementCover}
                alt={`${template.title} engagement invitation`}
                fill
                sizes="148px"
                className="object-cover"
              />
            ) : (
              <TemplateArt template={template} className="h-full" />
            )}
          </div>
        </Link>
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="eyebrow text-gold">{template.category}</span>
              <span className="text-[0.6rem] text-mist">·</span>
              <span className="text-[0.6rem] uppercase tracking-[0.16em] text-stone">{template.style}</span>
              {template.premium && (
                <Badge variant="gold" className="ml-1">
                  <Crown className="h-2.5 w-2.5" /> Premium
                </Badge>
              )}
              {purchased && (
                <Badge variant="success">
                  <Check className="h-2.5 w-2.5" /> Purchased
                </Badge>
              )}
            </div>
            <h3 className="font-serif text-2xl leading-tight text-ink">
              <Link href={`/invitation/${template.id}`} className="transition hover:text-gold-deep">
                {template.title}
              </Link>
            </h3>
            <p className="mt-1.5 line-clamp-2 text-[0.82rem] font-light leading-relaxed text-stone">
              {template.description}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-5">
            <div className="text-right">
              <div className="font-serif text-xl text-ink">{formatCurrency(template.price)}</div>
              <div className="text-[0.58rem] uppercase tracking-[0.16em] text-mist">one-time</div>
            </div>
            <div className="flex gap-2">
              <Link
                href={`/invitation/${template.id}`}
                className="flex h-9 items-center gap-1.5 border border-ink/15 px-3 text-[0.58rem] uppercase tracking-[0.16em] text-stone transition hover:border-ink hover:text-ink"
              >
                <Eye className="h-3 w-3" /> Preview
              </Link>
              <Link
                href={`/editor/${template.id}`}
                className="flex h-9 items-center gap-1.5 bg-ink px-3 text-[0.58rem] uppercase tracking-[0.16em] text-ivory transition hover:bg-gold-deep"
              >
                <Pencil className="h-3 w-3" /> Customize
              </Link>
            </div>
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.05, 0.25) }}
      className="group"
    >
      <div className="relative overflow-hidden rounded-[1.15rem] border border-ink/10 bg-cream shadow-[0_18px_45px_-30px_rgba(22,42,33,0.35)]">
        <Link href={`/invitation/${template.id}`} aria-label={`Preview ${template.title}`}>
          <div className="relative transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025]">
            {engagement ? (
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <Image
                  src={engagementCover}
                  alt={`${template.title} engagement invitation`}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 30vw"
                  className="object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              </div>
            ) : (
              <TemplateArt template={template} />
            )}
          </div>
        </Link>

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="flex flex-col items-start gap-1.5">
            {template.premium && (
              <Badge variant="gold" className="backdrop-blur-sm">
                <Crown className="h-2.5 w-2.5" /> Premium
              </Badge>
            )}
            {template.bestseller && <Badge variant="ink">Bestseller</Badge>}
            {template.isNew && <Badge variant="sage">New</Badge>}
          </div>
          <span className="border border-ink/10 bg-ivory/80 px-2 py-1 text-[0.55rem] uppercase tracking-[0.14em] text-stone backdrop-blur-sm">
            {template.style}
          </span>
        </div>

        {purchased && (
          <div className="pointer-events-none absolute right-3 top-[74px]">
            <Badge variant="success">
              <Check className="h-2.5 w-2.5" /> Purchased
            </Badge>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 translate-y-2 border-t border-white/15 bg-[#18281f]/80 p-2.5 opacity-0 backdrop-blur-md transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100">
          <div className="flex gap-2">
            <Link
              href={`/invitation/${template.id}`}
              className="flex h-9 flex-1 items-center justify-center gap-1.5 border border-white/20 text-[0.58rem] uppercase tracking-[0.16em] text-ivory/90 transition hover:bg-white/10"
            >
              <Eye className="h-3.5 w-3.5" /> Preview
            </Link>
            <Link
              href={`/editor/${template.id}`}
              className="flex h-9 flex-1 items-center justify-center gap-1.5 bg-ivory text-[0.58rem] uppercase tracking-[0.16em] text-ink transition hover:bg-gold hover:text-white"
            >
              <Pencil className="h-3.5 w-3.5" /> Customize
            </Link>
          </div>
        </div>
      </div>

      <div className="flex items-start justify-between gap-4 pt-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="eyebrow text-gold">{template.category}</span>
            <span className="h-[1px] w-3 bg-gold/40" />
            <span className="text-[0.58rem] uppercase tracking-[0.14em] text-mist">{template.rating.toFixed(1)} ★</span>
          </div>
          <h3 className="mt-1.5 truncate font-serif text-[1.35rem] leading-tight text-ink">
            <Link href={`/invitation/${template.id}`} className="transition hover:text-gold-deep">
              {template.title}
            </Link>
          </h3>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div className="text-right">
            <div className="font-serif text-lg leading-none text-ink">{formatCurrency(template.price)}</div>
            {template.compareAt && (
              <div className="mt-1 text-[0.62rem] text-mist line-through">{formatCurrency(template.compareAt)}</div>
            )}
          </div>
          <Link
            href={`/editor/${template.id}`}
            className="flex h-8 w-8 items-center justify-center border border-ink/15 text-stone transition hover:border-gold hover:text-gold-deep"
            aria-label={`Customize ${template.title}`}
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
