"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Play } from "lucide-react";
import { signatureTemplates } from "@/data/signature";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { SignatureTemplate } from "@/data/signature";

function PhoneMockup({
  design,
  className,
  priority = false,
  showPreview = false,
}: {
  design: SignatureTemplate;
  className?: string;
  priority?: boolean;
  showPreview?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    setStarted(false);
  }, [design.id]);

  // The trailer plays directly while the phone is on screen.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.pause();
      video.currentTime = 0;
      setStarted(false);
      return;
    }
    if (inView || hovered) {
      if (video.ended) video.currentTime = 0;
      void video.play().catch(() => undefined);
    } else {
      video.pause();
      video.currentTime = 0;
      setStarted(false);
    }
  }, [inView, hovered, design.id]);

  return (
    <Link
      href={`/signature/${design.id}`}
      aria-label={`Open the live ${design.title} invitation`}
      className={`group/phone block ${className ?? ""}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <span className="relative block aspect-[9/19] overflow-hidden rounded-[2.35rem] border-[5px] border-[#171717] bg-[#171717] p-[3px] shadow-[0_30px_65px_-18px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,248,230,0.08)] transition-transform duration-500 group-hover/phone:-translate-y-2">
        <span className="relative block h-full w-full overflow-hidden rounded-[1.9rem] bg-[#0a120d]">
          <Image
            src={`/templates/${design.id}/card-scene.png`}
            alt={`${design.title} invitation preview`}
            fill
            priority={priority}
            sizes="(max-width: 768px) 50vw, 25vw"
            className={cn(
              "object-cover transition-opacity duration-300 group-hover/phone:scale-[1.035]",
              started && "opacity-0",
            )}
          />
          <video
            ref={videoRef}
            src={`/templates/${design.id}/trailer.mp4`}
            muted
            playsInline
            preload="none"
            aria-hidden
            tabIndex={-1}
            onPlaying={() => setStarted(true)}
            className={cn(
              "pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300",
              started && "opacity-100",
            )}
          />
          <span className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-black/35 via-transparent to-black/15" />
          <span className="pointer-events-none absolute left-1/2 top-[2.5%] z-[4] h-[2.2%] w-[27%] -translate-x-1/2 rounded-full bg-black" />
          {showPreview && (
            <span className="absolute inset-x-[8%] bottom-[4.5%] z-[5] flex h-8 items-center justify-center gap-1 rounded-full border border-white/20 bg-black/55 text-[0.45rem] uppercase tracking-[0.12em] text-white backdrop-blur-sm sm:inset-x-[12%] sm:h-10 sm:gap-2 sm:text-[0.58rem] sm:tracking-[0.14em]">
              <Play className="h-2 w-2 fill-current sm:h-2.5 sm:w-2.5" /> Tap to preview
            </span>
          )}
        </span>
      </span>
    </Link>
  );
}

export function Hero() {
  const initial = Math.max(0, signatureTemplates.findIndex((design) => design.id === "mehtab"));
  const [index, setIndex] = useState(initial);
  const total = signatureTemplates.length;
  const active = signatureTemplates[index];
  const previous = signatureTemplates[(index - 1 + total) % total];
  const next = signatureTemplates[(index + 1) % total];

  const go = (direction: number) => {
    setIndex((current) => (current + direction + total) % total);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % total);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [total]);

  return (
    <section className="relative overflow-hidden bg-ivory text-ink">
      <div className="pointer-events-none absolute -right-56 -top-80 h-[860px] w-[860px] rounded-full bg-[radial-gradient(circle,rgba(216,178,94,0.16),transparent_65%)]" />
      <div className="pointer-events-none absolute -left-56 bottom-0 h-[680px] w-[680px] rounded-full bg-[radial-gradient(circle,rgba(238,227,208,0.8),transparent_68%)]" />

      <div className="container-lux relative grid items-center gap-12 py-14 sm:py-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8 lg:py-20">
        <div className="max-w-[590px]">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/60 px-4 py-1.5 text-[0.56rem] uppercase tracking-[0.2em] text-gold-deep"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-gold" /> The art of the invitation
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="display-title mt-6 text-[2.6rem] leading-[1.02] text-ink sm:text-[3.5rem] lg:text-[3.9rem] xl:text-[4.3rem]"
          >
            An invitation that
            <br />
            comes alive at a tap,
            <br />
            <span className="italic text-gold-deep">
              and greets every
              <br />
              guest by name.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.18 }}
            className="mt-5 max-w-[470px] text-[0.92rem] font-light leading-[1.8] text-stone"
          >
            A gallery of artful designs, from moonlit palaces to wax-sealed envelopes, for weddings
            and every celebration — each shared as one link.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.28 }}
            className="mt-6 inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-full border border-gold/30 bg-white/55 px-3 py-1.5 text-[0.7rem] text-stone"
          >
            <span className="rounded-full bg-[#d5a441] px-2.5 py-1 text-[0.52rem] font-medium uppercase tracking-[0.12em] text-[#2d1b05]">
              17 live designs
            </span>
            <span>Original motion · Music · RSVP included</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.36 }}
            className="mt-6 flex flex-col gap-3 sm:flex-row"
          >
            <Link
              href="/signature"
              className={buttonClasses({
                variant: "gold",
                size: "lg",
                className: "rounded-full bg-[#c79a3b] px-6 text-[0.65rem] hover:bg-[#b18142]",
              })}
            >
              Start free, pay when you publish <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href={`/signature/${active.id}`}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-gold/50 bg-white/50 px-6 font-sans text-[0.65rem] uppercase tracking-[0.16em] text-ink transition hover:border-gold hover:bg-gold hover:text-white"
            >
              <Play className="h-3 w-3 fill-current" /> Open a live invitation
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.48 }}
            className="mt-6 grid max-w-[430px] grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2"
          >
            {["See yours before you pay", "Live the moment you pay by card", "Stays up as a keepsake"].map((item) => (
              <span key={item} className="flex items-center gap-2 text-[0.68rem] font-light text-stone">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-gold/50">
                  <Check className="h-2.5 w-2.5 text-gold-deep" />
                </span>
                {item}
              </span>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.58 }}
            className="mt-7 inline-flex items-center gap-3 rounded-sm border border-gold/30 px-3 py-2"
          >
            <span className="text-[0.48rem] uppercase tracking-[0.2em] text-stone">A studio of</span>
            <span className="font-serif text-sm tracking-[0.08em] text-ink">InvitationArts</span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-[570px]"
        >
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[75%] w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(224,165,58,0.18),transparent_65%)] blur-2xl" />

          <div className="relative mx-auto aspect-[1/0.86] w-full sm:aspect-[1/0.96]">
            <PhoneMockup
              design={previous}
              className="absolute left-[0.5%] top-[12%] w-[27%] -rotate-[6deg] opacity-90 sm:left-[1%] sm:top-[12%] sm:w-[34%] sm:opacity-80"
            />
            <PhoneMockup
              design={next}
              className="absolute right-[0.5%] top-[12%] w-[27%] rotate-[6deg] opacity-90 sm:right-[1%] sm:top-[12%] sm:w-[34%] sm:opacity-80"
            />
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-1/2 top-0 w-[40%] -translate-x-1/2 sm:w-[46%]"
            >
              <PhoneMockup design={active} className="relative w-full" priority showPreview />
            </motion.div>
          </div>

          <div className="relative z-10 mt-3 flex items-center justify-center gap-5 sm:mt-1">
            <button
              onClick={() => go(-1)}
              aria-label="Previous invitation design"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 text-stone transition hover:border-gold-deep hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <div className="min-w-[150px] text-center">
              <p className="font-serif text-xl italic text-ink">{active.title}</p>
              <p className="mt-0.5 text-[0.5rem] uppercase tracking-[0.16em] text-mist">
                {index + 1} / {total} · Tap a phone to preview it
              </p>
            </div>
            <button
              onClick={() => go(1)}
              aria-label="Next invitation design"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 text-stone transition hover:border-gold-deep hover:text-ink"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
