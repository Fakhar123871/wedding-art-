"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { SignatureTemplate } from "@/data/signature";
import { cn, formatCurrency } from "@/lib/utils";

export function SignatureCard({ template, priority = false }: { template: SignatureTemplate; priority?: boolean }) {
  const cover = `/templates/${template.id}/card-cover.png`;
  const scene = `/templates/${template.id}/card-scene.png`;
  const trailer = `/templates/${template.id}/trailer.mp4`;
  const videoRef = useRef<HTMLVideoElement>(null);
  const hovering = useRef(false);
  const [playing, setPlaying] = useState(false);
  const background = `radial-gradient(ellipse 80% 70% at 30% 20%, color-mix(in srgb, ${template.accent} 30%, transparent), transparent 70%), color-mix(in srgb, ${template.tone} 14%, #f7f1e6)`;

  const play = () => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    hovering.current = true;
    video.play().catch(() => undefined);
  };

  const stop = () => {
    const video = videoRef.current;
    hovering.current = false;
    if (!video) return;
    video.pause();
    video.currentTime = 0;
    setPlaying(false);
  };

  return (
    <article className="sig-card group" onMouseEnter={play} onMouseLeave={stop}>
      <Link
        href={`/signature/${template.id}`}
        className="block"
        onFocus={play}
        onBlur={stop}
      >
        <span className="sig-card__frame">
          <span className="sig-card__stage" style={{ background }}>
            <span className="sig-card__phone">
              <span className="sig-card__screen">
                <Image
                  src={cover}
                  alt={`${template.title} invitation cover`}
                  fill
                  priority={priority}
                  sizes="(max-width: 640px) 24vw, (max-width: 1024px) 15vw, 12vw"
                  className={cn("object-cover transition-opacity duration-300", playing && "opacity-0")}
                />
                <video
                  ref={videoRef}
                  src={trailer}
                  muted
                  loop
                  playsInline
                  preload="none"
                  aria-hidden
                  tabIndex={-1}
                  onPlaying={() => setPlaying(hovering.current)}
                  onPause={() => setPlaying(false)}
                  className={cn(
                    "pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300",
                    playing && "opacity-100",
                  )}
                />
              </span>
            </span>
            <span className="sig-card__scene">
              <Image
                src={scene}
                alt={`${template.title} opened invitation`}
                fill
                sizes="(max-width: 640px) 32vw, (max-width: 1024px) 20vw, 16vw"
                className="object-cover"
              />
            </span>
            <span className="pointer-events-none absolute left-3 top-3 z-20 flex items-center gap-1 rounded-full border border-white/25 bg-black/35 px-2 py-1 text-[0.42rem] uppercase tracking-[0.14em] text-white/85 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
              <span className="h-1 w-1 rounded-full bg-gold-light" /> Live
            </span>
          </span>
        </span>
      </Link>

      <div className="mt-3 rounded-[1.1rem] border border-ink/10 bg-white/70 p-3.5 shadow-[0_18px_40px_-30px_rgba(22,42,33,0.45)] sm:p-4">
        <Link href={`/signature/${template.id}`} className="block" onFocus={play} onBlur={stop}>
          <span className="block font-serif text-[1.15rem] leading-tight text-ink transition-colors duration-300 group-hover:text-gold-deep">
            {template.title}
          </span>
          <span className="mt-1 block text-[0.8rem] font-light text-stone">{template.category}</span>
          {template.builder && (
            <span className="mt-1 block text-[0.52rem] uppercase tracking-[0.12em] text-gold-deep">
              Live builder · 3 designs
            </span>
          )}
          <span className="mt-3 flex items-center justify-between gap-3">
            <span className="flex items-baseline gap-1.5">
              <span className="text-[0.52rem] uppercase tracking-[0.12em] text-stone">From</span>
              <span className="font-serif text-[1.3rem] leading-none text-ink">{formatCurrency(template.price)}</span>
            </span>
            {(template.bestseller || template.premium) && (
              <span className="border border-gold/30 bg-gold/10 px-2 py-1 text-[0.44rem] uppercase tracking-[0.12em] text-gold-deep">
                {template.bestseller ? "Bestseller" : "Premium"}
              </span>
            )}
          </span>
        </Link>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link
            href={`/contact?design=${template.id}`}
            className="inline-flex h-9 w-full items-center justify-center rounded-full border border-gold/30 bg-[#123a35] font-sans text-[0.55rem] uppercase tracking-[0.16em] text-[#f8f3e8] transition-all duration-300 hover:border-gold/60 hover:bg-[#17473f]"
          >
            Enquire
          </Link>
          <Link
            href={`/signature/${template.id}`}
            className="inline-flex h-9 w-full items-center justify-center rounded-full border border-gold/50 bg-ivory/70 font-sans text-[0.55rem] uppercase tracking-[0.16em] text-gold-deep transition-all duration-300 hover:border-gold hover:bg-gold hover:text-[#121214]"
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
