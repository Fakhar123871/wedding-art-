import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check, Feather, Heart, Sparkles, Star } from "lucide-react";
import { PageIntro } from "@/components/layout/PageIntro";
import { Reveal } from "@/components/ui/Reveal";
import { buttonClasses } from "@/components/ui/Button";
import { getTemplate } from "@/data/templates";
import { TemplateArt } from "@/components/invitation/TemplateCard";

export const metadata: Metadata = {
  title: "About the Studio",
  description: "InvitationArts is a small design studio creating heirloom digital invitations for life’s finest moments.",
};

const values = [
  {
    icon: Feather,
    title: "Design with restraint",
    description:
      "We choose fewer colours, finer lines and more space. Luxury is not more — it is the confidence to leave things out.",
  },
  {
    icon: Heart,
    title: "Personal above all",
    description:
      "A wedding is not a template. Every invitation is intended to hold the particular names, families and stories of the people it belongs to.",
  },
  {
    icon: Sparkles,
    title: "Motion with meaning",
    description:
      "Animation should feel like candlelight, not confetti. Our motion is slow, deliberate and always in service of the words.",
  },
  {
    icon: Star,
    title: "Made to be kept",
    description:
      "A digital invitation can be reopened, re-read and remembered. We build ours to live beyond the one moment they announce.",
  },
];

export default function AboutPage() {
  const primary = getTemplate("garden-of-eden")!;
  const secondary = getTemplate("midnight-gilded")!;

  return (
    <>
      <PageIntro
        eyebrow="About the studio"
        breadcrumb="About Us"
        title={
          <>
            A small studio for
            <br />
            <span className="italic text-gold-deep">life’s finest moments.</span>
          </>
        }
        description="InvitationArts was founded on a simple belief: the first impression of a celebration should feel as considered as the day itself."
        art={
          <div className="relative">
            <div className="absolute -inset-2 -rotate-2 border border-gold/20" />
            <div className="relative overflow-hidden border border-ink/10">
              <TemplateArt template={primary} />
            </div>
          </div>
        }
      />

      <section className="container-lux py-16 sm:py-20 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <Reveal>
            <p className="eyebrow text-gold">Our story</p>
            <h2 className="mt-3 font-serif text-[2.1rem] leading-[1.1] text-ink sm:text-[2.8rem]">
              It began with a paper invitation
              <br />
              <span className="italic text-gold-deep">we could not bear to throw away.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="space-y-5 text-[0.9rem] font-light leading-[1.9] text-stone">
            <p>
              In 2018, our founder was designing a wedding suite for a close friend — thick cotton paper,
              hand-mixed ink, a tiny gold monogram. It was beautiful, slow and completely impractical to
              send to 240 guests across four countries.
            </p>
            <p>
              So we asked a different question: what if the digital invitation could feel like that piece
              of paper? What if it could carry the light and movement of the day, open in a single tap and
              still feel personal, quiet and rare?
            </p>
            <p>
              InvitationArts is the answer we have been refining ever since — a studio where editorial
              design, original illustration and gentle motion meet. We have created invitations for
              celebrations in 38 countries, from intimate Nikkahs in Lahore to black-tie evenings in New
              York. Each one begins the same way: with your story.
            </p>
            <div className="flex items-center gap-4 border-t border-ink/10 pt-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cream font-serif text-base text-gold-deep">ZM</span>
              <div>
                <p className="text-[0.76rem] text-ink">Zoya Malik</p>
                <p className="text-[0.6rem] uppercase tracking-[0.12em] text-mist">Founder & Creative Director</p>
              </div>
              <span className="script-accent ml-auto text-2xl text-gold/70">Zoya</span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-ink/10 bg-cream/45">
        <div className="container-lux py-16 sm:py-20">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-gold">What we believe</p>
            <h2 className="mt-3 font-serif text-[2.1rem] leading-tight text-ink sm:text-[2.8rem]">
              Four quiet principles.
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {values.map((value, index) => (
              <Reveal key={value.title} delay={index * 0.06}>
                <div className="flex h-full gap-4 border border-ink/10 bg-ivory p-6">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-gold/25 text-gold-deep">
                    <value.icon className="h-4 w-4" strokeWidth={1.2} />
                  </span>
                  <div>
                    <h3 className="font-serif text-xl leading-tight text-ink">{value.title}</h3>
                    <p className="mt-2 text-[0.78rem] font-light leading-[1.8] text-stone">{value.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-lux py-16 sm:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_0.9fr]">
          <Reveal className="grid grid-cols-2 gap-3">
            <div className="mt-8 overflow-hidden border border-ink/10 shadow-card">
              <TemplateArt template={secondary} />
            </div>
            <div className="overflow-hidden border border-ink/10 shadow-card">
              <TemplateArt template={primary} />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow text-gold">The studio today</p>
            <h2 className="mt-3 font-serif text-[2rem] leading-tight text-ink sm:text-[2.6rem]">
              Small by design.
              <br />
              <span className="italic text-gold-deep">Personal by default.</span>
            </h2>
            <p className="mt-4 text-[0.88rem] font-light leading-[1.85] text-stone">
              We are a tiny team of designers, illustrators and developers based between California and
              Lahore. We answer our own emails, review every new design and still get a little nervous
              before an invitation is sent.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Every design made in-house, never resold",
                "Original illustration & motion",
                "Studio replies within one business day",
                "No subscriptions, no hidden renewals",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-[0.8rem] font-light text-stone">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full border border-gold/30">
                    <Check className="h-2.5 w-2.5 text-gold-deep" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-7 grid grid-cols-3 gap-4 border-t border-ink/10 pt-6">
              {[
                { value: "12k+", label: "Invitations" },
                { value: "38", label: "Countries" },
                { value: "4.9", label: "Average rating" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-serif text-2xl text-ink">{stat.value}</p>
                  <p className="mt-1 text-[0.5rem] uppercase tracking-[0.14em] text-mist">{stat.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-ink/10 bg-ivory">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/10" />
        <div className="container-lux relative py-16 text-center sm:py-20">
          <p className="script-accent text-[2.2rem] text-gold/70">Let’s begin</p>
          <h2 className="mx-auto mt-2 max-w-2xl font-serif text-[2rem] leading-tight text-ink sm:text-[2.8rem]">
            Tell us about your celebration.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[0.86rem] font-light leading-relaxed text-stone">
            Browse the collection at your own pace, or write to the studio for a bespoke commission.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/gallery" className={buttonClasses({ variant: "primary", size: "lg" })}>
              Explore designs <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/contact" className={buttonClasses({ variant: "outline", size: "lg" })}>
              Contact the studio
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

