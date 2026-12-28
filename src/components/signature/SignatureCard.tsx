"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SignatureTemplate } from "@/data/signature";
import { hasHtmlEditor } from "@/data/html-editor-ids";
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

/** Couple-names: overlay on the frozen final video frame, or a full plate
 *  fallback when a card image is unavailable. */
function NamesPlate({
  template,
  on = false,
  overlay = false,
}: {
  template: SignatureTemplate;
  on?: boolean;
  /** Transparent scrim over the frozen video frame (names float on the video). */
  overlay?: boolean;
}) {
  return (
    <span
      className={cn("sig-card__names", on && "is-on")}
      style={{
        backgroundColor: overlay
          ? "transparent"
          : `color-mix(in srgb, ${template.tone} 30%, #141b18)`,
        backgroundImage: overlay
          ? "linear-gradient(to top, rgba(10,14,12,0.62) 0%, rgba(10,14,12,0.08) 38%, rgba(10,14,12,0.18) 100%)"
          : undefined,
      }}
    >
      <span className="sig-card__names-line">{template.couple.groom}</span>
      <span className="sig-card__names-amp">&amp;</span>
      <span className="sig-card__names-line">{template.couple.bride}</span>
    </span>
  );
}

export function SignatureCard({
  template,
  priority = false,
  pattern = 0,
  simple = false,
}: {
  template: SignatureTemplate;
  priority?: boolean;
  pattern?: number;
  /** Detail-page "More designs": stage card with only the title and category
   *  below it (no white body, price or buttons) — matches the reference page. */
  simple?: boolean;
}) {
  const cover = `/templates/${template.id}/card-cover.png`;
  const scene = `/templates/${template.id}/card-scene.png`;
  const trailer = `/templates/${template.id}/trailer.mp4`;
  const isAnimation = template.preview === "animation";
  // Schema-driven designs open straight in the HTML editor; anything else
  // (e.g. Mor Mahal's live builder) is commissioned through the contact form.
  const useHref = hasHtmlEditor(template.id)
    ? `/editor/html/${template.id}`
    : `/contact?design=${template.id}`;
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const screenRef = useRef<HTMLSpanElement>(null);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [animStarted, setAnimStarted] = useState(false);
  // Graceful fallbacks for designs whose card images are unavailable.
  const [coverOk, setCoverOk] = useState(true);
  const [sceneOk, setSceneOk] = useState(true);
  const stageStyle = {
    backgroundColor: `color-mix(in srgb, ${template.tone} 20%, #f6f0e6)`,
    backgroundImage: stagePattern(pattern % 3, template.accent),
    backgroundSize: `${[48, 52, 44][pattern % 3]}px`,
  };

  const play = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (isAnimation) {
      setAnimStarted(true);
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    if (video.ended) video.currentTime = 0;
    setEnded(false);
    video.play().catch(() => undefined);
  };

  // Autoplay when the card scrolls into view; reset when it leaves.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = screenRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (isAnimation) {
            setAnimStarted(true);
          } else {
            const video = videoRef.current;
            if (!video) return;
            if (video.ended) video.currentTime = 0;
            setEnded(false);
            video.play().catch(() => undefined);
          }
        } else {
          if (isAnimation) {
            setAnimStarted(false);
          } else {
            const video = videoRef.current;
            if (!video) return;
            video.pause();
            video.currentTime = 0;
            setStarted(false);
            setEnded(false);
          }
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [isAnimation]);

  /* Detail page "More designs": same stage card, but only the title and
     category underneath — no white body, price or buttons (reference style). */
  if (simple) {
    return (
      <article
        className="sig-simple group"
        onMouseEnter={play}
        style={{ "--tone": template.tone } as React.CSSProperties}
      >
        <div className="sig-card__frame sig-simple__frame">
          <Link
            href={`/designs/${template.id}`}
            className="sig-card__media"
            onFocus={play}
            aria-label={`Open the ${template.title} details`}
          >
            <span className="sig-card__stage" style={stageStyle}>
              <span className="sig-card__phone">
                <span ref={screenRef} className="sig-card__screen">
                  {coverOk ? (
                    <Image
                      src={cover}
                      alt={`${template.title} invitation cover`}
                      fill
                      priority={priority}
                      sizes="(max-width: 640px) 24vw, (max-width: 1024px) 15vw, 12vw"
                      className={cn("object-cover transition-opacity duration-300", (started || animStarted) && "opacity-0")}
                      onError={() => setCoverOk(false)}
                    />
                  ) : (
                    <span
                      className={cn("sig-card__names is-on transition-opacity duration-300", (started || animStarted) && "opacity-0")}
                      aria-hidden
                      style={{ backgroundColor: `color-mix(in srgb, ${template.tone} 30%, #141b18)` }}
                    >
                      <span className="sig-card__names-line">{template.title}</span>
                    </span>
                  )}
                  {!isAnimation && (
                    <>
                      <video
                        ref={videoRef}
                        src={trailer}
                        muted
                        playsInline
                        preload="none"
                        aria-hidden
                        tabIndex={-1}
                        onPlaying={() => setStarted(true)}
                        onEnded={() => setEnded(true)}
                        className={cn(
                          "pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300",
                          started && "opacity-100",
                        )}
                      />
                      <NamesPlate template={template} on={ended} overlay />
                    </>
                  )}
                  {isAnimation && animStarted && (
                    <iframe
                      ref={frameRef}
                      src={template.livePath}
                      title={`${template.title} invitation preview`}
                      loading="lazy"
                      tabIndex={-1}
                      className="pointer-events-none absolute inset-0 h-full w-full border-0 bg-[#0a120d]"
                      onLoad={() => {
                        try {
                          const win = frameRef.current?.contentWindow;
                          const doc = frameRef.current?.contentDocument;
                          const door = doc?.getElementById("door") as HTMLElement | null;
                          win?.setTimeout(() => door?.click(), 700);
                          const sel = template.previewScrollSelector;
                          const delay = template.previewScrollDelayMs ?? 2600;
                          if (sel) {
                            const scrollToNames = () => {
                              try {
                                const target = doc?.querySelector(sel) as HTMLElement | null;
                                if (!target || !doc) return;
                                const container = (doc.getElementById("pages") || doc.scrollingElement || doc.documentElement) as HTMLElement;
                                const top = target.offsetTop;
                                if (typeof container.scrollTo === "function") container.scrollTo({ top, behavior: "auto" });
                                else container.scrollTop = top;
                              } catch {
                                /* ignore */
                              }
                            };
                            win?.setTimeout(scrollToNames, delay);
                            win?.setTimeout(scrollToNames, delay + 1200);
                          }
                        } catch {
                          /* cross-origin/sandbox safety */
                        }
                      }}
                    />
                  )}
                </span>
              </span>
              <span className="sig-card__scene">
                {sceneOk ? (
                  <Image
                    src={scene}
                    alt={`${template.title} opened invitation`}
                    fill
                    sizes="(max-width: 640px) 34vw, (max-width: 1024px) 22vw, 17vw"
                    className="object-cover"
                    onError={() => setSceneOk(false)}
                  />
                ) : (
                  <NamesPlate template={template} on />
                )}
              </span>
            </span>
          </Link>
        </div>
        <div className="sig-simple__body">
          <h3 className="sig-simple__title">{template.title}</h3>
          <p className="sig-simple__meta">{template.category}</p>
        </div>
      </article>
    );
  }

  return (
    <article className="sig-card group" onMouseEnter={play}>
      <div className="sig-card__frame">
        <Link
          href={`/designs/${template.id}`}
          className="sig-card__media"
          onFocus={play}
          aria-label={`View ${template.title} details`}
        >
          <span className="sig-card__stage" style={stageStyle}>
            <span className="sig-card__phone">
              <span ref={screenRef} className="sig-card__screen">
                {coverOk ? (
                  <Image
                    src={cover}
                    alt={`${template.title} invitation cover`}
                    fill
                    priority={priority}
                    sizes="(max-width: 640px) 24vw, (max-width: 1024px) 15vw, 12vw"
                    className={cn("object-cover transition-opacity duration-300", (started || animStarted) && "opacity-0")}
                    onError={() => setCoverOk(false)}
                  />
                ) : (
                  <span
                    className={cn("sig-card__names is-on transition-opacity duration-300", (started || animStarted) && "opacity-0")}
                    aria-hidden
                    style={{ backgroundColor: `color-mix(in srgb, ${template.tone} 30%, #141b18)` }}
                  >
                    <span className="sig-card__names-line">{template.title}</span>
                  </span>
                )}
                {!isAnimation && (
                  <>
                    <video
                      ref={videoRef}
                      src={trailer}
                      muted
                      playsInline
                      preload="none"
                      aria-hidden
                      tabIndex={-1}
                      onPlaying={() => setStarted(true)}
                      onEnded={() => setEnded(true)}
                      className={cn(
                        "pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300",
                        started && "opacity-100",
                      )}
                    />
                    {/* Frozen final frame + couple names (names appear only after the video ends). */}
                    <NamesPlate template={template} on={ended} overlay />
                  </>
                )}
                {isAnimation && animStarted && (
                  <iframe
                    ref={frameRef}
                    src={template.livePath}
                    title={`${template.title} invitation preview`}
                    loading="lazy"
                    tabIndex={-1}
                    className="pointer-events-none absolute inset-0 h-full w-full border-0 bg-[#0a120d]"
                    onLoad={() => {
                      try {
                        const win = frameRef.current?.contentWindow;
                        const doc = frameRef.current?.contentDocument;
                        const door = doc?.getElementById("door") as HTMLElement | null;
                        // Auto-play the real opening animation (door reveal) inside the preview.
                        win?.setTimeout(() => door?.click(), 700);
                        const sel = template.previewScrollSelector;
                        const delay = template.previewScrollDelayMs ?? 2600;
                        if (sel) {
                          const scrollToNames = () => {
                            try {
                              const target = doc?.querySelector(sel) as HTMLElement | null;
                              if (!target || !doc) return;
                              const container = (doc.getElementById("pages") || doc.scrollingElement || doc.documentElement) as HTMLElement;
                              const top = target.offsetTop;
                              if (typeof container.scrollTo === "function") container.scrollTo({ top, behavior: "auto" });
                              else container.scrollTop = top;
                            } catch {
                              /* ignore */
                            }
                          };
                          win?.setTimeout(scrollToNames, delay);
                          win?.setTimeout(scrollToNames, delay + 1200);
                        }
                      } catch {
                        /* cross-origin/sandbox safety */
                      }
                    }}
                  />
                )}
              </span>
            </span>
            <span
              className={cn(
                "pointer-events-none absolute left-3 top-3 z-20 flex items-center gap-1 rounded-full border border-white/25 bg-black/35 px-2 py-1 text-[0.42rem] uppercase tracking-[0.14em] text-white/85 opacity-0 backdrop-blur-sm transition-opacity duration-300",
                started && !ended && "opacity-100",
              )}
            >
              <span className="h-1 w-1 rounded-full bg-gold-light" /> Live
            </span>
            <span className="sig-card__scene">
              {sceneOk ? (
                <Image
                  src={scene}
                  alt={`${template.title} opened invitation`}
                  fill
                  sizes="(max-width: 640px) 34vw, (max-width: 1024px) 22vw, 17vw"
                  className="object-cover"
                  onError={() => setSceneOk(false)}
                />
              ) : (
                <NamesPlate template={template} on />
              )}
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
            <Link href={`/designs/${template.id}/demo`} className="sig-card__btn sig-card__btn--outline">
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
