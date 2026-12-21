import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check, Crown, Minus, Sparkles } from "lucide-react";
import { comparisonFeatures, pricingPlans } from "@/data/pricing";
import { formatCurrency } from "@/lib/utils";
import { buttonClasses } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/ui/Reveal";
import { PricingFaq } from "@/components/pricing/PricingFaq";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Free to preview, simple to buy. Explore InvitationArts pricing for premium and bespoke digital invitations.",
};

export default function PricingPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-ink/10 bg-paper/50">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[620px] w-[620px] -translate-x-1/2 rounded-full border border-gold/12" />
        <div className="pointer-events-none absolute -top-20 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full border border-gold/10" />
        <div className="container-lux relative pb-16 pt-12 text-center sm:pt-16">
          <Reveal>
            <div className="mb-5 flex items-center justify-center gap-3">
              <span className="h-px w-8 bg-gold" />
              <span className="eyebrow text-gold">Simple, considered pricing</span>
              <span className="h-px w-8 bg-gold" />
            </div>
            <h1 className="display-title mx-auto max-w-3xl text-[2.7rem] leading-[0.98] text-ink sm:text-[3.8rem] lg:text-[4.6rem]">
              Preview for free.
              <br />
              <span className="italic text-gold-deep">Pay when it’s perfect.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[0.94rem] font-light leading-[1.85] text-stone">
              Every design is free to open, customise and preview. There are no subscriptions, no
              surprise renewals and no watermark on your final invitation once you purchase.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[0.62rem] uppercase tracking-[0.14em] text-mist">
              <span className="flex items-center gap-1.5">
                <Check className="h-3 w-3 text-gold" /> No account required to preview
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-3 w-3 text-gold" /> One-time payment
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="h-3 w-3 text-gold" /> Instant delivery
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="container-lux -mt-2 py-16 sm:py-20">
        <div className="grid gap-5 lg:grid-cols-3">
          {pricingPlans.map((plan, index) => {
            const highlighted = Boolean(plan.highlighted);
            return (
              <Reveal key={plan.id} delay={index * 0.08}>
                <div
                  className={`relative flex h-full flex-col overflow-hidden border p-7 sm:p-8 ${
                    highlighted ? "border-gold/40 bg-[#182a21] text-ivory" : "border-ink/12 bg-ivory"
                  }`}
                >
                  {highlighted && (
                    <>
                      <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full border border-gold/15" />
                      <Badge variant="gold" className="absolute right-5 top-5 border-gold/30 bg-gold/10 text-gold-light">
                        <Crown className="h-2.5 w-2.5" /> Most chosen
                      </Badge>
                    </>
                  )}
                  <p className={`eyebrow ${highlighted ? "text-gold-light" : "text-gold"}`}>
                    {String(index + 1).padStart(2, "0")} — {plan.name}
                  </p>
                  <div className="mt-5 flex items-end gap-2">
                    <span className="font-serif text-[3.2rem] leading-none">{formatCurrency(plan.price)}</span>
                    <span className={`mb-1.5 text-[0.66rem] font-light ${highlighted ? "text-ivory/45" : "text-mist"}`}>
                      {plan.suffix}
                    </span>
                  </div>
                  <p className={`mt-3 min-h-[48px] text-[0.8rem] font-light leading-relaxed ${highlighted ? "text-ivory/55" : "text-stone"}`}>
                    {plan.description}
                  </p>
                  <ul className={`mt-5 flex-1 space-y-3 border-t pt-5 ${highlighted ? "border-white/10" : "border-ink/10"}`}>
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <Check className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${highlighted ? "text-gold-light" : "text-gold"}`} />
                        <span className={`text-[0.77rem] font-light leading-relaxed ${highlighted ? "text-ivory/65" : "text-stone"}`}>
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={plan.id === "custom" ? "/contact" : "/gallery"}
                    className={buttonClasses({
                      variant: highlighted ? "light" : plan.id === "custom" ? "outline" : "primary",
                      size: "lg",
                      className: "mt-7 w-full",
                    })}
                  >
                    {plan.cta} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.15} className="mt-5 flex flex-col items-center justify-between gap-4 border border-ink/12 bg-cream/40 px-6 py-5 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center border border-gold/30 text-gold-deep">
              <Sparkles className="h-4 w-4" strokeWidth={1.2} />
            </span>
            <div>
              <p className="font-serif text-lg leading-tight">Celebrating across several days?</p>
              <p className="text-[0.72rem] font-light text-stone">
                Mehndi, Nikkah and Walima suites are available with a studio discount.
              </p>
            </div>
          </div>
          <Link href="/contact" className="link-underline text-[0.62rem] uppercase tracking-[0.18em] text-gold-deep">
            Ask about a suite <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Reveal>
      </section>

      <section className="border-y border-ink/10 bg-paper/60">
        <div className="container-lux py-16 sm:py-20">
          <Reveal>
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow text-gold">The details</p>
                <h2 className="mt-3 font-serif text-[2rem] leading-tight text-ink sm:text-[2.6rem]">
                  Compare every inclusion.
                </h2>
              </div>
              <p className="max-w-sm text-[0.78rem] font-light leading-relaxed text-stone">
                Prices shown are per invitation. Your purchase covers one event and one design,
                and remains editable forever.
              </p>
            </div>
          </Reveal>

          <Reveal className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-ink/20">
                  <th className="w-[42%] py-4 pr-4 text-[0.55rem] uppercase tracking-[0.16em] text-mist">
                    Included
                  </th>
                  <th className="px-4 py-4 text-center font-serif text-lg font-normal">Free</th>
                  <th className="px-4 py-4 text-center font-serif text-lg font-normal text-gold-deep">Premium</th>
                  <th className="px-4 py-4 text-center font-serif text-lg font-normal">Custom</th>
                </tr>
              </thead>
              <tbody>
                {comparisonFeatures.map((feature) => (
                  <tr key={feature.label} className="border-b border-ink/10">
                    <td className="py-3.5 pr-4 text-[0.8rem] font-light text-stone">{feature.label}</td>
                    {[feature.preview, feature.premium, feature.custom].map((value, index) => (
                      <td key={index} className="px-4 py-3.5 text-center">
                        {value === true ? (
                          <Check className="mx-auto h-3.5 w-3.5 text-[#5e775f]" />
                        ) : value === false ? (
                          <Minus className="mx-auto h-3.5 w-3.5 text-ink/20" />
                        ) : (
                          <span className="text-[0.68rem] font-light text-stone">{value}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </section>

      <section className="container-lux py-16 sm:py-20">
        <Reveal>
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="eyebrow text-gold">Questions, answered</p>
            <h2 className="mt-3 font-serif text-[2rem] leading-tight text-ink sm:text-[2.6rem]">
              Everything you need to know.
            </h2>
          </div>
        </Reveal>
        <Reveal delay={0.05}>
          <PricingFaq />
        </Reveal>
        <Reveal className="mt-10 text-center">
          <p className="text-sm font-light text-stone">
            Still deciding?{" "}
            <Link href="/contact" className="text-gold-deep underline decoration-gold/30 underline-offset-4">
              Speak to the studio
            </Link>{" "}
            — we answer personally.
          </p>
        </Reveal>
      </section>
    </>
  );
}

