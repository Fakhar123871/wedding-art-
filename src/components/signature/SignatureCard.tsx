"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SignatureTemplate } from "@/data/signature";
import { cn } from "@/lib/utils";

/** Three quiet pattern styles, tinted by each template's own accent. */
function stagePattern(kind: number, ink: string) {
  const g = `fill='none' stroke='${ink}' stroke-opacity='0.45' stroke-width='0.8'`;
  const svg =
    kind === 1
      ? `<svg xmlns='http://www.w3.org/2000/svg' width='52' height='52' viewBox='0 0 52 52'><g ${g}><circle cx='26' cy='26' r='4'/><path d='M26 8c4 5 4 10 0 14-4-4-4-9 0-14ZM26 44c-4-5-4-10 0-14 4 4 4 9 0 14ZM8 26c5-4 10-4 14 0-4 4-9 4-14 0ZM44 26c-5 4-10 4-14 0 4-4 9-4 14 0Z'/></g></svg>`
      : kind === 2
        ? `<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 44 44'><g fill='${ink}' fill-opacity='0.38'><ellipse cx='11' cy='12' rx='3.2' ry='1.7' transform='rotate(-24 11 12)'/><ellipse cx='33' cy='29' rx='3.2' ry='1.7' transform='rotate(28 33 29)'/><ellipse cx='30' cy='9' rx='2.4' ry='1.3' transform='rotate(12 30 9)'/></g></svg>`
        : `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'><g ${g}><rect x='12' y='12' width='24' height='24'/><rect x='12' y='12' width='24' height='24' transform='rotate(45 24 24)'/><path d='M0 24h10M38 24h10M24 0v10M24 38v10'/></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export function SignatureCard({
  template,
  priority = false,
  pattern = 0,
}: {
  template: SignatureTemplate;
  priority?: boolean;
  pattern?: number;
}) {
  const cover = `/templates/${template.id}/card-cover.png`;
  const scene = `/templates/${template.id}/card-scene.png`;
  const trailer = `/templates/${template.id}/trailer.mp4`;
  // Haveli can be personalised right here in the HTML editor; every other
  // design is commissioned through the studio contact form for now.
  const useHref =
    template.id === "haveli" ? "/editor/html/haveli" : `/contact?design=${template.id}`;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const stageStyle = {
    backgroundColor: `color-mix(in srgb, ${template.tone} 20%, #f6f0e6)`,
    backgroundImage: stagePattern(pattern % 3, template.accent),
    backgroundSize: `${[48, 52, 44][pattern % 3]}px`,
  };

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
          <span className="sig-card__stage" style={stageStyle}>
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
            <Link href={useHref} className="sig-card__btn sig-card__btn--fill">
              Use this design
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
