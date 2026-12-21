"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Headphones, Maximize2, Play, Sparkles } from "lucide-react";
import { getTemplate } from "@/data/templates";
import { buildDefaultCanvas } from "@/lib/utils";
import { InvitationCanvas } from "@/components/invitation/InvitationCanvas";
import { useAmbientAudio, PlayToggle, SoundToggle } from "@/components/ui/AudioToggle";
import { buttonClasses } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

const features = [
  "Original motion design — no stock effects",
  "Studio-licensed music, chosen to match",
  "Beautiful on every screen, no app required",
];

export function AnimationShowcase() {
  const template = getTemplate("midnight-gilded")!;
  const secondary = getTemplate("noor-and-aman")!;
  const canvas = useMemo(() => buildDefaultCanvas(template), [template]);
  const secondaryCanvas = useMemo(() => buildDefaultCanvas(secondary), [secondary]);
  const [playing, setPlaying] = useState(true);
  const { muted, toggleSound } = useAmbientAudio(template.audio, true);

  return (
    <section className="relative overflow-hidden border-y border-white/10 bg-[#0f1e17] text-ivory">
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-25" />
      <div className="pointer-events-none absolute -right-40 top-1/2 h-[640px] w-[640px] -translate-y-1/2 rounded-full border border-gold/10" />
      <div className="pointer-events-none absolute -right-24 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full border border-gold/10" />
      <div
        className="pointer-events-none absolute left-[-6%] top-[8%] h-[46%] w-[26%] rotate-12 opacity-[0.07]"
        style={{ backgroundImage: "url(/art/floral-corner.svg)", backgroundSize: "contain", backgroundRepeat: "no-repeat" }}
      />

      <div className="container-lux relative grid items-center gap-16 py-20 sm:py-24 lg:grid-cols-[0.95fr_1.05fr] lg:py-28">
        <div>
          <Reveal>
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-9 bg-gold" />
              <span className="eyebrow text-gold-light">Invitations in motion</span>
            </div>
            <h2 className="display-title max-w-xl text-[2.4rem] leading-[1.03] text-ivory sm:text-[3.2rem] lg:text-[3.8rem]">
              An invitation should
              <br />
              feel like the
              <br />
              <span className="script-accent text-gold-light">first moment</span>{" "}
              <span className="italic">of the day.</span>
            </h2>
            <p className="mt-6 max-w-md text-[0.92rem] font-light leading-[1.9] text-ivory/50">
              Petals drifting across the garden. Gold catching the light. A score written for the
              entrance. Our invitations are composed as small films — and they open in a single tap.
            </p>

            <ul className="mt-8 space-y-3">
              {features.map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-[0.8rem] font-light text-ivory/65">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-gold/30">
                    <Check className="h-2.5 w-2.5 text-gold-light" />
                  </span>
                  {feature}
                </li>
              ))}
            </ul>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link href={`/invitation/${template.id}`} className={buttonClasses({ variant: "light", size: "lg" })}>
                Explore this design <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/gallery?style=Elegant+Black+and+Gold"
                className={buttonClasses({
                  variant: "outline",
                  size: "lg",
                  className: "border-white/20 text-ivory hover:border-white hover:bg-white hover:text-ink",
                })}
              >
                See the noir collection
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.2} className="mt-10 flex flex-wrap items-center gap-6 border-t border-white/10 pt-6">
            <div className="flex items-center gap-2.5">
              <Headphones className="h-4 w-4 text-gold" />
              <div>
                <p className="text-[0.55rem] uppercase tracking-[0.18em] text-ivory/35">Original score</p>
                <p className="mt-0.5 text-[0.76rem] text-ivory/70">Velvet Night · Strings & cello</p>
              </div>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div>
              <p className="font-serif text-xl leading-none text-ivory">01:24</p>
              <p className="mt-1 text-[0.55rem] uppercase tracking-[0.16em] text-ivory/35">Motion study no. 04</p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="relative mx-auto w-full max-w-[540px]">
          <div className="absolute left-0 top-8 hidden w-[70%] -translate-x-10 -rotate-[5deg] border border-white/10 bg-[#1b2c23] p-2 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.8)] sm:block">
            <div className="relative aspect-[3/4] overflow-hidden opacity-70">
              <InvitationCanvas canvas={secondaryCanvas} variant={secondary.theme.variant} className="h-full" />
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative ml-auto w-[88%] border border-gold/25 bg-[#18281f] p-2.5 shadow-[0_45px_100px_-30px_rgba(0,0,0,0.85)] sm:w-[82%]"
          >
            <div className="relative aspect-[3/4] overflow-hidden">
              <InvitationCanvas
                canvas={canvas}
                variant={template.theme.variant}
                className="h-full"
                frameChildren={
                  <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
                    {[16, 36, 58, 76, 88].map((left, index) => (
                      <span
                        key={left}
                        className="petal"
                        style={{
                          left: `${left}%`,
                          width: 7 + index,
                          height: (7 + index) * 1.5,
                          animationDelay: `${index * 1.8}s`,
                          animationDuration: `${11 + index * 2}s`,
                          animationPlayState: playing ? "running" : "paused",
                          background: "linear-gradient(135deg, rgba(200,169,110,.85), rgba(200,169,110,.3))",
                        }}
                      />
                    ))}
                  </div>
                }
              />
              <div className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(80%_70%_at_50%_30%,transparent_30%,rgba(0,0,0,0.35)_100%)]" />
              <div className="absolute left-3 top-3 z-40 flex items-center gap-1.5 border border-white/15 bg-black/30 px-2 py-1.5 text-[0.5rem] uppercase tracking-[0.18em] text-ivory/75 backdrop-blur">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold-light" /> Live preview
              </div>
              <div className="absolute right-3 top-3 z-40">
                <span className="flex h-8 w-8 items-center justify-center border border-white/15 bg-black/30 text-ivory/60 backdrop-blur">
                  <Maximize2 className="h-3 w-3" />
                </span>
              </div>
              <div className="absolute inset-x-3 bottom-3 z-40 bg-black/40 p-2.5 backdrop-blur-md">
                <div className="mb-2 flex items-center justify-between text-[0.5rem] uppercase tracking-[0.16em] text-ivory/50">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-2.5 w-2.5 text-gold-light" /> Midnight Gilded
                  </span>
                  <span>00:18 / 01:24</span>
                </div>
                <div className="h-[2px] w-full bg-white/15">
                  <motion.div
                    className="h-full bg-gold"
                    animate={{ width: playing ? ["12%", "100%"] : "12%" }}
                    transition={{ duration: playing ? 18 : 0.3, ease: "linear", repeat: Infinity }}
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    <PlayToggle playing={playing} onToggle={() => setPlaying((value) => !value)} dark />
                    <SoundToggle muted={muted} onToggle={toggleSound} dark label={false} />
                  </div>
                  <Link
                    href={`/invitation/${template.id}`}
                    className="flex items-center gap-1.5 text-[0.55rem] uppercase tracking-[0.16em] text-ivory/75 transition hover:text-ivory"
                  >
                    Open full preview <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="absolute -bottom-5 left-0 z-20 hidden items-center gap-2 border border-gold/20 bg-[#1b2c23] px-3.5 py-2.5 shadow-lg sm:flex"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-gold/30 text-gold-light">
              <Play className="h-2.5 w-2.5 fill-current" />
            </span>
            <div>
              <p className="text-[0.55rem] uppercase tracking-[0.16em] text-ivory/40">Tap to preview</p>
              <p className="font-serif text-sm text-ivory/85">Animated on every device</p>
            </div>
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}
