import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

export function FinalCta() {
  return (
    <section className="relative overflow-hidden border-t border-ink/10 bg-[#8E1B3A] text-ivory">
      <div className="jaali-pattern pointer-events-none absolute inset-0 opacity-[0.08]" />
      <div className="pointer-events-none absolute -right-32 -top-40 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(224,165,58,0.18),transparent_65%)]" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full border border-gold/15" />

      <div className="container-lux relative py-16 text-center sm:py-20">
        <Reveal>
          <div className="flex justify-center">
            <span className="eyebrow text-gold-light">The first impression</span>
          </div>
          <h2 className="display-title mx-auto mt-3 max-w-3xl text-[2.1rem] leading-[1.08] text-ivory sm:text-[2.8rem] lg:text-[3.2rem]">
            Every celebration deserves a beautiful beginning.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[0.88rem] font-light leading-[1.8] text-ivory/60">
            Preview every design free, then let the studio make it yours.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="#designs" className={buttonClasses({ variant: "light", size: "lg" })}>
              Find your design <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/contact"
              className={buttonClasses({
                variant: "outline",
                size: "lg",
                className:
                  "border-white/30 text-ivory hover:border-white hover:bg-white hover:text-[#8E1B3A]",
              })}
            >
              <Mail className="h-3.5 w-3.5" /> Talk to the studio
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
