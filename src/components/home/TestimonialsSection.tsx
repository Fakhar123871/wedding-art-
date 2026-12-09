"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Quote, Star } from "lucide-react";
import Link from "next/link";
import { testimonials } from "@/data/testimonials";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function TestimonialsSection() {
  const [index, setIndex] = useState(0);
  const testimonial = testimonials[index];

  const go = (direction: number) => {
    setIndex((current) => (current + direction + testimonials.length) % testimonials.length);
  };

  return (
    <section className="relative overflow-hidden border-y border-ink/10 bg-paper/70 backdrop-blur-sm">
      <div className="pointer-events-none absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full border border-gold/15" />
      <div className="container-lux relative py-20 sm:py-24 lg:py-28">
        <Reveal>
          <SectionHeading
            eyebrow="Kind words"
            align="center"
            title={
              <>
                Notes from
                <br />
                <span className="italic text-gold-deep">the other side.</span>
              </>
            }
            description="Real couples, real families, real celebrations. A few of the notes we have kept."
          />
        </Reveal>

        <Reveal delay={0.12} className="relative mx-auto mt-12 max-w-4xl">
          <Quote className="mx-auto mb-6 h-8 w-8 text-gold/40" strokeWidth={1} />
          <div className="relative min-h-[290px] sm:min-h-[260px]">
            <AnimatePresence mode="wait">
              <motion.figure
                key={testimonial.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="text-center"
              >
                <div className="mb-6 flex justify-center gap-1 text-gold">
                  {Array.from({ length: testimonial.rating }).map((_, star) => (
                    <Star key={star} className="h-3 w-3 fill-current" />
                  ))}
                </div>
                <blockquote className="mx-auto max-w-3xl font-serif text-[1.35rem] font-light leading-[1.55] text-ink sm:text-[1.75rem] lg:text-[2rem]">
                  “{testimonial.quote}”
                </blockquote>
                <figcaption className="mt-8 flex flex-col items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 bg-ivory font-sans text-[0.62rem] tracking-[0.12em] text-gold-deep">
                    {testimonial.initials}
                  </span>
                  <div>
                    <p className="font-serif text-lg text-ink">{testimonial.name}</p>
                    <p className="mt-1 text-[0.58rem] uppercase tracking-[0.16em] text-mist">{testimonial.event}</p>
                  </div>
                  <Link
                    href={`/gallery?q=${encodeURIComponent(testimonial.location)}`}
                    className="text-[0.58rem] uppercase tracking-[0.16em] text-gold-deep underline decoration-gold/30 underline-offset-4 transition hover:decoration-gold"
                  >
                    View {testimonial.location}
                  </Link>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex items-center justify-center gap-6">
            <button
              onClick={() => go(-1)}
              aria-label="Previous testimonial"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-stone transition hover:border-ink hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <div className="flex items-center gap-2">
              {testimonials.map((item, dotIndex) => (
                <button
                  key={item.id}
                  onClick={() => setIndex(dotIndex)}
                  aria-label={`Go to testimonial ${dotIndex + 1}`}
                  aria-current={dotIndex === index}
                  className={`h-[5px] transition-all duration-300 ${
                    dotIndex === index ? "w-6 bg-gold" : "w-[5px] bg-ink/20 hover:bg-ink/40"
                  }`}
                />
              ))}
            </div>
            <button
              onClick={() => go(1)}
              aria-label="Next testimonial"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-stone transition hover:border-ink hover:text-ink"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
