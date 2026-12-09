import Link from "next/link";
import { ArrowRight, Check, Crown, Sparkles } from "lucide-react";
import { pricingPlans } from "@/data/pricing";
import { formatCurrency } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { buttonClasses } from "@/components/ui/Button";

export function PricingPreview() {
  return (
    <section className="container-lux py-20 sm:py-24 lg:py-28">
      <Reveal>
        <SectionHeading
          eyebrow="Simple pricing"
          align="center"
          title={
            <>
              Beautiful to preview.
              <br />
              <span className="italic text-gold-deep">Yours when you’re ready.</span>
            </>
          }
          description="No subscriptions. No hidden fees. Start free, and pay once when you decide the invitation is perfect."
        />
      </Reveal>

      <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:grid-cols-2">
        {pricingPlans.slice(0, 2).map((plan, index) => {
          const highlighted = plan.highlighted;
          return (
            <Reveal key={plan.id} delay={index * 0.1}>
              <div
                className={`relative flex h-full flex-col overflow-hidden border p-7 sm:p-9 ${
                  highlighted
                    ? "border-gold/40 bg-[#182a21] text-ivory"
                    : "border-ink/12 bg-ivory text-ink"
                }`}
              >
                {highlighted && (
                  <>
                    <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full border border-gold/15" />
                    <div className="pointer-events-none absolute right-7 top-7">
                      <span className="flex items-center gap-1.5 border border-gold/30 px-2.5 py-1 text-[0.52rem] uppercase tracking-[0.18em] text-gold-light">
                        <Crown className="h-2.5 w-2.5" /> Most chosen
                      </span>
                    </div>
                  </>
                )}
                <p className={`eyebrow ${highlighted ? "text-gold-light" : "text-gold"}`}>
                  {String(index + 1).padStart(2, "0")} — {plan.name}
                </p>
                <div className="mt-4 flex items-end gap-2">
                  <span className="font-serif text-[3.4rem] leading-none">{formatCurrency(plan.price)}</span>
                  <span className={`mb-1.5 text-[0.68rem] font-light ${highlighted ? "text-ivory/45" : "text-mist"}`}>
                    {plan.suffix}
                  </span>
                </div>
                <p className={`mt-3 text-[0.82rem] font-light leading-relaxed ${highlighted ? "text-ivory/55" : "text-stone"}`}>
                  {plan.description}
                </p>
                <ul className={`mt-6 flex-1 space-y-3 border-t pt-6 ${highlighted ? "border-white/10" : "border-ink/10"}`}>
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${highlighted ? "text-gold-light" : "text-gold"}`} />
                      <span className={`text-[0.78rem] font-light leading-relaxed ${highlighted ? "text-ivory/65" : "text-stone"}`}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={highlighted ? "/gallery" : "/gallery"}
                  className={buttonClasses({
                    variant: highlighted ? "light" : "outline",
                    size: "lg",
                    className: `mt-7 w-full ${highlighted ? "" : "border-ink/25"}`,
                  })}
                >
                  {plan.cta} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>
          );
        })}
      </div>

      <Reveal delay={0.2} className="mx-auto mt-5 flex max-w-4xl flex-col items-center justify-between gap-4 border border-ink/12 bg-cream/40 px-6 py-5 sm:flex-row">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center border border-gold/30 text-gold-deep">
            <Sparkles className="h-4 w-4" strokeWidth={1.2} />
          </span>
          <div>
            <p className="font-serif text-lg leading-tight">Something entirely custom?</p>
            <p className="text-[0.72rem] font-light text-stone">Bespoke illustration, monograms and motion from $149.</p>
          </div>
        </div>
        <Link href="/pricing" className="link-underline text-[0.62rem] uppercase tracking-[0.18em] text-gold-deep">
          See all pricing <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </Reveal>
    </section>
  );
}

