import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { categories } from "@/data/categories";
import { templates } from "@/data/templates";
import { engagementTemplates } from "@/data/engagementTemplates";

export function ServicesGrid() {
  return (
    <section className="container-lux pb-16 pt-10 sm:pb-20 sm:pt-12">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
        <p className="text-[0.55rem] uppercase tracking-[0.18em] text-gold-deep">
          {categories.length} occasions · {templates.length} Atelier designs · {engagementTemplates.length} image templates
        </p>
        <Link
          href="/gallery"
          className="link-underline inline-flex items-center gap-2 font-sans text-[0.6rem] uppercase tracking-[0.18em] text-gold-deep transition hover:text-ink"
        >
          View all designs <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {categories.map((category) => {
          const isEngagement = category.name === "Engagement";
          const count = isEngagement
            ? engagementTemplates.length
            : templates.filter((template) => template.category === category.name).length;

          return (
            <Link
              key={category.name}
              href={isEngagement ? "/engagement" : `/gallery?category=${category.name}`}
              className="group grid grid-cols-[104px_1fr] items-stretch overflow-hidden rounded-[1.15rem] border border-ink/10 bg-white/65 transition-all duration-500 hover:-translate-y-0.5 hover:border-gold/40 hover:bg-white hover:shadow-soft sm:grid-cols-[144px_1fr]"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-paper">
                <Image
                  src={category.image ?? "/art/arch-frame.svg"}
                  alt={`${category.name} invitation artwork — ${category.tagline}`}
                  fill
                  sizes="(max-width: 639px) 104px, 144px"
                  className="object-cover object-right transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </div>

              <div className="flex min-w-0 flex-col justify-center p-3.5 sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[0.48rem] uppercase tracking-[0.16em] text-gold-deep">
                      {count} {isEngagement ? "templates" : count === 1 ? "design" : "designs"}
                    </p>
                    <h2 className="mt-1 font-serif text-[1.35rem] leading-tight text-ink sm:text-[1.55rem]">
                      {category.name}
                    </h2>
                    <p className="mt-0.5 font-serif text-[0.9rem] italic text-gold-deep">{category.tagline}</p>
                  </div>
                  <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-deep/50 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-deep" />
                </div>

                <p className="mt-2 line-clamp-2 text-[0.74rem] font-light leading-[1.7] text-stone">
                  {category.description}
                </p>

                <span className="mt-3 inline-flex items-center gap-1.5 text-[0.52rem] uppercase tracking-[0.16em] text-ink transition-colors duration-300 group-hover:text-gold-deep">
                  Explore collection
                  <ArrowRight className="h-2.5 w-2.5 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
