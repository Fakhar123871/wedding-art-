import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { featuredSignatureTemplates, signatureTemplates } from "@/data/signature";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { SignatureCard } from "@/components/signature/SignatureCard";
import { buttonClasses } from "@/components/ui/Button";

const homepageSignatures = [
  ...featuredSignatureTemplates,
  ...signatureTemplates.filter((template) => !template.featured).slice(0, 2),
];

export function FeaturedInvitations() {
  return (
    <section className="border-y border-ink/10 bg-paper/60">
      <div className="container-lux py-20 sm:py-24 lg:py-28">
        <Reveal>
          <SectionHeading
            eyebrow="The signature collection"
            title={
              <>
                Designs our couples
                <br />
                <span className="italic text-gold-deep">return to.</span>
              </>
            }
            description="Seventeen original card-art invitations with real opening scenes, motion and music. Tap any design to open it exactly as your guests will see it."
            link="/signature"
            linkLabel={`All ${signatureTemplates.length} live designs`}
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-7 lg:gap-y-12">
          {homepageSignatures.map((template, index) => (
            <Reveal key={template.id} delay={Math.min(index * 0.06, 0.25)}>
              <SignatureCard template={template} priority={index < 3} />
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-14 flex flex-col items-center justify-center gap-4 border-t border-ink/10 pt-8 sm:flex-row">
          <p className="text-center text-[0.8rem] font-light text-stone">
            Every Signature design opens as a live invitation — music starts on the first tap.
          </p>
          <Link href="/signature" className={buttonClasses({ variant: "outline", size: "md" })}>
            View the full live collection <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
