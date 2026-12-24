import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categories } from "@/data/categories";
import { Reveal } from "@/components/ui/Reveal";

const primaryOccasions = [
  {
    name: "Wedding",
    title: "Wedding invitations",
    copy: "The ceremony, the reception, and every function in between.",
    href: "/gallery?category=Wedding",
  },
  {
    name: "Engagement",
    title: "Engagement invitations",
    copy: "For the yes that started the whole story.",
    href: "/engagement",
  },
];

const moreOccasions = ["Nikkah", "Mehndi", "Dholki", "Baraat", "Walima", "Anniversary"];

export function OccasionsSection() {
  return (
    <section id="occasions" className="scroll-mt-24 border-t border-ink/10 bg-paper/60">
      <div className="container-lux py-16 sm:py-20 lg:py-24">
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow text-gold">For every celebration</p>
              <h2 className="display-title mt-3 text-[2.2rem] leading-[1.05] text-ink sm:text-[2.8rem] lg:text-[3.2rem]">
                Made for the moments that matter.
              </h2>
            </div>
            <Link
              href="/services"
              className="link-underline shrink-0 text-[0.62rem] uppercase tracking-[0.2em] text-gold-deep"
            >
              All services <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {primaryOccasions.map((occasion, index) => {
            const category = categories.find((item) => item.name === occasion.name);
            return (
              <Reveal key={occasion.name} delay={index * 0.08}>
                <Link
                  href={occasion.href}
                  className="group relative block overflow-hidden rounded-[1.3rem] border border-ink/10 bg-ivory"
                >
                  <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/10]">
                    <Image
                      src={category?.image ?? "/images/occasions/wedding.webp"}
                      alt={occasion.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101a16]/90 via-[#101a16]/25 to-transparent" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                    <div>
                      <p className="font-serif text-[1.6rem] leading-tight text-ivory sm:text-[1.8rem]">
                        {occasion.title}
                      </p>
                      <p className="mt-1 max-w-xs text-[0.73rem] font-light leading-relaxed text-ivory/70">
                        {occasion.copy}
                      </p>
                    </div>
                    <span className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 text-ivory transition group-hover:border-gold group-hover:bg-gold group-hover:text-ink">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>

        <Reveal
          delay={0.12}
          className="mt-6 flex flex-col gap-4 rounded-[1.3rem] border border-ink/10 bg-ivory px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
        >
          <div>
            <p className="font-serif text-[1.25rem] leading-tight text-ink">More celebrations</p>
            <p className="mt-1 text-[0.72rem] font-light text-stone">
              Nikkah, Mehndi, Dholki, Baraat, Walima and anniversaries.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {moreOccasions.map((name) => (
              <Link
                key={name}
                href={`/gallery?category=${name}`}
                className="rounded-full border border-ink/15 px-3.5 py-1.5 text-[0.62rem] uppercase tracking-[0.1em] text-stone transition hover:border-gold hover:text-gold-deep"
              >
                {name}
              </Link>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
