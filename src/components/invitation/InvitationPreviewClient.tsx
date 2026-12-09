"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  Download,
  Heart,
  Lock,
  MapPin,
  Maximize2,
  Minimize2,
  Music2,
  Palette,
  Share2,
  Sparkles,
  Star,
} from "lucide-react";
import type { Template } from "@/types";
import { buildDefaultCanvas, copyToClipboard, downloadInvitation, formatCurrency } from "@/lib/utils";
import { useStore } from "@/lib/store";
import { InvitationCanvas } from "@/components/invitation/InvitationCanvas";
import { useAmbientAudio, PlayToggle, SoundToggle } from "@/components/ui/AudioToggle";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { relatedTemplates } from "@/data/templates";
import { TemplateArt } from "@/components/invitation/TemplateCard";

const petals = [
  { left: "14%", delay: "0s", duration: "11s", size: 9 },
  { left: "31%", delay: "3.1s", duration: "14s", size: 7 },
  { left: "52%", delay: "1.4s", duration: "12s", size: 12 },
  { left: "68%", delay: "4.2s", duration: "16s", size: 8 },
  { left: "84%", delay: "0.9s", duration: "13s", size: 10 },
];

export function InvitationPreviewClient({ template }: { template: Template }) {
  const { isPurchased, toast, user } = useStore();
  const purchased = isPurchased(template.id);
  const canvas = useMemo(() => buildDefaultCanvas(template), [template]);
  const [playing, setPlaying] = useState(true);
  const { muted, toggleSound } = useAmbientAudio(template.audio, true);
  const [shareOpen, setShareOpen] = useState(false);
  const [lockedOpen, setLockedOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const related = relatedTemplates(template, 3);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = async () => {
    if (!stageRef.current) return;
    if (!document.fullscreenElement) {
      await stageRef.current.requestFullscreen().catch(() => {
        toast("Full screen unavailable", "Your browser blocked full screen mode.", "error");
      });
    } else {
      await document.exitFullscreen().catch(() => undefined);
    }
  };

  const handleShare = async () => {
    const link = `${window.location.origin}/invitation/${template.id}`;
    try {
      await copyToClipboard(link);
      toast("Preview link copied", "Send it to family and friends for a first look.");
    } catch {
      toast("Link ready to share", link, "info");
    }
    setShareOpen(false);
  };

  const handleDownload = () => {
    if (!purchased) {
      setLockedOpen(true);
      return;
    }
    downloadInvitation(template);
    toast("Download started", "Your invitation has been prepared as a beautiful HTML file.");
  };

  return (
    <div className="min-h-screen bg-[#0b1510] text-ivory">
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.55]"
        style={{
          background:
            "radial-gradient(60% 80% at 72% 35%, rgba(176,141,87,0.13), transparent 65%), radial-gradient(40% 50% at 20% 80%, rgba(139,152,128,0.07), transparent 70%)",
        }}
      />

      <header className="relative z-20 border-b border-white/10">
        <div className="container-lux flex h-[68px] items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center border border-gold/50 font-serif text-base text-gold-light">
              IA
            </span>
            <div className="hidden sm:block">
              <p className="font-serif text-lg leading-none text-ivory">InvitationArts</p>
              <p className="mt-1 text-[0.42rem] uppercase tracking-[0.34em] text-ivory/35">Fine Digital Invitations</p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/gallery"
              className="flex h-9 items-center gap-2 border border-white/15 px-3 text-[0.58rem] uppercase tracking-[0.16em] text-ivory/60 transition hover:border-white/40 hover:text-ivory"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Back to gallery</span>
              <span className="sm:hidden">Gallery</span>
            </Link>
            <button
              onClick={() => setShareOpen(true)}
              aria-label="Share preview"
              className="flex h-9 w-9 items-center justify-center border border-white/15 text-ivory/60 transition hover:border-white/40 hover:text-ivory"
            >
              <Share2 className="h-3.5 w-3.5" />
            </button>
            {purchased ? (
              <Badge variant="success" className="hidden sm:inline-flex">
                <Check className="h-2.5 w-2.5" /> Unlocked
              </Badge>
            ) : (
              <Badge variant="gold" className="hidden sm:inline-flex">
                <Lock className="h-2.5 w-2.5" /> Preview
              </Badge>
            )}
          </div>
        </div>
      </header>

      <main className="container-lux relative z-10 grid gap-10 py-8 sm:py-12 lg:grid-cols-[340px_1fr] lg:gap-14 lg:py-14 xl:grid-cols-[380px_1fr]">
        <motion.aside
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="order-2 lg:order-1"
        >
          <Link
            href="/gallery"
            className="mb-6 hidden items-center gap-2 text-[0.58rem] uppercase tracking-[0.18em] text-ivory/35 transition hover:text-ivory lg:flex"
          >
            <ArrowLeft className="h-3 w-3" /> The design gallery
          </Link>

          <div className="flex items-center gap-3">
            <span className="eyebrow text-gold-light">{template.category}</span>
            <span className="h-px w-5 bg-gold/40" />
            <span className="text-[0.58rem] uppercase tracking-[0.14em] text-ivory/35">{template.style}</span>
          </div>

          <h1 className="mt-4 font-serif text-[2.6rem] leading-[1.02] text-ivory sm:text-[3.1rem]">{template.title}</h1>
          <p className="mt-2 font-serif text-xl italic text-gold-light/80">{template.subtitle}</p>
          <p className="mt-5 text-[0.86rem] font-light leading-[1.85] text-ivory/50">{template.description}</p>

          <div className="mt-6 flex flex-wrap items-center gap-4 border-y border-white/10 py-4">
            <div className="flex items-center gap-1.5">
              <div className="flex text-gold">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="h-2.5 w-2.5 fill-current" />
                ))}
              </div>
              <span className="text-[0.65rem] font-light text-ivory/50">
                {template.rating.toFixed(1)} · {template.reviewCount} reviews
              </span>
            </div>
            <span className="h-4 w-px bg-white/15" />
            <span className="text-[0.65rem] font-light text-ivory/50">{template.sales.toLocaleString()} celebrations</span>
          </div>

          <div className="mt-6 flex items-end justify-between">
            <div>
              <p className="text-[0.55rem] uppercase tracking-[0.18em] text-ivory/35">One-time price</p>
              <div className="mt-1 flex items-end gap-2">
                <span className="font-serif text-[2.4rem] leading-none text-ivory">{formatCurrency(template.price)}</span>
                {template.compareAt && (
                  <span className="mb-1 text-sm text-ivory/30 line-through">{formatCurrency(template.compareAt)}</span>
                )}
              </div>
            </div>
            {purchased ? (
              <Badge variant="success">
                <Check className="h-2.5 w-2.5" /> Purchased
              </Badge>
            ) : (
              <span className="flex items-center gap-1.5 border border-white/15 px-2 py-1 text-[0.52rem] uppercase tracking-[0.14em] text-ivory/45">
                <Sparkles className="h-2.5 w-2.5 text-gold-light" /> Preview free
              </span>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href={`/editor/${template.id}`}
              className={buttonClasses({ variant: "light", size: "lg", className: "w-full" })}
            >
              Customize this design <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {purchased ? (
              <Button variant="gold" size="lg" className="w-full" onClick={handleDownload} icon={<Download className="h-4 w-4" />}>
                Download invitation
              </Button>
            ) : (
              <Link
                href={`/checkout?template=${template.id}`}
                className={buttonClasses({
                  variant: "outline",
                  size: "lg",
                  className: "w-full border-white/20 text-ivory hover:border-gold hover:bg-gold hover:text-white",
                })}
              >
                Purchase & unlock — {formatCurrency(template.price)}
              </Link>
            )}
            <div className="mt-1 flex items-center justify-center gap-2 text-[0.62rem] font-light text-ivory/30">
              <Lock className="h-3 w-3" />
              {purchased ? "Download and sharing unlocked" : "Customize free · Pay only to download"}
            </div>
          </div>

          <div className="mt-8 border border-white/10 bg-white/[0.025] p-5">
            <p className="eyebrow text-gold-light">Event details</p>
            <div className="mt-4 space-y-4">
              <div className="flex gap-3">
                <Heart className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                <div>
                  <p className="text-[0.56rem] uppercase tracking-[0.15em] text-ivory/30">Celebrating</p>
                  <p className="mt-0.5 font-serif text-lg text-ivory/90">
                    {template.content.bride} & {template.content.groom}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Clock3 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                <div>
                  <p className="text-[0.56rem] uppercase tracking-[0.15em] text-ivory/30">Date & time</p>
                  <p className="mt-0.5 text-[0.8rem] font-light text-ivory/65">{template.content.date}</p>
                  <p className="text-[0.75rem] font-light text-ivory/45">{template.content.time}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                <div>
                  <p className="text-[0.56rem] uppercase tracking-[0.15em] text-ivory/30">Venue</p>
                  <p className="mt-0.5 text-[0.8rem] font-light text-ivory/65">{template.content.venue}</p>
                  <p className="text-[0.75rem] font-light text-ivory/45">{template.content.address}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Music2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                <div>
                  <p className="text-[0.56rem] uppercase tracking-[0.15em] text-ivory/30">Theme music</p>
                  <p className="mt-0.5 text-[0.8rem] font-light text-ivory/65">Velvet Night · Original score</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <p className="eyebrow mb-3 text-ivory/30">You may also love</p>
            <div className="grid grid-cols-3 gap-2.5">
              {related.map((item) => (
                <Link key={item.id} href={`/invitation/${item.id}`} className="group relative overflow-hidden border border-white/10">
                  <TemplateArt template={item} className="w-full" />
                  <div className="absolute inset-x-0 bottom-0 bg-black/65 px-1.5 py-1 opacity-0 transition group-hover:opacity-100">
                    <p className="truncate font-serif text-[0.65rem] text-ivory">{item.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </motion.aside>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="order-1 lg:order-2"
        >
          <div
            ref={stageRef}
            onDoubleClick={toggleFullscreen}
            className="relative flex min-h-[620px] flex-col items-center justify-center overflow-hidden border border-white/10 bg-[#0e1a14] px-4 py-10 sm:min-h-[760px] sm:px-10"
          >
            <div className="pointer-events-none absolute inset-0 stage-grid opacity-40" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[86%] w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.04] blur-[80px]" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/10" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[720px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/[0.06]" />

            <div className="absolute left-5 top-5 z-20 flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-gold-light" />
              <span className="text-[0.52rem] uppercase tracking-[0.18em] text-ivory/35">Animated digital invitation</span>
            </div>
            <button
              onClick={toggleFullscreen}
              aria-label={fullscreen ? "Exit full screen" : "Enter full screen"}
              className="absolute right-5 top-5 z-20 flex h-9 w-9 items-center justify-center border border-white/15 text-ivory/50 transition hover:border-white/40 hover:text-ivory"
            >
              {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>

            <motion.div
              initial={{ opacity: 0, scale: 0.96, rotate: -0.4 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-[430px]"
              style={fullscreen ? { maxWidth: "min(92vw, 560px)", maxHeight: "84vh" } : undefined}
            >
              <div className="absolute -inset-3 rotate-1 border border-gold/20" />
              <div className="relative border border-gold/30 bg-[#0a120d] p-2.5 shadow-[0_48px_120px_-30px_rgba(0,0,0,0.9)]">
                <div className="relative aspect-[3/4] overflow-hidden">
                  <InvitationCanvas
                    canvas={canvas}
                    variant={template.theme.variant}
                    watermark={!purchased ? "Preview · InvitationArts" : undefined}
                    frameChildren={
                      <>
                        <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
                          {petals.map((petal, index) => (
                            <span
                              key={index}
                              className="petal"
                              style={{
                                left: petal.left,
                                width: petal.size,
                                height: petal.size * 1.5,
                                animationDelay: petal.delay,
                                animationDuration: petal.duration,
                                animationPlayState: playing ? "running" : "paused",
                                background:
                                  template.theme.variant === "noir" || template.theme.variant === "mughal"
                                    ? "linear-gradient(135deg, rgba(200,169,110,.8), rgba(200,169,110,.2))"
                                    : undefined,
                              }}
                            />
                          ))}
                        </div>
                        <div
                          className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(112deg,transparent_32%,rgba(255,255,255,0.13)_46%,transparent_58%)] bg-[length:220%_100%] animate-shimmer"
                          style={{ animationPlayState: playing ? "running" : "paused", opacity: 0.55 }}
                        />
                      </>
                    }
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between border border-white/10 bg-black/30 px-2 py-2">
                  <div className="flex gap-1.5">
                    <PlayToggle playing={playing} onToggle={() => setPlaying((value) => !value)} dark />
                    <SoundToggle muted={muted} onToggle={toggleSound} dark label={false} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[0.5rem] uppercase tracking-[0.16em] text-ivory/35">00:18</span>
                    <div className="h-[2px] w-16 bg-white/15">
                      <motion.div
                        className="h-full bg-gold"
                        animate={{ width: playing ? ["8%", "100%"] : "8%" }}
                        transition={{ duration: playing ? 18 : 0.3, repeat: Infinity, ease: "linear" }}
                      />
                    </div>
                    <button
                      onClick={handleDownload}
                      aria-label="Download invitation"
                      className="text-ivory/40 transition hover:text-ivory"
                    >
                      {purchased ? <Download className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="relative z-10 mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[0.55rem] uppercase tracking-[0.16em] text-ivory/30">
              <span>Bride & groom names editable</span>
              <span className="hidden h-3 w-px bg-white/10 sm:block" />
              <span>Music included</span>
              <span className="hidden h-3 w-px bg-white/10 sm:block" />
              <span>Every device</span>
            </div>

            <div className="absolute bottom-4 left-5 hidden items-center gap-1.5 text-[0.52rem] uppercase tracking-[0.18em] text-ivory/25 sm:flex">
              <Palette className="h-3 w-3 text-gold/50" /> {template.style}
            </div>
            <div className="absolute bottom-4 right-5 hidden text-[0.52rem] uppercase tracking-[0.18em] text-ivory/25 sm:block">
              Double-click for full screen
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Fully customisable", value: "Text, type & colour" },
              { label: "Animated", value: "Original motion" },
              { label: "Music", value: "Licensed score" },
              { label: "Delivery", value: "Instant & forever" },
            ].map((item) => (
              <div key={item.label} className="border border-white/10 px-4 py-3">
                <p className="text-[0.5rem] uppercase tracking-[0.16em] text-ivory/30">{item.label}</p>
                <p className="mt-1 font-serif text-sm text-ivory/75">{item.value}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </main>

      <div className="relative z-10 border-t border-white/10">
        <div className="container-lux flex flex-col items-center justify-between gap-5 py-8 sm:flex-row">
          <div>
            <p className="script-accent text-2xl text-gold-light">Make it yours.</p>
            <p className="mt-1 text-[0.78rem] font-light text-ivory/40">
              Add your names, words and music in the studio editor. Free to try, always.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/gallery"
              className={buttonClasses({ variant: "outline", size: "md", className: "border-white/20 text-ivory hover:border-white hover:bg-white hover:text-ink" })}
            >
              Back to gallery
            </Link>
            <Link href={`/editor/${template.id}`} className={buttonClasses({ variant: "light", size: "md" })}>
              Open the editor <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <Modal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        eyebrow="Share the preview"
        title="A first look, beautifully shared."
        description="Send this preview link to family and friends. They can view the full animation — no account required."
        size="md"
        footer={
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="outline" className="flex-1" onClick={() => setShareOpen(false)}>
              Keep looking
            </Button>
            <Button variant="primary" className="flex-1" onClick={handleShare} icon={<Share2 className="h-3.5 w-3.5" />}>
              Copy preview link
            </Button>
          </div>
        }
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-4 border border-ink/10 bg-cream/30 p-3">
            <div className="w-20 shrink-0 overflow-hidden">
              <TemplateArt template={template} />
            </div>
            <div>
              <p className="text-[0.55rem] uppercase tracking-[0.18em] text-gold">{template.category}</p>
              <p className="mt-1 font-serif text-xl">{template.title}</p>
              <p className="mt-1 text-[0.72rem] font-light text-stone">
                {template.content.bride} & {template.content.groom}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 border border-ink/10 bg-white/50 px-3 py-2.5">
            <span className="truncate text-[0.72rem] font-light text-stone">
              {typeof window !== "undefined" ? `${window.location.origin}/invitation/${template.id}` : `/invitation/${template.id}`}
            </span>
          </div>
          <p className="mt-3 text-[0.65rem] font-light text-mist">
            {user ? `Sharing as ${user.name}. ` : ""}Preview links include a discreet studio watermark.
          </p>
        </div>
      </Modal>

      <Modal
        open={lockedOpen}
        onClose={() => setLockedOpen(false)}
        size="sm"
        className="bg-[#15251d] text-ivory"
        dark
        footer={
          <div className="flex flex-col gap-2">
            <Link
              href={`/checkout?template=${template.id}`}
              className={buttonClasses({ variant: "light", size: "md", className: "w-full" })}
            >
              Purchase this invitation
            </Link>
            <button onClick={() => setLockedOpen(false)} className="text-[0.62rem] uppercase tracking-[0.16em] text-ivory/40 hover:text-ivory">
              Continue previewing
            </button>
          </div>
        }
      >
        <div className="px-6 py-8 text-center sm:px-8">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/30 bg-gold/5">
            <Lock className="h-6 w-6 text-gold-light" strokeWidth={1.2} />
          </span>
          <p className="eyebrow mt-6 text-gold-light">Downloads are locked</p>
          <h2 className="mt-3 font-serif text-2xl">Purchase this invitation to unlock downloads.</h2>
          <p className="mx-auto mt-3 max-w-xs text-[0.8rem] font-light leading-relaxed text-ivory/45">
            You can customise and preview everything for free. Unlock the watermark-free invitation,
            sharing link and high-resolution download for {formatCurrency(template.price)}.
          </p>
        </div>
      </Modal>
    </div>
  );
}
