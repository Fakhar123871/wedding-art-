import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Check,
  CreditCard,
  Image,
  Layers3,
  Music2,
  Palette,
  Sparkles,
  Type,
} from "lucide-react";
import { getTemplate, templates } from "@/data/templates";
import { categories } from "@/data/categories";
import { TemplateArt } from "@/components/invitation/TemplateCard";
import { PageIntro } from "@/components/layout/PageIntro";
import { buttonClasses } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { pricingPlans } from "@/data/pricing";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "How It Works",
  description: "From first design to the moment your invitation arrives. Learn how InvitationArts works.",
};

const steps = [
  {
    number: "01",
    title: "Choose your design",
    description:
      "Begin in the gallery. Browse by occasion, style or price, and open a full animated preview of anything that catches your eye. Every detail is there — the type, the ornament, the motion and the music.",
    details: [`${templates.length} designs across ${categories.length} occasions`, "Full animation, music and sound previews", "Save favourites to your free account"],
    template: "aurelia",
  },
  {
    number: "02",
    title: "Make it entirely yours",
    description:
      "The studio editor is designed for real people, not designers. Add your names, rewrite the message, choose a palette, adjust the typography and layer in flowers, frames or a personal monogram.",
    details: ["Text, font, colour, spacing and position", "Upload imagery, ornaments and music", "Drag, layer and fine-tune every element"],
    template: "garden-of-eden",
  },
  {
    number: "03",
    title: "Unlock, download or share",
    description:
      "Preview everything for as long as you like. When it feels perfect, purchase once to remove the watermark, download the final invitation and share a personal link with every guest.",
    details: ["Watermark-free final invitation", "Instant digital delivery", "Reopen and edit forever"],
    template: "midnight-gilded",
  },
];

