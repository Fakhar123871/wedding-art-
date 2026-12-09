import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Mail } from "lucide-react";
import { PageIntro } from "@/components/layout/PageIntro";
import { FaqAccordion } from "@/components/faqs/FaqAccordion";
import { Reveal } from "@/components/ui/Reveal";
import { buttonClasses } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Answers about previews, customisation, music, downloads, purchasing and privacy at InvitationArts.",
};

export default function FaqsPage() {
  return (
    <>
      <PageIntro
        eyebrow="Questions, answered"
        breadcrumb="FAQs"
        title={
          <>
            A few things
            <br />
            <span className="italic text-gold-deep">you may be wondering.</span>
          </>
        }
        description="Everything about previewing, customising, downloading and keeping your invitation. If something is still unclear, the studio is a note away."
      >
        <Link href="/contact" className={buttonClasses({ variant: "outline", size: "md" })}>
          <Mail className="h-3.5 w-3.5" /> Ask the studio
        </Link>
      </PageIntro>

      <section className="container-lux py-14 sm:py-18">
        <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
          <Reveal>
            <FaqAccordion />
          </Reveal>
          <aside className="hidden lg:block">
            <div className="sticky top-28 border border-gold/25 bg-gold/[0.05] p-5">
              <p className="script-accent text-2xl text-gold-deep">Still curious?</p>
              <p className="mt-2 text-[0.74rem] font-light leading-relaxed text-stone">
                We answer every message personally, usually within one business day. No bots, no
                scripts — just the small studio.
              </p>
              <Link href="/contact" className="mt-4 flex items-center justify-between border border-ink/10 bg-ivory px-3 py-2.5 text-[0.62rem] text-stone transition hover:border-gold/40 hover:text-ink">
                Contact us <ArrowRight className="h-3 w-3" />
              </Link>
              <Link href="/how-it-works" className="mt-2 flex items-center justify-between border border-ink/10 bg-ivory px-3 py-2.5 text-[0.62rem] text-stone transition hover:border-gold/40 hover:text-ink">
                How it works <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
