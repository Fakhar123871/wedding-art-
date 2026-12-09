import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { FeaturedInvitations } from "@/components/home/FeaturedInvitations";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { AnimationShowcase } from "@/components/home/AnimationShowcase";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { PricingPreview } from "@/components/home/PricingPreview";
import { Reveal } from "@/components/ui/Reveal";
import { buttonClasses } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedInvitations />
      <HowItWorksSection />
      <AnimationShowcase />
      <TestimonialsSection />
      <PricingPreview />

      <section className="relative overflow-hidden border-t border-ink/10 bg-ivory">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/10" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/10" />
        <div className="container-lux relative py-20 text-center sm:py-24">
          <Reveal>
            <span className="script-accent text-[2.2rem] text-gold/70">The first impression</span>
            <h2 className="display-title mx-auto mt-3 max-w-3xl text-[2.2rem] leading-[1.08] text-ink sm:text-[3rem] lg:text-[3.6rem]">
              Before the flowers, the food,
              <br className="hidden sm:block" /> the first dance —{" "}
              <span className="italic text-gold-deep">there is the invitation.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-[0.9rem] font-light leading-[1.85] text-stone">
              Find the design that feels like the beginning of your story. Preview it, make it yours,
              and share it with the people who matter.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/gallery" className={buttonClasses({ variant: "primary", size: "lg" })}>
                Explore all invitations <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link href="/contact" className={buttonClasses({ variant: "outline", size: "lg" })}>
                Commission a custom design
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
