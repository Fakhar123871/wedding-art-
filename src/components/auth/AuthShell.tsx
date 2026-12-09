"use client";

import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { getTemplate } from "@/data/templates";
import { buildDefaultCanvas } from "@/lib/utils";
import { InvitationCanvas } from "@/components/invitation/InvitationCanvas";

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  side = "left",
}: {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  children: React.ReactNode;
  side?: "left" | "right";
}) {
  const primary = getTemplate("midnight-gilded") ?? getTemplate("aurelia")!;
  const secondary = getTemplate("aurelia")!;

  return (
    <div className="min-h-[100dvh] bg-ivory lg:grid lg:grid-cols-[1.02fr_0.98fr]">
      <aside
        className={`relative hidden overflow-hidden bg-[#0e1a14] lg:block ${side === "right" ? "lg:order-2" : ""}`}
      >
        <div className="pointer-events-none absolute inset-0 dot-grid opacity-50" />
        <div className="pointer-events-none absolute -left-32 top-1/2 h-[620px] w-[620px] -translate-y-1/2 rounded-full border border-gold/10" />
        <div className="pointer-events-none absolute -right-24 top-1/3 h-[420px] w-[420px] rounded-full border border-gold/10" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <Link href="/" className="flex items-center gap-3 text-ivory">
            <span className="flex h-10 w-10 items-center justify-center border border-gold/50 font-serif text-lg text-gold-light">
              IA
            </span>
            <div>
              <p className="font-serif text-xl leading-none">InvitationArts</p>
              <p className="mt-1.5 text-[0.44rem] uppercase tracking-[0.34em] text-ivory/35">
                Fine Digital Invitations
              </p>
            </div>
          </Link>

          <div className="relative mx-auto flex w-full max-w-[420px] items-center justify-center py-10">
            <div className="absolute left-0 top-10 w-[58%] -rotate-[6deg] border border-white/10 bg-[#211e1a] p-1.5 opacity-70 shadow-2xl">
              <div className="aspect-[3/4] overflow-hidden">
                <InvitationCanvas
                  canvas={buildDefaultCanvas(secondary)}
                  variant={secondary.theme.variant}
                  className="h-full"
                />
              </div>
            </div>
            <div className="relative ml-auto w-[62%] rotate-[3deg] border border-gold/30 bg-[#0a120d] p-2 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)]">
              <div className="aspect-[3/4] overflow-hidden">
                <InvitationCanvas
                  canvas={buildDefaultCanvas(primary)}
                  variant={primary.theme.variant}
                  className="h-full"
                />
              </div>
            </div>
            <div className="absolute -bottom-2 left-2 flex items-center gap-2 border border-gold/30 bg-[#1d2c25]/90 px-3 py-2 backdrop-blur">
              <Sparkles className="h-3 w-3 text-gold-light" />
              <span className="text-[0.52rem] uppercase tracking-[0.16em] text-ivory/60">
                Animated · Personal · Yours
              </span>
            </div>
          </div>

          <div>
            <p className="script-accent text-[2.4rem] text-gold-light/90">A beautiful beginning.</p>
            <p className="mt-2 max-w-sm font-serif text-[1.35rem] font-light leading-snug text-ivory/70">
              “The invitation set the tone for everything. Our guests knew it would be a beautiful
              evening before they had even replied.”
            </p>
            <p className="mt-4 text-[0.58rem] uppercase tracking-[0.18em] text-ivory/30">
              Aria & Julian — Aurelia
            </p>
          </div>
        </div>
      </aside>

      <div className="flex min-h-[100dvh] flex-col">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-[0.58rem] uppercase tracking-[0.16em] text-stone transition hover:text-ink"
          >
            <ArrowLeft className="h-3 w-3" /> Back to the atelier
          </Link>
          <div className="flex items-center gap-2 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center border border-gold/60 font-serif text-sm text-gold-deep">
              IA
            </span>
            <span className="font-serif text-lg text-ink">InvitationArts</span>
          </div>
          <Link href="/gallery" className="hidden text-[0.58rem] uppercase tracking-[0.16em] text-gold-deep sm:block">
            Browse designs
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-[430px]">
            <div className="mb-8">
              <div className="mb-4 flex items-center gap-3">
                <span className="h-px w-8 bg-gold" />
                <span className="eyebrow text-gold">{eyebrow}</span>
              </div>
              <h1 className="font-serif text-[2.4rem] leading-[1.03] text-ink sm:text-[2.8rem]">{title}</h1>
              <p className="mt-3 text-[0.88rem] font-light leading-[1.8] text-stone">{description}</p>
            </div>
            {children}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6 py-6 text-[0.6rem] font-light text-mist">
          <Link href="/terms" className="transition hover:text-ink">
            Terms
          </Link>
          <Link href="/privacy" className="transition hover:text-ink">
            Privacy
          </Link>
          <Link href="/contact" className="transition hover:text-ink">
            Contact
          </Link>
          <span>© 2026 InvitationArts</span>
        </div>
      </div>
    </div>
  );
}
