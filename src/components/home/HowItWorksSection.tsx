import Link from "next/link";
import { ArrowRight, Download, Feather, Sparkles } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { buttonClasses } from "@/components/ui/Button";
import { templates } from "@/data/templates";

const steps = [
  {
    number: "01",
    title: "Choose Your Design",
    description:
      `Browse our curated gallery of ${templates.length} designs. Preview every animation, explore the details and find the one that feels like you.`,
    icon: Sparkles,
    note: `${templates.length} designs · 9 signature styles`,
  },
  {
    number: "02",
    title: "Customize Your Invitation",
    description:
      "Make it yours in the studio editor. Add your names, words, venue, colours and music — then preview the finished invitation before you decide.",
    icon: Feather,
    note: "Free to customise · No card needed",
  },
  {
    number: "03",
    title: "Purchase & Share",
    description:
      "Unlock the watermark-free invitation, download it in high resolution or share a personal link with every guest on your list.",
    icon: Download,
    note: "Instant delivery · Edit forever",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative scroll-mt-24 overflow-hidden border-y border-ink/10 bg-cream/45">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/10" />
      <div className="container-lux relative py-20 sm:py-24 lg:py-28">
        <Reveal>
          <SectionHeading
            eyebrow="How it works"
            align="center"
            title={
              <>
                From first look to
                <br />
                <span className="italic text-gold-deep">the moment it arrives.</span>
              </>
            }
            description="Three considered steps. No apps, no templates that look like templates, no waiting on proofs."
          />
        </Reveal>

        <div className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-6 lg:gap-10">
          <div className="pointer-events-none absolute left-[16.66%] right-[16.66%] top-7 hidden border-t border-dashed border-gold/30 md:block" />
          {steps.map((step, index) => (
            <Reveal key={step.number} delay={index * 0.12} className="relative">
              <div className="group relative rounded-2xl border border-ink/10 bg-white/65 p-6 sm:p-7">
                <div className="mb-6 flex items-start justify-between">
                  <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-gold/35 bg-ivory text-gold-deep shadow-[0_10px_30px_-18px_rgba(176,141,87,0.6)]">
                    <step.icon className="h-5 w-5" strokeWidth={1.2} />
                  </span>
                  <span className="font-serif text-[3.2rem] leading-none text-gold/20">{step.number}</span>
                </div>
                <h3 className="font-serif text-[1.55rem] leading-tight text-ink">{step.title}</h3>
                <p className="mt-3 text-[0.85rem] font-light leading-[1.8] text-stone">{step.description}</p>
                <div className="mt-6 border-t border-ink/10 pt-4 text-[0.55rem] uppercase tracking-[0.18em] text-mist">
                  {step.note}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-12">
          <div
            id="pricing"
            className="mx-auto flex max-w-3xl scroll-mt-24 flex-col items-center justify-between gap-5 rounded-2xl border border-[#D9A441]/40 bg-white px-6 py-6 text-center sm:flex-row sm:text-left"
          >
            <div>
              <p className="text-[0.55rem] uppercase tracking-[0.2em] text-[#8E1B3A]">One invitation, one price</p>
              <p className="mt-1 font-serif text-[2rem] leading-none text-ink">
                Rs 2,999{" "}
                <span className="text-base font-light text-stone line-through">Rs 4,999</span>
              </p>
              <p className="mt-1.5 text-[0.72rem] font-light text-stone">
                Preview free. Pay once when you are ready.
              </p>
            </div>
            <Link
              href="#designs"
              className={buttonClasses({
                variant: "primary",
                size: "lg",
                className: "shrink-0 rounded-full bg-[#8E1B3A] hover:bg-[#74152f]",
              })}
            >
              Choose your design <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
