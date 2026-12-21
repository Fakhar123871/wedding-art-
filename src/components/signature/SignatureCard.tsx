"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SignatureTemplate } from "@/data/signature";
import { cn } from "@/lib/utils";

export function SignatureCard({ template, priority = false }: { template: SignatureTemplate; priority?: boolean }) {
  const cover = `/templates/${template.id}/card-cover.png`;
  const scene = `/templates/${template.id}/card-scene.png`;
  const trailer = `/templates/${template.id}/trailer.mp4`;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const background = `radial-gradient(ellipse 80% 70% at 30% 20%, color-mix(in srgb, ${template.accent} 30%, transparent), transparent 70%), color-mix(in srgb, ${template.tone} 14%, #f7f1e6)`;

  const play = () => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (video.ended) video.currentTime = 0;
    video.play().catch(() => undefined);
  };

  // Autoplay the trailer once when the card scrolls into view; reset to the cover when it leaves.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (video.ended) video.currentTime = 0;
          video.play().catch(() => undefined);
        } else {
          video.pause();
          video.currentTime = 0;
          setStarted(false);
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <article className="sig-card group" onMouseEnter={play}>
      <div className="sig-card__frame">
        <Link
          href={`/signature/${template.id}`}
          className="sig-card__media"
          onFocus={play}
          aria-label={`Open the ${template.title} invitation`}
        >
          <span className="sig-card__stage" style={{ background }}>
            <span className="sig-card__phone">
              <span className="sig-card__screen">
                <Image
                  src={cover}
                  alt={`${template.title} invitation cover`}
                  fill
                  priority={priority}
                  sizes="(max-width: 640px) 24vw, (max-width: 1024px) 15vw, 12vw"
                  className={cn("object-cover transition-opacity duration-300", started && "opacity-0")}
                />
                <video
                  ref={videoRef}
                  src={trailer}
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
            <span
              className={cn(
                "pointer-events-none absolute left-3 top-3 z-20 flex items-center gap-1 rounded-full border border-white/25 bg-black/35 px-2 py-1 text-[0.42rem] uppercase tracking-[0.14em] text-white/85 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100",
                started && "opacity-100",
              )}
            >
              <span className="h-1 w-1 rounded-full bg-gold-light" /> Live
            </span>
          </span>
        </Link>

        <div className="sig-card__body">
          <h3 className="sig-card__title">{template.title}</h3>
          <p className="sig-card__meta">{template.category}</p>
          <p className="sig-card__price">
            <span className="sig-card__price-was">Rs 4,999</span>
            <span className="sig-card__price-now">Rs 2,999</span>
          </p>

          <div className="sig-card__actions">
            <Link href={`/signature/${template.id}`} className="sig-card__btn sig-card__btn--outline">
              Preview
            </Link>
            <Link href={`/contact?design=${template.id}`} className="sig-card__btn sig-card__btn--fill">
              Use this design
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