const editorFeatures = [
  { icon: Type, title: "Words & typography", description: "Names, dates, venues and messages in six studio typefaces." },
  { icon: Palette, title: "Palettes & textures", description: "Nine signature palettes, from ivory gold to noir and emerald." },
  { icon: Image, title: "Imagery & ornament", description: "Upload a photo or monogram, or add florals, frames and icons." },
  { icon: Music2, title: "Music", description: "Choose a licensed score or upload a track that means something." },
  { icon: Layers3, title: "Layers", description: "Everything can be moved, layered, hidden, duplicated and undone." },
  { icon: Sparkles, title: "Live preview", description: "See the animated invitation exactly as your guests will." },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageIntro
        eyebrow="How it works"
        breadcrumb="How It Works"
        title={
          <>
            A beautiful invitation,
            <br />
            <span className="italic text-gold-deep">in three quiet steps.</span>
          </>
        }
        description="No design software, no proofs by email, no waiting. Explore, make it personal and share it — all from your browser."
        art={
          <div className="relative">
            <div className="absolute -inset-2 rotate-2 border border-gold/20" />
            <div className="relative overflow-hidden border border-ink/10">
              <TemplateArt template={getTemplate("aurelia")!} />
            </div>
          </div>
        }
      >
        <div className="flex flex-wrap gap-3">
          <Link href="/gallery" className={buttonClasses({ variant: "primary", size: "lg" })}>
            Explore designs <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/pricing" className={buttonClasses({ variant: "outline", size: "lg" })}>
            See pricing
          </Link>
        </div>
      </PageIntro>

      <section className="container-lux py-16 sm:py-20 lg:py-24">
        <div className="space-y-16 lg:space-y-24">
          {steps.map((step, index) => {
            const template = getTemplate(step.template)!;
            return (
              <Reveal key={step.number} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
                <div className={index % 2 === 1 ? "lg:order-2" : ""}>
                  <div className="flex items-end gap-4">
                    <span className="font-serif text-[4.5rem] leading-none text-gold/25">{step.number}</span>
                    <div className="pb-2">
                      <p className="eyebrow text-gold">Step {step.number}</p>
                      <h2 className="mt-2 font-serif text-[2rem] leading-tight text-ink sm:text-[2.5rem]">{step.title}</h2>
                    </div>
                  </div>
                  <p className="mt-5 max-w-lg text-[0.9rem] font-light leading-[1.85] text-stone">{step.description}</p>
                  <ul className="mt-6 space-y-3">
                    {step.details.map((detail) => (
                      <li key={detail} className="flex items-center gap-2.5 text-[0.8rem] font-light text-stone">
                        <span className="flex h-4 w-4 items-center justify-center rounded-full border border-gold/30">
                          <Check className="h-2.5 w-2.5 text-gold-deep" />
                        </span>
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={`relative mx-auto w-full max-w-[420px] ${index % 2 === 1 ? "lg:order-1" : ""}`}>
                  <div className="absolute -inset-3 rotate-[2deg] border border-gold/20" />
                  <div className="relative overflow-hidden border border-ink/10 bg-cream p-2">
                    <TemplateArt template={template} />
                  </div>
                  <div className="absolute -bottom-4 -right-3 border border-gold/30 bg-ivory px-3 py-2 text-[0.55rem] uppercase tracking-[0.14em] text-gold-deep shadow-sm">
                    {template.style}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="border-y border-ink/10 bg-cream/45">
        <div className="container-lux py-16 sm:py-20">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-gold">Inside the studio</p>
            <h2 className="mt-3 font-serif text-[2.1rem] leading-tight text-ink sm:text-[2.8rem]">
              Everything you need,<br />
              <span className="italic text-gold-deep">nothing you don’t.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-[0.84rem] font-light leading-[1.8] text-stone">
              The editor is built around the details that matter — words, type, colour, movement and music.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {editorFeatures.map((feature, index) => (
              <Reveal key={feature.title} delay={index * 0.04}>
                <div className="h-full border border-ink/10 bg-ivory p-5">
                  <span className="flex h-9 w-9 items-center justify-center border border-gold/25 text-gold-deep">
                    <feature.icon className="h-4 w-4" strokeWidth={1.3} />
                  </span>
                  <h3 className="mt-4 font-serif text-lg text-ink">{feature.title}</h3>
                  <p className="mt-1.5 text-[0.74rem] font-light leading-relaxed text-stone">{feature.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-lux py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <p className="eyebrow text-gold">Free to explore</p>
            <h2 className="mt-3 font-serif text-[2rem] leading-tight text-ink sm:text-[2.6rem]">
              Try everything.
              <br />
              <span className="italic text-gold-deep">Pay only to unlock.</span>
            </h2>
            <p className="mt-4 max-w-md text-[0.86rem] font-light leading-[1.85] text-stone">
              You can customise, save drafts and preview your invitation with all of the animation and
              music intact. Downloads and watermarks are the only things that change after purchase.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/gallery" className={buttonClasses({ variant: "primary", size: "md" })}>
                Start a free preview
              </Link>
              <Link href="/faqs" className={buttonClasses({ variant: "outline", size: "md" })}>
                Read the FAQs
              </Link>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                title: "Free preview",
                price: "Free",
                features: [`All ${templates.length} designs`, "Full editor & preview", "Save a draft", "Watermarked preview"],
                icon: Sparkles,
              },
              {
                title: "Premium invitation",
                price: `From ${formatCurrency(29)}`,
                features: ["Everything free", "No watermark", "High-resolution download", "Personal sharing link"],
                icon: CreditCard,
                dark: true,
              },
            ].map((tier) => (
              <div
                key={tier.title}
                className={`border p-5 ${tier.dark ? "border-gold/30 bg-[#182a21] text-ivory" : "border-ink/10 bg-ivory"}`}
              >
                <tier.icon className={`h-4 w-4 ${tier.dark ? "text-gold-light" : "text-gold"}`} />
                <p className="mt-4 text-[0.52rem] uppercase tracking-[0.16em] opacity-50">{tier.title}</p>
                <p className="mt-1 font-serif text-2xl">{tier.price}</p>
                <ul className="mt-3 space-y-2 border-t border-current/10 pt-3">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-[0.68rem] font-light opacity-70">
                      <Check className="h-3 w-3 shrink-0" /> {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-ink/10 bg-paper/60">
        <div className="container-lux flex flex-col items-center justify-between gap-5 py-10 sm:flex-row">
          <div>
            <p className="script-accent text-2xl text-gold-deep">Ready when you are.</p>
            <p className="mt-1 text-[0.78rem] font-light text-stone">
              {pricingPlans[1].features[2]} · No subscription
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/pricing" className={buttonClasses({ variant: "outline", size: "md" })}>
              Pricing & inclusions
            </Link>
            <Link href="/gallery" className={buttonClasses({ variant: "primary", size: "md" })}>
              Choose a design <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

