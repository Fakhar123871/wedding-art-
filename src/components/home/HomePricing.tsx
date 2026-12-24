import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { signatureTemplates } from "@/data/signature";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buttonClasses } from "@/components/ui/Button";

const included = [
  "One Signature design, personalised by the studio",
  "A page for every function, with dates and venues",
  "Original opening animation and music",
  "Countdown, calendar, directions and contacts",
  "RSVP and wishes",
  "A keepsake link that stays up",
];

export function HomePricing() {
  return (
    <section id="pricing" className="scroll-mt-24 border-t border-ink/10 bg-ivory">
      <div className="container-lux py-16 sm:py-20 lg:py-24">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Simple pricing"
            title={
              <>
                Beautiful to preview.
                <br />
                <span className="italic text-gold-deep">Yours when you’re ready.</span>
              </>
            }
            description="No subscriptions. Start free, and pay once when you decide the invitation is perfect."
          />
        </Reveal>

        <div className="mx-auto mt-10 grid max-w-4xl gap-5 md:grid-cols-[0.85fr_1.15fr]">
          <Reveal>
            <div className="flex h-full flex-col border border-ink/12 bg-paper/50 p-7">
              <p className="eyebrow text-gold">01 — Free preview</p>
              <div className="mt-4 flex items-end gap-2">
                <span className="font-serif text-[3.2rem] leading-none text-ink">Free</span>
              </div>
              <p className="mt-3 text-[0.82rem] font-light leading-relaxed text-stone">
                Open every design, watch it come alive and read every page before you spend a rupee.
              </p>
              <ul className="mt-6 flex-1 space-y-3 border-t border-ink/10 pt-6">
                {[
                  `All ${signatureTemplates.length} live designs`,
                  "Full animated previews",
                  "Filters for weddings and engagements",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                    <span className="text-[0.78rem] font-light leading-relaxed text-stone">{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="#designs"
                className={buttonClasses({
                  variant: "outline",
                  size: "lg",
                  className: "mt-7 w-full border-ink/25",
                })}
              >
                Browse all {signatureTemplates.length} designs <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative flex h-full flex-col overflow-hidden border border-gold/40 bg-[#123a35] p-7 text-[#f4efe4] sm:p-9">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full border border-gold/15" />
              <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full border border-gold/10" />

              <p className="eyebrow text-gold-light">02 — The invitation</p>
              <div className="mt-4 flex flex-wrap items-end gap-x-3 gap-y-1">
                <span className="font-serif text-[3.2rem] leading-none">Rs 2,999</span>
                <span className="mb-2 text-[0.9rem] font-light text-[#f4efe4]/40 line-through">Rs 4,999</span>
              </div>
              <p className="mt-1 text-[0.6rem] uppercase tracking-[0.16em] text-[#f4efe4]/40">
                One time · One invitation
              </p>

              <ul className="mt-6 flex-1 space-y-3 border-t border-white/10 pt-6">
                {included.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-light" />
                    <span className="text-[0.78rem] font-light leading-relaxed text-[#f4efe4]/70">{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-col gap-3">
                <Link
                  href="#designs"
                  className={buttonClasses({ variant: "light", size: "lg", className: "w-full" })}
                >
                  Choose your design <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/contact"
                  className="text-center text-[0.62rem] uppercase tracking-[0.18em] text-[#f4efe4]/45 transition hover:text-[#f4efe4]"
                >
                  Ask the studio a question
                </Link>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal
          delay={0.2}
          className="mx-auto mt-5 flex max-w-4xl flex-col items-center justify-between gap-4 border border-ink/12 bg-cream/40 px-6 py-5 text-center sm:flex-row sm:text-left"
        >
          <div>
            <p className="font-serif text-lg leading-tight text-ink">Something entirely custom?</p>
            <p className="text-[0.72rem] font-light text-stone">
              Bespoke illustration, monograms and motion, made with the studio.
            </p>
          </div>
          <Link
            href="/contact"
            className="link-underline shrink-0 text-[0.62rem] uppercase tracking-[0.18em] text-gold-deep"
          >
            Talk to us <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
